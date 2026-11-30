// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Merge requests do projeto: lista por estado, criação, aprovação, comentário e merge (com confirmação no Main). */
import { useId, useState } from 'react'
import type { GitLabMergeRequest, GitLabResponse } from '@shared/gitlab'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrapGitLab, type GitLabFailure, type GitLabTarget } from '@/store/gitlab'
import { useVersionControl } from '@/store/versionControl'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitLabErrorBox, OpenOnGitLab, WithProject, listClass, rowClass, smallButton, useDate, usePaged } from './common'

type MrState = 'opened' | 'merged' | 'closed' | 'all'

export function GitLabMergeRequestsBody() {
  return <WithProject>{(target) => <MergeRequests target={target} />}</WithProject>
}

export function StateSelect<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const t = useT()
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} className={`${fieldClass} w-auto`} aria-label={t('gitlab.filter.state')}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

function MergeRequests({ target }: { target: GitLabTarget }) {
  const t = useT()
  const date = useDate()
  const branch = useVersionControl((s) => s.repo?.branch ?? '')
  const [state, setState] = useState<MrState>('opened')
  const [creating, setCreating] = useState(false)
  const [commentOn, setCommentOn] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [error, setError] = useState<GitLabFailure | null>(null)
  const base = { instanceId: target.instanceId, projectId: target.project.id }
  const list = usePaged((page) => window.api.gitlab.mergeRequests({ ...base, state, page }), [target.instanceId, target.project.id, state])

  const act = async <T,>(call: Promise<GitLabResponse<T>>, notice: string): Promise<void> => {
    const res = await call
    if (!res.ok) return res.code === 'cancelled' ? undefined : setError({ code: res.code, detail: res.detail })
    useNotice.getState().show(notice)
    await list.reload()
  }

  if (creating) {
    return (
      <CreateMergeRequest
        target={target}
        defaultSource={target.source === 'local' ? branch : ''}
        onDone={async (mr) => {
          setCreating(false)
          if (mr) {
            useNotice.getState().show(t('gitlab.mr.created', { n: mr.iid }))
            await list.reload()
          }
        }}
      />
    )
  }

  const err = error ?? list.error
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <StateSelect<MrState>
          value={state}
          onChange={setState}
          options={[
            { value: 'opened', label: t('gitlab.state.opened') },
            { value: 'merged', label: t('gitlab.state.merged') },
            { value: 'closed', label: t('gitlab.state.closed') },
            { value: 'all', label: t('gitlab.state.all') }
          ]}
        />
        <span className="flex-1" />
        <button type="button" className={buttonClass} onClick={() => setCreating(true)}>
          {t('gitlab.mr.new')}
        </button>
      </div>
      {err && <GitLabErrorBox error={err} onClose={() => (setError(null), list.setError(null))} />}
      <ul className={listClass} data-testid="gitlab-mrs">
        {list.items.map((mr) => (
          <li key={mr.iid} className="border-b border-border last:border-b-0" data-testid="gitlab-mr">
            <div className={rowClass}>
              <span className="shrink-0 font-mono text-[12px] text-zinc-500">!{mr.iid}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">
                  {mr.draft && <span className="mr-1 rounded bg-zinc-100 px-1 text-[11px]">{t('gitlab.mr.draft')}</span>}
                  {mr.title}
                </span>
                <span className="block truncate text-[11px] text-zinc-500">
                  {mr.sourceBranch} → {mr.targetBranch} · {mr.author} · {date(mr.createdAt)}
                </span>
              </span>
              <span className="shrink-0 text-[11px]">{t(`gitlab.state.${mr.state === 'locked' ? 'opened' : mr.state}`)}</span>
              {mr.state === 'opened' && (
                <>
                  <button type="button" className={smallButton} onClick={() => void act(window.api.gitlab.approveMergeRequest({ ...base, iid: mr.iid }), t('gitlab.mr.approved', { n: mr.iid }))}>
                    {t('gitlab.mr.approve')}
                  </button>
                  <button type="button" className={smallButton} onClick={() => void act(window.api.gitlab.mergeMergeRequest({ ...base, iid: mr.iid }), t('gitlab.mr.merged', { n: mr.iid }))}>
                    {t('gitlab.mr.merge')}
                  </button>
                </>
              )}
              <button type="button" className={smallButton} onClick={() => setCommentOn(commentOn === mr.iid ? null : mr.iid)}>
                {t('gitlab.comment')}
              </button>
              <OpenOnGitLab instanceId={target.instanceId} url={mr.webUrl} />
            </div>
            {commentOn === mr.iid && (
              <CommentBox
                value={comment}
                onChange={setComment}
                onSend={async () => {
                  const res = await window.api.gitlab.commentMergeRequest({ ...base, iid: mr.iid, body: comment })
                  if (!res.ok) return setError({ code: res.code })
                  setComment('')
                  setCommentOn(null)
                  useNotice.getState().show(t('gitlab.commented'))
                }}
              />
            )}
          </li>
        ))}
        {list.items.length === 0 && !list.loading && !list.error && <li className="px-2 py-1 text-sm text-zinc-500">{t('gitlab.mr.empty')}</li>}
      </ul>
      {list.more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void list.loadMore()}>
          {t('git.history.more')}
        </button>
      )}
    </div>
  )
}

export function CommentBox({ value, onChange, onSend }: { value: string; onChange: (v: string) => void; onSend: () => Promise<void> }) {
  const t = useT()
  const id = useId()
  return (
    <div className="flex flex-col gap-1 px-2 pb-2">
      <label htmlFor={id} className="text-[12px] text-zinc-600">
        {t('gitlab.comment')}
      </label>
      <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${fieldClass} h-16`} maxLength={65536} />
      <button type="button" className={`${primaryButtonClass} self-end`} disabled={!value.trim()} onClick={() => void onSend()}>
        {t('gitlab.send')}
      </button>
    </div>
  )
}

function CreateMergeRequest({ target, defaultSource, onDone }: { target: GitLabTarget; defaultSource: string; onDone: (mr: GitLabMergeRequest | null) => void }) {
  const t = useT()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [source, setSource] = useState(defaultSource)
  const [targetBranch, setTargetBranch] = useState(target.project.defaultBranch)
  const [draft, setDraft] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<GitLabFailure | null>(null)
  const ids = { title: useId(), desc: useId(), source: useId(), target: useId() }
  const valid = title.trim() && source.trim() && targetBranch.trim() && source.trim() !== targetBranch.trim()

  const create = async (): Promise<void> => {
    setBusy(true)
    try {
      const mr = unwrapGitLab(
        await window.api.gitlab.createMergeRequest({ instanceId: target.instanceId, projectId: target.project.id, title: title.trim(), description, sourceBranch: source.trim(), targetBranch: targetBranch.trim(), draft }),
        setError
      )
      if (mr) onDone(mr)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2 text-sm" data-testid="gitlab-mr-form">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
        <label htmlFor={ids.source}>{t('gitlab.mr.source')}</label>
        <input id={ids.source} value={source} onChange={(e) => setSource(e.target.value)} className={`${fieldClass} font-mono`} />
        <label htmlFor={ids.target}>{t('gitlab.mr.target')}</label>
        <input id={ids.target} value={targetBranch} onChange={(e) => setTargetBranch(e.target.value)} className={`${fieldClass} font-mono`} />
        <label htmlFor={ids.title}>{t('gitlab.title')}</label>
        <input id={ids.title} value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} maxLength={255} />
      </div>
      <label htmlFor={ids.desc}>{t('gitlab.description')}</label>
      <textarea id={ids.desc} value={description} onChange={(e) => setDescription(e.target.value)} className={`${fieldClass} h-24`} maxLength={65536} />
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={draft} onChange={(e) => setDraft(e.target.checked)} />
        {t('gitlab.mr.draft')}
      </label>
      {error && <GitLabErrorBox error={error} />}
      <div className="flex justify-end gap-2">
        <button type="button" className={buttonClass} onClick={() => onDone(null)}>
          {t('common.cancel')}
        </button>
        <button type="button" className={primaryButtonClass} disabled={!valid || busy} onClick={() => void create()}>
          {t('gitlab.mr.create')}
        </button>
      </div>
    </div>
  )
}
