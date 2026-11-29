// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Pull Requests do repositório ligado: lista por estado e criação a partir do branch atual. */
import { useCallback, useEffect, useId, useState } from 'react'
import type { GitHubPullRequest, GitHubRepoContext } from '@shared/github'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrap, type GitHubFailure } from '@/store/github'
import { useVersionControl } from '@/store/versionControl'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitHubErrorBox, OpenOnGitHub, WithRepoContext, useDate } from './common'

type State = 'open' | 'closed' | 'all'

export function StateFilter({ value, onChange }: { value: State; onChange: (s: State) => void }) {
  const t = useT()
  return (
    <div className="flex gap-3" role="radiogroup">
      {(['open', 'closed', 'all'] as const).map((s) => (
        <label key={s} className="flex items-center gap-1">
          <input type="radio" checked={value === s} onChange={() => onChange(s)} />
          {t(`github.state.${s}`)}
        </label>
      ))}
    </div>
  )
}

export function GitHubPullRequestsBody() {
  return <WithRepoContext>{(ctx) => <Pulls ctx={ctx} />}</WithRepoContext>
}

function Pulls({ ctx }: { ctx: GitHubRepoContext }) {
  const t = useT()
  const date = useDate()
  const branch = useVersionControl((s) => s.repo?.branch ?? '')
  const [state, setState] = useState<State>('open')
  const [items, setItems] = useState<GitHubPullRequest[]>([])
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<GitHubFailure | null>(null)
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [head, setHead] = useState(branch)
  const [base, setBase] = useState(ctx.repository.defaultBranch)
  const [draft, setDraft] = useState(false)
  const ids = { title: useId(), body: useId(), head: useId(), base: useId() }

  const load = useCallback(
    async (p: number) => {
      const data = unwrap(await window.api.github.pulls({ owner: ctx.owner, repo: ctx.repo, state, page: p }), setError)
      if (!data) return
      setItems((list) => (p === 1 ? data.items : [...list, ...data.items]))
      setMore(data.hasMore)
      setPage(p)
    },
    [ctx, state]
  )
  useEffect(() => void load(1), [load])

  const create = async (): Promise<void> => {
    setError(null)
    const pr = unwrap(await window.api.github.createPull({ owner: ctx.owner, repo: ctx.repo, title: title.trim(), body, head: head.trim(), base: base.trim(), draft }), setError)
    if (!pr) return
    useNotice.getState().show(t('github.pulls.created', { n: pr.number }))
    setCreating(false)
    setTitle('')
    setBody('')
    await load(1)
  }

  return (
    <>
      {error && <GitHubErrorBox error={error} onClose={() => setError(null)} />}
      {creating ? (
        <div className="flex flex-col gap-2 rounded border border-border p-2">
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
            <label htmlFor={ids.title}>{t('github.title')}</label>
            <input id={ids.title} value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} autoFocus />
            <label htmlFor={ids.head}>{t('github.pulls.head')}</label>
            <input id={ids.head} value={head} onChange={(e) => setHead(e.target.value)} className={`${fieldClass} font-mono`} />
            <label htmlFor={ids.base}>{t('github.pulls.base')}</label>
            <input id={ids.base} value={base} onChange={(e) => setBase(e.target.value)} className={`${fieldClass} font-mono`} />
          </div>
          <label htmlFor={ids.body} className="flex flex-col gap-1">
            {t('github.body')}
            <textarea id={ids.body} value={body} onChange={(e) => setBody(e.target.value)} rows={5} className={`${fieldClass} font-mono text-[12px]`} />
          </label>
          <p className="text-[12px] text-zinc-500">{t('github.pulls.pushFirst')}</p>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={draft} onChange={(e) => setDraft(e.target.checked)} />
              {t('github.pulls.draft')}
            </label>
            <div className="flex gap-2">
              <button type="button" className={buttonClass} onClick={() => setCreating(false)}>
                {t('common.cancel')}
              </button>
              <button type="button" className={primaryButtonClass} disabled={!title.trim() || !head.trim() || !base.trim()} onClick={() => void create()}>
                {t('github.pulls.create')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <StateFilter value={state} onChange={setState} />
          <button type="button" className={buttonClass} onClick={() => setCreating(true)}>
            {t('github.pulls.new')}
          </button>
        </div>
      )}
      <ul className="max-h-[45vh] overflow-auto rounded border border-border" data-testid="github-pulls">
        {items.map((pr) => (
          <li key={pr.number} className="flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0">
            <span className="font-mono text-[12px] text-zinc-500">#{pr.number}</span>
            <span className="min-w-0 flex-1 truncate">{pr.title}</span>
            {pr.draft && <span className="rounded bg-zinc-100 px-1 text-[11px]">{t('github.pulls.draft')}</span>}
            <span className="shrink-0 text-[11px] text-zinc-500">
              {pr.merged ? t('github.pulls.merged') : t(`github.state.${pr.state}`)} · {pr.head} → {pr.base} · {pr.author} · {date(pr.createdAt)}
            </span>
            <OpenOnGitHub url={pr.htmlUrl} />
          </li>
        ))}
        {items.length === 0 && !error && <li className="px-2 py-1 text-zinc-500">{t('github.pulls.empty')}</li>}
      </ul>
      {more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void load(page + 1)}>
          {t('git.history.more')}
        </button>
      )}
    </>
  )
}
