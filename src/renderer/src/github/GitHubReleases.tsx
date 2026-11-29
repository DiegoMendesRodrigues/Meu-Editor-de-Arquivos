// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Releases do repositório ligado: lista com arquivos, criação (com permissão de escrita) e exclusão. */
import { useCallback, useEffect, useState } from 'react'
import { canAdminister, canWrite, type GitHubRelease, type GitHubRepoContext } from '@shared/github'
import { useT } from '@/i18n'
import { unwrap, useGitHub, type GitHubFailure } from '@/store/github'
import { buttonClass } from '@/components/Modal'
import { GitHubErrorBox, OpenOnGitHub, WithRepoContext, smallButton, useDate } from './common'
import { GitHubReleaseEditor } from './GitHubReleaseEditor'

export const formatBytes = (n: number): string => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`)

export function GitHubReleasesBody() {
  return <WithRepoContext>{(ctx) => <Releases ctx={ctx} />}</WithRepoContext>
}

function Releases({ ctx }: { ctx: GitHubRepoContext }) {
  const t = useT()
  const date = useDate()
  const [items, setItems] = useState<GitHubRelease[]>([])
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<GitHubFailure | null>(null)
  const [editing, setEditing] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const writable = canWrite(ctx.repository.permissions)

  const load = useCallback(
    async (p: number) => {
      const data = unwrap(await window.api.github.releases({ owner: ctx.owner, repo: ctx.repo, page: p }), setError)
      if (!data) return
      setItems((list) => (p === 1 ? data.items : [...list, ...data.items]))
      setMore(data.hasMore)
      setPage(p)
    },
    [ctx]
  )
  useEffect(() => void load(1), [load])

  const remove = async (r: GitHubRelease): Promise<void> => {
    const res = await window.api.github.deleteRelease({ owner: ctx.owner, repo: ctx.repo, id: r.id })
    if (unwrap(res, setError) !== null || res.ok) await load(1)
  }

  if (editing) return <GitHubReleaseEditor ctx={ctx} onDone={(created) => (setEditing(false), created && void load(1))} />

  return (
    <>
      {error && <GitHubErrorBox error={error} onClose={() => setError(null)} />}
      <div className="flex items-center justify-between gap-2">
        {!writable && <p className="text-[12px] text-zinc-500">{t('github.releases.readOnly')}</p>}
        <div className="ml-auto flex gap-2">
          {canAdminister(ctx.repository.permissions) && (
            <button type="button" className={buttonClass} onClick={() => useGitHub.getState().show('installers')}>
              {t('github.installers.title')}
            </button>
          )}
          <button type="button" className={buttonClass} disabled={!writable} onClick={() => setEditing(true)}>
            {t('github.releases.new')}
          </button>
        </div>
      </div>
      <ul className="max-h-[50vh] overflow-auto rounded border border-border" data-testid="github-releases">
        {items.map((r) => (
          <li key={r.id} className="border-b border-border px-2 py-1 last:border-b-0">
            <div className="flex items-center gap-2">
              <button type="button" className="min-w-0 flex-1 truncate text-left" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
                <span className="font-mono text-[13px] font-medium">{r.tagName}</span> {r.name && r.name !== r.tagName && <span className="text-zinc-600">— {r.name}</span>}
              </button>
              {r.draft && <span className="rounded bg-zinc-100 px-1 text-[11px]">{t('github.releases.draft')}</span>}
              {r.prerelease && <span className="rounded bg-amber-100 px-1 text-[11px]">{t('github.releases.prerelease')}</span>}
              <span className="shrink-0 text-[11px] text-zinc-500">
                {date(r.publishedAt)} · {t('github.releases.assets', { n: r.assets.length })}
              </span>
              {writable && (
                <button type="button" className={smallButton} onClick={() => void remove(r)}>
                  {t('git.stash.drop')}
                </button>
              )}
              <OpenOnGitHub url={r.htmlUrl} />
            </div>
            {open === r.id && (
              <ul className="ml-4 mt-1 text-[12px] text-zinc-600">
                {r.assets.map((a) => (
                  <li key={a.id} className="flex gap-2">
                    <span className="flex-1 truncate font-mono">{a.name}</span>
                    <span>{formatBytes(a.size)}</span>
                    <span>{date(a.updatedAt)}</span>
                  </li>
                ))}
                {r.assets.length === 0 && <li>{t('github.releases.noAssets')}</li>}
              </ul>
            )}
          </li>
        ))}
        {items.length === 0 && !error && <li className="px-2 py-1 text-zinc-500">{t('github.releases.empty')}</li>}
      </ul>
      {more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void load(page + 1)}>
          {t('git.history.more')}
        </button>
      )}
    </>
  )
}
