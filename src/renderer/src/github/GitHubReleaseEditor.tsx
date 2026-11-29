// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Novo release: tag (existente ou nova), nome, descrição em Markdown, rascunho, pré-release e commit de destino. */
import { useEffect, useId, useState } from 'react'
import { isValidRefName } from '@shared/git'
import type { GitHubRepoContext as Ctx } from '@shared/github'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrap, type GitHubFailure } from '@/store/github'
import { useVersionControl } from '@/store/versionControl'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitHubErrorBox } from './common'

export function GitHubReleaseEditor({ ctx, onDone }: { ctx: Ctx; onDone: (created: boolean) => void }) {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const [tags, setTags] = useState<string[]>([])
  const [tag, setTag] = useState('')
  const [name, setName] = useState('')
  const [body, setBody] = useState('')
  const [target, setTarget] = useState('')
  const [draft, setDraft] = useState(true)
  const [prerelease, setPrerelease] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<GitHubFailure | null>(null)
  const ids = { tag: useId(), name: useId(), body: useId(), target: useId(), list: useId() }
  const valid = isValidRefName(tag.trim()) && (!target.trim() || isValidRefName(target.trim()))

  useEffect(() => {
    if (!repo) return
    void window.api.git.tags(repo.repositoryPath).then((res) => res.ok && setTags(res.data.map((x) => x.name)))
  }, [repo])

  const create = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const release = unwrap(
        await window.api.github.createRelease({
          owner: ctx.owner,
          repo: ctx.repo,
          tagName: tag.trim(),
          name: name.trim() || undefined,
          body,
          draft,
          prerelease,
          target: target.trim() || undefined
        }),
        setError
      )
      if (!release) return
      useNotice.getState().show(t('github.releases.created', { tag: release.tagName }))
      onDone(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2 text-sm" data-testid="github-release-editor">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5">
        <label htmlFor={ids.tag}>{t('github.releases.tag')}</label>
        <input id={ids.tag} list={ids.list} value={tag} onChange={(e) => setTag(e.target.value)} className={`${fieldClass} w-60 font-mono`} placeholder="v1.2.0" autoFocus />
        <datalist id={ids.list}>
          {tags.map((x) => (
            <option key={x} value={x} />
          ))}
        </datalist>
        <label htmlFor={ids.target}>{t('github.releases.target')}</label>
        <input id={ids.target} value={target} onChange={(e) => setTarget(e.target.value)} className={`${fieldClass} w-60 font-mono`} placeholder={ctx.repository.defaultBranch} />
        <label htmlFor={ids.name}>{t('github.releases.name')}</label>
        <input id={ids.name} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} maxLength={250} />
      </div>
      {tag.trim() && !isValidRefName(tag.trim()) && <p className="text-[12px] text-red-700">{t('github.releases.invalidTag')}</p>}
      <p className="text-[12px] text-zinc-500">{tags.includes(tag.trim()) ? t('github.releases.existingTag') : t('github.releases.newTag')}</p>
      <label htmlFor={ids.body} className="flex flex-col gap-1">
        {t('github.releases.notes')}
        <textarea id={ids.body} value={body} onChange={(e) => setBody(e.target.value)} rows={8} className={`${fieldClass} font-mono text-[12px]`} />
      </label>
      <div className="flex gap-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={draft} onChange={(e) => setDraft(e.target.checked)} />
          {t('github.releases.draft')}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={prerelease} onChange={(e) => setPrerelease(e.target.checked)} />
          {t('github.releases.prerelease')}
        </label>
      </div>
      {error && <GitHubErrorBox error={error} />}
      <div className="flex justify-end gap-2">
        <button type="button" className={buttonClass} onClick={() => onDone(false)}>
          {t('common.cancel')}
        </button>
        <button type="button" className={primaryButtonClass} disabled={!valid || busy} onClick={() => void create()}>
          {draft ? t('github.releases.saveDraft') : t('github.releases.publish')}
        </button>
      </div>
    </div>
  )
}
