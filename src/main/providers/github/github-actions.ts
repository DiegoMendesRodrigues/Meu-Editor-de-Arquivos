// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * GitHub Actions: workflows, execuções, disparo manual e a regeneração dos instaladores. A regeneração só
 * dispara os workflows conhecidos (INSTALLER_WORKFLOWS), com a tag como única entrada; quem gera, confere os
 * checksums e substitui os arquivos do release é o próprio workflow, e só no fim, se tudo deu certo.
 */
import {
  GITHUB_LIMITS,
  INSTALLER_CHECKSUMS,
  INSTALLER_WORKFLOWS,
  canAdminister,
  type GitHubPage,
  type GitHubWorkflow,
  type GitHubWorkflowRun,
  type InstallerPlatform,
  type InstallerRegeneration,
  type InstallerValidation
} from '@shared/github'
import { GitHubError } from './github-http'
import type { GitHubClient } from './github-provider'
import { releaseAssetText, releaseByTag } from './github-releases'
import { getRepository, num, optStr, str } from './github-repositories'

/* eslint-disable @typescript-eslint/no-explicit-any */
const base = (owner: string, repo: string) => `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions`

export function toWorkflow(raw: any): GitHubWorkflow {
  return { id: num(raw?.id), name: str(raw?.name), path: str(raw?.path), state: str(raw?.state) }
}

export function toRun(raw: any): GitHubWorkflowRun {
  return {
    id: num(raw?.id),
    name: str(raw?.name),
    workflowId: num(raw?.workflow_id),
    runNumber: num(raw?.run_number),
    event: str(raw?.event),
    status: str(raw?.status),
    conclusion: optStr(raw?.conclusion),
    headBranch: optStr(raw?.head_branch),
    displayTitle: str(raw?.display_title),
    htmlUrl: str(raw?.html_url),
    createdAt: str(raw?.created_at)
  }
}

export async function listWorkflows(client: GitHubClient, owner: string, repo: string): Promise<GitHubWorkflow[]> {
  const res = await client.request<any>(`${base(owner, repo)}/workflows`, { query: { per_page: 100 } })
  return (Array.isArray(res.data?.workflows) ? res.data.workflows : []).map(toWorkflow)
}

export async function listRuns(client: GitHubClient, owner: string, repo: string, workflowId: number | undefined, page: number): Promise<GitHubPage<GitHubWorkflowRun>> {
  const path = workflowId ? `${base(owner, repo)}/workflows/${workflowId}/runs` : `${base(owner, repo)}/runs`
  const res = await client.request<any>(path, { query: { per_page: GITHUB_LIMITS.perPage, page } })
  return { items: (Array.isArray(res.data?.workflow_runs) ? res.data.workflow_runs : []).map(toRun), hasMore: res.hasMore }
}

export async function dispatchWorkflow(client: GitHubClient, owner: string, repo: string, workflow: number | string, ref: string, inputs?: Record<string, string>): Promise<void> {
  await client.request(`${base(owner, repo)}/workflows/${encodeURIComponent(String(workflow))}/dispatches`, { method: 'POST', json: { ref, ...(inputs ? { inputs } : {}) } })
}

/** Confere a permissão e o release antes de disparar os workflows de instaladores. */
export async function regenerateInstallers(
  client: GitHubClient,
  owner: string,
  repo: string,
  tag: string,
  platforms: InstallerPlatform[],
  now: () => Date = () => new Date()
): Promise<InstallerRegeneration[]> {
  const repository = await getRepository(client, owner, repo)
  if (!canAdminister(repository.permissions)) throw new GitHubError('noPermission')
  await releaseByTag(client, owner, repo, tag) // 404 = release inexistente
  const started: InstallerRegeneration[] = []
  for (const platform of platforms) {
    const dispatchedAt = now().toISOString()
    try {
      // O workflow roda a partir do branch padrão (onde está a versão atual dele) e constrói a tag pedida.
      await dispatchWorkflow(client, owner, repo, INSTALLER_WORKFLOWS[platform], repository.defaultBranch, { tag, replace_assets: 'true' })
    } catch (err) {
      if (err instanceof GitHubError && err.code === 'notFound') throw new GitHubError('unknownWorkflow')
      throw err
    }
    started.push({ platform, dispatchedAt })
  }
  return started
}

/** Linhas "<sha256>  <arquivo>" do arquivo de checksums (formato do sha256sum). */
export function parseChecksums(text: string): { hash: string; name: string }[] {
  const out: { hash: string; name: string }[] = []
  for (const line of text.split(/\r?\n/)) {
    const m = /^([a-f0-9]{64})\s+\*?(.+)$/i.exec(line.trim())
    if (m && !m[2].includes('/') && !m[2].includes('\\')) out.push({ hash: m[1].toLowerCase(), name: m[2].trim() })
  }
  return out
}

/** Depois do workflow: o release tem o arquivo de checksums e todos os arquivos listados nele? */
export async function validateInstallers(client: GitHubClient, owner: string, repo: string, tag: string, platform: InstallerPlatform): Promise<InstallerValidation> {
  const release = await releaseByTag(client, owner, repo, tag)
  const sums = release.assets.find((a) => a.name === INSTALLER_CHECKSUMS[platform])
  if (!sums || sums.size === 0 || sums.size > 64 * 1024) return { platform, checksumsFound: false, present: [], missing: [] }
  const listed = parseChecksums(await releaseAssetText(client, owner, repo, sums.id))
  const present: string[] = []
  const missing: string[] = []
  for (const { name } of listed) (release.assets.some((a) => a.name === name && a.size > 0) ? present : missing).push(name)
  return { platform, checksumsFound: listed.length > 0, present, missing }
}
