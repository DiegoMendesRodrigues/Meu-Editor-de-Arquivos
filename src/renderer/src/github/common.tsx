// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Peças comuns das janelas do GitHub: caixa de erro, repositório ligado e link para o GitHub. */
import { useEffect, useState, type ReactNode } from 'react'
import { ExternalLink, X } from 'lucide-react'
import type { GitHubRepoContext } from '@shared/github'
import { useLocale, useT } from '@/i18n'
import { githubErrorKey, useGitHub, type GitHubFailure } from '@/store/github'
import { useVersionControl } from '@/store/versionControl'

export function GitHubErrorBox({ error, onClose }: { error: GitHubFailure; onClose?: () => void }) {
  const t = useT()
  return (
    <div role="alert" className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[12px] text-red-800" data-testid="github-error" data-code={error.code}>
      <div className="flex items-start gap-1">
        <span className="flex-1">
          {t(githubErrorKey(error.code))}
          {error.detail && error.detail !== 'failed' ? ` (${t(`git.err.${error.detail}` as never)})` : ''}
        </span>
        {onClose && (
          <button type="button" aria-label={t('common.close')} onClick={onClose} className="rounded p-0.5 hover:bg-red-100">
            <X size={12} />
          </button>
        )}
      </div>
    </div>
  )
}

export function OpenOnGitHub({ url, label }: { url: string; label?: string }) {
  const t = useT()
  if (!url) return null
  const text = label ?? t('github.openOnGitHub')
  return (
    <button type="button" title={text} aria-label={text} onClick={() => void window.api.github.openPage(url)} className="rounded p-0.5 text-zinc-500 hover:bg-zinc-200">
      <ExternalLink size={13} />
    </button>
  )
}

export function useDate(): (iso: string | null) => string {
  const locale = useLocale((s) => s.locale)
  return (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(locale)
  }
}

/** Só mostra o conteúdo com um repositório local ligado a um repositório do GitHub. */
export function WithRepoContext({ children }: { children: (ctx: GitHubRepoContext) => ReactNode }) {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const context = useGitHub((s) => s.context)
  const error = useGitHub((s) => s.contextError)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    void useGitHub
      .getState()
      .loadContext()
      .finally(() => setLoading(false))
  }, [repo?.repositoryPath])

  if (!repo) return <p className="text-sm text-zinc-500">{t('github.needLocalRepo')}</p>
  if (loading) return <p className="text-sm text-zinc-500">{t('github.loading')}</p>
  if (error) {
    return (
      <div className="flex flex-col gap-2 text-sm">
        <GitHubErrorBox error={error} />
        {error.code === 'notGitHubRepo' && (
          <button type="button" className="self-start rounded border border-border px-3 py-1 hover:bg-zinc-100" onClick={() => useGitHub.getState().show('createRepository')}>
            {t('menu.github.createRepository').replace(/\.\.\.$/, '')}
          </button>
        )}
      </div>
    )
  }
  if (!context) return null
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="flex items-center gap-1 text-[12px] text-zinc-600" data-testid="github-context">
        <span className="font-mono">{context.repository.fullName}</span>
        {context.repository.private && <span className="rounded bg-zinc-100 px-1 text-[11px]">{t('github.private')}</span>}
        <OpenOnGitHub url={context.repository.htmlUrl} />
      </p>
      {children(context)}
    </div>
  )
}

export const smallButton = 'rounded border border-border px-2 text-[12px] hover:bg-zinc-100 disabled:opacity-50'
