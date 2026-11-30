// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Comandos da Transferência de Arquivos (menu Ferramentas, abas, editor, barra lateral e gerenciador). */
import type { TransferRemoteEntry, TransferWorkCopy } from '@shared/transfer'
import { translate } from '@shared/i18n'
import { useLocale } from '@/i18n'
import { openPath, save } from '@/commands'
import { isDirty, useDocuments, type EditorDocument } from '@/store/documents'
import { useDialogs } from '@/store/dialogs'
import { useNotice } from '@/store/notice'
import { useSidebarLayout } from '@/store/sidebarLayout'
import { pathKey, useTransfer } from '@/store/transfer'
import { showSection } from '@/sidebarVisibility'
import { workCopyFor } from './hooks'

const st = () => useTransfer.getState()
const t = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]): string => translate(useLocale.getState().locale, key, params)
const notice = (key: Parameters<typeof t>[0], params?: Parameters<typeof t>[1]): void => useNotice.getState().show(t(key, params))
const activeDoc = (): EditorDocument | undefined => {
  const { documents, activeId } = useDocuments.getState()
  return documents.find((d) => d.id === activeId)
}

/** Mostra a área Transferência de Arquivos aberta na barra lateral. */
export function revealPanel(): void {
  showSection('transfer')
  const layout = useSidebarLayout.getState()
  if (layout.collapsed.includes('transfer')) layout.toggle('transfer')
  requestAnimationFrame(() => document.querySelector('[data-section="transfer"]')?.scrollIntoView({ block: 'nearest' }))
}

const isConnected = (id: string): boolean => st().statuses[id]?.state === 'connected'

/** Conecta (o Main mostra as confirmações de segurança); com a senha faltando, pergunta e tenta de novo. */
export async function connect(id: string): Promise<boolean> {
  if (isConnected(id)) return true
  st().setActive(id)
  const status = await st().run('connect', () => window.api.transfer.connect(id), { connectionId: id })
  if (!status) return false
  await st().browse(id, status.homeDirectory ?? '/')
  return true
}

export async function disconnect(id: string): Promise<void> {
  await st().run('disconnect', () => window.api.transfer.disconnect(id))
}

/** Conexão conectada em uso (a ativa, ou a primeira conectada). */
function connectedId(): string | null {
  const { activeId, statuses } = st()
  if (activeId && statuses[activeId]?.state === 'connected') return activeId
  return Object.values(statuses).find((s) => s.state === 'connected')?.connectionId ?? null
}

/** Pasta remota atual da conexão (a do navegador, ou a inicial). */
export function remoteDirOf(id: string): string {
  return st().browsers[id]?.path ?? st().statuses[id]?.homeDirectory ?? '/'
}

export async function connectServer(): Promise<void> {
  st().setSidebarOn(true)
  await st().load()
  const { connections, activeId } = st()
  if (connections.length === 0) return st().show('form', { editingId: null })
  if (connections.length === 1 || activeId) {
    const id = activeId ?? connections[0]!.id
    revealPanel()
    if (await connect(id)) notice('transfer.done.connected', { name: connections.find((c) => c.id === id)?.name ?? '' })
    return
  }
  st().show('connections')
}

export async function disconnectServer(): Promise<void> {
  const id = connectedId()
  if (!id) return notice('transfer.notConnected')
  await disconnect(id)
  notice('transfer.done.disconnected')
}

export async function manageConnections(): Promise<void> {
  st().setSidebarOn(true)
  await st().load()
  st().show('connections')
}

export function openManager(): void {
  st().setSidebarOn(true)
  void st().load()
  void st().loadTasks()
  st().show('manager')
}

export function openSettings(): void {
  st().show('settings')
}

/** Precisa de uma conexão conectada: sem ela, abre a lista de conexões. */
async function requireConnection(): Promise<string | null> {
  const id = connectedId()
  if (id) return id
  await manageConnections()
  notice('transfer.connectFirst')
  return null
}

export async function uploadFiles(): Promise<void> {
  const id = await requireConnection()
  if (!id) return
  const ids = await st().run('upload', () => window.api.transfer.pickAndUpload(id, remoteDirOf(id)), { connectionId: id })
  if (ids?.length) {
    st().setLastUsed(id)
    notice('transfer.done.queued', { n: ids.length })
  }
}

/** Baixa as entradas selecionadas no navegador remoto; sem seleção, abre o gerenciador. */
export async function downloadFiles(selection?: TransferRemoteEntry[]): Promise<void> {
  const id = await requireConnection()
  if (!id) return
  const items = (selection ?? []).filter((e) => e.type === 'file' || e.type === 'directory')
  if (items.length === 0) return openManager()
  const ids = await st().run('download', () => window.api.transfer.pickAndDownload(id, items.map((e) => ({ path: e.path, type: e.type as 'file' | 'directory' }))), { connectionId: id })
  if (ids?.length) notice('transfer.done.queued', { n: ids.length })
}

/** Garante o documento salvo no disco (para enviar o que está na tela). */
async function savedPath(doc: EditorDocument): Promise<string | null> {
  if (!doc.path || isDirty(doc)) {
    if (!(await save(doc))) return null
  }
  return useDocuments.getState().documents.find((d) => d.id === doc.id)?.path ?? null
}

/** Enviar arquivo atual / Enviar para servidor...: cópia de trabalho publica; os demais escolhem o destino. */
export async function uploadCurrent(): Promise<void> {
  const doc = activeDoc()
  if (!doc) return
  if (await workCopyFor(doc.path)) return publishCurrent()
  const path = await savedPath(doc)
  if (!path) return
  st().setSidebarOn(true)
  await st().load()
  if (st().connections.length === 0) return st().show('form', { editingId: null })
  st().show('pickTarget', { pickTarget: { localPath: path, name: doc.name } })
}

/** Envia o arquivo local para a pasta remota (a confirmação de substituir fica no Main). */
export async function uploadPathTo(id: string, localPath: string, remoteDirectory: string): Promise<boolean> {
  if (!(await connect(id))) return false
  const ids = await st().run('upload', () => window.api.transfer.upload({ connectionId: id, localPaths: [localPath], remoteDirectory }), { connectionId: id })
  if (!ids) return false
  st().setLastUsed(id)
  if (ids.length) notice('transfer.done.queued', { n: ids.length })
  return true
}

export async function uploadToLast(): Promise<void> {
  const doc = activeDoc()
  if (!doc) return
  const last = st().lastUsedId
  if (!last || !st().connections.some((c) => c.id === last)) return uploadCurrent()
  const path = await savedPath(doc)
  if (!path) return
  await uploadPathTo(last, path, remoteDirOf(last))
}

/** Abre um arquivo remoto como cópia de trabalho no editor. */
export async function openRemoteFile(id: string, entry: TransferRemoteEntry): Promise<void> {
  const copy = await st().run('open', () => window.api.transfer.openRemote(id, entry.path), { connectionId: id })
  if (!copy) return
  st().rememberWorkCopy(copy)
  st().markUnpublished(copy.localPath, false)
  await openPath(copy.localPath)
}

async function currentWorkCopy(): Promise<{ doc: EditorDocument; copy: TransferWorkCopy } | null> {
  const doc = activeDoc()
  const copy = await workCopyFor(doc?.path)
  if (!doc || !copy) {
    notice('transfer.remoteEdit.notRemote')
    return null
  }
  return { doc, copy }
}

/** Envia uma cópia de trabalho já salva: confere se o arquivo remoto mudou e envia (com confirmação no Main). */
async function publishPath(path: string, name: string, copy: TransferWorkCopy, force: boolean, retry: () => Promise<void>): Promise<void> {
  const res = await window.api.transfer.publish(path, force)
  if (!res.ok) {
    if (res.code === 'remoteChanged') return st().show('conflict', { conflict: { localPath: path, name } })
    if (res.code === 'credentialsMissing') return st().show('credentials', { credentialsFor: copy.connectionId, credentialsRetry: retry })
    if (res.code !== 'cancelled') st().setError({ code: res.code, ...(res.detail ? { detail: res.detail } : {}) })
    if (res.code !== 'cancelled') notice('transfer.remoteEdit.publishFailed')
    return
  }
  if (!res.data.published) return
  st().markUnpublished(path, false)
  st().setLastUsed(copy.connectionId)
  notice(res.data.limitedCheck ? 'transfer.remoteEdit.publishedLimited' : 'transfer.remoteEdit.published')
}

/** Publicar no servidor: salva, confere se o arquivo remoto mudou e envia (com confirmação no Main). */
export async function publishCurrent(force = false): Promise<void> {
  const current = await currentWorkCopy()
  if (!current) return
  const path = await savedPath(current.doc)
  if (!path) return
  await publishPath(path, current.doc.name, current.copy, force, () => publishCurrent(force))
}

/** Depois de Ctrl+S numa conexão com "enviar ao salvar": publica a cópia que acabou de ser salva. */
export async function publishSaved(localPath: string): Promise<void> {
  const copy = await workCopyFor(localPath)
  if (!copy) return
  const name = localPath.split(/[\/]/).pop() ?? localPath
  await publishPath(localPath, name, copy, false, () => publishSaved(localPath))
}

/** Baixar versão atualizada do servidor: sobrescreve a cópia de trabalho (o editor recarrega o documento). */
export async function refreshFromServer(): Promise<void> {
  const current = await currentWorkCopy()
  if (!current) return
  const copy = await st().run('refresh', () => window.api.transfer.refreshWorkCopy(current.copy.localPath), { connectionId: current.copy.connectionId })
  if (!copy) return
  st().markUnpublished(copy.localPath, false)
  notice('transfer.remoteEdit.refreshed')
}

/** Comparar com versão remota: o documento (como está na tela) e o texto atual do servidor. */
export async function compareWithRemote(): Promise<void> {
  const current = await currentWorkCopy()
  if (!current) return
  const remote = await st().run('compare', () => window.api.transfer.readRemoteText({ localPath: current.copy.localPath }), { connectionId: current.copy.connectionId })
  if (!remote) {
    if (st().error) notice('transfer.remoteEdit.compareFailed')
    return
  }
  const name = `${remote.name} (${current.copy.connectionName})`
  useDialogs.getState().showCompare({
    left: { kind: 'doc', id: current.doc.id },
    right: { kind: 'file', key: `remote:${current.copy.connectionId}:${remote.remotePath}`, name, path: `${current.copy.connectionName}:${remote.remotePath}`, content: remote.content }
  })
}

/** O documento é cópia de trabalho com alterações salvas e ainda não publicadas? */
export const isUnpublished = (path: string | null): boolean => !!path && !!st().unpublished[pathKey(path)]
