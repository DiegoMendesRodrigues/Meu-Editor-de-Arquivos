// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Regenerar instaladores (ação administrativa): escolhe o release e as plataformas, dispara os workflows
 * conhecidos (o Main confirma numa janela nativa), acompanha as execuções e, no fim, confere se o release
 * tem o arquivo de checksums e todos os instaladores listados nele. Em falha, o workflow não toca nos
 * arquivos do release.
 */
import { useCallback, useEffect, useState } from 'react'
import {
  INSTALLER_WORKFLOWS,
  canAdminister,
  type GitHubRelease,
  type GitHubRepoContext,
  type GitHubWorkflowRun,
  type InstallerPlatform,
  type InstallerRegeneration,
  type InstallerValidation
} from '@shared/github'
import { useT } from '@/i18n'
import { unwrap, type GitHubFailure } from '@/store/github'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitHubErrorBox, OpenOnGitHub, WithRepoContext } from './common'
import { RUN_REFRESH_MS, RunBadge } from './GitHubActions'

const PLATFORMS: InstallerPlatform[] = ['windows', 'linux']

interface Tracked extends InstallerRegeneration {
  run: GitHubWorkflowRun | null
  validation: InstallerValidation | null
}

export function GitHubInstallerBuildBody() {
  return <WithRepoContext>{(ctx) => <InstallerBuild ctx={ctx} />}</WithRepoContext>
}

function InstallerBuild({ ctx }: { ctx: GitHubRepoContext }) {
  const t = useT()
  const [releases, setReleases] = useState<GitHubRelease[]>([])
  const [tag, setTag] = useState('')
  const [platforms, setPlatforms] = useState<InstallerPlatform[]>(['windows', 'linux'])
  const [tracked, setTracked] = useState<Tracked[]>([])
  const [error, setError] = useState<GitHubFailure | null>(null)
  const [busy, setBusy] = useState(false)
  const allowed = canAdminister(ctx.repository.permissions)

  useEffect(() => {
    void window.api.github.releases({ owner: ctx.owner, repo: ctx.repo }).then((res) => {
      const data = unwrap(res, setError)
      if (!data) return
      setReleases(data.items)
      setTag((cur) => cur || data.items[0]?.tagName || '')
    })
  }, [ctx])

  const refresh = useCallback(async () => {
    const workflows = unwrap(await window.api.github.workflows({ owner: ctx.owner, repo: ctx.repo }), setError)
    if (!workflows) return
    const next: Tracked[] = []
    for (const item of tracked) {
      const wf = workflows.find((w) => w.path.endsWith(`/${INSTALLER_WORKFLOWS[item.platform]}`))
      let run = item.run
      if (wf) {
        const runs = unwrap(await window.api.github.runs({ owner: ctx.owner, repo: ctx.repo, workflowId: wf.id }), setError)
        // A execução disparada é a primeira manual criada depois do disparo (com 1 min de folga no relógio).
        const since = new Date(item.dispatchedAt).getTime() - 60_000
        run = runs?.items.find((r) => r.event === 'workflow_dispatch' && new Date(r.createdAt).getTime() >= since) ?? run
      }
      let validation = item.validation
      if (run?.status === 'completed' && run.conclusion === 'success' && !validation) {
        validation = unwrap(await window.api.github.validateInstallers({ owner: ctx.owner, repo: ctx.repo, tag, platform: item.platform }), setError)
      }
      next.push({ ...item, run, validation })
    }
    setTracked(next)
  }, [ctx, tracked, tag])

  const pending = tracked.some((x) => !x.run || x.run.status !== 'completed' || (x.run.conclusion === 'success' && !x.validation))
  useEffect(() => {
    if (!pending) return
    const id = setTimeout(() => void refresh(), tracked.some((x) => !x.run) ? 5000 : RUN_REFRESH_MS)
    return () => clearTimeout(id)
  }, [pending, tracked, refresh])

  const start = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const started = unwrap(await window.api.github.regenerateInstallers({ owner: ctx.owner, repo: ctx.repo, tag, platforms }), setError)
      if (started) setTracked(started.map((s) => ({ ...s, run: null, validation: null })))
    } finally {
      setBusy(false)
    }
  }

  if (!allowed) return <p className="text-amber-700">{t('github.err.noPermission')}</p>

  return (
    <>
      <p className="text-zinc-600">{t('github.installers.explain')}</p>
      {error && <GitHubErrorBox error={error} onClose={() => setError(null)} />}
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2">
          {t('github.releases.tag')}
          <select value={tag} onChange={(e) => setTag(e.target.value)} className={`${fieldClass} w-48`} disabled={tracked.length > 0 && pending}>
            {releases.map((r) => (
              <option key={r.id} value={r.tagName}>
                {r.tagName}
              </option>
            ))}
          </select>
        </label>
        {PLATFORMS.map((p) => (
          <label key={p} className="flex items-center gap-1">
            <input type="checkbox" checked={platforms.includes(p)} onChange={(e) => setPlatforms(e.target.checked ? [...platforms, p] : platforms.filter((x) => x !== p))} />
            {t(`github.installers.${p}`)}
          </label>
        ))}
        <button type="button" className={primaryButtonClass} disabled={!tag || platforms.length === 0 || busy || (tracked.length > 0 && pending)} onClick={() => void start()}>
          {t('github.installers.start')}
        </button>
      </div>
      {tracked.length > 0 && (
        <ul className="rounded border border-border" data-testid="github-installers">
          {tracked.map((x) => (
            <li key={x.platform} className="border-b border-border px-2 py-1 last:border-b-0" data-platform={x.platform}>
              <div className="flex items-center gap-2">
                <span className="w-20 font-medium">{t(`github.installers.${x.platform}`)}</span>
                {x.run ? <RunBadge run={x.run} /> : <span className="text-[12px] text-zinc-500">{t('github.installers.waitingRun')}</span>}
                <span className="flex-1" />
                {x.run && <OpenOnGitHub url={x.run.htmlUrl} />}
              </div>
              {x.run?.status === 'completed' && x.run.conclusion !== 'success' && <p className="text-[12px] text-red-700">{t('github.installers.failedKept')}</p>}
              {x.validation &&
                (x.validation.checksumsFound && x.validation.missing.length === 0 ? (
                  <p className="text-[12px] text-green-700">{t('github.installers.valid', { n: x.validation.present.length })}</p>
                ) : (
                  <p className="text-[12px] text-red-700">
                    {x.validation.checksumsFound ? t('github.installers.missing', { files: x.validation.missing.join(', ') }) : t('github.installers.noChecksums')}
                  </p>
                ))}
            </li>
          ))}
        </ul>
      )}
      {tracked.length > 0 && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void refresh()}>
          {t('sidebar.refresh')}
        </button>
      )}
    </>
  )
}
