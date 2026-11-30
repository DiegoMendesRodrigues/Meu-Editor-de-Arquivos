// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir HTML: painel com a página renderizada. O HTML nunca entra no DOM do app: vai ao Main, que o serve pelo
 * protocolo isolado `mea-preview://<sessão>/...`, e aparece num iframe com sandbox (sem `allow-same-origin`, sem
 * popups, sem navegação do app). No modo seguro o sandbox também bloqueia scripts; no interativo só scripts do
 * próprio preview rodam, numa origem opaca, sem rede (CSP do Main).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Columns2, Globe, Maximize2, RefreshCw, ShieldAlert, ShieldCheck, X } from 'lucide-react'
import { useT } from '@/i18n'
import { usePrefs } from '@/store/prefs'
import { useDocuments, type EditorDocument } from '@/store/documents'
import { DEFAULT_DOC_PREVIEW, useHtmlPreview } from './store'
import { hasRemoteResources } from './remoteRefs'
import type { MessageKey } from '@shared/i18n'

const ERROR_KEYS: Record<string, MessageKey> = {
  notHtml: 'htmlPreview.err.notHtml',
  tooLarge: 'htmlPreview.err.tooLarge',
  notAuthorized: 'htmlPreview.err.notAuthorized',
  unknownSession: 'htmlPreview.err.failed',
  failed: 'htmlPreview.err.failed'
}

const toolButton = 'flex items-center gap-1 rounded px-1.5 py-0.5 text-xs hover:bg-zinc-200 disabled:opacity-50 dark:hover:bg-zinc-700'

export function HtmlPreviewPanel({ doc }: { doc: EditorDocument }) {
  const t = useT()
  const prefs = usePrefs((s) => s.prefs)
  const updatePrefs = usePrefs((s) => s.update)
  const preview = useHtmlPreview((s) => s.docs[doc.id] ?? DEFAULT_DOC_PREVIEW)
  const status = useHtmlPreview((s) => s.status[doc.id])
  const tick = useHtmlPreview((s) => s.refreshTick[doc.id] ?? 0)
  const store = useHtmlPreview.getState
  const [session, setSession] = useState<{ id: string; rootLabel: string | null } | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const revision = useRef(0)
  /** Conteúdo enviado na última atualização (para saber se a visualização está desatualizada). */
  const shown = useRef<string | null>(null)

  // Uma sessão por documento e caminho: salvar com outro nome reabre com a nova raiz dos recursos.
  useEffect(() => {
    let cancelled = false
    let opened: string | null = null
    setUrl(null)
    shown.current = null
    store().setStatus(doc.id, { state: 'loading' })
    void window.api.htmlPreview.open({ documentId: doc.id, path: doc.path }).then((res) => {
      if (!res.ok) {
        if (!cancelled) store().setStatus(doc.id, { state: 'error', error: res.code })
        return
      }
      opened = res.data.sessionId
      if (cancelled) void window.api.htmlPreview.close(opened)
      else setSession({ id: res.data.sessionId, rootLabel: res.data.rootLabel })
    })
    return () => {
      cancelled = true
      setSession(null)
      if (opened) void window.api.htmlPreview.close(opened)
    }
  }, [doc.id, doc.path, store])

  /** Envia o conteúdo mais recente do documento ao Main e recarrega o iframe. */
  const push = useCallback(async (): Promise<void> => {
    if (!session) return
    const current = useDocuments.getState().documents.find((d) => d.id === doc.id)
    if (!current) return
    const rev = ++revision.current
    store().setStatus(doc.id, { state: 'loading', rootLabel: session.rootLabel })
    const res = await window.api.htmlPreview.update({ sessionId: session.id, revision: rev, html: current.content, mode: preview.mode, allowRemote: preview.allowRemote })
    if (rev !== revision.current) return
    if (!res.ok) {
      store().setStatus(doc.id, { state: 'error', error: res.code, rootLabel: session.rootLabel })
      return
    }
    if (res.data.applied) {
      shown.current = current.content
      setUrl(res.data.url)
    }
  }, [session, doc.id, preview.mode, preview.allowRemote, store])

  // Sessão aberta, modo trocado, permissão remota trocada ou atualização manual: envia de novo.
  useEffect(() => {
    void push()
  }, [push, tick])

  // Edição: com atualização automática, envia depois de uma pausa; sem ela, marca como desatualizada.
  useEffect(() => {
    if (!session || shown.current === null || shown.current === doc.content) return
    if (!prefs.htmlPreviewAuto) {
      const s = store().status[doc.id]
      if (s?.state !== 'stale') store().setStatus(doc.id, { ...s, state: 'stale' })
      return
    }
    const timer = setTimeout(() => void push(), prefs.htmlPreviewDebounceMs)
    return () => clearTimeout(timer)
  }, [doc.content, session, prefs.htmlPreviewAuto, prefs.htmlPreviewDebounceMs, push, doc.id, store])

  const onLoad = async (): Promise<void> => {
    if (!session) return
    const res = await window.api.htmlPreview.issues(session.id)
    const stale = shown.current !== null && shown.current !== useDocuments.getState().documents.find((d) => d.id === doc.id)?.content
    store().setStatus(doc.id, { state: stale && !prefs.htmlPreviewAuto ? 'stale' : 'ready', issues: res.ok ? res.data : undefined, rootLabel: session.rootLabel })
  }

  const interactive = preview.mode === 'interactive'
  const remoteDetected = !preview.allowRemote && hasRemoteResources(doc.content)
  const issues = status?.issues
  const missing = issues ? issues.missing.length : 0
  const blocked = issues ? issues.blocked.length : 0

  return (
    <section aria-label={t('htmlPreview.panel')} data-testid="html-preview" className="flex h-full min-w-0 flex-col bg-surface">
      <div role="toolbar" aria-label={t('htmlPreview.toolbar')} className="flex flex-wrap items-center gap-1 border-b border-border px-2 py-1">
        <span className="mr-1 text-xs font-semibold">{t('htmlPreview.title')}</span>
        <button type="button" className={toolButton} onClick={() => store().requestRefresh(doc.id)} title={t('menu.view.htmlRefresh')}>
          <RefreshCw size={13} aria-hidden /> {t('htmlPreview.refresh')}
        </button>
        <label className="flex items-center gap-1 px-1 text-xs">
          <input type="checkbox" checked={prefs.htmlPreviewAuto} onChange={(e) => void updatePrefs({ htmlPreviewAuto: e.target.checked })} />
          {t('htmlPreview.auto')}
        </label>
        <button
          type="button"
          className={toolButton}
          aria-pressed={preview.view === 'split'}
          onClick={() => store().setView(doc.id, preview.view === 'split' ? 'preview' : 'split')}
          title={t('menu.view.htmlSplit')}
        >
          {preview.view === 'split' ? <Maximize2 size={13} aria-hidden /> : <Columns2 size={13} aria-hidden />}
          {preview.view === 'split' ? t('htmlPreview.previewOnly') : t('htmlPreview.split')}
        </button>
        <button type="button" className={toolButton} aria-pressed={interactive} onClick={() => store().setMode(doc.id, interactive ? 'safe' : 'interactive')} title={t('menu.view.htmlInteractive')}>
          {interactive ? <ShieldAlert size={13} aria-hidden className="text-amber-600" /> : <ShieldCheck size={13} aria-hidden className="text-green-600" />}
          {interactive ? t('htmlPreview.mode.interactive') : t('htmlPreview.mode.safe')}
        </button>
        <span className="ml-auto text-xs text-zinc-500" role="status" aria-live="polite">
          {status?.state === 'stale' && <span className="text-amber-700 dark:text-amber-400">{t('htmlPreview.stale')}</span>}
          {status?.state === 'loading' && t('htmlPreview.loading')}
        </span>
        <button type="button" className={toolButton} onClick={() => store().setView(doc.id, 'off')} aria-label={t('htmlPreview.close')} title={t('htmlPreview.close')}>
          <X size={13} aria-hidden />
        </button>
      </div>

      {interactive && (
        <div role="alert" className="flex items-center gap-2 border-b border-amber-300 bg-amber-50 px-2 py-1 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          <ShieldAlert size={14} aria-hidden />
          <span className="flex-1">{t('htmlPreview.interactiveWarning')}</span>
          <button type="button" className="rounded border border-amber-400 px-2 py-0.5 hover:bg-amber-100 dark:hover:bg-amber-900" onClick={() => store().setMode(doc.id, 'safe')}>
            {t('htmlPreview.backToSafe')}
          </button>
        </div>
      )}
      {remoteDetected && (
        <div className="flex items-center gap-2 border-b border-border bg-zinc-50 px-2 py-1 text-xs dark:bg-zinc-800">
          <Globe size={14} aria-hidden />
          <span className="flex-1">{t('htmlPreview.remoteBlocked')}</span>
          <button type="button" className="rounded border border-border px-2 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-700" onClick={() => store().setAllowRemote(doc.id, true)}>
            {t('htmlPreview.allowRemote')}
          </button>
        </div>
      )}
      {!doc.path && <div className="border-b border-border px-2 py-1 text-xs text-zinc-600 dark:text-zinc-400">{t('htmlPreview.unsaved')}</div>}
      {(missing > 0 || blocked > 0) && (
        <div className="border-b border-border px-2 py-1 text-xs text-zinc-600 dark:text-zinc-400" data-testid="html-preview-issues">
          {missing > 0 && <span title={issues!.missing.join('\n')}>{t('htmlPreview.missing', { n: missing })} </span>}
          {blocked > 0 && <span title={issues!.blocked.join('\n')}>{t('htmlPreview.blocked', { n: blocked })}</span>}
        </div>
      )}
      {status?.state === 'error' ? (
        <div className="grid flex-1 place-items-center p-4 text-sm text-red-700 dark:text-red-400" role="alert">
          {t(ERROR_KEYS[status.error ?? 'failed'] ?? 'htmlPreview.err.failed')}
        </div>
      ) : (
        url && (
          <iframe
            // Novo endereço (revisão) ou outro sandbox: o quadro é recriado.
            key={`${url}|${preview.mode}`}
            src={url}
            title={t('htmlPreview.frameTitle', { name: doc.name })}
            sandbox={interactive ? 'allow-scripts' : ''}
            referrerPolicy="no-referrer"
            onLoad={() => void onLoad()}
            className="min-h-0 w-full flex-1 border-0 bg-white"
          />
        )
      )}
    </section>
  )
}
