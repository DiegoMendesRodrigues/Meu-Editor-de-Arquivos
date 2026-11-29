// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Repositórios da conta (clonar, abrir no GitHub) e criação de repositório (com publicação do local). */
import { useCallback, useEffect, useId, useState } from 'react'
import type { GitHubRepository } from '@shared/github'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrap, useGitHub, type GitHubFailure } from '@/store/github'
import { useVersionControl } from '@/store/versionControl'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitCloneBody } from '@/git/GitMisc'
import { GitHubErrorBox, OpenOnGitHub, smallButton, useDate } from './common'

export function GitHubRepositoriesBody() {
  const t = useT()
  const date = useDate()
  const [items, setItems] = useState<GitHubRepository[]>([])
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [filter, setFilter] = useState('')
  const [error, setError] = useState<GitHubFailure | null>(null)
  const [cloning, setCloning] = useState<string | null>(null)

  const load = useCallback(async (p: number) => {
    const data = unwrap(await window.api.github.repositories({ page: p }), setError)
    if (!data) return
    setItems((list) => (p === 1 ? data.items : [...list, ...data.items]))
    setMore(data.hasMore)
    setPage(p)
  }, [])
  useEffect(() => void load(1), [load])

  if (cloning) return <GitCloneBody initialUrl={cloning} />

  const shown = filter.trim() ? items.filter((r) => r.fullName.toLowerCase().includes(filter.trim().toLowerCase())) : items
  return (
    <div className="flex flex-col gap-3 text-sm">
      {error && <GitHubErrorBox error={error} onClose={() => setError(null)} />}
      <div className="flex gap-2">
        <input value={filter} onChange={(e) => setFilter(e.target.value)} className={fieldClass} placeholder={t('github.repos.filter')} aria-label={t('github.repos.filter')} />
        <button type="button" className={buttonClass} onClick={() => useGitHub.getState().show('createRepository')}>
          {t('github.repos.new')}
        </button>
      </div>
      <ul className="max-h-[50vh] overflow-auto rounded border border-border" data-testid="github-repos">
        {shown.map((r) => (
          <li key={r.fullName} className="flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-mono text-[13px]">{r.fullName}</span>
              {r.description && <span className="block truncate text-[11px] text-zinc-500">{r.description}</span>}
            </span>
            {r.private && <span className="rounded bg-zinc-100 px-1 text-[11px]">{t('github.private')}</span>}
            <span className="shrink-0 text-[11px] text-zinc-400">{date(r.updatedAt)}</span>
            <button type="button" className={smallButton} onClick={() => setCloning(r.cloneUrl)}>
              {t('git.clone.run')}
            </button>
            <OpenOnGitHub url={r.htmlUrl} />
          </li>
        ))}
        {shown.length === 0 && !error && <li className="px-2 py-1 text-zinc-500">{t('github.repos.empty')}</li>}
      </ul>
      {more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void load(page + 1)}>
          {t('git.history.more')}
        </button>
      )}
    </div>
  )
}

export function GitHubCreateRepositoryBody() {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const canPublish = !!repo && !repo.remotes.some((r) => r.name === 'origin')
  const [name, setName] = useState(() => repo?.repositoryPath.split(/[\\/]/).pop()?.replace(/[^A-Za-z0-9._-]/g, '-') ?? '')
  const [description, setDescription] = useState('')
  const [isPrivate, setPrivate] = useState(true)
  const [publish, setPublish] = useState(canPublish)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<GitHubFailure | null>(null)
  const [created, setCreated] = useState<GitHubRepository | null>(null)
  const ids = { name: useId(), desc: useId() }
  const valid = /^[A-Za-z0-9._-]{1,100}$/.test(name) && name !== '.' && name !== '..'

  const create = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const input = { name, description: description.trim() || undefined, private: isPrivate }
      const res = publish && repo ? await window.api.github.publishRepository({ ...input, path: repo.repositoryPath }) : await window.api.github.createRepository(input)
      const data = unwrap(res, setError)
      if (!data) return
      setCreated(data)
      useNotice.getState().show(t('github.repos.created', { name: data.fullName }))
      if (publish && repo) {
        await useVersionControl.getState().refresh()
        void useGitHub.getState().loadContext(true)
      }
    } finally {
      setBusy(false)
    }
  }

  if (created) {
    return (
      <div className="flex flex-col gap-2 text-sm" data-testid="github-repo-created">
        <p className="flex items-center gap-1">
          {t('github.repos.created', { name: created.fullName })}
          <OpenOnGitHub url={created.htmlUrl} />
        </p>
        {!publish && <GitCloneBody initialUrl={created.cloneUrl} />}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
        <label htmlFor={ids.name}>{t('github.repos.name')}</label>
        <input id={ids.name} value={name} onChange={(e) => setName(e.target.value)} className={`${fieldClass} font-mono`} />
        <label htmlFor={ids.desc}>{t('github.repos.description')}</label>
        <input id={ids.desc} value={description} onChange={(e) => setDescription(e.target.value)} className={fieldClass} maxLength={350} />
      </div>
      {name && !valid && <p className="text-[12px] text-red-700">{t('github.repos.invalidName')}</p>}
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={isPrivate} onChange={(e) => setPrivate(e.target.checked)} />
        {t('github.repos.private')}
      </label>
      {canPublish && (
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
          {t('github.repos.publishLocal')}
        </label>
      )}
      {error && <GitHubErrorBox error={error} />}
      <div className="flex justify-end">
        <button type="button" className={primaryButtonClass} disabled={!valid || busy} onClick={() => void create()}>
          {busy ? t('github.working') : t('github.repos.create')}
        </button>
      </div>
    </div>
  )
}
