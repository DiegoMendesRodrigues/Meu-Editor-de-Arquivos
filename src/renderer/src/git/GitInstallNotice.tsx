// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Git não encontrado: explica e oferece "Instalar o Git". O app não instala sozinho: digita o comando oficial
 * no terminal integrado (sem Enter) ou abre a página oficial; depois, "Procurar novamente".
 */
import { useState } from 'react'
import { Download, RefreshCw, Terminal } from 'lucide-react'
import type { GitInstallMethod } from '@shared/git'
import type { MessageKey } from '@shared/i18n'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { useTerminals } from '@/store/terminals'
import { useVersionControl } from '@/store/versionControl'
import { createTerminal } from '@/terminal/terminalBus'
import { buttonClass, primaryButtonClass } from '@/components/Modal'

const METHOD_KEYS: Record<GitInstallMethod, MessageKey> = {
  winget: 'git.install.winget',
  download: 'git.install.download',
  apt: 'git.install.apt',
  dnf: 'git.install.dnf',
  pacman: 'git.install.pacman',
  zypper: 'git.install.zypper',
  brew: 'git.install.brew'
}

async function install(method: GitInstallMethod): Promise<void> {
  const plan = await window.api.git.installPlan(method)
  if (plan.command) {
    await createTerminal()
    const id = useTerminals.getState().activeId
    if (id !== null) await window.api.terminalWrite(id, plan.command)
  } else {
    await window.api.git.openDownloadPage()
  }
}

export function GitInstallNotice({ compact = false }: { compact?: boolean }) {
  const t = useT()
  const installation = useVersionControl((s) => s.installation)
  const detect = useVersionControl((s) => s.detect)
  const show = useVersionControl((s) => s.show)
  const [checking, setChecking] = useState(false)
  const methods = installation?.installMethods ?? []

  const recheck = async (): Promise<void> => {
    setChecking(true)
    try {
      const found = await detect(true)
      if (found.installed) {
        useNotice.getState().show(t('git.install.found', { version: found.version ?? '' }))
        await useVersionControl.getState().refresh()
      } else {
        useNotice.getState().show(t('git.install.stillMissing'))
      }
    } finally {
      setChecking(false)
    }
  }

  if (compact) {
    return (
      <div className="flex flex-col gap-1.5 px-3" data-testid="git-missing">
        <p className="text-zinc-600">{t('git.install.missing')}</p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => show('install')} className="rounded bg-accent px-2 py-0.5 text-white">
            {t('git.install.title')}
          </button>
          <button type="button" disabled={checking} onClick={() => void recheck()} className="rounded border border-border bg-surface px-2 py-0.5 hover:bg-zinc-100">
            {t('git.install.recheck')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 text-sm" data-testid="git-install">
      <p>{t('git.install.missing')}</p>
      <p className="text-zinc-600">{t('git.install.explain')}</p>
      <ul className="flex flex-col gap-2">
        {methods.map((method) => (
          <li key={method} className="flex items-center gap-2">
            <button
              type="button"
              data-method={method}
              className={`${method === methods[0] ? primaryButtonClass : buttonClass} inline-flex items-center gap-1`}
              onClick={() => void install(method).catch(() => useNotice.getState().show(t('git.err.failed')))}
            >
              {method === 'download' ? <Download size={13} /> : <Terminal size={13} />} {t(METHOD_KEYS[method])}
            </button>
          </li>
        ))}
      </ul>
      {methods.some((m) => m !== 'download') && <p className="text-zinc-500">{t('git.install.terminalNote')}</p>}
      <p className="text-zinc-500">{t('git.install.afterNote')}</p>
      <div className="flex justify-end gap-2">
        <button type="button" className={`${buttonClass} inline-flex items-center gap-1`} disabled={checking} onClick={() => void recheck()}>
          <RefreshCw size={13} /> {t('git.install.recheck')}
        </button>
        <button type="button" className={buttonClass} onClick={() => show('settings')}>
          {t('git.install.choosePath')}
        </button>
      </div>
    </div>
  )
}
