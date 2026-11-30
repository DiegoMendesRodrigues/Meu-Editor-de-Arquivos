// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * IPC da integração com o GitLab. Entradas validadas com Zod; tokens ficam no Main. Remover instância, aceitar
 * http sem criptografia, fazer merge, excluir release, cancelar job e executar pipeline pedem confirmação numa
 * janela nativa. Páginas externas só da origem da própria instância.
 */
import { shell, type IpcMainInvokeEvent } from 'electron'
import log from 'electron-log/main'
import { z, ZodError } from 'zod'
import {
  GitLabChannels,
  GITLAB_LIMITS,
  canDevelop,
  gitlabBodySchema,
  gitlabPageSchema,
  gitlabRefSchema,
  gitlabTitleSchema,
  iidSchema,
  instanceIdSchema,
  instanceInputSchema,
  parseGitLabRemote,
  projectIdSchema,
  variableSchema,
  type GitLabRepoContext,
  type GitLabResponse,
  type GitLabStatus
} from '@shared/gitlab'
import type { MessageKey } from '@shared/i18n'
import { tm } from '../i18n'
import { handle } from './secure'
import { confirm, repoFor } from './git'
import { GitError } from '../git/run'
import * as git from '../git/service'
import { gitlab, gitlabInstances } from '../providers/gitlab'
import { connectionChanged } from '../providers/gitlab/gitlab-config'
import { GitLabError } from '../providers/gitlab/gitlab-http'
import * as api from '../providers/gitlab/gitlab-api'

async function respond<T>(task: () => Promise<T>): Promise<GitLabResponse<T>> {
  try {
    return { ok: true, data: await task() }
  } catch (err) {
    if (err instanceof GitLabError) return { ok: false, code: err.code, ...(err.retryAfter ? { detail: String(err.retryAfter) } : {}) }
    if (err instanceof GitError) return { ok: false, code: 'failed', detail: err.code }
    if (err instanceof ZodError) return { ok: false, code: err.issues.some((i) => i.message === 'invalidUrl') ? 'invalidUrl' : 'invalidInput' }
    if (err instanceof Error && err.message === tm('err.notAuthorized')) return { ok: false, code: 'invalidInput' }
    log.warn(`GitLab: falha inesperada: ${err instanceof Error ? err.name : 'desconhecida'}`)
    return { ok: false, code: 'failed' }
  }
}

async function status(): Promise<GitLabStatus> {
  const instances = gitlabInstances().all()
  return {
    instances: await Promise.all(instances.map(async (instance) => ({ instance, account: await gitlab.auth.account(instance.id) }))),
    persistent: await gitlab.auth.isPersistent()
  }
}

/** Só abre páginas da origem da instância. */
function isInstancePage(instanceId: string, raw: string): boolean {
  try {
    const inst = gitlabInstances().get(instanceId)
    const url = new URL(raw)
    const base = new URL(inst.baseUrl)
    return url.origin === base.origin && (url.protocol === 'https:' || (inst.allowHttp && url.protocol === 'http:'))
  } catch {
    return false
  }
}

async function mustConfirm(e: IpcMainInvokeEvent, message: MessageKey, detail: string, action: MessageKey): Promise<void> {
  if (!(await confirm(e, message, detail, action))) throw new GitLabError('cancelled')
}

async function contextFor(path: unknown): Promise<GitLabRepoContext> {
  const repo = await repoFor(path)
  const remotes = [...(await git.remotes(repo))].sort((a, b) => (a.name === 'origin' ? -1 : b.name === 'origin' ? 1 : 0))
  for (const remote of remotes) {
    for (const inst of gitlabInstances().all()) {
      const projectPath = parseGitLabRemote(remote.url, inst.baseUrl)
      if (!projectPath) continue
      if (!(await gitlab.auth.account(inst.id))) throw new GitLabError('notConnected')
      const project = await api.getProjectByPath(gitlab, inst.id, projectPath)
      return { instanceId: inst.id, remote: remote.name, project }
    }
  }
  throw new GitLabError('notGitLabRepo')
}

const target = z.object({ instanceId: instanceIdSchema, projectId: projectIdSchema })
const flowIdSchema = z.string().uuid()

/** O usuário pode escrever no projeto? (consulta o nível de acesso antes de criar MR, release ou pipeline) */
async function mustDevelop(instanceId: string, projectId: number): Promise<string> {
  const project = await api.getProject(gitlab, instanceId, projectId)
  if (!canDevelop(project)) throw new GitLabError('noPermission')
  return project.pathWithNamespace
}

export function registerGitLabHandlers(): void {
  handle(GitLabChannels.status, () => status())
  handle(GitLabChannels.saveInstance, async (e, raw: unknown) =>
    respond(async () => {
      const input = instanceInputSchema.parse(raw)
      const before = input.id ? gitlabInstances().get(input.id) : null
      // http sem criptografia: o token trafegaria aberto; só com confirmação explícita.
      if (input.allowHttp && input.baseUrl.startsWith('http:') && !(before?.allowHttp && before.baseUrl === input.baseUrl)) {
        await mustConfirm(e, 'gitlab.confirm.http', input.baseUrl, 'gitlab.confirm.httpAction')
      }
      const { saved, previous } = await gitlabInstances().save(input)
      if (previous && connectionChanged(previous, saved)) await gitlab.auth.forget(saved.id)
      return status()
    })
  )
  handle(GitLabChannels.removeInstance, async (e, raw: unknown) =>
    respond(async () => {
      const id = instanceIdSchema.parse(raw)
      const inst = gitlabInstances().get(id)
      await mustConfirm(e, 'gitlab.confirm.removeInstance', `${inst.name} · ${inst.baseUrl}`, 'git.confirm.deleteAction')
      await gitlab.auth.disconnect(id)
      await gitlabInstances().remove(id)
      return status()
    })
  )
  handle(GitLabChannels.startAuth, async (_e, raw: unknown) => respond(() => gitlab.auth.start(instanceIdSchema.parse(raw))))
  handle(GitLabChannels.pollAuth, async (_e, raw: unknown) => respond(() => gitlab.auth.poll(flowIdSchema.parse(raw))))
  handle(GitLabChannels.cancelAuth, async (_e, raw: unknown) => gitlab.auth.cancel(flowIdSchema.parse(raw)))
  handle(GitLabChannels.openVerification, async (_e, raw: unknown) => {
    const flowId = flowIdSchema.parse(raw)
    const uri = gitlab.auth.verificationUri(flowId)
    const instanceId = gitlab.auth.flowInstance(flowId)
    if (uri && instanceId && isInstancePage(instanceId, uri)) await shell.openExternal(uri)
  })
  handle(GitLabChannels.disconnect, async (_e, raw: unknown) =>
    respond(async () => {
      await gitlab.auth.disconnect(instanceIdSchema.parse(raw))
      return status()
    })
  )
  handle(GitLabChannels.openPage, async (_e, raw: unknown) => {
    const i = z.object({ instanceId: instanceIdSchema, url: z.string().max(2048) }).parse(raw)
    if (isInstancePage(i.instanceId, i.url)) await shell.openExternal(i.url)
  })

  handle(GitLabChannels.projects, async (_e, raw: unknown) =>
    respond(async () => {
      const i = z.object({ instanceId: instanceIdSchema, search: z.string().trim().max(GITLAB_LIMITS.searchChars).optional(), page: gitlabPageSchema }).parse(raw)
      return api.listProjects(gitlab, i.instanceId, i.search || undefined, i.page)
    })
  )
  handle(GitLabChannels.context, async (_e, raw: unknown) => respond(() => contextFor(raw)))

  // ---------- Merge requests ----------
  handle(GitLabChannels.mergeRequests, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ state: z.enum(['opened', 'closed', 'merged', 'all']).default('opened'), page: gitlabPageSchema }).parse(raw)
      return api.listMergeRequests(gitlab, i.instanceId, i.projectId, i.state, i.page)
    })
  )
  handle(GitLabChannels.createMergeRequest, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target
        .extend({ title: gitlabTitleSchema, description: gitlabBodySchema.optional(), sourceBranch: gitlabRefSchema, targetBranch: gitlabRefSchema, draft: z.boolean().optional() })
        .parse(raw)
      if (i.sourceBranch === i.targetBranch) throw new GitLabError('validation')
      await mustDevelop(i.instanceId, i.projectId)
      return api.createMergeRequest(gitlab, i.instanceId, i.projectId, i)
    })
  )
  handle(GitLabChannels.approveMergeRequest, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ iid: iidSchema }).parse(raw)
      await api.approveMergeRequest(gitlab, i.instanceId, i.projectId, i.iid)
      return null
    })
  )
  handle(GitLabChannels.mergeMergeRequest, async (e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ iid: iidSchema }).parse(raw)
      const path = await mustDevelop(i.instanceId, i.projectId)
      await mustConfirm(e, 'gitlab.confirm.merge', `${path} · !${i.iid}`, 'gitlab.confirm.mergeAction')
      return api.mergeMergeRequest(gitlab, i.instanceId, i.projectId, i.iid)
    })
  )
  handle(GitLabChannels.commentMergeRequest, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ iid: iidSchema, body: gitlabBodySchema.min(1) }).parse(raw)
      await api.commentMergeRequest(gitlab, i.instanceId, i.projectId, i.iid, i.body)
      return null
    })
  )

  // ---------- Issues ----------
  handle(GitLabChannels.issues, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ state: z.enum(['opened', 'closed', 'all']).default('opened'), page: gitlabPageSchema }).parse(raw)
      return api.listIssues(gitlab, i.instanceId, i.projectId, i.state, i.page)
    })
  )
  handle(GitLabChannels.createIssue, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ title: gitlabTitleSchema, description: gitlabBodySchema.optional() }).parse(raw)
      return api.createIssue(gitlab, i.instanceId, i.projectId, i)
    })
  )
  handle(GitLabChannels.setIssueState, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ iid: iidSchema, state: z.enum(['opened', 'closed']) }).parse(raw)
      return api.setIssueState(gitlab, i.instanceId, i.projectId, i.iid, i.state)
    })
  )
  handle(GitLabChannels.commentIssue, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ iid: iidSchema, body: gitlabBodySchema.min(1) }).parse(raw)
      await api.commentIssue(gitlab, i.instanceId, i.projectId, i.iid, i.body)
      return null
    })
  )

  // ---------- Releases ----------
  handle(GitLabChannels.releases, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ page: gitlabPageSchema }).parse(raw)
      return api.listReleases(gitlab, i.instanceId, i.projectId, i.page)
    })
  )
  handle(GitLabChannels.createRelease, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ tagName: gitlabRefSchema, name: z.string().max(250).optional(), description: gitlabBodySchema.optional(), ref: gitlabRefSchema.optional() }).parse(raw)
      await mustDevelop(i.instanceId, i.projectId)
      return api.createRelease(gitlab, i.instanceId, i.projectId, i)
    })
  )
  handle(GitLabChannels.deleteRelease, async (e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ tagName: gitlabRefSchema }).parse(raw)
      const path = await mustDevelop(i.instanceId, i.projectId)
      await mustConfirm(e, 'gitlab.confirm.deleteRelease', `${path} · ${i.tagName}`, 'git.confirm.deleteAction')
      await api.deleteRelease(gitlab, i.instanceId, i.projectId, i.tagName)
      return null
    })
  )

  // ---------- Pipelines ----------
  handle(GitLabChannels.pipelines, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ page: gitlabPageSchema }).parse(raw)
      return api.listPipelines(gitlab, i.instanceId, i.projectId, i.page)
    })
  )
  handle(GitLabChannels.jobs, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ pipelineId: projectIdSchema }).parse(raw)
      return api.listJobs(gitlab, i.instanceId, i.projectId, i.pipelineId)
    })
  )
  const jobInput = target.extend({ jobId: projectIdSchema })
  handle(GitLabChannels.jobLog, async (_e, raw: unknown) =>
    respond(async () => {
      const i = jobInput.parse(raw)
      return api.jobLog(gitlab, i.instanceId, i.projectId, i.jobId)
    })
  )
  handle(GitLabChannels.retryJob, async (_e, raw: unknown) =>
    respond(async () => {
      const i = jobInput.parse(raw)
      await api.jobAction(gitlab, i.instanceId, i.projectId, i.jobId, 'retry')
      return null
    })
  )
  handle(GitLabChannels.playJob, async (_e, raw: unknown) =>
    respond(async () => {
      const i = jobInput.parse(raw)
      await api.jobAction(gitlab, i.instanceId, i.projectId, i.jobId, 'play')
      return null
    })
  )
  handle(GitLabChannels.cancelJob, async (e, raw: unknown) =>
    respond(async () => {
      const i = jobInput.parse(raw)
      await mustConfirm(e, 'gitlab.confirm.cancelJob', `#${i.jobId}`, 'gitlab.confirm.cancelJobAction')
      await api.jobAction(gitlab, i.instanceId, i.projectId, i.jobId, 'cancel')
      return null
    })
  )
  handle(GitLabChannels.runPipeline, async (e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ ref: gitlabRefSchema, variables: z.array(variableSchema).max(GITLAB_LIMITS.variables) }).parse(raw)
      const path = await mustDevelop(i.instanceId, i.projectId)
      const vars = i.variables.length ? `\n${tm('gitlab.confirm.variables')}: ${i.variables.map((v) => v.key).join(', ')}` : ''
      await mustConfirm(e, 'gitlab.confirm.runPipeline', `${path} · ${i.ref}${vars}`, 'gitlab.confirm.runPipelineAction')
      return api.runPipeline(gitlab, i.instanceId, i.projectId, i.ref, i.variables)
    })
  )
}
