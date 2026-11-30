// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Estado da integração com o GitLab no Renderer (sem token: só o que o Main devolve). */
import { create } from 'zustand'
import type { GitLabErrorCode, GitLabProject, GitLabResponse, GitLabStatus } from '@shared/gitlab'
import type { MessageKey } from '@shared/i18n'
import { useVersionControl } from './versionControl'

export type GitLabView = 'instances' | 'projects' | 'mergeRequests' | 'issues' | 'releases' | 'pipelines'

export interface GitLabFailure {
  code: GitLabErrorCode
  detail?: string
}

/** Projeto em uso nas janelas de MR, issues, releases e pipelines. */
export interface GitLabTarget {
  instanceId: string
  project: GitLabProject
  /** Veio do repositório local (pelo remoto) ou foi escolhido na lista de projetos. */
  source: 'local' | 'picked'
}

interface GitLabState {
  status: GitLabStatus | null
  view: GitLabView | null
  /** Instância escolhida nas janelas (a primeira conectada, por padrão). */
  instanceId: string | null
  target: GitLabTarget | null
  targetError: GitLabFailure | null
  targetFor: string | null
  loadStatus(): Promise<GitLabStatus>
  setStatus(status: GitLabStatus): void
  setInstance(id: string): void
  pick(instanceId: string, project: GitLabProject): void
  loadTarget(force?: boolean): Promise<GitLabTarget | null>
  show(view: GitLabView): void
  close(): void
}

const connected = (s: GitLabStatus | null): string[] => (s?.instances ?? []).filter((i) => i.account).map((i) => i.instance.id)

export const useGitLab = create<GitLabState>((set, get) => ({
  status: null,
  view: null,
  instanceId: null,
  target: null,
  targetError: null,
  targetFor: null,

  loadStatus: async () => {
    const status = await window.api.gitlab.status()
    get().setStatus(status)
    return status
  },
  setStatus: (status) => {
    const ids = connected(status)
    const current = get().instanceId
    const instanceId = current && status.instances.some((i) => i.instance.id === current) ? current : (ids[0] ?? status.instances[0]?.instance.id ?? null)
    const target = get().target
    set({ status, instanceId, ...(target && !ids.includes(target.instanceId) ? { target: null, targetFor: null } : {}) })
  },
  setInstance: (id) => set({ instanceId: id }),
  pick: (instanceId, project) => set({ target: { instanceId, project, source: 'picked' }, targetError: null, instanceId }),

  loadTarget: async (force = false) => {
    const current = get().target
    if (current?.source === 'picked' && !force) return current
    const repo = useVersionControl.getState().repo
    if (!repo) {
      set({ target: current?.source === 'picked' ? current : null, targetFor: null, targetError: null })
      return get().target
    }
    if (!force && get().targetFor === repo.repositoryPath && current) return current
    const res = await window.api.gitlab.context(repo.repositoryPath)
    if (res.ok) set({ target: { instanceId: res.data.instanceId, project: res.data.project, source: 'local' }, targetFor: repo.repositoryPath, targetError: null })
    else set({ target: null, targetFor: repo.repositoryPath, targetError: { code: res.code, detail: res.detail } })
    return get().target
  },

  show: (view) => set({ view }),
  close: () => set({ view: null })
}))

export const gitlabErrorKey = (code: GitLabErrorCode): MessageKey => `gitlab.err.${code}` as MessageKey

/** Resposta do Main → dados ou falha, sem exceção. */
export function unwrapGitLab<T>(res: GitLabResponse<T>, onError: (f: GitLabFailure) => void): T | null {
  if (res.ok) return res.data
  if (res.code !== 'cancelled') onError({ code: res.code, detail: res.detail })
  return null
}

export const hasGitLabConnection = (s: GitLabStatus | null): boolean => connected(s).length > 0
