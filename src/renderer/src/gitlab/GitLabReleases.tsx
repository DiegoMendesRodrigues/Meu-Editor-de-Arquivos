// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Releases do projeto: lista, criação (tag existente ou nova a partir de um ref) e exclusão (confirmada no Main). */
import { useId, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrapGitLab, type GitLabFailure, type GitLabTarget } from '@/store/gitlab'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitLabErrorBox, OpenOnGitLab, WithProject, listClass, rowClass, useDate, usePaged } from './common'

export function GitLabReleasesBody() {
  return <WithProject>{(target) => <Releases target={target} />}</WithProject>
}

function Releases({ target }: { target: GitLabTarget }) {
  const t = useT()
  const date = useDate()
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<GitLabFailure | null>(null)
  const [tag, setTag] = useState('')
  const [name, setName] = useState('')
  const [ref, setRef] = useState(target.project.defaultBranch)
  const [description, setDescription] = useState('')
  const ids = { tag: useId(), name: useId(), ref: useId(), desc: useId() }
  const base = { instanceId: target.instanceId, projectId: target.project.id }
  const list = usePaged((page) => window.api.gitlab.releases({ ...base, page }), [target.instanceId, target.project.id])

  const create = async (): Promise<void> => {
    const rel = unwrapGitLab(await window.api.gitlab.createRelease({ ...base, tagName: tag.trim(), name: name.trim() || undefined, description, ref: ref.trim() || undefined }), setError)
    if (!rel) return
    useNotice.getState().show(t('gitlab.releases.created', { tag: rel.tagName }))
    setCreating(false)
    setTag('')
    setName('')
    setDescription('')
    await list.reload()
  }

  if (creating) {
    return (
      <div className="flex flex-col gap-2 text-sm" data-testid="gitlab-release-form">
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
          <label htmlFor={ids.tag}>{t('gitlab.releases.tag')}</label>
          <input id={ids.tag} value={tag} onChange={(e) => setTag(e.target.value)} className={`${fieldClass} font-mono`} placeholder="v1.0.0" />
          <label htmlFor={ids.ref}>{t('gitlab.releases.ref')}</label>
          <input id={ids.ref} value={ref} onChange={(e) => setRef(e.target.value)} className={`${fieldClass} font-mono`} />
          <label htmlFor={ids.name}>{t('gitlab.releases.name')}</label>
          <input id={ids.name} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} maxLength={250} />
        </div>
        <label htmlFor={ids.desc}>{t('gitlab.description')}</label>
        <textarea id={ids.desc} value={description} onChange={(e) => setDescription(e.target.value)} className={`${fieldClass} h-24`} maxLength={65536} />
        {error && <GitLabErrorBox error={error} />}
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={() => setCreating(false)}>
            {t('common.cancel')}
          </button>
          <button type="button" className={primaryButtonClass} disabled={!tag.trim()} onClick={() => void create()}>
            {t('gitlab.releases.create')}
          </button>
        </div>
      </div>
    )
  }

  const err = error ?? list.error
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-end">
        <button type="button" className={buttonClass} onClick={() => setCreating(true)}>
          {t('gitlab.releases.new')}
        </button>
      </div>
      {err && <GitLabErrorBox error={err} onClose={() => (setError(null), list.setError(null))} />}
      <ul className={listClass} data-testid="gitlab-releases">
        {list.items.map((r) => (
          <li key={r.tagName} className={rowClass} data-testid="gitlab-release">
            <span className="min-w-0 flex-1">
              <span className="block truncate">{r.name}</span>
              <span className="block truncate font-mono text-[11px] text-zinc-500">
                {r.tagName} · {date(r.releasedAt)}
                {r.assets > 0 && ` · ${t('gitlab.releases.assets', { n: r.assets })}`}
              </span>
            </span>
            <OpenOnGitLab instanceId={target.instanceId} url={r.webUrl} />
            <button
              type="button"
              className="rounded p-1 hover:bg-zinc-200"
              aria-label={t('gitlab.releases.delete', { tag: r.tagName })}
              title={t('gitlab.releases.delete', { tag: r.tagName })}
              onClick={async () => {
                const res = await window.api.gitlab.deleteRelease({ ...base, tagName: r.tagName })
                if (!res.ok) return res.code === 'cancelled' ? undefined : setError({ code: res.code })
                await list.reload()
              }}
            >
              <Trash2 size={13} />
            </button>
          </li>
        ))}
        {list.items.length === 0 && !list.loading && !list.error && <li className="px-2 py-1 text-sm text-zinc-500">{t('gitlab.releases.empty')}</li>}
      </ul>
      {list.more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void list.loadMore()}>
          {t('git.history.more')}
        </button>
      )}
    </div>
  )
}
