// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Estado da Transferência de Arquivos no Renderer. Atualiza por eventos do Main (progresso, estado da conexão,
 * fila) e depois das operações: nunca por consulta periódica. Senhas e chaves nunca passam por aqui.
 */
import { create } from 'zustand'
import type {
  TransferConnectionProfile,
  TransferConnectionStatus,
  TransferErrorCode,
  TransferEvent,
  TransferInfo,
  TransferRemoteEntry,
  TransferResult,
  TransferTask,
  TransferWorkCopy
} from '@shared/transfer'
import type { MessageKey } from '@shared/i18n'
import { useSidebarLayout } from './sidebarLayout'

export type TransferView = 'manager' | 'connections' | 'form' | 'settings' | 'credentials' | 'pickTarget' | 'conflict'

export interface TransferFailure {
  code: TransferErrorCode
  detail?: string
}

/** O que fazer depois de pedir a senha (repetir a operação que pediu credenciais). */
export type CredentialsRetry = () => Promise<unknown>

export interface PickTargetRequest {
  /** Caminho local do documento a enviar. */
  localPath: string
  name: string
}

interface RemoteBrowser {
  path: string
  entries: TransferRemoteEntry[]
  truncated: boolean
  loading: boolean
  error: TransferFailure | null
}

const SIDEBAR_KEY = 'transfer.sidebarOn'
const LAST_KEY = 'transfer.lastConnection'

const readFlag = (key: string): string | null => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const writeFlag = (key: string, value: string | null): void => {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* sem armazenamento */
  }
}

/** No Windows os caminhos não diferenciam maiúsculas (a mesma regra do Main). */
export const pathKey = (path: string): string => path.replace(/\\/g, '/').toLowerCase()

interface TransferState {
  /** A área "Transferência de Arquivos" foi ligada na barra lateral (desligada até o primeiro uso). */
  sidebarOn: boolean
  info: TransferInfo | null
  connections: TransferConnectionProfile[]
  statuses: Record<string, TransferConnectionStatus>
  tasks: TransferTask[]
  /** Conexão mostrada na barra lateral e no gerenciador. */
  activeId: string | null
  /** Última conexão usada para enviar (Enviar para o último servidor utilizado). */
  lastUsedId: string | null
  browsers: Record<string, RemoteBrowser>
  workCopies: Record<string, TransferWorkCopy>
  /** Cópias de trabalho salvas localmente depois do último download/publicação. */
  unpublished: Record<string, true>
  busy: string | null
  error: TransferFailure | null
  view: TransferView | null
  /** Perfil em edição (null = novo). */
  editingId: string | null
  credentialsFor: string | null
  credentialsRetry: CredentialsRetry | null
  pickTarget: PickTargetRequest | null
  /** Publicação recusada porque o arquivo remoto mudou. */
  conflict: { localPath: string; name: string } | null
  /** Pasta local do gerenciador (autorizada pelo Main). */
  localFolder: { path: string; name: string } | null

  setSidebarOn(on: boolean): void
  load(): Promise<void>
  loadTasks(): Promise<void>
  applyEvent(event: TransferEvent): void
  setActive(id: string | null): void
  setLastUsed(id: string): void
  show(view: TransferView, extra?: Partial<Pick<TransferState, 'editingId' | 'credentialsFor' | 'credentialsRetry' | 'pickTarget' | 'conflict'>>): void
  closeView(): void
  setError(error: TransferFailure | null): void
  setLocalFolder(folder: { path: string; name: string } | null): void
  browse(id: string, path: string): Promise<void>
  refreshBrowser(id: string): Promise<void>
  rememberWorkCopy(copy: TransferWorkCopy): void
  markUnpublished(localPath: string, unpublished: boolean): void
  /** Roda uma operação; com credentialsMissing abre a janela da senha e repete ao confirmar. */
  run<T>(label: string, task: () => Promise<TransferResult<T>>, options?: { connectionId?: string; quiet?: boolean }): Promise<T | null>
}

export const useTransfer = create<TransferState>((set, get) => ({
  sidebarOn: readFlag(SIDEBAR_KEY) === '1',
  info: null,
  connections: [],
  statuses: {},
  tasks: [],
  activeId: null,
  lastUsedId: readFlag(LAST_KEY),
  browsers: {},
  workCopies: {},
  unpublished: {},
  busy: null,
  error: null,
  view: null,
  editingId: null,
  credentialsFor: null,
  credentialsRetry: null,
  pickTarget: null,
  conflict: null,
  localFolder: null,

  setSidebarOn: (on) => {
    // Primeiro uso: a área Transferências aparece no seletor e fica escolhida.
    if (on && !get().sidebarOn) useSidebarLayout.getState().setArea('transfer')
    writeFlag(SIDEBAR_KEY, on ? '1' : null)
    set({ sidebarOn: on })
  },

  load: async () => {
    const [info, list, statuses] = await Promise.all([window.api.transfer.info(), window.api.transfer.listConnections(), window.api.transfer.connectionStatuses()])
    const patch: Partial<TransferState> = { info }
    if (list.ok) {
      patch.connections = list.data
      const active = get().activeId
      if (active && !list.data.some((c) => c.id === active)) patch.activeId = null
      if (!active && list.data.length > 0) patch.activeId = list.data.find((c) => c.id === get().lastUsedId)?.id ?? list.data[0]!.id
    }
    if (statuses.ok) patch.statuses = Object.fromEntries(statuses.data.map((s) => [s.connectionId, s]))
    set(patch)
  },

  loadTasks: async () => {
    const res = await window.api.transfer.listTasks()
    if (res.ok) set({ tasks: res.data })
  },

  applyEvent: (event) => {
    switch (event.type) {
      case 'task-progress':
      case 'task-status':
      case 'task-completed':
      case 'task-failed': {
        const tasks = get().tasks
        const at = tasks.findIndex((t) => t.id === event.task.id)
        set({ tasks: at < 0 ? [...tasks, event.task] : tasks.map((t, i) => (i === at ? event.task : t)) })
        return
      }
      case 'tasks-changed':
        void get().loadTasks()
        return
      case 'connection-status':
        set({ statuses: { ...get().statuses, [event.status.connectionId]: event.status } })
        if (event.status.state === 'connected') {
          const browser = get().browsers[event.status.connectionId]
          if (!browser) void get().browse(event.status.connectionId, event.status.homeDirectory ?? '/')
        }
        return
      case 'connections-changed':
        void get().load()
        return
      case 'work-copy-changed':
        get().rememberWorkCopy(event.workCopy)
        return
    }
  },

  setActive: (id) => set({ activeId: id }),
  setLastUsed: (id) => {
    writeFlag(LAST_KEY, id)
    set({ lastUsedId: id })
  },
  show: (view, extra = {}) => set({ view, error: null, ...extra }),
  closeView: () => set({ view: null, editingId: null, credentialsFor: null, credentialsRetry: null, pickTarget: null, conflict: null }),
  setError: (error) => set({ error }),
  setLocalFolder: (localFolder) => set({ localFolder }),

  browse: async (id, path) => {
    const previous = get().browsers[id]
    set({ browsers: { ...get().browsers, [id]: { path, entries: previous?.path === path ? previous.entries : [], truncated: false, loading: true, error: null } } })
    const res = await window.api.transfer.listDirectory(id, path)
    const current = get().browsers[id]
    if (current && current.path !== path) return // outra pasta foi aberta no meio
    set({
      browsers: {
        ...get().browsers,
        [id]: res.ok
          ? { path: res.data.path, entries: res.data.entries, truncated: res.data.truncated, loading: false, error: null }
          : { path, entries: [], truncated: false, loading: false, error: { code: res.code, ...(res.detail ? { detail: res.detail } : {}) } }
      }
    })
  },

  refreshBrowser: async (id) => {
    const browser = get().browsers[id]
    await get().browse(id, browser?.path ?? get().statuses[id]?.homeDirectory ?? '/')
  },

  rememberWorkCopy: (copy) => set({ workCopies: { ...get().workCopies, [pathKey(copy.localPath)]: copy } }),
  markUnpublished: (localPath, unpublished) => {
    const next = { ...get().unpublished }
    if (unpublished) next[pathKey(localPath)] = true
    else delete next[pathKey(localPath)]
    set({ unpublished: next })
  },

  run: async (label, task, options = {}) => {
    set({ busy: label, ...(options.quiet ? {} : { error: null }) })
    try {
      const res = await task()
      if (res.ok) return res.data
      if (res.code === 'credentialsMissing' && options.connectionId) {
        get().show('credentials', { credentialsFor: options.connectionId, credentialsRetry: () => get().run(label, task, options) })
        return null
      }
      if (res.code !== 'cancelled') set({ error: { code: res.code, ...(res.detail ? { detail: res.detail } : {}) } })
      return null
    } catch {
      set({ error: { code: 'failed' } })
      return null
    } finally {
      set({ busy: null })
    }
  }
}))

/** Texto do erro (código conhecido → mensagem traduzida). */
export const transferErrorKey = (code: TransferErrorCode): MessageKey => `transfer.err.${code}` as MessageKey

/** Liga os eventos do Main ao estado (uma vez, na abertura do app). */
export function startTransferBridge(): () => void {
  const stop = window.api.transfer.onEvent((event) => useTransfer.getState().applyEvent(event))
  // Só lê os perfis e a fila guardados no Main (sem rede).
  void useTransfer.getState().load()
  void useTransfer.getState().loadTasks()
  return stop
}

export const isActiveTask = (t: TransferTask): boolean => t.status === 'queued' || t.status === 'connecting' || t.status === 'transferring'
