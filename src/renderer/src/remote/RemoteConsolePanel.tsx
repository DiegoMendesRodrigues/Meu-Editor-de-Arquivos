// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Painel do console SSH/Telnet, abaixo do documento (como o terminal integrado): uma aba por sessão, com o estado,
 * o protocolo (Telnet com cadeado aberto: sem criptografia) e o indicador de registro local. Sem sessão, mostra as
 * conexões salvas para conectar.
 */
import { useEffect, useRef } from 'react'
import { DetachTabMenu } from '@/detach/DetachTabMenu'
import { FileText, FolderTree, Lock, LockOpen, Plug, Plus, RotateCw, Settings, X } from 'lucide-react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import type { RemoteSessionInfo } from '@shared/remote'
import { useT } from '@/i18n'
import { useView } from '@/store/view'
import { useTheme } from '@/theme'
import { THEMES } from '@/terminal/TerminalPanel'
import { buttonClass, primaryButtonClass } from '@/components/Modal'
import { connectView } from './bus'
import { closePanel, closeSession, connectProfile, openSftp, reconnect, showConnections, showSettings, toggleLog } from './actions'
import { remoteErrorKey, useRemote } from './store'

const DOT: Record<RemoteSessionInfo['state'], string> = {
  connected: 'bg-emerald-500',
  connecting: 'bg-amber-400 animate-pulse',
  error: 'bg-red-500',
  closed: 'bg-zinc-400'
}

/** Uma sessão (xterm.js). Fica montada enquanto a aba existir, para não perder o histórico. */
function RemoteTerminalView({ session, active }: { session: RemoteSessionInfo; active: boolean }) {
  const t = useT()
  const hostRef = useRef<HTMLDivElement>(null)
  const termRef = useRef<Terminal | null>(null)
  const fitRef = useRef<FitAddon | null>(null)
  const theme = useTheme()
  const fontSize = useView((s) => s.fontSize)
  const id = session.sessionId

  useEffect(() => {
    const term = new Terminal({
      fontFamily: "'Cascadia Mono', Consolas, 'DejaVu Sans Mono', 'Ubuntu Mono', monospace",
      fontSize: useView.getState().fontSize,
      cursorBlink: true,
      scrollback: 10000,
      theme: THEMES[document.documentElement.classList.contains('dark') ? 'dark' : 'light']
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.open(hostRef.current!)
    termRef.current = term
    fitRef.current = fit

    // Ctrl+C copia com seleção (sem seleção, vai ao servidor); Ctrl+V cola pelo evento de colar.
    term.attachCustomKeyEventHandler((e) => {
      if (e.type !== 'keydown' || !e.ctrlKey || e.altKey) return true
      const key = e.key.toLowerCase()
      if (key === 'c' && term.hasSelection() && !e.shiftKey) {
        void window.api.copyText(term.getSelection())
        term.clearSelection()
        return false
      }
      if (key === 'v') return false
      return true
    })

    // Colar várias linhas executa vários comandos no servidor: pergunta antes.
    const onPaste = (e: ClipboardEvent): void => {
      const text = e.clipboardData?.getData('text') ?? ''
      const lines = text.split(/\r\n|\r|\n/).filter((l) => l.length > 0).length
      if (/[\r\n]/.test(text.replace(/[\r\n]+$/, '')) && !window.confirm(t('remote.pasteConfirm', { n: lines }))) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    }
    hostRef.current!.addEventListener('paste', onPaste, { capture: true })

    const input = term.onData((data) => {
      if (useRemote.getState().sessions.find((s) => s.sessionId === id)?.state !== 'connected') return
      void window.api.remote.write(id, data).catch(() => {})
    })
    const sizeSub = term.onResize(({ cols, rows }) => void window.api.remote.resize(id, { cols, rows }).catch(() => {}))
    const disconnect = connectView(id, (data, done) => term.write(data, done))

    const observer = new ResizeObserver(() => {
      if (hostRef.current && hostRef.current.offsetWidth > 0 && hostRef.current.offsetHeight > 0) fit.fit()
    })
    const host = hostRef.current!
    observer.observe(host)
    fit.fit()
    void window.api.remote.resize(id, { cols: term.cols, rows: term.rows }).catch(() => {})

    return () => {
      host.removeEventListener('paste', onPaste, { capture: true })
      observer.disconnect()
      disconnect()
      input.dispose()
      sizeSub.dispose()
      term.dispose()
      termRef.current = null
    }
  }, [id, t])

  useEffect(() => {
    if (termRef.current) termRef.current.options.theme = THEMES[theme]
  }, [theme])

  useEffect(() => {
    if (!termRef.current) return
    termRef.current.options.fontSize = fontSize
    fitRef.current?.fit()
  }, [fontSize])

  useEffect(() => {
    if (!active) return
    fitRef.current?.fit()
    termRef.current?.focus()
  }, [active])

  // Reconectou: o tamanho atual vai para a nova ligação.
  useEffect(() => {
    if (session.state !== 'connected' || !termRef.current) return
    void window.api.remote.resize(id, { cols: termRef.current.cols, rows: termRef.current.rows }).catch(() => {})
  }, [session.state, id])

  const offline = session.state !== 'connected'
  return (
    <div className={`absolute inset-0 ${active ? '' : 'invisible'}`}>
      <div ref={hostRef} data-remote-terminal={id} className="absolute inset-0 overflow-hidden px-2 pt-1" />
      {offline && (
        <div data-testid="remote-session-status" className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t border-border bg-chrome/95 px-3 py-1.5 text-[12px]">
          <span className="flex-1">
            {session.state === 'connecting' ? t('remote.state.connecting') : session.error ? t(remoteErrorKey(session.error)) : t('remote.state.closed')}
          </span>
          {session.state !== 'connecting' && (
            <button type="button" className={`${primaryButtonClass} flex items-center gap-1`} onClick={() => void reconnect(id)}>
              <RotateCw size={13} /> {t('menu.remote.reconnect')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Sem sessão: as conexões salvas, para conectar com um clique. */
function StartView() {
  const t = useT()
  const profiles = useRemote((s) => s.profiles)
  return (
    <div className="h-full overflow-auto p-3">
      {profiles.length === 0 ? (
        <div className="flex flex-col items-start gap-2 text-[13px] text-zinc-600">
          <p>{t('remote.empty')}</p>
          <button type="button" className={`${primaryButtonClass} flex items-center gap-1`} onClick={() => void showConnections('new')}>
            <Plus size={14} /> {t('remote.newConnection')}
          </button>
        </div>
      ) : (
        <ul className="flex max-w-xl flex-col gap-1" aria-label={t('remote.savedConnections')}>
          {profiles.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded border border-border px-2 py-1">
              {p.protocol === 'telnet' ? <LockOpen size={14} className="text-amber-600" aria-label={t('remote.unencrypted')} /> : <Lock size={14} className="text-emerald-600" />}
              <span className="min-w-0 flex-1 truncate text-[13px]">
                <strong>{p.name}</strong>{' '}
                <span className="text-zinc-500">
                  {p.protocol.toUpperCase()} · {p.username ? `${p.username}@` : ''}
                  {p.host}:{p.port}
                </span>
              </span>
              <button type="button" className={`${buttonClass} flex items-center gap-1`} onClick={() => void connectProfile(p.id)}>
                <Plug size={13} /> {t('remote.connect')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function RemoteConsolePanel() {
  const t = useT()
  const sessions = useRemote((s) => s.sessions)
  const activeId = useRemote((s) => s.activeId)
  const error = useRemote((s) => s.error)
  const setActive = useRemote((s) => s.setActive)
  const active = sessions.find((s) => s.sessionId === activeId) ?? null

  const tool = (label: string, icon: React.ReactNode, run: () => void, opts: { disabled?: boolean; pressed?: boolean } = {}) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      {...(opts.pressed !== undefined ? { 'aria-pressed': opts.pressed } : {})}
      disabled={opts.disabled}
      onClick={run}
      className={`grid size-7 place-items-center rounded hover:bg-zinc-200 disabled:opacity-40 ${opts.pressed ? 'bg-accent/15 text-accent' : ''}`}
    >
      {icon}
    </button>
  )

  return (
    <section aria-label={t('remote.panel')} data-testid="remote-console" className="flex h-full flex-col bg-surface">
      <div className="flex h-[30px] shrink-0 items-stretch border-b border-border bg-chrome">
        <div role="tablist" aria-label={t('remote.panel')} className="flex min-w-0 flex-1 overflow-x-auto">
          {sessions.map((s) => {
            const selected = s.sessionId === activeId
            const title = `${s.name} (${s.protocol === 'ssh' ? 'SSH' : 'Telnet'})`
            return (
              <DetachTabMenu key={s.sessionId} selection={{ remoteSessions: [s.sessionId] }} onClose={() => void closeSession(s.sessionId)}>
              <div
                role="tab"
                aria-selected={selected}
                title={`${s.host}:${s.port}`}
                onClick={() => setActive(s.sessionId)}
                onAuxClick={(e) => e.button === 1 && void closeSession(s.sessionId)}
                className={`group flex min-w-0 max-w-64 cursor-default items-center gap-1.5 border-r border-border px-3 ${
                  selected ? 'border-t-2 border-t-accent bg-surface' : 'border-t-2 border-t-transparent hover:bg-zinc-200'
                }`}
              >
                <span role="img" aria-label={t(`remote.state.${s.state}`)} className={`inline-block size-2 shrink-0 rounded-full ${DOT[s.state]}`} />
                {s.protocol === 'telnet' && <LockOpen size={12} className="shrink-0 text-amber-600" aria-label={t('remote.unencrypted')} />}
                <span className="truncate">{title}</span>
                {s.logging && <FileText size={12} className="shrink-0 text-accent" aria-label={t('remote.logging')} />}
                <button
                  type="button"
                  aria-label={t('remote.closeSession', { name: title })}
                  title={t('remote.closeSession', { name: title })}
                  onClick={(e) => {
                    e.stopPropagation()
                    void closeSession(s.sessionId)
                  }}
                  className="grid size-5 shrink-0 place-items-center rounded hover:bg-zinc-300"
                >
                  <X size={14} className={selected ? '' : 'opacity-0 group-hover:opacity-100'} />
                </button>
              </div>
              </DetachTabMenu>
            )
          })}
        </div>
        <div role="toolbar" aria-label={t('remote.toolbar')} className="flex shrink-0 items-center gap-0.5 px-1">
          {tool(t('remote.newSession'), <Plus size={15} />, () => void showConnections())}
          {tool(t('menu.remote.reconnect'), <RotateCw size={14} />, () => void reconnect(), { disabled: !active || active.state === 'connecting' })}
          {tool(t('menu.remote.toggleLog'), <FileText size={14} />, () => void toggleLog(), { disabled: !active || active.state !== 'connected', pressed: !!active?.logging })}
          {tool(t('menu.remote.sftp'), <FolderTree size={14} />, () => void openSftp(), { disabled: !active || active.protocol !== 'ssh' })}
          {tool(t('menu.remote.settings'), <Settings size={14} />, () => void showSettings())}
          {tool(t('remote.closePanel'), <X size={15} />, closePanel)}
        </div>
      </div>
      {error && (
        <div role="alert" data-testid="remote-error" data-code={error.code} className="flex items-center gap-2 border-b border-red-200 bg-red-50 px-3 py-1 text-[12px] text-red-800">
          <span className="flex-1">{t(remoteErrorKey(error.code))}</span>
          <button type="button" aria-label={t('common.close')} onClick={() => useRemote.getState().setError(null)} className="rounded p-0.5 hover:bg-red-100">
            <X size={12} />
          </button>
        </div>
      )}
      <div className="relative min-h-0 flex-1">
        {sessions.length === 0 ? <StartView /> : sessions.map((s) => <RemoteTerminalView key={s.sessionId} session={s} active={s.sessionId === activeId} />)}
      </div>
    </section>
  )
}
