// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Conectar ao GitHub (Device Flow) e Configurações de integração (Client ID do GitHub App). */
import { useEffect, useId, useState } from 'react'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { useGitHub, type GitHubFailure } from '@/store/github'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitHubErrorBox, OpenOnGitHub } from './common'
import { GitHubDeviceFlow } from './GitHubDeviceFlow'
import { disconnectGitHub } from './actions'

export function GitHubConnectBody() {
  const t = useT()
  const status = useGitHub((s) => s.status)
  if (!status) return null
  if (!status.configured) return <NotConfigured />
  if (status.account) {
    return (
      <div className="flex flex-col gap-3 text-sm" data-testid="github-connected">
        <p className="flex items-center gap-1">
          {t('github.connectedAs', { login: status.account.login })}
          <OpenOnGitHub url={status.account.htmlUrl} />
        </p>
        {!status.persistent && <p className="text-[12px] text-amber-700">{t('github.notPersistent')}</p>}
        <div className="flex justify-end">
          <button type="button" className={buttonClass} onClick={() => void disconnectGitHub()}>
            {t('menu.github.disconnect')}
          </button>
        </div>
      </div>
    )
  }
  return (
    <GitHubDeviceFlow
      onConnected={(account) => {
        useNotice.getState().show(t('github.connectedAs', { login: account.login }))
        useGitHub.getState().close()
      }}
    />
  )
}

function NotConfigured() {
  const t = useT()
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p>{t('github.notConfigured')}</p>
      <button type="button" className={`${buttonClass} self-start`} onClick={() => useGitHub.getState().show('settings')}>
        {t('menu.github.settings').replace(/\.\.\.$/, '')}
      </button>
    </div>
  )
}

export function GitHubSettingsBody() {
  const t = useT()
  const status = useGitHub((s) => s.status)
  const [clientId, setClientId] = useState('')
  const [error, setError] = useState<GitHubFailure | null>(null)
  const [saved, setSaved] = useState(false)
  const id = useId()

  useEffect(() => {
    void window.api.github.getSettings().then((s) => setClientId(s.clientId))
  }, [])

  const save = async (): Promise<void> => {
    setSaved(false)
    setError(null)
    const res = await window.api.github.setSettings({ clientId: clientId.trim() })
    if (!res.ok) return setError({ code: res.code })
    useGitHub.getState().setStatus(res.data)
    setSaved(true)
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="text-zinc-600">{t('github.settings.explain')}</p>
      <label htmlFor={id} className="flex flex-col gap-1">
        {t('github.settings.clientId')}
        <input id={id} value={clientId} onChange={(e) => setClientId(e.target.value)} className={`${fieldClass} font-mono`} placeholder="Iv23li..." spellCheck={false} />
      </label>
      <p className="text-[12px] text-zinc-500">{t('github.settings.permissions')}</p>
      {status?.account && <p className="text-[12px] text-amber-700">{t('github.settings.changeDisconnects')}</p>}
      {error && <GitHubErrorBox error={error} />}
      <div className="flex items-center justify-end gap-3">
        {saved && <span className="text-[12px] text-green-700">{t('git.settings.saved')}</span>}
        {saved && status?.configured && !status.account && (
          <button type="button" className={buttonClass} onClick={() => useGitHub.getState().show('connect')}>
            {t('menu.github.connect').replace(/\.\.\.$/, '')}
          </button>
        )}
        <button type="button" className={primaryButtonClass} onClick={() => void save()}>
          {t('common.save')}
        </button>
      </div>
    </div>
  )
}
