// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * GitHub Actions: workflows e execuções do repositório ligado; executar um workflow manualmente (o Main
 * pede confirmação). A lista só se atualiza sozinha enquanto esta janela está aberta e há execução em andamento.
 */
import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { canWrite, type GitHubRepoContext, type GitHubWorkflow, type GitHubWorkflowRun } from '@shared/github'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrap, type GitHubFailure } from '@/store/github'
import { buttonClass, fieldClass } from '@/components/Modal'
import { GitHubErrorBox, OpenOnGitHub, WithRepoContext, smallButton, useDate } from './common'

/** Intervalo da atualização automática enquanto há execução em andamento. */
export const RUN_REFRESH_MS = 15_000

export function RunBadge({ run }: { run: GitHubWorkflowRun }) {
  const t = useT()
  const done = run.status === 'completed'
  const color = !done ? 'bg-blue-100 text-blue-800' : run.conclusion === 'success' ? 'bg-green-100 text-green-800' : run.conclusion === 'cancelled' || run.conclusion === 'skipped' ? 'bg-zinc-100 text-zinc-700' : 'bg-red-100 text-red-800'
  const key = done ? `github.run.${run.conclusion ?? 'unknown'}` : `github.run.${run.status === 'queued' ? 'queued' : 'running'}`
  const label = t(key as never)
  return (
    <span className={`rounded px-1 text-[11px] ${color}`} data-status={run.status} data-conclusion={run.conclusion ?? ''}>
      {label === key ? (run.conclusion ?? run.status) : label}
    </span>
  )
}

export function GitHubActionsBody() {
  return <WithRepoContext>{(ctx) => <Actions ctx={ctx} />}</WithRepoContext>
}

function Actions({ ctx }: { ctx: GitHubRepoContext }) {
  const t = useT()
  const date = useDate()
  const [workflows, setWorkflows] = useState<GitHubWorkflow[]>([])
  const [selected, setSelected] = useState<number | undefined>(undefined)
  const [runs, setRuns] = useState<GitHubWorkflowRun[]>([])
  const [ref, setRef] = useState(ctx.repository.defaultBranch)
  const [error, setError] = useState<GitHubFailure | null>(null)

  useEffect(() => {
    void window.api.github.workflows({ owner: ctx.owner, repo: ctx.repo }).then((res) => {
      const data = unwrap(res, setError)
      if (data) setWorkflows(data)
    })
  }, [ctx])

  const loadRuns = useCallback(async () => {
    const data = unwrap(await window.api.github.runs({ owner: ctx.owner, repo: ctx.repo, workflowId: selected }), setError)
    if (data) setRuns(data.items)
  }, [ctx, selected])
  useEffect(() => void loadRuns(), [loadRuns])

  const running = runs.some((r) => r.status !== 'completed')
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => void loadRuns(), RUN_REFRESH_MS)
    return () => clearTimeout(id)
  }, [running, runs, loadRuns])

  const dispatch = async (wf: GitHubWorkflow): Promise<void> => {
    const res = await window.api.github.dispatchWorkflow({ owner: ctx.owner, repo: ctx.repo, workflowId: wf.id, ref: ref.trim() })
    if (!res.ok) return void (res.code !== 'cancelled' && setError({ code: res.code }))
    useNotice.getState().show(t('github.actions.dispatched', { name: wf.name }))
    setSelected(wf.id)
    // O GitHub leva alguns segundos para registrar a execução.
    setTimeout(() => void loadRuns(), 3000)
  }

  const writable = canWrite(ctx.repository.permissions)
  return (
    <>
      {error && <GitHubErrorBox error={error} onClose={() => setError(null)} />}
      <section>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('github.actions.workflows')}</h3>
        <ul className="max-h-40 overflow-auto rounded border border-border" data-testid="github-workflows">
          <li>
            <button type="button" className={`w-full px-2 py-1 text-left hover:bg-zinc-100 ${selected === undefined ? 'bg-blue-50' : ''}`} onClick={() => setSelected(undefined)}>
              {t('github.actions.allRuns')}
            </button>
          </li>
          {workflows.map((wf) => (
            <li key={wf.id} className={`flex items-center gap-2 border-t border-border px-2 py-1 ${selected === wf.id ? 'bg-blue-50' : ''}`}>
              <button type="button" className="min-w-0 flex-1 truncate text-left" onClick={() => setSelected(wf.id)}>
                {wf.name} <span className="font-mono text-[11px] text-zinc-400">{wf.path}</span>
              </button>
              {writable && wf.state === 'active' && (
                <button type="button" className={smallButton} onClick={() => void dispatch(wf)}>
                  {t('github.actions.run')}
                </button>
              )}
            </li>
          ))}
        </ul>
        {writable && (
          <label className="mt-1 flex items-center gap-2 text-[12px]">
            {t('github.actions.ref')}
            <input value={ref} onChange={(e) => setRef(e.target.value)} className={`${fieldClass} w-48 font-mono text-[12px]`} />
          </label>
        )}
      </section>
      <section>
        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('github.actions.runs')}</h3>
          <button type="button" className={`${buttonClass} flex items-center gap-1`} onClick={() => void loadRuns()}>
            <RefreshCw size={12} /> {t('sidebar.refresh')}
          </button>
        </div>
        <ul className="max-h-[35vh] overflow-auto rounded border border-border" data-testid="github-runs">
          {runs.map((run) => (
            <li key={run.id} className="flex items-center gap-2 border-b border-border px-2 py-1 last:border-b-0">
              <RunBadge run={run} />
              <span className="min-w-0 flex-1 truncate">
                {run.name} #{run.runNumber} <span className="text-zinc-500">— {run.displayTitle}</span>
              </span>
              <span className="shrink-0 text-[11px] text-zinc-500">
                {run.event} · {run.headBranch ?? ''} · {date(run.createdAt)}
              </span>
              <OpenOnGitHub url={run.htmlUrl} />
            </li>
          ))}
          {runs.length === 0 && !error && <li className="px-2 py-1 text-zinc-500">{t('github.actions.noRuns')}</li>}
        </ul>
      </section>
    </>
  )
}
