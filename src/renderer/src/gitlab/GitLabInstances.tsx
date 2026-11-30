// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Instâncias do GitLab e conexão: GitLab.com e instâncias Self-Managed (endereço, Application ID, porta de
 * retorno e escopo), conectar (código do Device Flow ou espera pelo navegador), desconectar e remover.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { GitLabAuthStart, GitLabInstance, GitLabInstanceInput, GitLabScope } from '@shared/gitlab'
import { t as translateNow, useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { useGitLab, type GitLabFailure } from '@/store/gitlab'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitLabErrorBox, OpenOnGitLab, smallButton } from './common'

const DEFAULT_PORT = 52817

export function GitLabInstancesBody() {
  const t = useT()
  const status = useGitLab((s) => s.status)
  const [editing, setEditing] = useState<GitLabInstance | 'new' | null>(null)
  const [connecting, setConnecting] = useState<string | null>(null)
  const [error, setError] = useState<GitLabFailure | null>(null)

  if (!status) return null
  if (editing) return <InstanceForm instance={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
  if (connecting) return <Connect instanceId={connecting} onDone={() => setConnecting(null)} />

  const disconnect = async (id: string): Promise<void> => {
    const res = await window.api.gitlab.disconnect(id)
    if (!res.ok) return setError({ code: res.code })
    useGitLab.getState().setStatus(res.data)
    useNotice.getState().show(t('gitlab.disconnected'))
  }
  const remove = async (id: string): Promise<void> => {
    const res = await window.api.gitlab.removeInstance(id)
    if (!res.ok) return res.code === 'cancelled' ? undefined : setError({ code: res.code })
    useGitLab.getState().setStatus(res.data)
  }

  return (
    <div className="flex flex-col gap-3 text-sm" data-testid="gitlab-instances">
      <ul className="rounded border border-border">
        {status.instances.map(({ instance, account }) => (
          <li key={instance.id} className="flex items-center gap-2 border-b border-border px-2 py-1.5 last:border-b-0" data-testid="gitlab-instance" data-id={instance.id}>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{instance.name}</span>
              <span className="block truncate font-mono text-[11px] text-zinc-500">{instance.baseUrl}</span>
              {account ? (
                <span className="flex items-center gap-1 text-[12px] text-green-700">
                  {t('gitlab.connectedAs', { user: account.username })}
                  <OpenOnGitLab instanceId={instance.id} url={account.webUrl} />
                </span>
              ) : (
                !instance.applicationId && <span className="block text-[12px] text-amber-700">{t('gitlab.instance.needsAppId')}</span>
              )}
            </span>
            {account ? (
              <button type="button" className={smallButton} onClick={() => void disconnect(instance.id)}>
                {t('gitlab.disconnect')}
              </button>
            ) : (
              <button type="button" className={smallButton} disabled={!instance.applicationId} onClick={() => setConnecting(instance.id)}>
                {t('gitlab.connect')}
              </button>
            )}
            <button type="button" className="rounded p-1 hover:bg-zinc-200" aria-label={t('gitlab.instance.edit', { name: instance.name })} title={t('gitlab.instance.edit', { name: instance.name })} onClick={() => setEditing(instance)}>
              <Pencil size={13} />
            </button>
            <button type="button" className="rounded p-1 hover:bg-zinc-200" aria-label={t('gitlab.instance.remove', { name: instance.name })} title={t('gitlab.instance.remove', { name: instance.name })} onClick={() => void remove(instance.id)}>
              <Trash2 size={13} />
            </button>
          </li>
        ))}
      </ul>
      {!status.persistent && <p className="text-[12px] text-amber-700">{t('gitlab.notPersistent')}</p>}
      {error && <GitLabErrorBox error={error} onClose={() => setError(null)} />}
      <button type="button" className={`${buttonClass} flex items-center gap-1 self-start`} onClick={() => setEditing('new')}>
        <Plus size={14} />
        {t('gitlab.instance.add')}
      </button>
    </div>
  )
}

function InstanceForm({ instance, onDone }: { instance: GitLabInstance | null; onDone: () => void }) {
  const t = useT()
  const [name, setName] = useState(instance?.name ?? '')
  const [baseUrl, setBaseUrl] = useState(instance?.baseUrl ?? 'https://')
  const [applicationId, setApplicationId] = useState(instance?.applicationId ?? '')
  const [port, setPort] = useState(String(instance?.redirectPort ?? DEFAULT_PORT))
  const [scope, setScope] = useState<GitLabScope>(instance?.scope ?? 'read')
  const [allowHttp, setAllowHttp] = useState(instance?.allowHttp ?? false)
  const [error, setError] = useState<GitLabFailure | null>(null)
  const [busy, setBusy] = useState(false)
  const ids = { name: useId(), url: useId(), app: useId(), port: useId(), scope: useId() }
  const portNumber = Number(port)
  const valid = name.trim() && baseUrl.trim() && Number.isInteger(portNumber) && portNumber >= 1024 && portNumber <= 65535

  const save = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const input: GitLabInstanceInput = { ...(instance ? { id: instance.id } : {}), name: name.trim(), baseUrl: baseUrl.trim(), applicationId: applicationId.trim(), redirectPort: portNumber, scope, allowHttp }
      const res = await window.api.gitlab.saveInstance(input)
      if (!res.ok) return res.code === 'cancelled' ? undefined : setError({ code: res.code })
      useGitLab.getState().setStatus(res.data)
      onDone()
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-3 text-sm"
      data-testid="gitlab-instance-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) void save()
      }}
    >
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
        <label htmlFor={ids.name}>{t('gitlab.instance.name')}</label>
        <input id={ids.name} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} maxLength={80} required />
        <label htmlFor={ids.url}>{t('gitlab.instance.url')}</label>
        <input id={ids.url} value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className={`${fieldClass} font-mono`} spellCheck={false} placeholder="https://gitlab.example.com" required />
        <label htmlFor={ids.app}>{t('gitlab.instance.applicationId')}</label>
        <input id={ids.app} value={applicationId} onChange={(e) => setApplicationId(e.target.value)} className={`${fieldClass} font-mono`} spellCheck={false} autoComplete="off" />
        <label htmlFor={ids.port}>{t('gitlab.instance.port')}</label>
        <input id={ids.port} type="number" min={1024} max={65535} value={port} onChange={(e) => setPort(e.target.value)} className={fieldClass} />
        <label htmlFor={ids.scope}>{t('gitlab.instance.scope')}</label>
        <select id={ids.scope} value={scope} onChange={(e) => setScope(e.target.value as GitLabScope)} className={fieldClass}>
          <option value="read">{t('gitlab.scope.read')}</option>
          <option value="manage">{t('gitlab.scope.manage')}</option>
        </select>
      </div>
      <p className="text-[12px] text-zinc-500">{t('gitlab.instance.help', { uri: `http://127.0.0.1:${Number.isInteger(portNumber) ? portNumber : DEFAULT_PORT}/callback` })}</p>
      {scope === 'manage' && <p className="text-[12px] text-zinc-500">{t('gitlab.scope.manageHelp')}</p>}
      <details className="text-[12px]">
        <summary className="cursor-pointer text-zinc-600">{t('gitlab.instance.advanced')}</summary>
        <label className="mt-1 flex items-center gap-2">
          <input type="checkbox" checked={allowHttp} onChange={(e) => setAllowHttp(e.target.checked)} />
          {t('gitlab.instance.allowHttp')}
        </label>
        {allowHttp && <p className="mt-1 text-amber-700">{t('gitlab.instance.httpWarning')}</p>}
      </details>
      {instance && <p className="text-[12px] text-amber-700">{t('gitlab.instance.changeDisconnects')}</p>}
      {error && <GitLabErrorBox error={error} />}
      <div className="flex justify-end gap-2">
        <button type="button" className={buttonClass} onClick={onDone}>
          {t('common.cancel')}
        </button>
        <button type="submit" className={primaryButtonClass} disabled={!valid || busy}>
          {t('common.save')}
        </button>
      </div>
    </form>
  )
}

type Phase = 'starting' | 'waiting' | 'expired' | 'denied' | 'error'

/** Device Flow (código para digitar na instância) ou retorno pelo navegador (PKCE), consultando só com a janela aberta. */
function Connect({ instanceId, onDone }: { instanceId: string; onDone: () => void }) {
  const t = useT()
  const [flow, setFlow] = useState<GitLabAuthStart | null>(null)
  const [phase, setPhase] = useState<Phase>('starting')
  const [error, setError] = useState<GitLabFailure | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const active = useRef<string | null>(null)
  // O pai recria onDone a cada renderização: a ref evita reiniciar a conexão por isso.
  const done = useRef(onDone)
  done.current = onDone

  // Cada início ou parada muda a geração: respostas de um início anterior são descartadas.
  const generation = useRef(0)

  const stop = useCallback(() => {
    generation.current++
    clearTimeout(timer.current)
    if (active.current) void window.api.gitlab.cancelAuth(active.current)
    active.current = null
  }, [])

  const poll = useCallback(
    (flowId: string, interval: number) => {
      timer.current = setTimeout(async () => {
        if (active.current !== flowId) return
        const res = await window.api.gitlab.pollAuth(flowId)
        if (active.current !== flowId) return
        if (!res.ok) {
          active.current = null
          setError({ code: res.code })
          return setPhase('error')
        }
        const s = res.data
        if (s.state === 'pending') return poll(flowId, s.interval)
        active.current = null
        if (s.state === 'connected') {
          await useGitLab.getState().loadStatus()
          useNotice.getState().show(translateNow('gitlab.connectedAs', { user: s.account.username }))
          return done.current()
        }
        setPhase(s.state === 'expired' ? 'expired' : s.state === 'denied' ? 'denied' : 'error')
      }, interval * 1000)
    },
    []
  )

  const start = useCallback(async () => {
    stop()
    setPhase('starting')
    setError(null)
    const gen = ++generation.current
    const res = await window.api.gitlab.startAuth(instanceId)
    if (gen !== generation.current) {
      if (res.ok) void window.api.gitlab.cancelAuth(res.data.flowId)
      return
    }
    if (!res.ok) {
      setError({ code: res.code })
      return setPhase('error')
    }
    setFlow(res.data)
    active.current = res.data.flowId
    setPhase('waiting')
    poll(res.data.flowId, res.data.interval)
  }, [instanceId, poll, stop])

  useEffect(() => {
    void start()
    return stop
  }, [start, stop])

  return (
    <div className="flex flex-col gap-3 text-sm" data-testid="gitlab-connect" data-phase={phase} data-kind={flow?.kind ?? ''}>
      {phase === 'starting' && <p className="text-zinc-500">{t('gitlab.device.starting')}</p>}
      {phase === 'waiting' && flow?.kind === 'device' && (
        <>
          <p>{t('gitlab.device.instructions')}</p>
          <p className="select-all text-center font-mono text-3xl font-semibold tracking-widest" data-testid="gitlab-user-code">
            {flow.userCode}
          </p>
          <div className="flex justify-center">
            <button type="button" className={primaryButtonClass} onClick={() => void window.api.gitlab.openVerification(flow.flowId)}>
              {t('gitlab.device.open')}
            </button>
          </div>
          <p className="text-center text-[12px] text-zinc-500">{t('gitlab.device.waiting')}</p>
        </>
      )}
      {phase === 'waiting' && flow?.kind === 'browser' && (
        <>
          <p>{t('gitlab.browser.instructions')}</p>
          <button type="button" className={`${buttonClass} self-center`} onClick={() => void window.api.gitlab.openVerification(flow.flowId)}>
            {t('gitlab.browser.reopen')}
          </button>
          <p className="text-center text-[12px] text-zinc-500">{t('gitlab.device.waiting')}</p>
        </>
      )}
      {phase === 'expired' && <p className="text-amber-700">{t('gitlab.device.expired')}</p>}
      {phase === 'denied' && <p className="text-amber-700">{t('gitlab.device.denied')}</p>}
      {error && <GitLabErrorBox error={error} />}
      <div className="flex justify-between">
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            stop()
            onDone()
          }}
        >
          {t('common.cancel')}
        </button>
        {(phase === 'expired' || phase === 'denied' || phase === 'error') && (
          <button type="button" className={buttonClass} onClick={() => void start()}>
            {t('gitlab.device.retry')}
          </button>
        )}
      </div>
    </div>
  )
}
