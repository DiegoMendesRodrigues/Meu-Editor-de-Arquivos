// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Branches: lista local e remota, trocar, criar e excluir (a exclusão confirma numa janela do sistema). */
import { useCallback, useEffect, useId, useState } from 'react'
import { Check, GitBranch as BranchIcon, Trash2 } from 'lucide-react'
import { isValidRefName, type GitBranch } from '@shared/git'
import { useT } from '@/i18n'
import { useVersionControl } from '@/store/versionControl'
import { fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitErrorBox } from './GitErrorBox'

export function GitBranchesBody() {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const run = useVersionControl((s) => s.run)
  const busy = useVersionControl((s) => s.busy)
  const error = useVersionControl((s) => s.error)
  const setError = useVersionControl((s) => s.setError)
  const [list, setList] = useState<GitBranch[]>([])
  const [name, setName] = useState('')
  const nameId = useId()

  const load = useCallback(async () => {
    if (!repo) return
    const res = await window.api.git.branches(repo.repositoryPath)
    if (res.ok) setList(res.data)
  }, [repo])
  useEffect(() => void load(), [load])

  const create = async (): Promise<void> => {
    const created = await run('branch', (path) => window.api.git.createBranch({ path, name: name.trim(), checkout: true }))
    if (created) setName('')
  }
  const remove = async (b: GitBranch, force = false): Promise<void> => {
    const res = await run('branch', (path) => window.api.git.deleteBranch({ path, name: b.name, force }), () => undefined)
    if (res === null && useVersionControl.getState().error?.code === 'branchNotMerged') {
      setError(null)
      await remove(b, true)
      return
    }
    await load()
  }

  const valid = isValidRefName(name.trim())
  const local = list.filter((b) => !b.remote)
  const remote = list.filter((b) => b.remote)

  const row = (b: GitBranch) => (
    <li key={`${b.remote}:${b.name}`} className="flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0" data-branch={b.name}>
      {b.current ? <Check size={14} className="text-accent" /> : <BranchIcon size={14} className="text-zinc-400" />}
      <span className={`flex-1 truncate font-mono text-[13px] ${b.current ? 'font-semibold' : ''}`}>{b.name}</span>
      {b.upstream && <span className="text-[11px] text-zinc-400">{b.upstream}</span>}
      {(b.ahead || b.behind) && (
        <span className="text-[11px] text-zinc-500">
          ↑{b.ahead ?? 0} ↓{b.behind ?? 0}
        </span>
      )}
      {!b.current && (
        <button
          type="button"
          disabled={!!busy}
          onClick={() => void run('checkout', (path) => window.api.git.checkoutBranch({ path, name: b.name, remote: b.remote })).then(load)}
          className="rounded border border-border px-2 text-[12px] hover:bg-zinc-100 disabled:opacity-50"
        >
          {t('git.branches.checkout')}
        </button>
      )}
      {!b.current && !b.remote && (
        <button type="button" disabled={!!busy} title={t('git.branches.delete')} aria-label={`${t('git.branches.delete')}: ${b.name}`} onClick={() => void remove(b)} className="rounded p-0.5 text-zinc-500 hover:bg-zinc-200">
          <Trash2 size={14} />
        </button>
      )}
    </li>
  )

  return (
    <div className="flex flex-col gap-3 text-sm">
      {error && <GitErrorBox error={error} onClose={() => setError(null)} />}
      <div className="flex items-end gap-2">
        <label htmlFor={nameId} className="flex flex-1 flex-col gap-1">
          {t('git.branches.newName')}
          <input
            id={nameId}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && valid && void create()}
            className={`${fieldClass} font-mono`}
            placeholder="feature/minha-mudanca"
          />
        </label>
        <button type="button" className={primaryButtonClass} disabled={!valid || !!busy} onClick={() => void create()}>
          {t('git.branches.create')}
        </button>
      </div>
      {name.trim() && !valid && <p className="text-[12px] text-red-700">{t('git.branches.invalidName')}</p>}
      <section>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('git.branches.local')}</h3>
        <ul className="max-h-60 overflow-auto rounded border border-border">{local.map(row)}</ul>
      </section>
      {remote.length > 0 && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('git.branches.remote')}</h3>
          <ul className="max-h-48 overflow-auto rounded border border-border">{remote.map(row)}</ul>
        </section>
      )}
    </div>
  )
}
