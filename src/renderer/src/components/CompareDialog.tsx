// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas → Comparar arquivos: dois textos lado a lado (ou numa coluna) no editor de diferenças do Monaco.
 * Cada lado é um documento aberto (com o texto atual, mesmo sem salvar) ou um arquivo escolhido no diálogo
 * do sistema (lido pelo Main, sem abrir uma aba). A comparação é só leitura.
 * Exibir → Comparação de arquivos também compara com um arquivo escolhido ou com a versão salva; Alt+F5 e
 * Alt+Shift+F5 vão para a próxima e a anterior diferença enquanto a janela está aberta.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { DiffEditor, type DiffOnMount } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { ArrowDown, ArrowLeftRight, ArrowUp, FolderOpen } from 'lucide-react'
import { useT } from '@/i18n'
import { useDialogs } from '@/store/dialogs'
import { useDocuments } from '@/store/documents'
import { useNotice } from '@/store/notice'
import { useTheme } from '@/theme'
import { languageFromName, monacoLanguage } from '@/editor/languages'
import { buttonClass, fieldClass, Modal } from './Modal'
import { setCompareOpen } from '@/docTools/commands'
import { compareControl } from '@/docTools/actions'

/** Um lado da comparação: documento aberto (id) ou arquivo lido do disco. */
export type CompareSource = { kind: 'doc'; id: string } | { kind: 'file'; key: string; name: string; path: string; content: string }

interface Resolved {
  name: string
  content: string
  language: string
}

/** Nome primeiro (a lista corta o fim do texto) e a pasta depois, entre parênteses. */
export const optionLabel = (name: string, path: string | null): string => {
  if (!path) return name
  const folder = path.slice(0, Math.max(path.lastIndexOf('/'), path.lastIndexOf(String.fromCharCode(92))))
  return folder ? `${name} (${folder})` : name
}

export const sourceKey = (s: CompareSource | null): string => (s === null ? '' : s.kind === 'doc' ? `doc:${s.id}` : s.key)

/** Quantidade de trechos diferentes, sem contar nada quando os textos são iguais. */
export const countChanges = (changes: readonly editor.ILineChange[] | null): number => changes?.length ?? 0

export function CompareDialog() {
  const t = useT()
  const close = useDialogs((s) => s.close)
  const documents = useDocuments((s) => s.documents)
  const activeId = useDocuments((s) => s.activeId)
  const theme = useTheme()
  const ids = { left: useId(), right: useId() }

  // Por padrão: o documento ativo à esquerda e o próximo documento aberto à direita.
  // "Comparar com versão remota" já chega com os dois lados escolhidos (o documento e o texto do servidor).
  const preset = useDialogs((s) => s.comparePreset)
  const [files, setFiles] = useState<Extract<CompareSource, { kind: 'file' }>[]>(() =>
    preset ? [preset.left, preset.right].filter((s): s is Extract<CompareSource, { kind: 'file' }> => s.kind === 'file') : []
  )
  const [left, setLeft] = useState<CompareSource | null>(() => preset?.left ?? (activeId ? { kind: 'doc', id: activeId } : null))
  const [right, setRight] = useState<CompareSource | null>(() => {
    if (preset) return preset.right
    const other = documents.find((d) => d.id !== activeId)
    return other ? { kind: 'doc', id: other.id } : null
  })
  const [inline, setInline] = useState(false)
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false)
  const [onlyChanges, setOnlyChanges] = useState(false)
  const [changes, setChanges] = useState<number | null>(null)
  const diffRef = useRef<editor.IStandaloneDiffEditor | null>(null)

  const resolve = (s: CompareSource | null): Resolved | null => {
    if (!s) return null
    if (s.kind === 'file') return { name: s.name, content: s.content, language: languageFromName(s.name) }
    const doc = documents.find((d) => d.id === s.id)
    return doc ? { name: doc.name, content: doc.content, language: doc.language } : null
  }
  const a = resolve(left)
  const b = resolve(right)

  const options = useMemo(
    () => [
      ...documents.map((d) => ({ key: `doc:${d.id}`, label: optionLabel(d.name, d.path), title: d.path ?? d.name, source: { kind: 'doc', id: d.id } as CompareSource })),
      ...files.map((f) => ({ key: f.key, label: optionLabel(f.name, f.path), title: f.path, source: f as CompareSource }))
    ],
    [documents, files]
  )

  /** Escolhe arquivos no diálogo do sistema; com dois arquivos, preenche os dois lados. */
  const pick = async (side: 'left' | 'right'): Promise<void> => {
    let opened
    try {
      opened = await window.api.openFiles(undefined)
    } catch {
      useNotice.getState().show(t('compare.readError'))
      return
    }
    if (!opened.length) return
    const added = opened.map((f) => ({ kind: 'file' as const, key: `file:${f.path}`, name: f.name, path: f.path, content: f.content }))
    setFiles((prev) => [...prev.filter((p) => !added.some((n) => n.key === p.key)), ...added])
    if (added.length >= 2) {
      setLeft(added[0])
      setRight(added[1])
    } else if (side === 'left') setLeft(added[0])
    else setRight(added[0])
  }

  const choose = (side: 'left' | 'right', key: string): void => {
    const source = options.find((o) => o.key === key)?.source ?? null
    if (side === 'left') setLeft(source)
    else setRight(source)
  }

  const swap = (): void => {
    setLeft(right)
    setRight(left)
  }

  const onMount: DiffOnMount = (ed) => {
    diffRef.current = ed
    const update = (): void => setChanges(countChanges(ed.getLineChanges()))
    ed.onDidUpdateDiff(update)
    update()
  }

  // Um lado mudou: a contagem volta a "calculando" até o Monaco terminar o novo diff.
  useEffect(() => setChanges(null), [a?.content, b?.content, ignoreWhitespace])

  const go = (target: 'next' | 'previous'): void => {
    diffRef.current?.goToDiff(target)
    diffRef.current?.getModifiedEditor().focus()
  }

  // Atalhos de próxima/anterior diferença (registro de atalhos) só valem com a janela aberta.
  useEffect(() => {
    setCompareOpen(true)
    compareControl.next = () => go('next')
    compareControl.previous = () => go('previous')
    return () => {
      setCompareOpen(false)
      compareControl.next = undefined
      compareControl.previous = undefined
    }
  }, [])

  const summary = !a || !b ? t('compare.chooseBoth') : changes === null ? '' : changes === 0 ? t('compare.identical') : t(changes === 1 ? 'compare.count.one' : 'compare.count', { n: changes })

  const sidePicker = (side: 'left' | 'right', value: CompareSource | null, id: string, labelKey: 'compare.original' | 'compare.modified') => (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <label htmlFor={id} className="shrink-0 font-medium">
        {t(labelKey)}
      </label>
      <select id={id} className={`${fieldClass} min-w-0`} value={sourceKey(value)} title={options.find((o) => o.key === sourceKey(value))?.title} onChange={(e) => choose(side, e.target.value)}>
        <option value="">{t('compare.none')}</option>
        {options.map((o) => (
          <option key={o.key} value={o.key} title={o.title}>
            {o.label}
          </option>
        ))}
      </select>
      <button type="button" className={`${buttonClass} flex shrink-0 items-center gap-1`} onClick={() => void pick(side)} title={t('compare.openFile')}>
        <FolderOpen size={14} />
        <span>{t('compare.openFile')}</span>
      </button>
    </div>
  )

  const iconButton = 'rounded border border-border p-1 hover:bg-zinc-100 disabled:opacity-40'

  return (
    <Modal title={t('compare.title')} onClose={close} size="xl">
      <div className="flex h-full min-h-0 flex-col gap-2 text-sm" data-testid="compare-dialog">
        <div className="flex items-center gap-2">
          {sidePicker('left', left, ids.left, 'compare.original')}
          <button type="button" className={iconButton} onClick={swap} title={t('compare.swap')} aria-label={t('compare.swap')}>
            <ArrowLeftRight size={16} />
          </button>
          {sidePicker('right', right, ids.right, 'compare.modified')}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={inline} onChange={(e) => setInline(e.target.checked)} />
            {t('compare.inline')}
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={ignoreWhitespace} onChange={(e) => setIgnoreWhitespace(e.target.checked)} />
            {t('compare.ignoreWhitespace')}
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={onlyChanges} onChange={(e) => setOnlyChanges(e.target.checked)} />
            {t('compare.onlyChanges')}
          </label>
          <span className="flex-1 text-right text-zinc-600" data-testid="compare-summary" aria-live="polite">
            {summary}
          </span>
          <button type="button" className={iconButton} disabled={!changes} onClick={() => go('previous')} title={t('compare.previous')} aria-label={t('compare.previous')}>
            <ArrowUp size={16} />
          </button>
          <button type="button" className={iconButton} disabled={!changes} onClick={() => go('next')} title={t('compare.next')} aria-label={t('compare.next')}>
            <ArrowDown size={16} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden rounded border border-border">
          {a && b ? (
            <DiffEditor
              original={a.content}
              modified={b.content}
              originalLanguage={monacoLanguage(a.language)}
              modifiedLanguage={monacoLanguage(b.language)}
              theme={theme === 'dark' ? 'meu-escuro' : 'meu-claro'}
              onMount={onMount}
              options={{
                readOnly: true,
                originalEditable: false,
                renderSideBySide: !inline,
                useInlineViewWhenSpaceIsLimited: false,
                ignoreTrimWhitespace: ignoreWhitespace,
                hideUnchangedRegions: { enabled: onlyChanges, contextLineCount: 3, minimumLineCount: 3, revealLineCount: 20 },
                automaticLayout: true,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                renderOverviewRuler: true,
                unicodeHighlight: { ambiguousCharacters: false }
              }}
            />
          ) : (
            <p className="p-4 text-zinc-500">{t('compare.chooseBoth')}</p>
          )}
        </div>
      </div>
    </Modal>
  )
}
