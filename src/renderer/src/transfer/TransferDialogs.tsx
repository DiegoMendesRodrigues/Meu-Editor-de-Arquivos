// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Janelas da Transferência de Arquivos: gerenciador (local | remoto e fila), lista de conexões, cadastro,
 * configurações, pedido de senha, escolha do destino para enviar o documento e conflito ao publicar.
 */
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Pencil, Plug, PlugZap, Plus, Trash2 } from 'lucide-react'
import { TRANSFER_LIMITS, type TransferSettings } from '@shared/transfer'
import { useT } from '@/i18n'
import { useTransfer } from '@/store/transfer'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { TransferConnectionForm } from './TransferConnectionForm'
import { TransferLocalExplorer } from './TransferLocalExplorer'
import { TransferRemoteExplorer } from './TransferRemoteExplorer'
import { TransferQueue } from './TransferQueue'
import { StatusDot, TransferErrorBox } from './common'
import { compareWithRemote, connect, disconnect, publishCurrent, refreshFromServer, remoteDirOf, uploadPathTo } from './actions'

const st = useTransfer.getState

function ConnectionPicker({ value, onChange }: { value: string | null; onChange: (id: string) => void }) {
  const t = useT()
  const connections = useTransfer((s) => s.connections)
  return (
    <select aria-label={t('transfer.manager.connection')} className={`${fieldClass} w-56`} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
      {connections.length === 0 && <option value="">{t('transfer.connections.empty')}</option>}
      {connections.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  )
}

function ConnectButton({ id }: { id: string }) {
  const t = useT()
  const state = useTransfer((s) => s.statuses[id]?.state ?? 'disconnected')
  const busy = useTransfer((s) => s.busy === 'connect')
  return state === 'connected' ? (
    <button type="button" className={`${buttonClass} flex items-center gap-1`} onClick={() => void disconnect(id)}>
      <Plug size={14} /> {t('transfer.action.disconnect')}
    </button>
  ) : (
    <button type="button" className={`${primaryButtonClass} flex items-center gap-1`} disabled={busy || state === 'connecting'} onClick={() => void connect(id)}>
      <PlugZap size={14} /> {t('transfer.action.connect')}
    </button>
  )
}

function ManagerDialog({ onClose }: { onClose: () => void }) {
  const t = useT()
  const activeId = useTransfer((s) => s.activeId)
  const state = useTransfer((s) => (activeId ? s.statuses[activeId]?.state : undefined))
  const browser = useTransfer((s) => (activeId ? s.browsers[activeId] : undefined))
  const error = useTransfer((s) => s.error)
  const [local, setLocal] = useState<string[]>([])
  const [remote, setRemote] = useState<string[]>([])
  const [localDir, setLocalDir] = useState<string | null>(null)
  const connected = state === 'connected'

  const send = async (): Promise<void> => {
    if (!activeId || !local.length) return
    const ids = await st().run('upload', () => window.api.transfer.upload({ connectionId: activeId, localPaths: local, remoteDirectory: remoteDirOf(activeId) }), { connectionId: activeId })
    if (ids) {
      st().setLastUsed(activeId)
      setLocal([])
    }
  }
  const receive = async (): Promise<void> => {
    if (!activeId || !remote.length || !localDir) return
    const items = (browser?.entries ?? []).filter((e) => remote.includes(e.path) && (e.type === 'file' || e.type === 'directory'))
    if (!items.length) return
    const ids = await st().run('download', () => window.api.transfer.download({ connectionId: activeId, remote: items.map((e) => ({ path: e.path, type: e.type as 'file' | 'directory' })), localDirectory: localDir }), { connectionId: activeId })
    if (ids) setRemote([])
  }

  return (
    <Modal title={t('transfer.manager.title')} onClose={onClose} size="xl">
      <div data-testid="transfer-manager" className="flex h-full min-h-0 flex-col gap-2">
        <div className="flex items-center gap-2">
          <ConnectionPicker value={activeId} onChange={(id) => st().setActive(id)} />
          {activeId && <StatusDot state={state ?? 'disconnected'} />}
          {activeId && <ConnectButton id={activeId} />}
          <span className="flex-1" />
          <button type="button" className={buttonClass} onClick={() => st().show('connections')}>
            {t('menu.transfer.connections')}
          </button>
        </div>
        {error && <TransferErrorBox error={error} onClose={() => st().setError(null)} />}
        <div className="grid min-h-0 flex-1 grid-cols-[1fr_auto_1fr] gap-2">
          <div className="flex min-h-0 flex-col rounded border border-border">
            <h3 className="border-b border-border px-2 py-1 text-[12px] font-semibold text-zinc-600">{t('transfer.manager.local')}</h3>
            <TransferLocalExplorer selected={local} onSelect={setLocal} onFolder={setLocalDir} />
          </div>
          <div className="flex flex-col justify-center gap-2">
            <button type="button" className={`${buttonClass} flex items-center gap-1`} disabled={!connected || !local.length} onClick={() => void send()}>
              {t('transfer.manager.send')} <ArrowRight size={14} />
            </button>
            <button type="button" className={`${buttonClass} flex items-center gap-1`} disabled={!connected || !remote.length || !localDir} onClick={() => void receive()}>
              <ArrowLeft size={14} /> {t('transfer.manager.receive')}
            </button>
          </div>
          <div className="flex min-h-0 flex-col rounded border border-border">
            <h3 className="border-b border-border px-2 py-1 text-[12px] font-semibold text-zinc-600">{t('transfer.manager.remote')}</h3>
            {activeId && connected ? (
              <TransferRemoteExplorer connectionId={activeId} selected={remote} onSelect={setRemote} />
            ) : (
              <p className="px-3 py-2 text-[12px] text-zinc-400">{t('transfer.connectFirst')}</p>
            )}
          </div>
        </div>
        <TransferQueue className="h-44 rounded border border-border" />
      </div>
    </Modal>
  )
}

function ConnectionsDialog({ onClose }: { onClose: () => void }) {
  const t = useT()
  const connections = useTransfer((s) => s.connections)
  const statuses = useTransfer((s) => s.statuses)
  const error = useTransfer((s) => s.error)
  const remove = async (id: string): Promise<void> => {
    const removed = await st().run('delete', () => window.api.transfer.deleteConnection(id))
    if (removed) await st().load()
  }
  return (
    <Modal title={t('transfer.connections.title')} onClose={onClose}>
      <div data-testid="transfer-connections" className="flex flex-col gap-2">
        {connections.length === 0 && <p className="text-sm text-zinc-500">{t('transfer.connections.empty')}</p>}
        <ul className="flex flex-col divide-y divide-border rounded border border-border">
          {connections.map((c) => (
            <li key={c.id} data-testid="transfer-connection" className="flex items-center gap-2 px-2 py-1.5 text-sm">
              <StatusDot state={statuses[c.id]?.state ?? 'disconnected'} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{c.name}</span>
                <span className="block truncate text-[11px] text-zinc-500">
                  {c.protocol.toUpperCase()} · {c.username}@{c.host}:{c.port}
                </span>
              </span>
              <ConnectButton id={c.id} />
              <button type="button" aria-label={t('transfer.connections.edit', { name: c.name })} title={t('transfer.connections.edit', { name: c.name })} className="rounded p-1 hover:bg-zinc-200" onClick={() => st().show('form', { editingId: c.id })}>
                <Pencil size={14} />
              </button>
              <button type="button" aria-label={t('transfer.connections.delete', { name: c.name })} title={t('transfer.connections.delete', { name: c.name })} className="rounded p-1 hover:bg-zinc-200" onClick={() => void remove(c.id)}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
        {error && <TransferErrorBox error={error} onClose={() => st().setError(null)} />}
        <div className="flex justify-between">
          <button type="button" className={`${primaryButtonClass} flex items-center gap-1`} onClick={() => st().show('form', { editingId: null })}>
            <Plus size={14} /> {t('transfer.connections.new')}
          </button>
          <button type="button" className={buttonClass} onClick={onClose}>
            {t('common.close')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function FormDialog({ onClose }: { onClose: () => void }) {
  const t = useT()
  const editingId = useTransfer((s) => s.editingId)
  const profile = useTransfer((s) => s.connections.find((c) => c.id === editingId))
  return (
    <Modal title={profile ? t('transfer.form.editTitle', { name: profile.name }) : t('transfer.form.newTitle')} onClose={onClose}>
      <TransferConnectionForm
        profile={profile}
        onDone={(saved) => {
          // Volta para a lista (de onde se conecta), também depois de criar a primeira conexão.
          if (saved) st().setActive(saved.id)
          st().show('connections')
        }}
      />
    </Modal>
  )
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const t = useT()
  const [value, setValue] = useState<TransferSettings | null>(null)
  const error = useTransfer((s) => s.error)
  useEffect(() => {
    void window.api.transfer.getSettings().then(setValue)
  }, [])
  const save = async (): Promise<void> => {
    if (!value) return
    const saved = await st().run('settings', () => window.api.transfer.setSettings(value))
    if (saved) {
      void st().load()
      onClose()
    }
  }
  const num = (key: keyof TransferSettings, min: number, max: number) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    value && setValue({ ...value, [key]: Math.max(min, Math.min(max, Number(e.target.value) || min)) })
  return (
    <Modal title={t('transfer.settings.title')} onClose={onClose} size="sm">
      {value && (
        <form
          data-testid="transfer-settings"
          className="flex flex-col gap-3 text-sm"
          onSubmit={(e) => {
            e.preventDefault()
            void save()
          }}
        >
          <label className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-zinc-600">{t('transfer.settings.concurrent')}</span>
            <select className={fieldClass} value={value.maxConcurrentGlobal} onChange={num('maxConcurrentGlobal', 1, TRANSFER_LIMITS.maxConcurrentGlobal)}>
              {Array.from({ length: TRANSFER_LIMITS.maxConcurrentGlobal }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-zinc-600">{t('transfer.settings.keepFinished')}</span>
            <input className={fieldClass} type="number" min={0} max={TRANSFER_LIMITS.keepFinished} value={value.keepFinishedTasks} onChange={num('keepFinishedTasks', 0, TRANSFER_LIMITS.keepFinished)} />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-zinc-600">{t('transfer.settings.idle')}</span>
            <input className={fieldClass} type="number" min={1} max={60} value={value.idleDisconnectMinutes} onChange={num('idleDisconnectMinutes', 1, 60)} />
          </label>
          {error && <TransferErrorBox error={error} onClose={() => st().setError(null)} />}
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonClass} onClick={onClose}>
              {t('common.cancel')}
            </button>
            <button type="submit" className={primaryButtonClass}>
              {t('common.save')}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

function CredentialsDialog({ onClose }: { onClose: () => void }) {
  const t = useT()
  const id = useTransfer((s) => s.credentialsFor)
  const profile = useTransfer((s) => s.connections.find((c) => c.id === id))
  const persistent = useTransfer((s) => s.info?.secretsPersistent ?? true)
  const retry = useTransfer((s) => s.credentialsRetry)
  const error = useTransfer((s) => s.error)
  const [secret, setSecret] = useState('')
  const [remember, setRemember] = useState(false)
  if (!id || !profile) return null
  const isKey = profile.authentication === 'private-key'
  const submit = async (): Promise<void> => {
    if (isKey && !profile.secrets.privateKey) {
      const info = await st().run('key', () => window.api.transfer.pickPrivateKey(id, remember))
      if (!info) return
    }
    if (secret || !isKey) {
      const info = await st().run('credentials', () => window.api.transfer.setCredentials({ connectionId: id, ...(isKey ? { passphrase: secret } : { password: secret }), remember }))
      if (!info) return
    }
    setSecret('')
    await st().load()
    st().closeView()
    if (retry) await retry()
  }
  return (
    <Modal title={t('transfer.credentials.title', { name: profile.name })} onClose={onClose} size="sm">
      <form
        data-testid="transfer-credentials"
        className="flex flex-col gap-3 text-sm"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <p className="text-[12px] text-zinc-600">
          {profile.username}@{profile.host}
        </p>
        <label className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-zinc-600">{isKey ? t('transfer.form.passphrase') : t('transfer.form.password')}</span>
          <input autoFocus className={fieldClass} type="password" autoComplete="off" maxLength={TRANSFER_LIMITS.password} value={secret} onChange={(e) => setSecret(e.target.value)} />
        </label>
        {isKey && !profile.secrets.privateKey && <p className="text-[12px] text-zinc-500">{t('transfer.credentials.keyHint')}</p>}
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={remember} disabled={!persistent} onChange={(e) => setRemember(e.target.checked)} /> {t('transfer.form.remember')}
        </label>
        {error && <TransferErrorBox error={error} onClose={() => st().setError(null)} />}
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className={primaryButtonClass} disabled={!isKey && !secret}>
            {t('transfer.action.connect')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function PickTargetDialog({ onClose }: { onClose: () => void }) {
  const t = useT()
  const request = useTransfer((s) => s.pickTarget)
  const activeId = useTransfer((s) => s.activeId)
  const lastUsed = useTransfer((s) => s.lastUsedId)
  const [id, setId] = useState<string | null>(lastUsed && st().connections.some((c) => c.id === lastUsed) ? lastUsed : activeId)
  const [dir, setDir] = useState(id ? remoteDirOf(id) : '/')
  const error = useTransfer((s) => s.error)
  if (!request) return null
  const submit = async (): Promise<void> => {
    if (!id) return
    if (await uploadPathTo(id, request.localPath, dir.trim() || '/')) onClose()
  }
  return (
    <Modal title={t('transfer.pickTarget.title', { name: request.name })} onClose={onClose} size="sm">
      <form
        data-testid="transfer-pick-target"
        className="flex flex-col gap-3 text-sm"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <label className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-zinc-600">{t('transfer.manager.connection')}</span>
          <ConnectionPicker
            value={id}
            onChange={(next) => {
              setId(next)
              setDir(remoteDirOf(next))
            }}
          />
        </label>
        <label className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-zinc-600">{t('transfer.pickTarget.directory')}</span>
          <input className={fieldClass} value={dir} maxLength={TRANSFER_LIMITS.path} onChange={(e) => setDir(e.target.value)} />
        </label>
        {error && <TransferErrorBox error={error} onClose={() => st().setError(null)} />}
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className={primaryButtonClass} disabled={!id}>
            {t('transfer.pickTarget.send')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ConflictDialog({ onClose }: { onClose: () => void }) {
  const t = useT()
  const conflict = useTransfer((s) => s.conflict)
  if (!conflict) return null
  const then = (fn: () => Promise<void>) => () => {
    onClose()
    void fn()
  }
  return (
    <Modal title={t('transfer.conflict.title')} onClose={onClose} size="sm">
      <div data-testid="transfer-conflict" className="flex flex-col gap-3 text-sm">
        <p>{t('transfer.conflict.message', { name: conflict.name })}</p>
        <div className="flex flex-col gap-1.5">
          <button type="button" className={buttonClass} onClick={then(compareWithRemote)}>
            {t('transfer.conflict.compare')}
          </button>
          <button type="button" className={buttonClass} onClick={then(refreshFromServer)}>
            {t('transfer.conflict.download')}
          </button>
          <button type="button" className={buttonClass} onClick={then(() => publishCurrent(true))}>
            {t('transfer.conflict.overwrite')}
          </button>
          <button type="button" className={primaryButtonClass} onClick={onClose}>
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export function TransferDialogs() {
  const view = useTransfer((s) => s.view)
  const close = (): void => st().closeView()
  switch (view) {
    case 'manager':
      return <ManagerDialog onClose={close} />
    case 'connections':
      return <ConnectionsDialog onClose={close} />
    case 'form':
      return <FormDialog onClose={close} />
    case 'settings':
      return <SettingsDialog onClose={close} />
    case 'credentials':
      return <CredentialsDialog onClose={close} />
    case 'pickTarget':
      return <PickTargetDialog onClose={close} />
    case 'conflict':
      return <ConflictDialog onClose={close} />
    default:
      return null
  }
}
