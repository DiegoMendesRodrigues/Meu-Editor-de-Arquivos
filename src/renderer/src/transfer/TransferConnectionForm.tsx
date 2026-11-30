// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Cadastro e edição de uma conexão. A senha e a frase secreta digitadas vão direto para o cofre do Main
 * (nunca voltam para a tela: o formulário só mostra que existe uma guardada). A chave privada é escolhida
 * num diálogo nativo e lida só pelo Main. A identidade do servidor (chave SSH, certificado aceito) aparece
 * para conferência e só pode ser esquecida (com confirmação nativa).
 */
import { useId, useState } from 'react'
import { AlertTriangle, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react'
import { defaultPort, TRANSFER_LIMITS, type TransferConnectionProfile, type TransferProfileInput, type TransferProtocol, type TransferTlsMode } from '@shared/transfer'
import { useT } from '@/i18n'
import { useTransfer } from '@/store/transfer'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { TransferErrorBox } from './common'

type Mode = 'ftp' | 'ftps-explicit' | 'ftps-implicit' | 'sftp'
const modeOf = (p?: TransferConnectionProfile): Mode => (!p ? 'sftp' : p.protocol === 'ftps' ? (p.tlsMode === 'implicit' ? 'ftps-implicit' : 'ftps-explicit') : p.protocol)
const protocolOf = (m: Mode): { protocol: TransferProtocol; tlsMode?: TransferTlsMode } =>
  m === 'ftps-explicit' ? { protocol: 'ftps', tlsMode: 'explicit' } : m === 'ftps-implicit' ? { protocol: 'ftps', tlsMode: 'implicit' } : { protocol: m }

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

export function TransferConnectionForm({ profile, onDone }: { profile?: TransferConnectionProfile; onDone: (saved: TransferConnectionProfile | null) => void }) {
  const t = useT()
  const persistent = useTransfer((s) => s.info?.secretsPersistent ?? true)
  const [current, setCurrent] = useState<TransferConnectionProfile | undefined>(profile)
  const [mode, setMode] = useState<Mode>(modeOf(profile))
  const [name, setName] = useState(profile?.name ?? '')
  const [host, setHost] = useState(profile?.host ?? '')
  const [port, setPort] = useState(String(profile?.port ?? defaultPort('sftp')))
  const [username, setUsername] = useState(profile?.username ?? '')
  const [auth, setAuth] = useState(profile?.authentication ?? 'password')
  const [password, setPassword] = useState('')
  const [passphrase, setPassphrase] = useState('')
  const [remember, setRemember] = useState(persistent && !(profile?.secrets.sessionOnly ?? false))
  const [remoteDirectory, setRemoteDirectory] = useState(profile?.remoteDirectory ?? '')
  const [localDirectory, setLocalDirectory] = useState(profile?.localDirectory)
  const [timeout, setTimeoutSec] = useState(String(Math.round((profile?.timeoutMs ?? 20_000) / 1000)))
  const [concurrent, setConcurrent] = useState(String(profile?.maxConcurrentTransfers ?? 1))
  const [publishOnSave, setPublishOnSave] = useState(!!profile?.publishOnSave)
  const [message, setMessage] = useState<'saved' | 'tested' | null>(null)
  const busy = useTransfer((s) => s.busy)
  const error = useTransfer((s) => s.error)
  const st = useTransfer.getState

  const changeMode = (next: Mode): void => {
    const before = protocolOf(mode)
    const after = protocolOf(next)
    // A porta segue o protocolo enquanto o usuário não a mudou.
    if (Number(port) === defaultPort(before.protocol, before.tlsMode)) setPort(String(defaultPort(after.protocol, after.tlsMode)))
    if (after.protocol !== 'sftp') setAuth('password')
    setMode(next)
  }

  const input = (): TransferProfileInput => ({
    ...(current ? { id: current.id } : {}),
    name: name.trim(),
    ...protocolOf(mode),
    host: host.trim(),
    port: Number(port),
    username,
    authentication: auth,
    remoteDirectory: remoteDirectory.trim(),
    ...(localDirectory ? { localDirectory } : {}),
    timeoutMs: Math.max(1, Math.min(600, Number(timeout) || 20)) * 1000,
    maxConcurrentTransfers: Math.max(1, Math.min(TRANSFER_LIMITS.maxConcurrentPerConnection, Number(concurrent) || 1)),
    ...(publishOnSave ? { publishOnSave: true } : {})
  })

  const valid = name.trim() && host.trim() && username && Number(port) >= 1 && Number(port) <= 65535

  /** Salva o perfil e os segredos digitados (os campos de senha são limpos em seguida). */
  const persist = async (): Promise<TransferConnectionProfile | null> => {
    const saved = await st().run('save', () => window.api.transfer.saveConnection(input()))
    if (!saved) return null
    if (password || passphrase) {
      const info = await st().run('credentials', () =>
        window.api.transfer.setCredentials({ connectionId: saved.id, ...(password && auth === 'password' ? { password } : {}), ...(passphrase && auth === 'private-key' ? { passphrase } : {}), remember })
      )
      if (!info) return null
      saved.secrets = info
      setPassword('')
      setPassphrase('')
    }
    setCurrent(saved)
    return saved
  }

  const save = async (): Promise<void> => {
    const saved = await persist()
    if (saved) {
      await st().load()
      onDone(saved)
    }
  }

  const test = async (): Promise<void> => {
    setMessage(null)
    const saved = await persist()
    if (!saved) return
    const res = await st().run('test', () => window.api.transfer.testConnection(saved.id), { connectionId: saved.id })
    if (res !== null) setMessage('tested')
    await st().load()
    const fresh = useTransfer.getState().connections.find((c) => c.id === saved.id)
    if (fresh) setCurrent(fresh)
  }

  const pickKey = async (): Promise<void> => {
    const saved = current ?? (await persist())
    if (!saved) return
    const info = await st().run('key', () => window.api.transfer.pickPrivateKey(saved.id, remember))
    if (info) setCurrent({ ...saved, secrets: info })
  }

  const forget = async (): Promise<void> => {
    if (!current) return
    const res = await st().run('forget', () => window.api.transfer.forgetServerIdentity(current.id))
    if (res) setCurrent(res)
  }

  const pickLocal = async (): Promise<void> => {
    const folder = await st().run('pickLocal', () => window.api.transfer.pickLocalFolder())
    if (folder) setLocalDirectory(folder.path)
  }

  const secrets = current?.secrets
  const identity = current?.sshHostKeyFingerprint ?? current?.tlsPinnedFingerprint

  return (
    <form
      data-testid="transfer-form"
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('transfer.form.name')}>{(id) => <input id={id} className={fieldClass} value={name} maxLength={TRANSFER_LIMITS.profileName} onChange={(e) => setName(e.target.value)} required />}</Field>
        <Field label={t('transfer.form.protocol')}>
          {(id) => (
            <select id={id} className={fieldClass} value={mode} onChange={(e) => changeMode(e.target.value as Mode)}>
              <option value="sftp">{t('transfer.protocol.sftp')}</option>
              <option value="ftps-explicit">{t('transfer.protocol.ftpsExplicit')}</option>
              <option value="ftps-implicit">{t('transfer.protocol.ftpsImplicit')}</option>
              <option value="ftp">{t('transfer.protocol.ftp')}</option>
            </select>
          )}
        </Field>
      </div>
      {mode === 'ftp' && (
        <p role="note" data-testid="transfer-ftp-warning" className="flex items-start gap-1.5 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[12px] text-amber-900">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {t('transfer.security.plainFtp')}
        </p>
      )}
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <Field label={t('transfer.form.host')}>{(id) => <input id={id} className={fieldClass} value={host} maxLength={TRANSFER_LIMITS.host} onChange={(e) => setHost(e.target.value)} required placeholder="ftp.example.com" />}</Field>
        <Field label={t('transfer.form.port')}>{(id) => <input id={id} className={fieldClass} type="number" min={1} max={65535} value={port} onChange={(e) => setPort(e.target.value)} />}</Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('transfer.form.username')}>{(id) => <input id={id} className={fieldClass} value={username} autoComplete="off" maxLength={TRANSFER_LIMITS.username} onChange={(e) => setUsername(e.target.value)} required />}</Field>
        <Field label={t('transfer.form.auth')}>
          {(id) => (
            <select id={id} className={fieldClass} value={auth} disabled={mode !== 'sftp'} onChange={(e) => setAuth(e.target.value as typeof auth)}>
              <option value="password">{t('transfer.auth.password')}</option>
              <option value="private-key">{t('transfer.auth.privateKey')}</option>
            </select>
          )}
        </Field>
      </div>
      {auth === 'password' ? (
        <Field label={t('transfer.form.password')} hint={secrets?.password ? t('transfer.form.passwordStored') : undefined}>
          {(id) => <input id={id} className={fieldClass} type="password" autoComplete="new-password" value={password} maxLength={TRANSFER_LIMITS.password} onChange={(e) => setPassword(e.target.value)} placeholder={secrets?.password ? '••••••••' : ''} />}
        </Field>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-zinc-600">{t('transfer.form.privateKey')}</span>
            <button type="button" className={`${buttonClass} flex items-center gap-1.5`} onClick={() => void pickKey()} disabled={!valid}>
              <KeyRound size={14} /> {secrets?.privateKey ? t('transfer.form.keyStoredReplace') : t('transfer.form.pickKey')}
            </button>
          </div>
          <Field label={t('transfer.form.passphrase')} hint={secrets?.passphrase ? t('transfer.form.passwordStored') : undefined}>
            {(id) => <input id={id} className={fieldClass} type="password" autoComplete="new-password" value={passphrase} maxLength={TRANSFER_LIMITS.password} onChange={(e) => setPassphrase(e.target.value)} />}
          </Field>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={remember} disabled={!persistent} onChange={(e) => setRemember(e.target.checked)} />
        {t('transfer.form.remember')}
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={publishOnSave} onChange={(e) => setPublishOnSave(e.target.checked)} />
        {t('transfer.form.publishOnSave')}
      </label>
      {!persistent && <p className="text-[12px] text-amber-800">{t('transfer.security.noVault')}</p>}
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('transfer.form.remoteDirectory')} hint={t('transfer.form.remoteDirectoryHint')}>
          {(id) => <input id={id} className={fieldClass} value={remoteDirectory} placeholder="/" onChange={(e) => setRemoteDirectory(e.target.value)} />}
        </Field>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-zinc-600">{t('transfer.form.localDirectory')}</span>
          <div className="flex gap-1">
            <span className={`${fieldClass} truncate text-zinc-500`} title={localDirectory}>
              {localDirectory ?? '—'}
            </span>
            <button type="button" className={buttonClass} onClick={() => void pickLocal()}>
              {t('transfer.form.choose')}
            </button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label={t('transfer.form.timeout')}>{(id) => <input id={id} className={fieldClass} type="number" min={1} max={600} value={timeout} onChange={(e) => setTimeoutSec(e.target.value)} />}</Field>
        <Field label={t('transfer.form.concurrent')}>
          {(id) => (
            <select id={id} className={fieldClass} value={concurrent} onChange={(e) => setConcurrent(e.target.value)}>
              {Array.from({ length: TRANSFER_LIMITS.maxConcurrentPerConnection }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          )}
        </Field>
        {mode !== 'sftp' && (
          <label className="flex items-end gap-2 pb-1 text-sm text-zinc-500" title={t('transfer.form.passiveHint')}>
            <input type="checkbox" checked disabled /> {t('transfer.form.passive')}
          </label>
        )}
      </div>
      {identity && (
        <div data-testid="transfer-identity" className="flex items-center gap-2 rounded border border-border px-2 py-1 text-[12px]">
          <ShieldCheck size={14} className="shrink-0 text-emerald-700" />
          <span className="min-w-0 flex-1">
            {current?.sshHostKeyFingerprint ? t('transfer.form.trustedKey') : t('transfer.form.trustedCert')}
            <code className="block truncate font-mono text-[11px]" title={identity}>
              {identity}
            </code>
          </span>
          <button type="button" className={buttonClass} onClick={() => void forget()}>
            {t('transfer.form.forgetIdentity')}
          </button>
        </div>
      )}
      {error && <TransferErrorBox error={error} onClose={() => st().setError(null)} />}
      {message === 'tested' && (
        <p role="status" data-testid="transfer-test-ok" className="flex items-center gap-1 text-[12px] text-emerald-700">
          <CheckCircle2 size={14} /> {t('transfer.form.testOk')}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className={buttonClass} onClick={() => onDone(null)}>
          {t('common.cancel')}
        </button>
        <button type="button" className={buttonClass} disabled={!valid || !!busy} onClick={() => void test()}>
          {busy === 'test' ? t('transfer.form.testing') : t('transfer.form.test')}
        </button>
        <button type="submit" className={primaryButtonClass} disabled={!valid || !!busy}>
          {t('common.save')}
        </button>
      </div>
    </form>
  )
}
