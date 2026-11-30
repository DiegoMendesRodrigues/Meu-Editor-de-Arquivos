// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Janelas do console SSH/Telnet: conexões (lista e formulário), configurações (Telnet, registros locais e servidores
 * conhecidos) e pedido de senha/frase secreta. Senhas digitadas vão direto para o Main; o formulário só mostra se
 * já existe uma guardada. A chave privada é escolhida num diálogo nativo e lida só pelo Main.
 */
import { useEffect, useId, useState } from 'react'
import { AlertTriangle, FolderOpen, KeyRound, LockOpen, Pencil, Plug, Plus, Trash2 } from 'lucide-react'
import { DEFAULT_REMOTE_SETTINGS, REMOTE_LIMITS, REMOTE_TERMS, type RemoteAuth, type RemoteProfile, type RemoteProfileInput, type RemoteProtocol, type RemoteProxyType, type RemoteTerm } from '@shared/remote'
import { useT } from '@/i18n'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { connectProfile, openLogsFolder, submitCredentials } from './actions'
import { remoteErrorKey, useRemote, type RemoteCredentialPrompt } from './store'

function Field({ label, children, hint }: { label: string; children: (id: string) => React.ReactNode; hint?: React.ReactNode }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="text-xs font-medium text-zinc-600">
        {label}
      </label>
      {children(id)}
      {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
    </div>
  )
}

function ErrorLine() {
  const t = useT()
  const error = useRemote((s) => s.error)
  if (!error) return null
  return (
    <p role="alert" data-testid="remote-dialog-error" data-code={error.code} className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[12px] text-red-800">
      {t(remoteErrorKey(error.code))}
    </p>
  )
}

const defaultPortOf = (protocol: RemoteProtocol): number => (protocol === 'ssh' ? 22 : 23)

/** Cadastro e edição de um perfil. */
function ProfileForm({ profile, onDone }: { profile?: RemoteProfile; onDone: (saved: RemoteProfile | null) => void }) {
  const t = useT()
  const st = useRemote.getState
  const persistent = useRemote((s) => s.info?.persistentSecrets ?? true)
  const telnetEnabled = useRemote((s) => s.settings?.telnetEnabled ?? false)
  const [current, setCurrent] = useState(profile)
  const [name, setName] = useState(profile?.name ?? '')
  const [protocol, setProtocol] = useState<RemoteProtocol>(profile?.protocol ?? 'ssh')
  const [host, setHost] = useState(profile?.host ?? '')
  const [port, setPort] = useState(String(profile?.port ?? 22))
  const [username, setUsername] = useState(profile?.username ?? '')
  const [auth, setAuth] = useState<RemoteAuth>(profile?.authentication ?? 'password')
  const [password, setPassword] = useState('')
  const [passphrase, setPassphrase] = useState('')
  const [remember, setRemember] = useState(persistent && !(profile?.secrets.sessionOnly ?? false))
  const [proxyType, setProxyType] = useState<RemoteProxyType>(profile?.proxy.type ?? 'none')
  const [proxyHost, setProxyHost] = useState(profile?.proxy.host ?? '')
  const [proxyPort, setProxyPort] = useState(String(profile?.proxy.port || 1080))
  const [proxyUser, setProxyUser] = useState(profile?.proxy.username ?? '')
  const [proxyPassword, setProxyPassword] = useState('')
  const [term, setTerm] = useState<RemoteTerm>(profile?.term ?? 'xterm-256color')
  const [timeout, setTimeoutSec] = useState(String(Math.round((profile?.timeoutMs ?? 20_000) / 1000)))
  const [keepalive, setKeepalive] = useState(String(profile?.keepaliveSec ?? 30))
  const [log, setLog] = useState(profile?.log ?? 'off')
  const [notes, setNotes] = useState(profile?.notes ?? '')

  const changeProtocol = (next: RemoteProtocol): void => {
    if (Number(port) === defaultPortOf(protocol)) setPort(String(defaultPortOf(next)))
    setProtocol(next)
  }

  const input = (): RemoteProfileInput => ({
    ...(current ? { id: current.id } : {}),
    name: name.trim(),
    protocol,
    host: host.trim(),
    port: Number(port),
    username: protocol === 'ssh' ? username.trim() : '',
    authentication: protocol === 'ssh' ? auth : 'password',
    proxy: proxyType === 'none' ? { type: 'none', host: '', port: 0, username: '' } : { type: proxyType, host: proxyHost.trim(), port: Number(proxyPort), username: proxyUser.trim() },
    term,
    timeoutMs: Math.max(1, Math.min(120, Number(timeout) || 20)) * 1000,
    keepaliveSec: Math.max(0, Math.min(3600, Number(keepalive) || 0)),
    log: log as RemoteProfileInput['log'],
    notes
  })

  const valid = name.trim() && host.trim() && Number(port) >= 1 && Number(port) <= 65535 && (protocol === 'telnet' || username.trim())

  const persist = async (): Promise<RemoteProfile | null> => {
    const saved = await st().run(() => window.api.remote.saveProfile(input()))
    if (!saved) return null
    const secrets = {
      ...(protocol === 'ssh' && auth === 'password' && password ? { password } : {}),
      ...(protocol === 'ssh' && auth === 'private-key' && passphrase ? { passphrase } : {}),
      ...(proxyType !== 'none' && proxyPassword ? { proxyPassword } : {})
    }
    if (Object.keys(secrets).length) {
      const info = await st().run(() => window.api.remote.setSecrets({ profileId: saved.id, ...secrets, remember }))
      if (!info) return null
      saved.secrets = info
      setPassword('')
      setPassphrase('')
      setProxyPassword('')
    }
    setCurrent(saved)
    return saved
  }

  const pickKey = async (): Promise<void> => {
    const saved = current ?? (await persist())
    if (!saved) return
    const info = await st().run(() => window.api.remote.pickPrivateKey(saved.id, remember))
    if (info) setCurrent({ ...saved, secrets: info })
  }

  const secrets = current?.secrets
  return (
    <form
      data-testid="remote-form"
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        void persist().then(async (saved) => {
          if (!saved) return
          await st().load()
          onDone(saved)
        })
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('remote.form.name')}>{(id) => <input id={id} className={fieldClass} value={name} maxLength={REMOTE_LIMITS.profileName} onChange={(e) => setName(e.target.value)} required />}</Field>
        <Field label={t('remote.form.protocol')}>
          {(id) => (
            <select id={id} className={fieldClass} value={protocol} onChange={(e) => changeProtocol(e.target.value as RemoteProtocol)}>
              <option value="ssh">SSH</option>
              <option value="telnet">{t('remote.protocol.telnet')}</option>
            </select>
          )}
        </Field>
      </div>
      {protocol === 'telnet' && (
        <p role="note" data-testid="remote-telnet-warning" className="flex items-start gap-1.5 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[12px] text-amber-900">
          <LockOpen size={14} className="mt-0.5 shrink-0" /> {t('remote.telnetWarning')}
          {!telnetEnabled && <> {t('remote.telnetDisabledHint')}</>}
        </p>
      )}
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <Field label={t('remote.form.host')}>{(id) => <input id={id} className={fieldClass} value={host} maxLength={REMOTE_LIMITS.host} onChange={(e) => setHost(e.target.value)} required placeholder="servidor.exemplo.com" />}</Field>
        <Field label={t('remote.form.port')}>{(id) => <input id={id} className={fieldClass} type="number" min={1} max={65535} value={port} onChange={(e) => setPort(e.target.value)} />}</Field>
      </div>
      {protocol === 'ssh' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('remote.form.username')}>{(id) => <input id={id} className={fieldClass} value={username} autoComplete="off" maxLength={REMOTE_LIMITS.username} onChange={(e) => setUsername(e.target.value)} required />}</Field>
            <Field label={t('remote.form.auth')}>
              {(id) => (
                <select id={id} className={fieldClass} value={auth} onChange={(e) => setAuth(e.target.value as RemoteAuth)}>
                  <option value="password">{t('remote.auth.password')}</option>
                  <option value="private-key">{t('remote.auth.privateKey')}</option>
                  <option value="agent">{t('remote.auth.agent')}</option>
                </select>
              )}
            </Field>
          </div>
          {auth === 'password' && (
            <Field label={t('remote.form.password')} hint={secrets?.password ? t('remote.form.stored') : t('remote.form.askOnConnect')}>
              {(id) => <input id={id} className={fieldClass} type="password" autoComplete="new-password" value={password} maxLength={REMOTE_LIMITS.secret} onChange={(e) => setPassword(e.target.value)} placeholder={secrets?.password ? '••••••••' : ''} />}
            </Field>
          )}
          {auth === 'private-key' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-medium text-zinc-600">{t('remote.form.privateKey')}</span>
                <button type="button" className={`${buttonClass} flex items-center gap-1.5`} onClick={() => void pickKey()} disabled={!valid}>
                  <KeyRound size={14} /> {secrets?.privateKey ? t('remote.form.keyReplace') : t('remote.form.pickKey')}
                </button>
              </div>
              <Field label={t('remote.form.passphrase')} hint={secrets?.passphrase ? t('remote.form.stored') : undefined}>
                {(id) => <input id={id} className={fieldClass} type="password" autoComplete="new-password" value={passphrase} maxLength={REMOTE_LIMITS.secret} onChange={(e) => setPassphrase(e.target.value)} />}
              </Field>
            </div>
          )}
          {auth === 'agent' && <p className="text-[12px] text-zinc-500">{t('remote.form.agentHint')}</p>}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remember} disabled={!persistent} onChange={(e) => setRemember(e.target.checked)} />
            {t('remote.form.remember')}
          </label>
        </>
      )}
      <details className="rounded border border-border px-2 py-1">
        <summary className="cursor-pointer text-sm">{t('remote.form.advanced')}</summary>
        <div className="mt-2 flex flex-col gap-3">
          <div className="grid grid-cols-[10rem_1fr_6rem] gap-3">
            <Field label={t('remote.form.proxy')}>
              {(id) => (
                <select id={id} className={fieldClass} value={proxyType} onChange={(e) => setProxyType(e.target.value as RemoteProxyType)}>
                  <option value="none">{t('remote.proxy.none')}</option>
                  <option value="http">HTTP (CONNECT)</option>
                  <option value="socks4">SOCKS4/4a</option>
                  <option value="socks5">SOCKS5</option>
                </select>
              )}
            </Field>
            {proxyType !== 'none' && (
              <>
                <Field label={t('remote.form.proxyHost')}>{(id) => <input id={id} className={fieldClass} value={proxyHost} maxLength={REMOTE_LIMITS.host} onChange={(e) => setProxyHost(e.target.value)} />}</Field>
                <Field label={t('remote.form.port')}>{(id) => <input id={id} className={fieldClass} type="number" min={1} max={65535} value={proxyPort} onChange={(e) => setProxyPort(e.target.value)} />}</Field>
              </>
            )}
          </div>
          {proxyType !== 'none' && (
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('remote.form.proxyUser')}>{(id) => <input id={id} className={fieldClass} value={proxyUser} autoComplete="off" onChange={(e) => setProxyUser(e.target.value)} />}</Field>
              {proxyType !== 'socks4' && (
                <Field label={t('remote.form.proxyPassword')} hint={secrets?.proxyPassword ? t('remote.form.stored') : undefined}>
                  {(id) => <input id={id} className={fieldClass} type="password" autoComplete="new-password" value={proxyPassword} maxLength={REMOTE_LIMITS.secret} onChange={(e) => setProxyPassword(e.target.value)} />}
                </Field>
              )}
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('remote.form.term')}>
              {(id) => (
                <select id={id} className={fieldClass} value={term} onChange={(e) => setTerm(e.target.value as RemoteTerm)}>
                  {REMOTE_TERMS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={t('remote.form.timeout')}>{(id) => <input id={id} className={fieldClass} type="number" min={1} max={120} value={timeout} onChange={(e) => setTimeoutSec(e.target.value)} />}</Field>
            <Field label={t('remote.form.keepalive')}>{(id) => <input id={id} className={fieldClass} type="number" min={0} max={3600} value={keepalive} onChange={(e) => setKeepalive(e.target.value)} />}</Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={log === 'output'} onChange={(e) => setLog(e.target.checked ? 'output' : 'off')} />
            {t('remote.form.log')}
          </label>
          <Field label={t('remote.form.notes')}>{(id) => <textarea id={id} className={`${fieldClass} h-16`} value={notes} maxLength={REMOTE_LIMITS.notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
        </div>
      </details>
      <ErrorLine />
      <div className="flex justify-end gap-2">
        <button type="button" className={buttonClass} onClick={() => onDone(null)}>
          {t('common.cancel')}
        </button>
        <button type="submit" className={primaryButtonClass} disabled={!valid}>
          {t('remote.form.save')}
        </button>
      </div>
    </form>
  )
}

function ConnectionsDialog({ editId }: { editId?: string | 'new' }) {
  const t = useT()
  const profiles = useRemote((s) => s.profiles)
  const [editing, setEditing] = useState<string | 'new' | null>(editId ?? (profiles.length ? null : 'new'))
  const close = (): void => useRemote.getState().setDialog(null)
  const profile = editing && editing !== 'new' ? profiles.find((p) => p.id === editing) : undefined

  const remove = async (id: string): Promise<void> => {
    const removed = await useRemote.getState().run(() => window.api.remote.deleteProfile(id))
    if (removed) await useRemote.getState().load()
  }

  return (
    <Modal title={t('remote.connections.title')} onClose={close}>
      {editing ? (
        <ProfileForm key={editing} profile={profile} onDone={() => setEditing(null)} />
      ) : (
        <div className="flex flex-col gap-2" data-testid="remote-connections">
          {profiles.length === 0 && <p className="text-[13px] text-zinc-500">{t('remote.empty')}</p>}
          <ul className="flex flex-col gap-1">
            {profiles.map((p) => (
              <li key={p.id} className="flex items-center gap-2 rounded border border-border px-2 py-1 text-[13px]">
                {p.protocol === 'telnet' && <LockOpen size={14} className="text-amber-600" aria-label={t('remote.unencrypted')} />}
                <span className="min-w-0 flex-1 truncate">
                  <strong>{p.name}</strong>{' '}
                  <span className="text-zinc-500">
                    {p.protocol.toUpperCase()} · {p.username ? `${p.username}@` : ''}
                    {p.host}:{p.port}
                    {p.proxy.type !== 'none' ? ` · ${t('remote.viaProxy', { type: p.proxy.type.toUpperCase() })}` : ''}
                  </span>
                </span>
                <button
                  type="button"
                  className={`${primaryButtonClass} flex items-center gap-1`}
                  onClick={() => {
                    close()
                    void connectProfile(p.id)
                  }}
                >
                  <Plug size={13} /> {t('remote.connect')}
                </button>
                <button type="button" className={buttonClass} aria-label={t('remote.edit', { name: p.name })} title={t('remote.edit', { name: p.name })} onClick={() => setEditing(p.id)}>
                  <Pencil size={13} />
                </button>
                <button type="button" className={buttonClass} aria-label={t('remote.delete', { name: p.name })} title={t('remote.delete', { name: p.name })} onClick={() => void remove(p.id)}>
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>
          <ErrorLine />
          <div>
            <button type="button" className={`${buttonClass} flex items-center gap-1`} onClick={() => setEditing('new')}>
              <Plus size={14} /> {t('remote.newConnection')}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function SettingsDialog() {
  const t = useT()
  const settings = useRemote((s) => s.settings) ?? DEFAULT_REMOTE_SETTINGS
  const knownHosts = useRemote((s) => s.knownHosts)
  const logsDir = useRemote((s) => s.info?.logsDirectory ?? '')
  const st = useRemote.getState
  const [retention, setRetention] = useState(String(settings.logRetentionDays))
  const [maxMb, setMaxMb] = useState(String(settings.logMaxMb))

  const save = async (patch: Partial<typeof settings>): Promise<void> => {
    const next = await st().run(() => window.api.remote.setSettings({ ...settings, ...patch }))
    if (next) useRemote.setState({ settings: next })
  }

  const forget = async (hostPort: string): Promise<void> => {
    const done = await st().run(() => window.api.remote.forgetKnownHost(hostPort))
    if (done) await st().loadKnownHosts()
  }

  return (
    <Modal title={t('remote.settings.title')} onClose={() => st().setDialog(null)}>
      <div className="flex flex-col gap-4 text-[13px]" data-testid="remote-settings">
        <section className="flex flex-col gap-1">
          <h3 className="font-semibold">{t('remote.protocol.telnet')}</h3>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={settings.telnetEnabled} onChange={(e) => void save({ telnetEnabled: e.target.checked })} />
            {t('remote.settings.telnet')}
          </label>
          <p className="flex items-start gap-1.5 text-[12px] text-amber-800">
            <AlertTriangle size={13} className="mt-0.5 shrink-0" /> {t('remote.telnetWarning')}
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold">{t('remote.settings.logs')}</h3>
          <p className="text-[12px] text-zinc-500">{t('remote.settings.logsHint')}</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('remote.settings.retention')}>
              {(id) => <input id={id} className={fieldClass} type="number" min={1} max={REMOTE_LIMITS.logRetentionDays} value={retention} onChange={(e) => setRetention(e.target.value)} onBlur={() => void save({ logRetentionDays: Math.max(1, Math.min(REMOTE_LIMITS.logRetentionDays, Number(retention) || 30)) })} />}
            </Field>
            <Field label={t('remote.settings.maxMb')}>
              {(id) => <input id={id} className={fieldClass} type="number" min={1} max={REMOTE_LIMITS.logMaxMb} value={maxMb} onChange={(e) => setMaxMb(e.target.value)} onBlur={() => void save({ logMaxMb: Math.max(1, Math.min(REMOTE_LIMITS.logMaxMb, Number(maxMb) || 50)) })} />}
            </Field>
          </div>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate text-[11px] text-zinc-500" title={logsDir}>
              {logsDir}
            </code>
            <button type="button" className={`${buttonClass} flex items-center gap-1`} onClick={() => void openLogsFolder()}>
              <FolderOpen size={13} /> {t('remote.settings.openLogs')}
            </button>
          </div>
        </section>
        <section className="flex flex-col gap-1">
          <h3 className="font-semibold">{t('remote.settings.knownHosts')}</h3>
          {knownHosts.length === 0 ? (
            <p className="text-[12px] text-zinc-500">{t('remote.settings.noKnownHosts')}</p>
          ) : (
            <ul className="flex flex-col gap-1" data-testid="remote-known-hosts">
              {knownHosts.map((h) => (
                <li key={h.hostPort} className="flex items-center gap-2 rounded border border-border px-2 py-1">
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{h.hostPort}</span> <span className="text-zinc-500">{h.algorithm}</span>
                    <code className="block truncate text-[11px] text-zinc-500">{h.fingerprint}</code>
                  </span>
                  <button type="button" className={buttonClass} onClick={() => void forget(h.hostPort)}>
                    {t('remote.settings.forget')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <ErrorLine />
      </div>
    </Modal>
  )
}

function CredentialsDialog({ prompt }: { prompt: RemoteCredentialPrompt }) {
  const t = useT()
  const persistent = useRemote((s) => s.info?.persistentSecrets ?? true)
  const profile = useRemote((s) => s.profiles.find((p) => p.id === prompt.profileId))
  const [secret, setSecret] = useState('')
  const [remember, setRemember] = useState(false)
  const id = useId()
  useEffect(() => {
    if (!profile) void useRemote.getState().load()
  }, [profile])
  return (
    <Modal title={t(prompt.kind === 'password' ? 'remote.credentials.password' : 'remote.credentials.passphrase')} onClose={() => useRemote.getState().setDialog(null)} size="sm">
      <form
        className="flex flex-col gap-3"
        data-testid="remote-credentials"
        onSubmit={(e) => {
          e.preventDefault()
          void submitCredentials(prompt, secret, remember)
        }}
      >
        {profile && (
          <p className="text-[13px]">
            {profile.username}@{profile.host}:{profile.port}
          </p>
        )}
        <label htmlFor={id} className="sr-only">
          {t(prompt.kind === 'password' ? 'remote.form.password' : 'remote.form.passphrase')}
        </label>
        <input id={id} autoFocus className={fieldClass} type="password" autoComplete="off" value={secret} maxLength={REMOTE_LIMITS.secret} onChange={(e) => setSecret(e.target.value)} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={remember} disabled={!persistent} onChange={(e) => setRemember(e.target.checked)} />
          {t('remote.form.remember')}
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={() => useRemote.getState().setDialog(null)}>
            {t('common.cancel')}
          </button>
          <button type="submit" className={primaryButtonClass} disabled={!secret}>
            {t('remote.connect')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function RemoteDialogs() {
  const dialog = useRemote((s) => s.dialog)
  if (!dialog) return null
  if (dialog.kind === 'connections') return <ConnectionsDialog editId={dialog.editId} />
  if (dialog.kind === 'settings') return <SettingsDialog />
  return <CredentialsDialog prompt={dialog.prompt} />
}
