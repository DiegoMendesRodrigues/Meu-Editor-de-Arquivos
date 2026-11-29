// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * IPC da integração com o GitHub. Entradas validadas com Zod; o token fica no Main. Excluir release e
 * regenerar instaladores (que substitui os arquivos do release) pedem confirmação numa janela nativa.
 */
import { shell, type IpcMainInvokeEvent } from 'electron'
import log from 'electron-log/main'
import { z, ZodError } from 'zod'
import {
  GitHubChannels,
  INSTALLER_WORKFLOWS,
  bodySchema,
  branchSchema,
  canWrite,
  clientIdSchema,
  pageSchema,
  parseGitHubRemote,
  repoNameSchema,
  repoTargetSchema,
  stateFilterSchema,
  tagSchema,
  titleSchema,
  type GitHubRepoContext,
  type GitHubResponse,
  type InstallerPlatform
} from '@shared/github'
import { repoPathSchema, revisionSchema } from '@shared/git'
import { tm } from '../i18n'
import { handle } from './secure'
import { confirm, repoFor } from './git'
import { GitError } from '../git/run'
import * as git from '../git/service'
import { github, githubEndpoints } from '../providers/github'
import { getGitHubSettings, setGitHubSettings } from '../providers/github/github-config'
import { GitHubError } from '../providers/github/github-http'
import { createRepository, getRepository, listRepositories } from '../providers/github/github-repositories'
import { createPull, listPulls } from '../providers/github/github-pull-requests'
import { commentIssue, createIssue, listIssues, setIssueState } from '../providers/github/github-issues'
import { createRelease, deleteRelease, listReleases } from '../providers/github/github-releases'
import { dispatchWorkflow, listRuns, listWorkflows, regenerateInstallers, validateInstallers } from '../providers/github/github-actions'

async function respond<T>(task: () => Promise<T>): Promise<GitHubResponse<T>> {
  try {
    return { ok: true, data: await task() }
  } catch (err) {
    if (err instanceof GitHubError) return { ok: false, code: err.code }
    if (err instanceof GitError) return { ok: false, code: 'failed', detail: err.code }
    if (err instanceof ZodError) return { ok: false, code: 'invalidInput' }
    if (err instanceof Error && err.message === tm('err.notAuthorized')) return { ok: false, code: 'invalidInput' }
    log.warn(`GitHub: falha inesperada: ${err instanceof Error ? err.name : 'desconhecida'}`)
    return { ok: false, code: 'failed' }
  }
}

const flowIdSchema = z.string().uuid()
const target = repoTargetSchema
const numberSchema = z.number().int().min(1).max(10_000_000)

/** Só abre páginas do próprio GitHub (ou do servidor de teste em desenvolvimento). */
function isGitHubPage(raw: string): boolean {
  try {
    const url = new URL(raw)
    return url.origin === new URL(githubEndpoints().web).origin && (url.protocol === 'https:' || githubEndpoints().test)
  } catch {
    return false
  }
}

async function contextFor(path: unknown): Promise<GitHubRepoContext> {
  const repo = await repoFor(path)
  const { gitHost, test } = githubEndpoints()
  for (const remote of [...(await git.remotes(repo))].sort((a, b) => (a.name === 'origin' ? -1 : b.name === 'origin' ? 1 : 0))) {
    const parsed = parseGitHubRemote(remote.url, gitHost, test)
    if (!parsed) continue
    const repository = await getRepository(github, parsed.owner, parsed.repo)
    return { owner: parsed.owner, repo: parsed.repo, remote: remote.name, repository }
  }
  throw new GitHubError('notGitHubRepo')
}

async function mustConfirm(e: IpcMainInvokeEvent, message: Parameters<typeof confirm>[1], detail: string, action: Parameters<typeof confirm>[3]): Promise<void> {
  if (!(await confirm(e, message, detail, action))) throw new GitHubError('cancelled')
}

export function registerGitHubHandlers(): void {
  handle(GitHubChannels.getSettings, () => getGitHubSettings())
  handle(GitHubChannels.setSettings, async (_e, raw: unknown) =>
    respond(async () => {
      const input = z.object({ clientId: clientIdSchema }).parse(raw)
      const changed = input.clientId !== getGitHubSettings().clientId
      await setGitHubSettings(input)
      // Outro GitHub App: a sessão do anterior não vale mais.
      if (changed) await github.auth.disconnect()
      return github.auth.status()
    })
  )
  handle(GitHubChannels.status, () => github.auth.status())
  handle(GitHubChannels.startAuth, async () => respond(() => github.auth.start()))
  handle(GitHubChannels.pollAuth, async (_e, raw: unknown) => respond(() => github.auth.poll(flowIdSchema.parse(raw))))
  handle(GitHubChannels.cancelAuth, async (_e, raw: unknown) => github.auth.flow.cancel(flowIdSchema.parse(raw)))
  handle(GitHubChannels.openVerification, async (_e, raw: unknown) => {
    const uri = github.auth.flow.verificationUri(flowIdSchema.parse(raw))
    if (uri && isGitHubPage(uri)) await shell.openExternal(uri)
  })
  handle(GitHubChannels.disconnect, async () =>
    respond(async () => {
      await github.auth.disconnect()
      return github.auth.status()
    })
  )
  handle(GitHubChannels.openPage, async (_e, raw: unknown) => {
    const url = z.string().max(2048).parse(raw)
    if (isGitHubPage(url)) await shell.openExternal(url)
  })

  handle(GitHubChannels.repositories, async (_e, raw: unknown) =>
    respond(async () => listRepositories(github, z.object({ page: pageSchema }).parse(raw ?? {}).page))
  )
  const newRepo = z.object({ name: repoNameSchema, description: z.string().max(350).optional(), private: z.boolean() })
  handle(GitHubChannels.createRepository, async (_e, raw: unknown) => respond(async () => createRepository(github, newRepo.parse(raw))))
  handle(GitHubChannels.publishRepository, async (_e, raw: unknown) =>
    respond(async () => {
      const input = newRepo.extend({ path: repoPathSchema }).parse(raw)
      const repo = await repoFor(input.path)
      if ((await git.remotes(repo)).some((r) => r.name === 'origin')) throw new GitHubError('conflict')
      const created = await createRepository(github, input)
      await git.addRemote(repo, 'origin', created.cloneUrl)
      const state = await git.status(repo)
      // Repositório sem commits: só liga o remoto (o primeiro push fica para depois do primeiro commit).
      if (!state.isEmpty && state.branch) await git.push(repo, 'origin', state.branch, true)
      return created
    })
  )
  handle(GitHubChannels.context, async (_e, raw: unknown) => respond(() => contextFor(raw)))

  const listInput = target.extend({ state: stateFilterSchema, page: pageSchema })
  handle(GitHubChannels.pulls, async (_e, raw: unknown) =>
    respond(async () => {
      const i = listInput.parse(raw)
      return listPulls(github, i.owner, i.repo, i.state, i.page)
    })
  )
  handle(GitHubChannels.createPull, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ title: titleSchema, body: bodySchema.optional(), head: branchSchema, base: branchSchema, draft: z.boolean().optional() }).parse(raw)
      return createPull(github, i.owner, i.repo, i)
    })
  )
  handle(GitHubChannels.issues, async (_e, raw: unknown) =>
    respond(async () => {
      const i = listInput.parse(raw)
      return listIssues(github, i.owner, i.repo, i.state, i.page)
    })
  )
  handle(GitHubChannels.createIssue, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ title: titleSchema, body: bodySchema.optional() }).parse(raw)
      return createIssue(github, i.owner, i.repo, i)
    })
  )
  handle(GitHubChannels.setIssueState, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ number: numberSchema, state: z.enum(['open', 'closed']) }).parse(raw)
      return setIssueState(github, i.owner, i.repo, i.number, i.state)
    })
  )
  handle(GitHubChannels.commentIssue, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ number: numberSchema, body: bodySchema.min(1) }).parse(raw)
      await commentIssue(github, i.owner, i.repo, i.number, i.body)
      return null
    })
  )

  handle(GitHubChannels.releases, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ page: pageSchema }).parse(raw)
      return listReleases(github, i.owner, i.repo, i.page)
    })
  )
  handle(GitHubChannels.createRelease, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target
        .extend({ tagName: tagSchema, name: z.string().max(250).optional(), body: bodySchema.optional(), draft: z.boolean(), prerelease: z.boolean(), target: revisionSchema.optional() })
        .parse(raw)
      const repository = await getRepository(github, i.owner, i.repo)
      if (!canWrite(repository.permissions)) throw new GitHubError('noPermission')
      return createRelease(github, i.owner, i.repo, i)
    })
  )
  handle(GitHubChannels.deleteRelease, async (e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ id: numberSchema }).parse(raw)
      await mustConfirm(e, 'github.confirm.deleteRelease', `${i.owner}/${i.repo}`, 'git.confirm.deleteAction')
      await deleteRelease(github, i.owner, i.repo, i.id)
      return null
    })
  )

  handle(GitHubChannels.workflows, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.parse(raw)
      return listWorkflows(github, i.owner, i.repo)
    })
  )
  handle(GitHubChannels.runs, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ workflowId: numberSchema.optional(), page: pageSchema }).parse(raw)
      return listRuns(github, i.owner, i.repo, i.workflowId, i.page)
    })
  )
  handle(GitHubChannels.dispatchWorkflow, async (e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ workflowId: numberSchema, ref: branchSchema }).parse(raw)
      await mustConfirm(e, 'github.confirm.dispatch', `${i.owner}/${i.repo} · ${i.ref}`, 'github.confirm.dispatchAction')
      await dispatchWorkflow(github, i.owner, i.repo, i.workflowId, i.ref)
      return null
    })
  )

  const platforms = z.array(z.enum(Object.keys(INSTALLER_WORKFLOWS) as [InstallerPlatform, ...InstallerPlatform[]])).min(1).max(2)
  handle(GitHubChannels.regenerateInstallers, async (e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ tag: tagSchema, platforms }).parse(raw)
      const unique = [...new Set(i.platforms)]
      await mustConfirm(e, 'github.confirm.regenerate', `${i.owner}/${i.repo} · ${i.tag} · ${unique.map((p) => INSTALLER_WORKFLOWS[p]).join(', ')}`, 'github.confirm.regenerateAction')
      return regenerateInstallers(github, i.owner, i.repo, i.tag, unique)
    })
  )
  handle(GitHubChannels.validateInstallers, async (_e, raw: unknown) =>
    respond(async () => {
      const i = target.extend({ tag: tagSchema, platform: z.enum(['windows', 'linux']) }).parse(raw)
      return validateInstallers(github, i.owner, i.repo, i.tag, i.platform)
    })
  )
}
