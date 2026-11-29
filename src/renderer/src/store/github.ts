// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Estado da integração com o GitHub no Renderer (sem token: só o que o Main devolve). */
import { create } from 'zustand'
import type { GitHubErrorCode, GitHubRepoContext, GitHubResponse, GitHubStatus } from '@shared/github'
import type { MessageKey } from '@shared/i18n'
import { useVersionControl } from './versionControl'

export type GitHubView = 'connect' | 'settings' | 'repositories' | 'createRepository' | 'pulls' | 'issues' | 'releases' | 'actions' | 'installers'

export interface GitHubFailure {
  code: GitHubErrorCode
  detail?: string
}

interface GitHubState {
  status: GitHubStatus | null
  view: GitHubView | null
  /** Repositório do GitHub ligado ao repositório local aberto (carregado sob demanda). */
  context: GitHubRepoContext | null
  contextError: GitHubFailure | null
  contextFor: string | null
  loadStatus(): Promise<GitHubStatus>
  setStatus(status: GitHubStatus): void
  loadContext(force?: boolean): Promise<GitHubRepoContext | null>
  show(view: GitHubView): void
  close(): void
}

export const useGitHub = create<GitHubState>((set, get) => ({
  status: null,
  view: null,
  context: null,
  contextError: null,
  contextFor: null,

  loadStatus: async () => {
    const status = await window.api.github.status()
    set({ status })
    return status
  },
  setStatus: (status) => set({ status, ...(status.account ? {} : { context: null, contextFor: null }) }),

  loadContext: async (force = false) => {
    const repo = useVersionControl.getState().repo
    if (!repo) {
      set({ context: null, contextFor: null, contextError: null })
      return null
    }
    if (!force && get().contextFor === repo.repositoryPath && get().context) return get().context
    const res = await window.api.github.context(repo.repositoryPath)
    if (res.ok) set({ context: res.data, contextFor: repo.repositoryPath, contextError: null })
    else set({ context: null, contextFor: repo.repositoryPath, contextError: { code: res.code, detail: res.detail } })
    return res.ok ? res.data : null
  },

  show: (view) => set({ view }),
  close: () => set({ view: null })
}))

export const githubErrorKey = (code: GitHubErrorCode): MessageKey => `github.err.${code}` as MessageKey

/** Resposta do Main → dados ou falha, sem exceção. */
export function unwrap<T>(res: GitHubResponse<T>, onError: (f: GitHubFailure) => void): T | null {
  if (res.ok) return res.data
  if (res.code !== 'cancelled') onError({ code: res.code, detail: res.detail })
  return null
}
