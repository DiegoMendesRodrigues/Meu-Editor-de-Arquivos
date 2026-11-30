// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Peças comuns das janelas do GitLab: caixa de erro, link para a instância, lista paginada e projeto em uso. */
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ExternalLink, X } from 'lucide-react'
import type { GitLabPage, GitLabResponse } from '@shared/gitlab'
import { useLocale, useT } from '@/i18n'
import { gitlabErrorKey, unwrapGitLab, useGitLab, type GitLabFailure, type GitLabTarget } from '@/store/gitlab'
import { useVersionControl } from '@/store/versionControl'

export function GitLabErrorBox({ error, onClose }: { error: GitLabFailure; onClose?: () => void }) {
  const t = useT()
  return (
    <div role="alert" className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[12px] text-red-800" data-testid="gitlab-error" data-code={error.code}>
      <div className="flex items-start gap-1">
        <span className="flex-1">
          {t(gitlabErrorKey(error.code), { seconds: error.detail ?? '' })}
          {error.detail && error.code === 'failed' ? ` (${t(`git.err.${error.detail}` as never)})` : ''}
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

export function OpenOnGitLab({ instanceId, url }: { instanceId: string; url: string }) {
  const t = useT()
  if (!url) return null
  const text = t('gitlab.openOnGitLab')
  return (
    <button type="button" title={text} aria-label={text} onClick={() => void window.api.gitlab.openPage({ instanceId, url })} className="rounded p-0.5 text-zinc-500 hover:bg-zinc-200">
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

/** Lista paginada ("Carregar mais") de uma chamada do Main. */
export function usePaged<T>(fetchPage: (page: number) => Promise<GitLabResponse<GitLabPage<T>>>, deps: unknown[]) {
  const [items, setItems] = useState<T[]>([])
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<GitLabFailure | null>(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const data = unwrapGitLab(await fetchPage(p), setError)
      if (!data) return
      setError(null)
      setItems((list) => (p === 1 ? data.items : [...list, ...data.items]))
      setMore(data.hasMore)
      setPage(p)
    } finally {
      setLoading(false)
    }
  }, deps)
  useEffect(() => void load(1), [load])
  return { items, more, loading, error, setError, reload: () => load(1), loadMore: () => load(page + 1) }
}

/** Mostra o conteúdo só com um projeto escolhido (na lista de projetos) ou ligado ao repositório local. */
export function WithProject({ children }: { children: (target: GitLabTarget) => ReactNode }) {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const target = useGitLab((s) => s.target)
  const error = useGitLab((s) => s.targetError)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    void useGitLab
      .getState()
      .loadTarget()
      .finally(() => setLoading(false))
  }, [repo?.repositoryPath])

  if (loading) return <p className="text-sm text-zinc-500">{t('gitlab.loading')}</p>
  if (!target) {
    return (
      <div className="flex flex-col gap-2 text-sm">
        {error && error.code !== 'notGitLabRepo' && <GitLabErrorBox error={error} />}
        <p className="text-zinc-600">{t('gitlab.needProject')}</p>
        <button type="button" className="self-start rounded border border-border px-3 py-1 hover:bg-zinc-100" onClick={() => useGitLab.getState().show('projects')}>
          {t('menu.gitlab.projects').replace(/\.\.\.$/, '')}
        </button>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="flex items-center gap-1 text-[12px] text-zinc-600" data-testid="gitlab-project">
        <span className="font-mono">{target.project.pathWithNamespace}</span>
        <span className="rounded bg-zinc-100 px-1 text-[11px]">{target.source === 'local' ? t('gitlab.project.local') : t('gitlab.project.picked')}</span>
        <OpenOnGitLab instanceId={target.instanceId} url={target.project.webUrl} />
      </p>
      {children(target)}
    </div>
  )
}

export const smallButton = 'rounded border border-border px-2 text-[12px] hover:bg-zinc-100 disabled:opacity-50'
export const listClass = 'max-h-[45vh] overflow-auto rounded border border-border'
export const rowClass = 'flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0'
