// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Configurações Git: executável usado pelo app e as chaves permitidas (nome, e-mail, branch inicial...),
 * no repositório atual ou globais. Alterar a global pede confirmação numa janela do sistema.
 */
import { useEffect, useState } from 'react'
import { GIT_CONFIG_KEYS, type GitConfigKey, type GitConfigScope, type GitConfigValues, type GitSettings } from '@shared/git'
import type { MessageKey } from '@shared/i18n'
import { useT } from '@/i18n'
import { useVersionControl, type GitFailure } from '@/store/versionControl'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitErrorBox } from './GitErrorBox'

const KEY_LABELS: Record<GitConfigKey, MessageKey> = {
  'user.name': 'git.settings.userName',
  'user.email': 'git.settings.userEmail',
  'init.defaultBranch': 'git.settings.defaultBranch',
  'pull.rebase': 'git.settings.pullRebase',
  'push.autoSetupRemote': 'git.settings.autoSetupRemote',
  'core.autocrlf': 'git.settings.autocrlf',
  'fetch.prune': 'git.settings.fetchPrune'
}
const CHOICES: Partial<Record<GitConfigKey, string[]>> = {
  'pull.rebase': ['', 'false', 'true'],
  'push.autoSetupRemote': ['', 'false', 'true'],
  'core.autocrlf': ['', 'false', 'true', 'input'],
  'fetch.prune': ['', 'false', 'true']
}

export function GitSettingsBody() {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const installation = useVersionControl((s) => s.installation)
  const [settings, setSettings] = useState<GitSettings | null>(null)
  const [values, setValues] = useState<GitConfigValues | null>(null)
  const [scope, setScope] = useState<GitConfigScope>(repo ? 'local' : 'global')
  const [draft, setDraft] = useState<Partial<Record<GitConfigKey, string>>>({})
  const [error, setError] = useState<GitFailure | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    void window.api.git.getSettings().then(setSettings)
    if (!installation?.installed) return
    void window.api.git.getConfig(repo?.repositoryPath).then((res) => (res.ok ? setValues(res.data) : setError({ code: res.code, detail: res.detail })))
  }, [repo?.repositoryPath, installation?.installed])

  useEffect(() => setDraft(values ? { ...values[scope] } : {}), [values, scope])

  const pick = async (): Promise<void> => {
    const res = await window.api.git.pickExecutable()
    if (res.ok) {
      useVersionControl.setState({ installation: res.data })
      setSettings(await window.api.git.getSettings())
      await useVersionControl.getState().refresh()
    } else setError({ code: res.code, detail: res.detail })
  }
  const reset = async (): Promise<void> => {
    useVersionControl.setState({ installation: await window.api.git.resetExecutable() })
    setSettings(await window.api.git.getSettings())
  }

  const save = async (): Promise<void> => {
    if (!values) return
    setError(null)
    setSaved(false)
    let latest = values
    for (const key of GIT_CONFIG_KEYS) {
      const value = (draft[key] ?? '').trim()
      if (value === (values[scope][key] ?? '')) continue
      const res = await window.api.git.setConfig({ path: scope === 'local' ? repo?.repositoryPath : undefined, scope, key, value })
      if (!res.ok) return setError({ code: res.code, detail: res.detail })
      latest = res.data
    }
    setValues(latest)
    setSaved(true)
  }

  return (
    <div className="flex flex-col gap-4 text-sm">
      {error && <GitErrorBox error={error} onClose={() => setError(null)} />}
      <section className="flex flex-col gap-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('git.settings.executable')}</h3>
        <p data-testid="git-executable">
          {installation?.installed ? t('git.settings.found', { path: installation.executablePath ?? '', version: installation.version ?? '' }) : t('git.install.missing')}
        </p>
        <div className="flex gap-2">
          <button type="button" className={buttonClass} onClick={() => void pick()}>
            {t('git.settings.chooseExecutable')}
          </button>
          {settings?.executablePath && (
            <button type="button" className={buttonClass} onClick={() => void reset()}>
              {t('git.settings.useSystem')}
            </button>
          )}
        </div>
      </section>

      {values && (
        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('git.settings.config')}</h3>
            <label className="flex items-center gap-1">
              <input type="radio" name="git-scope" checked={scope === 'local'} disabled={!repo} onChange={() => setScope('local')} />
              {t('git.settings.scopeLocal')}
            </label>
            <label className="flex items-center gap-1">
              <input type="radio" name="git-scope" checked={scope === 'global'} onChange={() => setScope('global')} />
              {t('git.settings.scopeGlobal')}
            </label>
          </div>
          {scope === 'global' && <p className="text-[12px] text-amber-700">{t('git.settings.globalWarning')}</p>}
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
            {GIT_CONFIG_KEYS.map((key) => (
              <label key={key} className="contents">
                <span>{t(KEY_LABELS[key])}</span>
                {CHOICES[key] ? (
                  <select value={draft[key] ?? ''} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} className={`${fieldClass} w-40`}>
                    {CHOICES[key]!.map((v) => (
                      <option key={v} value={v}>
                        {v === '' ? t('git.settings.unset') : v}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={draft[key] ?? ''}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    placeholder={scope === 'local' ? (values.global[key] ?? '') : ''}
                    className={fieldClass}
                  />
                )}
              </label>
            ))}
          </div>
          <div className="flex items-center justify-end gap-3">
            {saved && <span className="text-[12px] text-green-700">{t('git.settings.saved')}</span>}
            <button type="button" className={primaryButtonClass} onClick={() => void save()}>
              {t('common.save')}
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
