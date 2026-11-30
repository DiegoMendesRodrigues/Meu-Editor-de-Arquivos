// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Pipelines do projeto: lista, jobs de um pipeline, fim do log de um job (texto puro, limitado), repetir,
 * executar (manual), cancelar (confirmado no Main) e executar um pipeline com variáveis (não guardadas).
 */
import { useEffect, useId, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { GitLabJob, GitLabPipeline } from '@shared/gitlab'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrapGitLab, type GitLabFailure, type GitLabTarget } from '@/store/gitlab'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitLabErrorBox, OpenOnGitLab, WithProject, listClass, rowClass, smallButton, useDate, usePaged } from './common'

export function GitLabPipelinesBody() {
  return <WithProject>{(target) => <Pipelines target={target} />}</WithProject>
}

function Pipelines({ target }: { target: GitLabTarget }) {
  const t = useT()
  const date = useDate()
  const [running, setRunning] = useState(false)
  const [open, setOpen] = useState<GitLabPipeline | null>(null)
  const base = { instanceId: target.instanceId, projectId: target.project.id }
  const list = usePaged((page) => window.api.gitlab.pipelines({ ...base, page }), [target.instanceId, target.project.id])

  if (running) {
    return (
      <RunPipeline
        target={target}
        onDone={async (p) => {
          setRunning(false)
          if (p) {
            useNotice.getState().show(t('gitlab.pipelines.started', { id: p.id }))
            await list.reload()
          }
        }}
      />
    )
  }
  if (open) return <Jobs target={target} pipeline={open} onBack={() => setOpen(null)} />

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-end">
        <button type="button" className={buttonClass} onClick={() => setRunning(true)}>
          {t('gitlab.pipelines.run')}
        </button>
      </div>
      {list.error && <GitLabErrorBox error={list.error} onClose={() => list.setError(null)} />}
      <ul className={listClass} data-testid="gitlab-pipelines">
        {list.items.map((p) => (
          <li key={p.id} className={rowClass} data-testid="gitlab-pipeline">
            <span className="shrink-0 font-mono text-[12px] text-zinc-500">#{p.id}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-mono text-[12px]">
                {p.ref} · {p.sha.slice(0, 8)}
              </span>
              <span className="block truncate text-[11px] text-zinc-500">
                {p.source} · {date(p.createdAt)}
              </span>
            </span>
            <StatusBadge status={p.status} />
            <button type="button" className={smallButton} onClick={() => setOpen(p)}>
              {t('gitlab.pipelines.jobs')}
            </button>
            <OpenOnGitLab instanceId={target.instanceId} url={p.webUrl} />
          </li>
        ))}
        {list.items.length === 0 && !list.loading && !list.error && <li className="px-2 py-1 text-sm text-zinc-500">{t('gitlab.pipelines.empty')}</li>}
      </ul>
      {list.more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void list.loadMore()}>
          {t('git.history.more')}
        </button>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const color = status === 'success' ? 'bg-green-100 text-green-800' : status === 'failed' ? 'bg-red-100 text-red-800' : status === 'running' || status === 'pending' ? 'bg-blue-100 text-blue-800' : 'bg-zinc-100 text-zinc-700'
  return (
    <span className={`shrink-0 rounded px-1 text-[11px] ${color}`} data-status={status}>
      {status}
    </span>
  )
}

function Jobs({ target, pipeline, onBack }: { target: GitLabTarget; pipeline: GitLabPipeline; onBack: () => void }) {
  const t = useT()
  const [jobs, setJobs] = useState<GitLabJob[]>([])
  const [error, setError] = useState<GitLabFailure | null>(null)
  const [log, setLog] = useState<{ job: GitLabJob; text: string; truncated: boolean } | null>(null)
  const base = { instanceId: target.instanceId, projectId: target.project.id }

  const load = async (): Promise<void> => {
    const data = unwrapGitLab(await window.api.gitlab.jobs({ ...base, pipelineId: pipeline.id }), setError)
    if (data) setJobs(data)
  }
  useEffect(() => void load(), [pipeline.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const action = async (job: GitLabJob, kind: 'retry' | 'cancel' | 'play'): Promise<void> => {
    const call = kind === 'retry' ? window.api.gitlab.retryJob : kind === 'cancel' ? window.api.gitlab.cancelJob : window.api.gitlab.playJob
    const res = await call({ ...base, jobId: job.id })
    if (!res.ok) return res.code === 'cancelled' ? undefined : setError({ code: res.code })
    await load()
  }

  if (log) {
    return (
      <div className="flex flex-col gap-2 text-sm" data-testid="gitlab-job-log">
        <p className="font-mono text-[12px]">
          {log.job.stage} · {log.job.name}
        </p>
        {log.truncated && <p className="text-[12px] text-amber-700">{t('gitlab.jobs.truncated')}</p>}
        <pre className="max-h-[45vh] overflow-auto whitespace-pre-wrap rounded border border-border bg-zinc-50 p-2 font-mono text-[11px]">{log.text.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '')}</pre>
        <button type="button" className={`${buttonClass} self-start`} onClick={() => setLog(null)}>
          {t('gitlab.back')}
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="font-mono text-[12px]">
        #{pipeline.id} · {pipeline.ref}
      </p>
      {error && <GitLabErrorBox error={error} onClose={() => setError(null)} />}
      <ul className={listClass} data-testid="gitlab-jobs">
        {jobs.map((job) => (
          <li key={job.id} className={rowClass} data-testid="gitlab-job">
            <span className="min-w-0 flex-1 truncate">
              <span className="text-zinc-500">{job.stage}</span> · {job.name}
            </span>
            <StatusBadge status={job.status} />
            <button
              type="button"
              className={smallButton}
              onClick={async () => {
                const data = unwrapGitLab(await window.api.gitlab.jobLog({ ...base, jobId: job.id }), setError)
                if (data) setLog({ job, ...data })
              }}
            >
              {t('gitlab.jobs.log')}
            </button>
            {job.status === 'manual' && (
              <button type="button" className={smallButton} onClick={() => void action(job, 'play')}>
                {t('gitlab.jobs.play')}
              </button>
            )}
            {(job.status === 'running' || job.status === 'pending') && (
              <button type="button" className={smallButton} onClick={() => void action(job, 'cancel')}>
                {t('gitlab.jobs.cancel')}
              </button>
            )}
            {(job.status === 'failed' || job.status === 'canceled' || job.status === 'success') && (
              <button type="button" className={smallButton} onClick={() => void action(job, 'retry')}>
                {t('gitlab.jobs.retry')}
              </button>
            )}
            <OpenOnGitLab instanceId={target.instanceId} url={job.webUrl} />
          </li>
        ))}
        {jobs.length === 0 && !error && <li className="px-2 py-1 text-zinc-500">{t('gitlab.jobs.empty')}</li>}
      </ul>
      <button type="button" className={`${buttonClass} self-start`} onClick={onBack}>
        {t('gitlab.back')}
      </button>
    </div>
  )
}

function RunPipeline({ target, onDone }: { target: GitLabTarget; onDone: (p: GitLabPipeline | null) => void }) {
  const t = useT()
  const [ref, setRef] = useState(target.project.defaultBranch)
  const [vars, setVars] = useState<{ key: string; value: string }[]>([])
  const [error, setError] = useState<GitLabFailure | null>(null)
  const [busy, setBusy] = useState(false)
  const refId = useId()
  const valid = ref.trim() && vars.every((v) => /^[A-Za-z_][A-Za-z0-9_]{0,254}$/.test(v.key))

  const run = async (): Promise<void> => {
    setBusy(true)
    try {
      const res = await window.api.gitlab.runPipeline({ instanceId: target.instanceId, projectId: target.project.id, ref: ref.trim(), variables: vars })
      if (!res.ok) return res.code === 'cancelled' ? undefined : setError({ code: res.code })
      onDone(res.data)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2 text-sm" data-testid="gitlab-run-pipeline">
      <label htmlFor={refId}>{t('gitlab.pipelines.ref')}</label>
      <input id={refId} value={ref} onChange={(e) => setRef(e.target.value)} className={`${fieldClass} font-mono`} />
      <p className="text-[12px] text-zinc-600">{t('gitlab.pipelines.variables')}</p>
      {vars.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input
            value={v.key}
            onChange={(e) => setVars(vars.map((x, n) => (n === i ? { ...x, key: e.target.value } : x)))}
            className={`${fieldClass} font-mono`}
            placeholder={t('gitlab.pipelines.varKey')}
            aria-label={t('gitlab.pipelines.varKey')}
          />
          <input
            value={v.value}
            onChange={(e) => setVars(vars.map((x, n) => (n === i ? { ...x, value: e.target.value } : x)))}
            className={`${fieldClass} font-mono`}
            placeholder={t('gitlab.pipelines.varValue')}
            aria-label={t('gitlab.pipelines.varValue')}
            autoComplete="off"
          />
          <button type="button" className="rounded p-1 hover:bg-zinc-200" aria-label={t('gitlab.pipelines.removeVar')} onClick={() => setVars(vars.filter((_, n) => n !== i))}>
            <Trash2 size={13} />
          </button>
        </div>
      ))}
      {vars.length < 20 && (
        <button type="button" className={`${smallButton} flex items-center gap-1 self-start`} onClick={() => setVars([...vars, { key: '', value: '' }])}>
          <Plus size={12} />
          {t('gitlab.pipelines.addVar')}
        </button>
      )}
      <p className="text-[12px] text-zinc-500">{t('gitlab.pipelines.varsNotSaved')}</p>
      {error && <GitLabErrorBox error={error} />}
      <div className="flex justify-end gap-2">
        <button type="button" className={buttonClass} onClick={() => onDone(null)}>
          {t('common.cancel')}
        </button>
        <button type="button" className={primaryButtonClass} disabled={!valid || busy} onClick={() => void run()}>
          {t('gitlab.pipelines.run')}
        </button>
      </div>
    </div>
  )
}
