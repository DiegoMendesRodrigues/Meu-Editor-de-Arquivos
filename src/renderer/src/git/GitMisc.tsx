// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Clonar repositório, Stash e Tags. */
import { useCallback, useEffect, useId, useState } from 'react'
import { isAllowedRemoteUrl, isValidRefName, type GitStash, type GitTag } from '@shared/git'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { useVersionControl, type GitFailure } from '@/store/versionControl'
import { useWorkspace } from '@/store/workspace'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitErrorBox } from './GitErrorBox'
import { revealPanel } from './actions'

let cloneOp = 0

export function GitCloneBody({ initialUrl = '' }: { initialUrl?: string }) {
  const t = useT()
  const [url, setUrl] = useState(initialUrl)
  const [branch, setBranch] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<GitFailure | null>(null)
  const ids = { url: useId(), branch: useId() }
  const validUrl = isAllowedRemoteUrl(url.trim())
  const validBranch = !branch.trim() || isValidRefName(branch.trim())

  const clone = async (): Promise<void> => {
    const opId = `clone${++cloneOp}`
    setBusy(opId)
    setError(null)
    try {
      const res = await window.api.git.clone({ url: url.trim(), branch: branch.trim() || undefined, opId })
      if (!res.ok) {
        if (res.code !== 'cancelled') setError({ code: res.code, detail: res.detail })
        return
      }
      if (!res.data) return
      useWorkspace.getState().setFolder({ path: res.data.path, name: res.data.name })
      await useVersionControl.getState().openFolder(res.data.path)
      useVersionControl.getState().closeView()
      revealPanel()
      useNotice.getState().show(t('git.done.clone', { name: res.data.name }))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <label htmlFor={ids.url} className="flex flex-col gap-1">
        {t('git.clone.url')}
        <input id={ids.url} autoFocus value={url} onChange={(e) => setUrl(e.target.value)} className={`${fieldClass} font-mono`} placeholder="https://github.com/usuario/projeto.git" />
      </label>
      {url.trim() && !validUrl && <p className="text-[12px] text-red-700">{t('git.err.invalidUrl')}</p>}
      <label htmlFor={ids.branch} className="flex flex-col gap-1">
        {t('git.clone.branch')}
        <input id={ids.branch} value={branch} onChange={(e) => setBranch(e.target.value)} className={`${fieldClass} w-60 font-mono`} placeholder={t('git.clone.defaultBranch')} />
      </label>
      <p className="text-zinc-500">{t('git.clone.where')}</p>
      {error && <GitErrorBox error={error} />}
      <div className="flex justify-end gap-2">
        {busy && (
          <button type="button" className={buttonClass} onClick={() => void window.api.git.cancel(busy)}>
            {t('common.cancel')}
          </button>
        )}
        <button type="button" className={primaryButtonClass} disabled={!validUrl || !validBranch || !!busy} onClick={() => void clone()}>
          {busy ? t('git.clone.running') : t('git.clone.run')}
        </button>
      </div>
    </div>
  )
}

export function GitStashBody() {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const run = useVersionControl((s) => s.run)
  const busy = useVersionControl((s) => s.busy)
  const error = useVersionControl((s) => s.error)
  const setError = useVersionControl((s) => s.setError)
  const [list, setList] = useState<GitStash[]>([])
  const [message, setMessage] = useState('')
  const [untracked, setUntracked] = useState(true)
  const msgId = useId()

  const load = useCallback(async () => {
    if (!repo) return
    const res = await window.api.git.stashList(repo.repositoryPath)
    if (res.ok) setList(res.data)
  }, [repo])
  useEffect(() => void load(), [load])

  return (
    <div className="flex flex-col gap-3 text-sm">
      {error && <GitErrorBox error={error} onClose={() => setError(null)} />}
      <div className="flex items-end gap-2">
        <label htmlFor={msgId} className="flex flex-1 flex-col gap-1">
          {t('git.stash.message')}
          <input id={msgId} value={message} onChange={(e) => setMessage(e.target.value)} className={fieldClass} />
        </label>
        <button
          type="button"
          className={primaryButtonClass}
          disabled={!!busy || !repo || repo.isClean}
          onClick={() => void run('stash', (path) => window.api.git.stashSave({ path, message, includeUntracked: untracked })).then(() => setMessage(''))}
        >
          {t('git.stash.save')}
        </button>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={untracked} onChange={(e) => setUntracked(e.target.checked)} />
        {t('git.stash.includeUntracked')}
      </label>
      {list.length === 0 ? (
        <p className="text-zinc-500">{t('git.stash.empty')}</p>
      ) : (
        <ul className="max-h-72 overflow-auto rounded border border-border">
          {list.map((s) => (
            <li key={s.ref} className="flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0" data-stash={s.index}>
              <span className="font-mono text-[12px] text-zinc-500">{s.ref}</span>
              <span className="min-w-0 flex-1 truncate">{s.message}</span>
              <button type="button" disabled={!!busy} className="rounded border border-border px-2 text-[12px] hover:bg-zinc-100" onClick={() => void run('stash', (path) => window.api.git.stashApply({ path, index: s.index, pop: true })).then(load)}>
                {t('git.stash.pop')}
              </button>
              <button type="button" disabled={!!busy} className="rounded border border-border px-2 text-[12px] hover:bg-zinc-100" onClick={() => void run('stash', (path) => window.api.git.stashApply({ path, index: s.index })).then(load)}>
                {t('git.stash.apply')}
              </button>
              <button type="button" disabled={!!busy} className="rounded border border-border px-2 text-[12px] hover:bg-zinc-100" onClick={() => void run('stash', (path) => window.api.git.stashDrop({ path, index: s.index }), () => undefined).then(load)}>
                {t('git.stash.drop')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function GitTagsBody() {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const run = useVersionControl((s) => s.run)
  const busy = useVersionControl((s) => s.busy)
  const error = useVersionControl((s) => s.error)
  const setError = useVersionControl((s) => s.setError)
  const [list, setList] = useState<GitTag[]>([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [push, setPush] = useState(false)
  const ids = { name: useId(), msg: useId() }
  const valid = isValidRefName(name.trim())
  const hasRemote = (repo?.remotes.length ?? 0) > 0

  const load = useCallback(async () => {
    if (!repo) return
    const res = await window.api.git.tags(repo.repositoryPath)
    if (res.ok) setList(res.data)
  }, [repo])
  useEffect(() => void load(), [load])

  const create = async (): Promise<void> => {
    const res = await run('tag', (path) => window.api.git.createTag({ path, name: name.trim(), message: message.trim() || undefined, push: push && hasRemote }), (tags) => setList(tags))
    if (res) {
      setName('')
      setMessage('')
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      {error && <GitErrorBox error={error} onClose={() => setError(null)} />}
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
        <label htmlFor={ids.name}>{t('git.tags.name')}</label>
        <input id={ids.name} value={name} onChange={(e) => setName(e.target.value)} className={`${fieldClass} w-60 font-mono`} placeholder="v1.2.0" />
        <label htmlFor={ids.msg}>{t('git.tags.message')}</label>
        <input id={ids.msg} value={message} onChange={(e) => setMessage(e.target.value)} className={fieldClass} placeholder={t('git.tags.lightweight')} />
      </div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={push} disabled={!hasRemote} onChange={(e) => setPush(e.target.checked)} />
          {t('git.tags.push')}
        </label>
        <button type="button" className={primaryButtonClass} disabled={!valid || !!busy} onClick={() => void create()}>
          {t('git.tags.create')}
        </button>
      </div>
      {list.length === 0 ? (
        <p className="text-zinc-500">{t('git.tags.empty')}</p>
      ) : (
        <ul className="max-h-72 overflow-auto rounded border border-border" data-testid="git-tags">
          {list.map((tag) => (
            <li key={tag.name} className="flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0">
              <span className="font-mono text-[13px] font-medium">{tag.name}</span>
              <span className="font-mono text-[11px] text-zinc-400">{tag.hash}</span>
              <span className="min-w-0 flex-1 truncate text-zinc-600">{tag.subject}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
