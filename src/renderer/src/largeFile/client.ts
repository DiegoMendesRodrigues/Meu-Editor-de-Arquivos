// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Arquivos grandes no Renderer: abre e fecha as sessões no Main, acompanha a indexação e as operações longas e
 * implementa os comandos que valem para o arquivo inteiro (salvar, localizar, substituir tudo, ir para linha,
 * quebra de linha, codificação, hash, desfazer). Antes de cada um, as edições da janela vão para o Main (`flush`).
 */
import type { Encoding, Eol, HashAlgorithm } from '@shared/ipc'
import type { LargeFindQuery, LargeHashAlgorithm, LargeOpResult, LargeStatus } from '@shared/largeFile'
import { t } from '@/i18n'
import { useNotice } from '@/store/notice'
import { useDocuments, type EditorDocument } from '@/store/documents'
import { useLarge } from './store'

/** O que o editor da janela oferece aos comandos (registrado enquanto ele está na tela). */
export interface LargeEditorHandle {
  /** Manda as edições da janela para o Main. */
  flush(): Promise<void>
  /** Vai para a linha:coluna (0 = primeira linha; coluna do Monaco, 1 = primeira), carregando outra janela se preciso. */
  goTo(line: number, column?: number, length?: number): Promise<void>
  /** Relê a janela em volta da linha visível no topo (depois de uma operação no arquivo inteiro). */
  reload(): Promise<void>
  /** Posição do cursor (linha global, coluna 0-based) para localizar a partir dela. */
  searchStart(backwards: boolean): { line: number; column: number }
  /** Texto selecionado na janela (para substituir a ocorrência atual). */
  selectedText(): string
  /** Troca a seleção pelo texto (edição na janela). */
  replaceSelection(text: string): void
}

const handles = new Map<string, LargeEditorHandle>()
const opening = new Map<string, Promise<LargeStatus>>()
const polling = new Set<string>()

export const registerLargeEditor = (docId: string, handle: LargeEditorHandle): (() => void) => {
  handles.set(docId, handle)
  return () => {
    if (handles.get(docId) === handle) handles.delete(docId)
  }
}

const remoteMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err)).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')

const docById = (docId: string): EditorDocument | undefined => useDocuments.getState().documents.find((d) => d.id === docId)
const sessionId = (docId: string): string | null => useLarge.getState().entries[docId]?.status?.id ?? null

/** Guarda a situação vinda do Main e reflete no documento (alterações pendentes, codificação, quebra). */
export function applyStatus(docId: string, status: LargeStatus): void {
  const before = useLarge.getState().entries[docId]?.status
  useLarge.getState().setEntry(docId, { status, error: null })
  useDocuments.getState().syncLarge(docId, { dirty: status.dirty, encoding: status.encoding, eol: status.eol })
  // A indexação terminou: a janela lida durante ela é relida (contagem de linhas e versão definitivas).
  if (before?.indexing && !status.indexing) void handles.get(docId)?.reload()
  if (status.indexing || status.op) startPolling(docId)
}

function startPolling(docId: string): void {
  if (polling.has(docId)) return
  polling.add(docId)
  const tick = async (): Promise<void> => {
    const id = sessionId(docId)
    if (!id || !docById(docId)) return void polling.delete(docId)
    try {
      const status = await window.api.largeFile.status(id)
      polling.delete(docId)
      applyStatus(docId, status)
      if (status.indexing || status.op) {
        polling.add(docId)
        setTimeout(() => void tick(), 300)
      }
    } catch {
      polling.delete(docId)
    }
  }
  setTimeout(() => void tick(), 300)
}

/** Abre a sessão do documento (uma vez) e devolve a situação. */
export function ensureSession(doc: EditorDocument): Promise<LargeStatus> {
  const existing = useLarge.getState().entries[doc.id]?.status
  if (existing) return Promise.resolve(existing)
  let pending = opening.get(doc.id)
  if (!pending) {
    pending = window.api.largeFile
      .open(doc.path!)
      .then((status) => {
        applyStatus(doc.id, status)
        const size = formatSize(doc.large?.size ?? status.size)
        useNotice.getState().show(t('large.notice.large', { size }))
        return status
      })
      .catch((err) => {
        useLarge.getState().setEntry(doc.id, { error: remoteMessage(err) })
        throw err
      })
      .finally(() => opening.delete(doc.id))
    opening.set(doc.id, pending)
  }
  return pending
}

/** Fecha as sessões dos documentos que não estão mais abertos. */
export function closeLargeSessions(openIds: Set<string>): void {
  for (const [docId, entry] of Object.entries(useLarge.getState().entries)) {
    if (openIds.has(docId)) continue
    if (entry.status) void window.api.largeFile.close(entry.status.id).catch(() => undefined)
    useLarge.getState().removeEntry(docId)
    handles.delete(docId)
  }
}

export function formatSize(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

const activeLargeDoc = (): EditorDocument | undefined => {
  const s = useDocuments.getState()
  const d = s.documents.find((x) => x.id === s.activeId)
  return d?.large ? d : undefined
}

async function flush(docId: string): Promise<void> {
  await handles.get(docId)?.flush()
}

const newOpId = (): string => crypto.randomUUID()
let currentOp: string | null = null

/** Roda uma operação no arquivo inteiro com o progresso na barra de status; cancelada/tempo limite viram aviso. */
async function runOp<T>(docId: string, run: (id: string, opId: string) => Promise<LargeOpResult<T>>): Promise<T | undefined> {
  const id = sessionId(docId)
  if (!id) return undefined
  try {
    await flush(docId)
    const opId = newOpId()
    currentOp = opId
    startPolling(docId)
    const r = await run(id, opId)
    if (r.status === 'cancelled') useNotice.getState().show(t('large.op.cancelled'))
    if (r.status === 'timeout') useNotice.getState().show(t('large.op.timeout'))
    return r.status === 'done' ? r.value : undefined
  } catch (err) {
    window.alert(remoteMessage(err))
    return undefined
  } finally {
    currentOp = null
    const status = await window.api.largeFile.status(id).catch(() => null)
    if (status) applyStatus(docId, status)
  }
}

export function cancelLargeOp(): void {
  if (currentOp) void window.api.largeFile.cancel(currentOp)
}

/** Salvar / Salvar como do arquivo grande. */
export async function saveLarge(doc: EditorDocument, as: boolean): Promise<boolean> {
  const id = sessionId(doc.id) ?? (await ensureSession(doc).then((s) => s.id).catch(() => null))
  if (!id) return false
  try {
    await flush(doc.id)
    const opId = newOpId()
    currentOp = opId
    startPolling(doc.id)
    const r = as ? await window.api.largeFile.saveAs({ id, opId }) : await window.api.largeFile.save({ id, opId })
    if (r.status !== 'saved') return false
    if (doc.path && doc.path !== r.path) void window.api.unwatchFile(doc.path)
    useDocuments.getState().markLargeSaved(doc.id, { path: r.path, name: r.name, size: r.size })
    applyStatus(doc.id, await window.api.largeFile.status(id))
    await handles.get(doc.id)?.reload()
    return true
  } catch (err) {
    window.alert(t('err.saveFile') + '\n\n' + remoteMessage(err))
    return false
  } finally {
    currentOp = null
  }
}

// ---- Localizar / substituir no arquivo inteiro ----

const findQuery = (): LargeFindQuery | null => {
  const f = useLarge.getState().find
  return f.query ? { query: f.query, regex: f.regex, matchCase: f.matchCase, wholeWord: f.wholeWord } : null
}

/** Ctrl+F / Ctrl+H: abre a barra (com a seleção como texto procurado, se for de uma linha). */
export function openLargeFind(replace = false): void {
  const doc = activeLargeDoc()
  if (!doc) return
  const sel = handles.get(doc.id)?.selectedText() ?? ''
  useLarge.getState().setFind({ open: true, replace, message: null, ...(sel && !sel.includes('\n') ? { query: sel } : {}) })
}

export async function largeFindNext(backwards = false): Promise<boolean> {
  const doc = activeLargeDoc()
  const q = findQuery()
  if (!doc) return false
  if (!q) {
    openLargeFind()
    return false
  }
  const handle = handles.get(doc.id)
  const start = handle?.searchStart(backwards) ?? { line: 0, column: 0 }
  const match = await runOp(doc.id, (id, opId) => window.api.largeFile.find({ id, opId, query: q, line: start.line, column: start.column, backwards }))
  if (match === undefined) return false
  if (!match) {
    useLarge.getState().setFind({ message: t('large.find.notFound') })
    return false
  }
  useLarge.getState().setFind({ message: null })
  await handles.get(doc.id)?.goTo(match.line, match.column + 1, match.length)
  return true
}

export async function largeFindAll(): Promise<void> {
  const doc = activeLargeDoc()
  const q = findQuery()
  if (!doc || !q) return
  const r = await runOp(doc.id, (id, opId) => window.api.largeFile.findAll({ id, opId, query: q }))
  if (!r) return
  useLarge.getState().setFind({
    results: { docId: doc.id, ...r },
    message: r.matches.length === 0 ? t('large.find.notFound') : r.truncated ? t('large.find.truncated', { n: r.matches.length }) : t('large.find.count', { n: r.matches.length })
  })
}

/** Substitui a ocorrência selecionada (se a seleção é uma) e vai para a próxima. */
export async function largeReplaceOne(): Promise<void> {
  const doc = activeLargeDoc()
  const q = findQuery()
  if (!doc) return
  if (!q) return openLargeFind(true)
  const handle = handles.get(doc.id)
  const sel = handle?.selectedText() ?? ''
  if (sel && matchesWhole(sel, q)) handle?.replaceSelection(q.regex ? sel.replace(toRegex(q), useLarge.getState().find.replacement) : useLarge.getState().find.replacement)
  await largeFindNext(false)
}

function toRegex(q: LargeFindQuery): RegExp {
  let source = q.regex ? q.query : q.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (q.wholeWord) source = `\\b(?:${source})\\b`
  return new RegExp(source, q.matchCase ? '' : 'i')
}

function matchesWhole(text: string, q: LargeFindQuery): boolean {
  try {
    const m = toRegex(q).exec(text)
    return !!m && m.index === 0 && m[0].length === text.length
  } catch {
    return false
  }
}

export async function largeReplaceAll(): Promise<void> {
  const doc = activeLargeDoc()
  const q = findQuery()
  if (!doc) return
  if (!q) return openLargeFind(true)
  const replacement = useLarge.getState().find.replacement
  const n = await runOp(doc.id, (id, opId) => window.api.largeFile.replaceAll({ id, opId, query: q, replacement }))
  if (n === undefined) return
  useLarge.getState().setFind({ message: n === 0 ? t('large.find.notFound') : t('large.find.replaced', { n }), results: null })
  if (n > 0) await handles.get(doc.id)?.reload()
}

// ---- Outros comandos no arquivo inteiro ----

export function openLargeGoto(): void {
  if (activeLargeDoc()) useLarge.getState().setGotoOpen(true)
}

/** Vai para uma ocorrência (coluna do Monaco, 1 = primeira) e a seleciona. */
export async function goToLargeMatch(line: number, column: number, length: number): Promise<void> {
  const doc = activeLargeDoc()
  if (doc) await handles.get(doc.id)?.goTo(line, column, length)
}

export async function largeGoToLine(line: number): Promise<void> {
  const doc = activeLargeDoc()
  if (doc) await handles.get(doc.id)?.goTo(Math.max(0, line), 1)
}

export async function largeConvertEol(doc: EditorDocument, eol: Eol): Promise<void> {
  const r = await runOp(doc.id, (id, opId) => window.api.largeFile.convertEol({ id, opId, eol }))
  if (r !== undefined) await handles.get(doc.id)?.reload()
}

export async function largeSetEncoding(doc: EditorDocument, encoding: Encoding): Promise<void> {
  const id = sessionId(doc.id)
  if (!id) return
  try {
    applyStatus(doc.id, await window.api.largeFile.setEncoding({ id, encoding }))
  } catch (err) {
    window.alert(remoteMessage(err))
  }
}

const HASH_IDS: Record<HashAlgorithm, LargeHashAlgorithm> = { MD5: 'md5', 'SHA-1': 'sha1', 'SHA-256': 'sha256', 'SHA-512': 'sha512' }

/** Hash do arquivo inteiro (como ficará gravado), copiado para a área de transferência. */
export async function largeHash(doc: EditorDocument, algorithm: HashAlgorithm): Promise<void> {
  const hash = await runOp(doc.id, (id, opId) => window.api.largeFile.hash({ id, opId, algorithm: HASH_IDS[algorithm] }))
  if (!hash) return
  await window.api.copyText(hash)
  useNotice.getState().show(t('large.hash.done', { algorithm, hash }) + ' — ' + t('large.hash.copied'))
}

async function undoRedo(doc: EditorDocument, redo: boolean): Promise<void> {
  const id = sessionId(doc.id)
  if (!id) return
  try {
    await flush(doc.id)
    applyStatus(doc.id, await (redo ? window.api.largeFile.redo(id) : window.api.largeFile.undo(id)))
    await handles.get(doc.id)?.reload()
    useNotice.getState().show(t('large.undone'))
  } catch (err) {
    window.alert(remoteMessage(err))
  }
}

export const largeUndoAll = (): Promise<void> => (activeLargeDoc() ? undoRedo(activeLargeDoc()!, false) : Promise.resolve())
export const largeRedoAll = (): Promise<void> => (activeLargeDoc() ? undoRedo(activeLargeDoc()!, true) : Promise.resolve())

/** O arquivo mudou por fora: relê do disco (descarta as edições). */
export async function reloadLarge(doc: EditorDocument): Promise<void> {
  const id = sessionId(doc.id)
  if (!id) return
  applyStatus(doc.id, await window.api.largeFile.reload(id))
  await handles.get(doc.id)?.reload()
}

export const isLargeActive = (): boolean => !!activeLargeDoc()
