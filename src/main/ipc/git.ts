// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * IPC do controle de versão (Git local). Toda entrada é validada com Zod; o repositório precisa estar numa
 * pasta autorizada (aberta pelo usuário num diálogo nativo). Operações destrutivas pedem confirmação numa
 * janela nativa do Main, que o Renderer não consegue responder sozinho.
 */
import { basename, join } from 'node:path'
import { BrowserWindow, dialog, shell, type IpcMainInvokeEvent } from 'electron'
import log from 'electron-log/main'
import { z, ZodError } from 'zod'
import {
  GitChannels,
  GIT_CONFIG_KEYS,
  GIT_LIMITS,
  filesSchema,
  gitConfigValueSchema,
  refNameSchema,
  remoteNameSchema,
  remoteUrlSchema,
  repoFileSchema,
  repoPathSchema,
  revisionSchema,
  type GitInstallationStatus,
  type GitRepoRef,
  type GitResponse
} from '@shared/git'
import type { MessageKey } from '@shared/i18n'
import { tm } from '../i18n'
import { authorizeRoot, assertAuthorized, isAuthorized, isAuthorizedRoot } from './access'
import { handle } from './secure'
import { detectGit, getGitSettings, installMethods, isGitExecutableName, setGitSettings } from '../git/detector'
import { GIT_DOWNLOAD_URL, installPlan } from '../git/installer'
import { cancelOperation, endOperation, startOperation } from '../git/lock'
import { GitError } from '../git/run'
import * as git from '../git/service'
import { setTrustPrompt, type RepoFindings } from '../git/trust'

async function respond<T>(task: () => Promise<T>): Promise<GitResponse<T>> {
  try {
    return { ok: true, data: await task() }
  } catch (err) {
    if (err instanceof GitError) return { ok: false, code: err.code, ...(err.detail ? { detail: err.detail } : {}) }
    if (err instanceof ZodError) return { ok: false, code: 'invalidInput' }
    if (err instanceof Error && err.message === tm('err.notAuthorized')) return { ok: false, code: 'notAuthorized' }
    log.warn(`Git: falha inesperada: ${err instanceof Error ? err.message : String(err)}`)
    return { ok: false, code: 'failed' }
  }
}

/** Raiz do repositório da pasta pedida, desde que esteja numa área autorizada. */
export async function repoFor(raw: unknown): Promise<string> {
  const dir = await assertAuthorized(repoPathSchema.parse(raw))
  const root = await git.repositoryRoot(dir)
  if (!(await isAuthorized(root))) throw new GitError('notAuthorized')
  return root
}

const windowOf = (e: IpcMainInvokeEvent): BrowserWindow | null => BrowserWindow.fromWebContents(e.sender)

/** Confirmação nativa (Cancelar é o padrão). */
export async function confirm(e: IpcMainInvokeEvent, message: MessageKey, detail: string, action: MessageKey): Promise<boolean> {
  const win = windowOf(e)
  const options: Electron.MessageBoxOptions = {
    type: 'warning',
    title: tm('git.confirm.title'),
    message: tm(message),
    detail,
    buttons: [tm('common.cancel'), tm(action)],
    defaultId: 0,
    cancelId: 0,
    noLink: true
  }
  const answer = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options)
  return answer.response === 1
}

async function pickFolder(e: IpcMainInvokeEvent, title: MessageKey): Promise<string | null> {
  const win = windowOf(e)
  const options: Electron.OpenDialogOptions = { title: tm(title), properties: ['openDirectory', 'createDirectory'] }
  const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
  return result.canceled || result.filePaths.length === 0 ? null : result.filePaths[0]!
}

const ref = (path: string): GitRepoRef => ({ path, name: basename(path) || path })

const withRepo = z.object({ path: repoPathSchema })
const opId = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/).optional()

/** Nome da pasta do clone a partir da URL (`.../projeto.git` → `projeto`). */
export function cloneFolderName(url: string): string {
  const last = url.replace(/[\\/]+$/, '').split(/[/:]/).pop() ?? ''
  const name = last.replace(/\.git$/i, '').replace(/[<>:"|?*\0-\x1f]/g, '').trim()
  return name && name !== '.' && name !== '..' ? name : 'repositorio'
}

/** Lista curta para a janela (no máximo 12 itens por linha). */
const short = (items: string[]): string => (items.length > 12 ? `${items.slice(0, 12).join(', ')}, …` : items.join(', '))

/** Janela nativa: confiar no repositório que traz ganchos ou programas na configuração local? (Usar sem eles é o padrão.) */
async function askTrust(root: string, findings: RepoFindings): Promise<boolean> {
  const win = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0] ?? null
  const items = [
    ...(findings.hooks.length > 0 ? [tm('git.trust.hooks', { list: short(findings.hooks) })] : []),
    ...(findings.keys.length > 0 ? [tm('git.trust.keys', { list: short(findings.keys) })] : [])
  ].join('\n')
  const options: Electron.MessageBoxOptions = {
    type: 'warning',
    title: tm('git.confirm.title'),
    message: tm('git.trust.message'),
    detail: tm('git.trust.detail', { root, items }),
    buttons: [tm('git.trust.restrict'), tm('git.trust.trust')],
    defaultId: 0,
    cancelId: 0,
    noLink: true
  }
  const answer = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options)
  return answer.response === 1
}

export function registerGitHandlers(): void {
  setTrustPrompt(askTrust)
  handle(GitChannels.detect, async (_e, force: unknown) => detectGit(force === true))
  handle(GitChannels.installPlan, async (_e, raw: unknown) => {
    const methods = await installMethods(process.platform)
    const method = z.enum(methods as [string, ...string[]]).parse(raw)
    return installPlan(method as never, process.platform)
  })
  handle(GitChannels.openDownloadPage, async () => {
    const key = process.platform === 'win32' || process.platform === 'darwin' ? process.platform : 'linux'
    await shell.openExternal(GIT_DOWNLOAD_URL[key])
  })
  handle(GitChannels.getSettings, () => getGitSettings())
  handle(GitChannels.pickExecutable, async (e) =>
    respond<GitInstallationStatus>(async () => {
      const win = windowOf(e)
      const options: Electron.OpenDialogOptions = {
        title: tm('git.settings.pickExecutable'),
        properties: ['openFile'],
        filters: process.platform === 'win32' ? [{ name: 'git.exe', extensions: ['exe'] }] : []
      }
      const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
      if (result.canceled || !result.filePaths[0]) return detectGit()
      const path = result.filePaths[0]
      if (!isGitExecutableName(path)) throw new GitError('invalidInput')
      const previous = getGitSettings()
      await setGitSettings({ executablePath: path })
      const status = await detectGit(true)
      if (status.executablePath !== path) {
        await setGitSettings(previous)
        throw new GitError('gitMissing')
      }
      return status
    })
  )
  handle(GitChannels.resetExecutable, async () => {
    await setGitSettings({ executablePath: '' })
    return detectGit(true)
  })

  handle(GitChannels.open, async (_e, raw: unknown) =>
    respond(async () => {
      const dir = await assertAuthorized(repoPathSchema.parse(raw))
      let root: string
      try {
        root = await git.repositoryRoot(dir)
      } catch (err) {
        if (err instanceof GitError && err.code === 'notRepository') return null
        throw err
      }
      // A pasta aberta fica dentro de um repositório maior: só o usa se a raiz também estiver autorizada.
      if (!(await isAuthorized(root))) return null
      return git.status(root)
    })
  )
  handle(GitChannels.pickRepository, async (e) =>
    respond(async () => {
      const dir = await pickFolder(e, 'git.dialog.openRepository')
      if (!dir) return null
      const root = await git.repositoryRoot(dir)
      authorizeRoot(root)
      return ref(root)
    })
  )
  handle(GitChannels.status, async (_e, raw: unknown) => respond(async () => git.status(await repoFor(raw))))

  handle(GitChannels.init, async (e, raw: unknown) =>
    respond(async () => {
      const input = z.object({ path: repoPathSchema.optional(), initialBranch: refNameSchema.optional() }).parse(raw ?? {})
      let dir = input.path && isAuthorizedRoot(input.path) ? input.path : null
      if (!dir) dir = await pickFolder(e, 'git.dialog.init')
      if (!dir) return null
      await git.init(dir, input.initialBranch)
      authorizeRoot(dir)
      return ref(await git.repositoryRoot(dir))
    })
  )
  handle(GitChannels.clone, async (e, raw: unknown) => {
    const parsed = z.object({ url: z.string(), branch: refNameSchema.optional(), opId }).safeParse(raw)
    if (!parsed.success) return { ok: false, code: 'invalidInput' }
    if (!remoteUrlSchema.safeParse(parsed.data.url).success) return { ok: false, code: 'invalidUrl' }
    const { url, branch } = parsed.data
    return respond(async () => {
      const parent = await pickFolder(e, 'git.dialog.cloneInto')
      if (!parent) return null
      const destination = join(parent, cloneFolderName(url))
      const signal = startOperation(parsed.data.opId)
      try {
        await git.clone(url, destination, branch, signal)
      } finally {
        endOperation(parsed.data.opId)
      }
      authorizeRoot(destination)
      return ref(destination)
    })
  })
  handle(GitChannels.cancel, (_e, raw: unknown) => cancelOperation(z.string().max(64).parse(raw)))

  handle(GitChannels.stage, async (_e, path: unknown, files: unknown) =>
    respond(async () => {
      const repo = await repoFor(path)
      await git.stage(repo, filesSchema.parse(files))
      return git.status(repo)
    })
  )
  handle(GitChannels.unstage, async (_e, path: unknown, files: unknown) =>
    respond(async () => {
      const repo = await repoFor(path)
      await git.unstage(repo, filesSchema.parse(files))
      return git.status(repo)
    })
  )
  handle(GitChannels.discard, async (e, path: unknown, files: unknown) =>
    respond(async () => {
      const repo = await repoFor(path)
      const list = filesSchema.parse(files)
      const shown = list.slice(0, 10).join('\n') + (list.length > 10 ? `\n… (+${list.length - 10})` : '')
      if (!(await confirm(e, 'git.confirm.discard', shown, 'git.confirm.discardAction'))) return null
      await git.discard(repo, list)
      return git.status(repo)
    })
  )
  handle(GitChannels.commit, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ message: z.string().trim().min(1).max(GIT_LIMITS.messageChars), amend: z.boolean().optional() }).parse(raw)
      const repo = await repoFor(input.path)
      const commit = await git.commit(repo, input.message, input.amend ?? false)
      return { commit, state: await git.status(repo) }
    })
  )

  handle(GitChannels.branches, async (_e, raw: unknown) => respond(async () => git.branches(await repoFor(raw))))
  handle(GitChannels.createBranch, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ name: refNameSchema, checkout: z.boolean().optional(), startPoint: revisionSchema.optional() }).parse(raw)
      const repo = await repoFor(input.path)
      await git.createBranch(repo, input.name, input.checkout ?? true, input.startPoint)
      return git.status(repo)
    })
  )
  handle(GitChannels.checkoutBranch, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ name: refNameSchema, remote: z.boolean().optional() }).parse(raw)
      const repo = await repoFor(input.path)
      await git.checkoutBranch(repo, input.name, input.remote ?? false)
      return git.status(repo)
    })
  )
  handle(GitChannels.deleteBranch, async (e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ name: refNameSchema, force: z.boolean().optional() }).parse(raw)
      const repo = await repoFor(input.path)
      const key: MessageKey = input.force ? 'git.confirm.deleteBranchForce' : 'git.confirm.deleteBranch'
      if (!(await confirm(e, key, input.name, 'git.confirm.deleteAction'))) return false
      await git.deleteBranch(repo, input.name, input.force ?? false)
      return true
    })
  )

  handle(GitChannels.log, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo
        .extend({
          limit: z.number().int().min(1).max(GIT_LIMITS.logPage).optional(),
          skip: z.number().int().min(0).max(10_000_000).optional(),
          ref: revisionSchema.optional(),
          file: repoFileSchema.optional()
        })
        .parse(raw)
      return git.log(await repoFor(input.path), input.limit ?? 50, input.skip ?? 0, input.ref, input.file)
    })
  )
  handle(GitChannels.diff, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo
        .extend({ file: repoFileSchema.optional(), refA: revisionSchema.optional(), refB: revisionSchema.optional(), staged: z.boolean().optional() })
        .parse(raw)
      return git.diff(await repoFor(input.path), input)
    })
  )

  const network = async <T>(id: string | undefined, task: (signal?: AbortSignal) => Promise<T>): Promise<T> => {
    const signal = startOperation(id)
    try {
      return await task(signal)
    } finally {
      endOperation(id)
    }
  }
  handle(GitChannels.fetch, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ remote: remoteNameSchema.optional(), prune: z.boolean().optional(), opId }).parse(raw)
      const repo = await repoFor(input.path)
      await network(input.opId, (signal) => git.fetchRemote(repo, input.remote, input.prune ?? false, signal))
      return git.status(repo)
    })
  )
  handle(GitChannels.pull, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo
        .extend({ remote: remoteNameSchema.optional(), branch: refNameSchema.optional(), strategy: z.enum(['ff-only', 'rebase', 'merge']).optional(), opId })
        .parse(raw)
      const repo = await repoFor(input.path)
      await network(input.opId, (signal) => git.pull(repo, input.remote, input.branch, input.strategy ?? 'ff-only', signal))
      return git.status(repo)
    })
  )
  handle(GitChannels.push, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ remote: remoteNameSchema.optional(), branch: refNameSchema.optional(), setUpstream: z.boolean().optional(), opId }).parse(raw)
      const repo = await repoFor(input.path)
      await network(input.opId, (signal) => git.push(repo, input.remote, input.branch, input.setUpstream ?? false, signal))
      return git.status(repo)
    })
  )

  handle(GitChannels.stashList, async (_e, raw: unknown) => respond(async () => git.stashes(await repoFor(raw))))
  handle(GitChannels.stashSave, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ message: z.string().max(500).optional(), includeUntracked: z.boolean().optional() }).parse(raw)
      const repo = await repoFor(input.path)
      await git.stashSave(repo, input.message?.trim() || undefined, input.includeUntracked ?? false)
      return git.status(repo)
    })
  )
  handle(GitChannels.stashApply, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ index: z.number().int().min(0).max(10_000), pop: z.boolean().optional() }).parse(raw)
      const repo = await repoFor(input.path)
      await git.stashApply(repo, input.index, input.pop ?? false)
      return git.status(repo)
    })
  )
  handle(GitChannels.stashDrop, async (e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ index: z.number().int().min(0).max(10_000) }).parse(raw)
      const repo = await repoFor(input.path)
      if (!(await confirm(e, 'git.confirm.dropStash', `stash@{${input.index}}`, 'git.confirm.deleteAction'))) return false
      await git.stashDrop(repo, input.index)
      return true
    })
  )

  handle(GitChannels.tags, async (_e, raw: unknown) => respond(async () => git.tags(await repoFor(raw))))
  handle(GitChannels.createTag, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo
        .extend({ name: refNameSchema, message: z.string().max(GIT_LIMITS.messageChars).optional(), target: revisionSchema.optional(), push: z.boolean().optional() })
        .parse(raw)
      const repo = await repoFor(input.path)
      await git.createTag(repo, input.name, input.message?.trim() || undefined, input.target)
      if (input.push) await git.pushTag(repo, 'origin', input.name)
      return git.tags(repo)
    })
  )

  handle(GitChannels.getConfig, async (_e, raw: unknown) =>
    respond(async () => git.getConfig(raw === undefined || raw === null ? undefined : await repoFor(raw)))
  )
  handle(GitChannels.setConfig, async (e, raw: unknown) =>
    respond(async () => {
      const input = z
        .object({ path: repoPathSchema.optional(), scope: z.enum(['local', 'global']), key: z.enum(GIT_CONFIG_KEYS), value: gitConfigValueSchema })
        .parse(raw)
      const repo = input.path ? await repoFor(input.path) : undefined
      // A configuração global vale para todos os repositórios do computador: só com o consentimento explícito.
      if (input.scope === 'global' && !(await confirm(e, 'git.confirm.global', `${input.key} = ${input.value}`, 'git.confirm.globalAction'))) {
        return git.getConfig(repo)
      }
      await git.setConfig(repo, input.scope, input.key, input.value)
      return git.getConfig(repo)
    })
  )

  handle(GitChannels.resolveConflict, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ files: filesSchema, side: z.enum(['ours', 'theirs', 'mark']) }).parse(raw)
      const repo = await repoFor(input.path)
      if (input.side === 'mark') await git.stage(repo, input.files)
      else await git.resolveWith(repo, input.files, input.side)
      return git.status(repo)
    })
  )
  handle(GitChannels.abortMerge, async (e, raw: unknown) =>
    respond(async () => {
      const repo = await repoFor(raw)
      if (!(await confirm(e, 'git.confirm.abortMerge', basename(repo), 'git.confirm.abortAction'))) return null
      await git.abortMerge(repo)
      return git.status(repo)
    })
  )
  handle(GitChannels.addRemote, async (_e, raw: unknown) =>
    respond(async () => {
      const input = withRepo.extend({ name: remoteNameSchema, url: remoteUrlSchema }).parse(raw)
      const repo = await repoFor(input.path)
      await git.addRemote(repo, input.name, input.url)
      return git.status(repo)
    })
  )
}
