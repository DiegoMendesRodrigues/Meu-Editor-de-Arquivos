// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Estado do controle de versão no Renderer. Atualiza só depois de uma operação, ao abrir um repositório
 * ou quando o usuário pede (botão Atualizar, salvar um arquivo): nunca por consulta periódica.
 */
import { create } from 'zustand'
import type { GitErrorCode, GitInstallationStatus, GitRepositoryState, GitResponse } from '@shared/git'
import type { MessageKey } from '@shared/i18n'

export type GitView = 'clone' | 'branches' | 'history' | 'compare' | 'stash' | 'tags' | 'settings' | 'diff' | 'install' | 'conflicts'

export interface GitFailure {
  code: GitErrorCode
  detail?: string
}

interface VersionControlState {
  installation: GitInstallationStatus | null
  /** Repositório em uso (o da pasta aberta ou o escolhido em Abrir repositório). */
  repo: GitRepositoryState | null
  /** Pasta usada para procurar o repositório. */
  folder: string | null
  /** Operação em andamento ("commit", "push"...), para desabilitar botões e mostrar o progresso. */
  busy: string | null
  busyOpId: string | null
  error: GitFailure | null
  commitMessage: string
  /** Janela aberta do Git e o arquivo/refs que ela mostra. */
  view: GitView | null
  diffTarget: { file?: string; staged?: boolean; refA?: string; refB?: string } | null
  detect(force?: boolean): Promise<GitInstallationStatus>
  openFolder(folder: string | null): Promise<void>
  refresh(): Promise<void>
  setRepo(state: GitRepositoryState | null): void
  setCommitMessage(message: string): void
  setError(error: GitFailure | null): void
  show(view: GitView, diffTarget?: VersionControlState['diffTarget']): void
  closeView(): void
  /** Roda uma operação que devolve o novo estado do repositório. */
  run<T>(label: string, task: (repoPath: string, opId: string) => Promise<GitResponse<T>>, apply?: (data: T) => void): Promise<T | null>
  cancel(): Promise<void>
}

let opCounter = 0

export const useVersionControl = create<VersionControlState>((set, get) => ({
  installation: null,
  repo: null,
  folder: null,
  busy: null,
  busyOpId: null,
  error: null,
  commitMessage: '',
  view: null,
  diffTarget: null,

  detect: async (force = false) => {
    const installation = await window.api.git.detect(force)
    set({ installation })
    return installation
  },

  openFolder: async (folder) => {
    set({ folder, repo: null, error: null })
    if (!folder) return
    const installation = get().installation ?? (await get().detect())
    if (!installation.installed) return
    const res = await window.api.git.open(folder)
    if (get().folder !== folder) return // outra pasta foi aberta no meio
    if (res.ok) set({ repo: res.data })
    else set({ error: { code: res.code, detail: res.detail } })
  },

  refresh: async () => {
    const { repo, folder } = get()
    if (!repo) return get().openFolder(folder)
    const res = await window.api.git.status(repo.repositoryPath)
    if (res.ok) set({ repo: res.data, error: null })
    else set({ error: { code: res.code, detail: res.detail }, ...(res.code === 'notRepository' ? { repo: null } : {}) })
  },

  setRepo: (repo) => set({ repo }),
  setCommitMessage: (commitMessage) => set({ commitMessage }),
  setError: (error) => set({ error }),
  show: (view, diffTarget = null) => set({ view, diffTarget }),
  closeView: () => set({ view: null, diffTarget: null }),

  run: async (label, task, apply) => {
    const { repo, busy } = get()
    if (!repo || busy) return null
    const opId = `op${++opCounter}`
    set({ busy: label, busyOpId: opId, error: null })
    try {
      const res = await task(repo.repositoryPath, opId)
      if (!res.ok) {
        if (res.code !== 'cancelled') set({ error: { code: res.code, detail: res.detail } })
        return null
      }
      if (apply) apply(res.data)
      else if (isState(res.data)) set({ repo: res.data })
      return res.data
    } catch {
      set({ error: { code: 'failed' } })
      return null
    } finally {
      set({ busy: null, busyOpId: null })
    }
  },

  cancel: async () => {
    const id = get().busyOpId
    if (id) await window.api.git.cancel(id)
  }
}))

const isState = (data: unknown): data is GitRepositoryState => !!data && typeof data === 'object' && 'repositoryPath' in data && 'changes' in data

/** Texto do erro do Git (código conhecido → mensagem traduzida). */
export const gitErrorKey = (code: GitErrorCode): MessageKey => `git.err.${code}` as MessageKey

