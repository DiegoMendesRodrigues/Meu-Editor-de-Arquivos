// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Projetos da instância: pesquisa no servidor, carregar mais, clonar (Git Core) e escolher para MR/issues/pipelines. */
import { useEffect, useState } from 'react'
import { useT } from '@/i18n'
import { useGitLab } from '@/store/gitlab'
import { buttonClass, fieldClass } from '@/components/Modal'
import { GitCloneBody } from '@/git/GitMisc'
import { GitLabErrorBox, OpenOnGitLab, listClass, rowClass, smallButton, useDate, usePaged } from './common'

export function GitLabProjectsBody() {
  const t = useT()
  const status = useGitLab((s) => s.status)
  const instanceId = useGitLab((s) => s.instanceId)
  const connected = (status?.instances ?? []).filter((i) => i.account)
  const id = instanceId && connected.some((i) => i.instance.id === instanceId) ? instanceId : connected[0]?.instance.id
  if (!id) return <p className="text-sm text-zinc-500">{t('gitlab.notConnected')}</p>
  return <Projects instanceId={id} />
}

function Projects({ instanceId }: { instanceId: string }) {
  const t = useT()
  const date = useDate()
  const status = useGitLab((s) => s.status)
  const connected = (status?.instances ?? []).filter((i) => i.account)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [cloning, setCloning] = useState<string | null>(null)
  const list = usePaged((page) => window.api.gitlab.projects({ instanceId, search: query || undefined, page }), [instanceId, query])

  // Pesquisa no servidor depois de uma pausa na digitação.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 400)
    return () => clearTimeout(timer)
  }, [search])

  if (cloning) return <GitCloneBody initialUrl={cloning} />

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex gap-2">
        {connected.length > 1 && (
          <select className={`${fieldClass} w-auto`} value={instanceId} aria-label={t('gitlab.instance.select')} onChange={(e) => useGitLab.getState().setInstance(e.target.value)}>
            {connected.map((i) => (
              <option key={i.instance.id} value={i.instance.id}>
                {i.instance.name}
              </option>
            ))}
          </select>
        )}
        <input value={search} onChange={(e) => setSearch(e.target.value)} className={fieldClass} placeholder={t('gitlab.projects.search')} aria-label={t('gitlab.projects.search')} />
      </div>
      {list.error && <GitLabErrorBox error={list.error} onClose={() => list.setError(null)} />}
      <ul className={listClass} data-testid="gitlab-projects">
        {list.items.map((p) => (
          <li key={p.id} className={rowClass} data-testid="gitlab-project-row">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-mono text-[13px]">{p.pathWithNamespace}</span>
              {p.description && <span className="block truncate text-[11px] text-zinc-500">{p.description}</span>}
            </span>
            <span className="rounded bg-zinc-100 px-1 text-[11px]">{t(`gitlab.visibility.${p.visibility === 'public' || p.visibility === 'internal' ? p.visibility : 'private'}`)}</span>
            <span className="shrink-0 text-[11px] text-zinc-400">{date(p.lastActivityAt)}</span>
            <button
              type="button"
              className={smallButton}
              onClick={() => {
                useGitLab.getState().pick(instanceId, p)
                useGitLab.getState().show('mergeRequests')
              }}
            >
              {t('gitlab.projects.use')}
            </button>
            <button type="button" className={smallButton} disabled={!p.httpUrl} onClick={() => setCloning(p.httpUrl)}>
              {t('git.clone.run')}
            </button>
            <OpenOnGitLab instanceId={instanceId} url={p.webUrl} />
          </li>
        ))}
        {list.items.length === 0 && !list.loading && !list.error && <li className="px-2 py-1 text-zinc-500">{t('gitlab.projects.empty')}</li>}
      </ul>
      {list.more && (
        <button type="button" className={`${buttonClass} self-start`} disabled={list.loading} onClick={() => void list.loadMore()}>
          {t('git.history.more')}
        </button>
      )}
    </div>
  )
}
