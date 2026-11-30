// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Serviços da API v4 do GitLab: projetos, merge requests, issues, releases, pipelines e jobs. As respostas
 * (snake_case) viram modelos próprios (camelCase) só com os campos usados; valores inesperados viram padrões.
 */
import {
  GITLAB_LIMITS,
  type GitLabIssue,
  type GitLabJob,
  type GitLabMergeRequest,
  type GitLabPage,
  type GitLabPipeline,
  type GitLabProject,
  type GitLabRelease
} from '@shared/gitlab'
import type { GitLabClient } from './gitlab-provider'

/* eslint-disable @typescript-eslint/no-explicit-any */
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)
const optStr = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const list = (v: unknown): any[] => (Array.isArray(v) ? v : [])
const enc = encodeURIComponent
const per = { per_page: GITLAB_LIMITS.perPage }

export function toProject(raw: any): GitLabProject {
  const perms = raw?.permissions ?? {}
  return {
    id: num(raw?.id),
    name: str(raw?.name),
    pathWithNamespace: str(raw?.path_with_namespace),
    description: optStr(raw?.description) || null,
    visibility: str(raw?.visibility, 'private'),
    webUrl: str(raw?.web_url),
    httpUrl: str(raw?.http_url_to_repo),
    defaultBranch: str(raw?.default_branch, 'main'),
    lastActivityAt: str(raw?.last_activity_at),
    accessLevel: Math.max(num(perms?.project_access?.access_level), num(perms?.group_access?.access_level))
  }
}

export function toMergeRequest(raw: any): GitLabMergeRequest {
  const state = str(raw?.state)
  return {
    iid: num(raw?.iid),
    title: str(raw?.title),
    state: state === 'merged' || state === 'closed' || state === 'locked' ? state : 'opened',
    draft: raw?.draft === true || raw?.work_in_progress === true,
    author: str(raw?.author?.username),
    sourceBranch: str(raw?.source_branch),
    targetBranch: str(raw?.target_branch),
    mergeStatus: str(raw?.detailed_merge_status, str(raw?.merge_status)),
    webUrl: str(raw?.web_url),
    createdAt: str(raw?.created_at)
  }
}

export function toIssue(raw: any): GitLabIssue {
  return {
    iid: num(raw?.iid),
    title: str(raw?.title),
    state: raw?.state === 'closed' ? 'closed' : 'opened',
    author: str(raw?.author?.username),
    labels: list(raw?.labels).map((l) => (typeof l === 'string' ? l : str(l?.name))).filter(Boolean),
    notes: num(raw?.user_notes_count),
    webUrl: str(raw?.web_url),
    createdAt: str(raw?.created_at)
  }
}

export function toRelease(raw: any): GitLabRelease {
  return {
    tagName: str(raw?.tag_name),
    name: str(raw?.name, str(raw?.tag_name)),
    description: str(raw?.description),
    releasedAt: optStr(raw?.released_at),
    webUrl: str(raw?._links?.self),
    assets: num(raw?.assets?.count)
  }
}

export function toPipeline(raw: any): GitLabPipeline {
  return { id: num(raw?.id), status: str(raw?.status), ref: str(raw?.ref), sha: str(raw?.sha).slice(0, 40), source: str(raw?.source), webUrl: str(raw?.web_url), createdAt: str(raw?.created_at) }
}

export function toJob(raw: any): GitLabJob {
  return { id: num(raw?.id), name: str(raw?.name), stage: str(raw?.stage), status: str(raw?.status), webUrl: str(raw?.web_url), duration: typeof raw?.duration === 'number' ? raw.duration : null }
}

const project = (id: number): string => `/projects/${id}`

export async function listProjects(c: GitLabClient, instanceId: string, search: string | undefined, page: number): Promise<GitLabPage<GitLabProject>> {
  const res = await c.request<any[]>(instanceId, '/projects', { query: { ...per, page, membership: true, simple: false, order_by: 'last_activity_at', ...(search ? { search } : {}) } })
  return { items: list(res.data).map(toProject), hasMore: res.hasMore }
}

export async function getProjectByPath(c: GitLabClient, instanceId: string, path: string): Promise<GitLabProject> {
  return toProject((await c.request<any>(instanceId, `/projects/${enc(path)}`)).data)
}

export async function getProject(c: GitLabClient, instanceId: string, id: number): Promise<GitLabProject> {
  return toProject((await c.request<any>(instanceId, project(id))).data)
}

// ---------- Merge requests ----------

export async function listMergeRequests(c: GitLabClient, instanceId: string, projectId: number, state: string, page: number): Promise<GitLabPage<GitLabMergeRequest>> {
  const res = await c.request<any[]>(instanceId, `${project(projectId)}/merge_requests`, { query: { ...per, page, state, order_by: 'updated_at' } })
  return { items: list(res.data).map(toMergeRequest), hasMore: res.hasMore }
}

export async function createMergeRequest(
  c: GitLabClient,
  instanceId: string,
  projectId: number,
  i: { title: string; description?: string; sourceBranch: string; targetBranch: string; draft?: boolean }
): Promise<GitLabMergeRequest> {
  const title = i.draft && !/^draft:/i.test(i.title) ? `Draft: ${i.title}` : i.title
  const res = await c.request<any>(instanceId, `${project(projectId)}/merge_requests`, {
    method: 'POST',
    json: { title, description: i.description ?? '', source_branch: i.sourceBranch, target_branch: i.targetBranch }
  })
  return toMergeRequest(res.data)
}

export async function approveMergeRequest(c: GitLabClient, instanceId: string, projectId: number, iid: number): Promise<void> {
  await c.request(instanceId, `${project(projectId)}/merge_requests/${iid}/approve`, { method: 'POST' })
}

export async function mergeMergeRequest(c: GitLabClient, instanceId: string, projectId: number, iid: number): Promise<GitLabMergeRequest> {
  return toMergeRequest((await c.request<any>(instanceId, `${project(projectId)}/merge_requests/${iid}/merge`, { method: 'PUT' })).data)
}

export async function commentMergeRequest(c: GitLabClient, instanceId: string, projectId: number, iid: number, body: string): Promise<void> {
  await c.request(instanceId, `${project(projectId)}/merge_requests/${iid}/notes`, { method: 'POST', json: { body } })
}

// ---------- Issues ----------

export async function listIssues(c: GitLabClient, instanceId: string, projectId: number, state: string, page: number): Promise<GitLabPage<GitLabIssue>> {
  const res = await c.request<any[]>(instanceId, `${project(projectId)}/issues`, { query: { ...per, page, state, order_by: 'updated_at' } })
  return { items: list(res.data).map(toIssue), hasMore: res.hasMore }
}

export async function createIssue(c: GitLabClient, instanceId: string, projectId: number, i: { title: string; description?: string }): Promise<GitLabIssue> {
  return toIssue((await c.request<any>(instanceId, `${project(projectId)}/issues`, { method: 'POST', json: { title: i.title, description: i.description ?? '' } })).data)
}

export async function setIssueState(c: GitLabClient, instanceId: string, projectId: number, iid: number, state: 'opened' | 'closed'): Promise<GitLabIssue> {
  const res = await c.request<any>(instanceId, `${project(projectId)}/issues/${iid}`, { method: 'PUT', json: { state_event: state === 'closed' ? 'close' : 'reopen' } })
  return toIssue(res.data)
}

export async function commentIssue(c: GitLabClient, instanceId: string, projectId: number, iid: number, body: string): Promise<void> {
  await c.request(instanceId, `${project(projectId)}/issues/${iid}/notes`, { method: 'POST', json: { body } })
}

// ---------- Releases ----------

export async function listReleases(c: GitLabClient, instanceId: string, projectId: number, page: number): Promise<GitLabPage<GitLabRelease>> {
  const res = await c.request<any[]>(instanceId, `${project(projectId)}/releases`, { query: { ...per, page } })
  return { items: list(res.data).map(toRelease), hasMore: res.hasMore }
}

export async function createRelease(
  c: GitLabClient,
  instanceId: string,
  projectId: number,
  i: { tagName: string; name?: string; description?: string; ref?: string }
): Promise<GitLabRelease> {
  const res = await c.request<any>(instanceId, `${project(projectId)}/releases`, {
    method: 'POST',
    json: { tag_name: i.tagName, name: i.name || i.tagName, description: i.description ?? '', ...(i.ref ? { ref: i.ref } : {}) }
  })
  return toRelease(res.data)
}

export async function deleteRelease(c: GitLabClient, instanceId: string, projectId: number, tagName: string): Promise<void> {
  await c.request(instanceId, `${project(projectId)}/releases/${enc(tagName)}`, { method: 'DELETE' })
}

// ---------- Pipelines e jobs ----------

export async function listPipelines(c: GitLabClient, instanceId: string, projectId: number, page: number): Promise<GitLabPage<GitLabPipeline>> {
  const res = await c.request<any[]>(instanceId, `${project(projectId)}/pipelines`, { query: { ...per, page } })
  return { items: list(res.data).map(toPipeline), hasMore: res.hasMore }
}

export async function listJobs(c: GitLabClient, instanceId: string, projectId: number, pipelineId: number): Promise<GitLabJob[]> {
  const res = await c.request<any[]>(instanceId, `${project(projectId)}/pipelines/${pipelineId}/jobs`, { query: { per_page: 100 } })
  return list(res.data).map(toJob)
}

export async function jobLog(c: GitLabClient, instanceId: string, projectId: number, jobId: number): Promise<{ text: string; truncated: boolean }> {
  const res = await c.request<string>(instanceId, `${project(projectId)}/jobs/${jobId}/trace`, { text: true, maxBytes: GITLAB_LIMITS.jobLogBytes })
  return { text: typeof res.data === 'string' ? res.data : '', truncated: !!res.truncated }
}

export async function jobAction(c: GitLabClient, instanceId: string, projectId: number, jobId: number, action: 'retry' | 'cancel' | 'play'): Promise<void> {
  await c.request(instanceId, `${project(projectId)}/jobs/${jobId}/${action}`, { method: 'POST' })
}

export async function runPipeline(c: GitLabClient, instanceId: string, projectId: number, ref: string, variables: { key: string; value: string }[]): Promise<GitLabPipeline> {
  const res = await c.request<any>(instanceId, `${project(projectId)}/pipeline`, {
    method: 'POST',
    json: { ref, variables: variables.map((v) => ({ key: v.key, value: v.value, variable_type: 'env_var' })) }
  })
  return toPipeline(res.data)
}
