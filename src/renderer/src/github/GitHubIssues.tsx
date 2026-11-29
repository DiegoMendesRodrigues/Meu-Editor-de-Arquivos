// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Issues do repositório ligado: lista, criação, comentário, fechar e reabrir. */
import { useCallback, useEffect, useId, useState } from 'react'
import type { GitHubIssue, GitHubRepoContext } from '@shared/github'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrap, type GitHubFailure } from '@/store/github'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitHubErrorBox, OpenOnGitHub, WithRepoContext, smallButton, useDate } from './common'
import { StateFilter } from './GitHubPullRequests'

type State = 'open' | 'closed' | 'all'

export function GitHubIssuesBody() {
  return <WithRepoContext>{(ctx) => <Issues ctx={ctx} />}</WithRepoContext>
}

function Issues({ ctx }: { ctx: GitHubRepoContext }) {
  const t = useT()
  const date = useDate()
  const [state, setState] = useState<State>('open')
  const [items, setItems] = useState<GitHubIssue[]>([])
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<GitHubFailure | null>(null)
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [commentOn, setCommentOn] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const ids = { title: useId(), body: useId(), comment: useId() }
  const target = { owner: ctx.owner, repo: ctx.repo }

  const load = useCallback(
    async (p: number) => {
      const data = unwrap(await window.api.github.issues({ owner: ctx.owner, repo: ctx.repo, state, page: p }), setError)
      if (!data) return
      setItems((list) => (p === 1 ? data.items : [...list, ...data.items]))
      setMore(data.hasMore)
      setPage(p)
    },
    [ctx, state]
  )
  useEffect(() => void load(1), [load])

  const create = async (): Promise<void> => {
    const issue = unwrap(await window.api.github.createIssue({ ...target, title: title.trim(), body }), setError)
    if (!issue) return
    useNotice.getState().show(t('github.issues.created', { n: issue.number }))
    setCreating(false)
    setTitle('')
    setBody('')
    await load(1)
  }
  const toggle = async (issue: GitHubIssue): Promise<void> => {
    const res = unwrap(await window.api.github.setIssueState({ ...target, number: issue.number, state: issue.state === 'open' ? 'closed' : 'open' }), setError)
    if (res) await load(1)
  }
  const sendComment = async (number: number): Promise<void> => {
    const res = await window.api.github.commentIssue({ ...target, number, body: comment })
    if (!res.ok) return setError({ code: res.code })
    useNotice.getState().show(t('github.issues.commented'))
    setCommentOn(null)
    setComment('')
    await load(1)
  }

  return (
    <>
      {error && <GitHubErrorBox error={error} onClose={() => setError(null)} />}
      {creating ? (
        <div className="flex flex-col gap-2 rounded border border-border p-2">
          <label htmlFor={ids.title} className="flex flex-col gap-1">
            {t('github.title')}
            <input id={ids.title} value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} autoFocus />
          </label>
          <label htmlFor={ids.body} className="flex flex-col gap-1">
            {t('github.body')}
            <textarea id={ids.body} value={body} onChange={(e) => setBody(e.target.value)} rows={5} className={`${fieldClass} font-mono text-[12px]`} />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonClass} onClick={() => setCreating(false)}>
              {t('common.cancel')}
            </button>
            <button type="button" className={primaryButtonClass} disabled={!title.trim()} onClick={() => void create()}>
              {t('github.issues.create')}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <StateFilter value={state} onChange={setState} />
          <button type="button" className={buttonClass} onClick={() => setCreating(true)}>
            {t('github.issues.new')}
          </button>
        </div>
      )}
      <ul className="max-h-[45vh] overflow-auto rounded border border-border" data-testid="github-issues">
        {items.map((issue) => (
          <li key={issue.number} className="border-b border-border px-2 py-1 last:border-b-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[12px] text-zinc-500">#{issue.number}</span>
              <span className="min-w-0 flex-1 truncate">{issue.title}</span>
              {issue.labels.slice(0, 3).map((l) => (
                <span key={l} className="rounded bg-zinc-100 px-1 text-[11px]">
                  {l}
                </span>
              ))}
              <span className="shrink-0 text-[11px] text-zinc-500">
                {t(`github.state.${issue.state}`)} · {issue.author} · {date(issue.createdAt)} · {t('github.issues.commentsCount', { n: issue.comments })}
              </span>
              <button type="button" className={smallButton} onClick={() => setCommentOn(commentOn === issue.number ? null : issue.number)}>
                {t('github.issues.comment')}
              </button>
              <button type="button" className={smallButton} onClick={() => void toggle(issue)}>
                {issue.state === 'open' ? t('github.issues.close') : t('github.issues.reopen')}
              </button>
              <OpenOnGitHub url={issue.htmlUrl} />
            </div>
            {commentOn === issue.number && (
              <div className="mt-1 flex gap-2">
                <textarea id={ids.comment} aria-label={t('github.issues.comment')} value={comment} onChange={(e) => setComment(e.target.value)} rows={2} className={`${fieldClass} text-[12px]`} autoFocus />
                <button type="button" className={primaryButtonClass} disabled={!comment.trim()} onClick={() => void sendComment(issue.number)}>
                  {t('github.issues.send')}
                </button>
              </div>
            )}
          </li>
        ))}
        {items.length === 0 && !error && <li className="px-2 py-1 text-zinc-500">{t('github.issues.empty')}</li>}
      </ul>
      {more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void load(page + 1)}>
          {t('git.history.more')}
        </button>
      )}
    </>
  )
}
