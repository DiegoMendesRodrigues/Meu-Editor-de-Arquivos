// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Estado do console SSH/Telnet no Renderer: painel aberto, perfis (sem segredos: só se existem), sessões (uma aba
 * cada, na ordem de abertura), janela aberta e último erro (código traduzido). Nada disso volta na próxima abertura
 * do app, a não ser os perfis, que ficam no Main.
 */
import { create } from 'zustand'
import type { MessageKey } from '@shared/i18n'
import type { RemoteErrorCode, RemoteInfo, RemoteKnownHost, RemoteProfile, RemoteResult, RemoteSessionInfo, RemoteSettings } from '@shared/remote'

export interface RemoteFailure {
  code: RemoteErrorCode
  detail?: string
}

/** Pedido de senha/frase secreta antes de conectar ou reconectar. */
export interface RemoteCredentialPrompt {
  profileId: string
  kind: 'password' | 'passphrase'
  /** Reconectar uma aba existente em vez de abrir outra. */
  sessionId?: string
}

export type RemoteDialog = { kind: 'connections'; editId?: string | 'new' } | { kind: 'settings' } | { kind: 'credentials'; prompt: RemoteCredentialPrompt } | null

interface RemoteState {
  panelOpen: boolean
  info: RemoteInfo | null
  profiles: RemoteProfile[]
  settings: RemoteSettings | null
  knownHosts: RemoteKnownHost[]
  sessions: RemoteSessionInfo[]
  activeId: string | null
  dialog: RemoteDialog
  error: RemoteFailure | null
  busy: boolean
  setPanelOpen(open: boolean): void
  setDialog(dialog: RemoteDialog): void
  setError(error: RemoteFailure | null): void
  load(): Promise<void>
  loadKnownHosts(): Promise<void>
  upsertSession(session: RemoteSessionInfo): void
  removeSession(sessionId: string): void
  setActive(sessionId: string): void
  /** Executa uma chamada ao Main: em caso de erro guarda o código e devolve null. */
  run<T>(task: () => Promise<RemoteResult<T>>): Promise<T | null>
}

export const remoteErrorKey = (code: RemoteErrorCode): MessageKey => `remote.err.${code}` as MessageKey

export const useRemote = create<RemoteState>((set, get) => ({
  panelOpen: false,
  info: null,
  profiles: [],
  settings: null,
  knownHosts: [],
  sessions: [],
  activeId: null,
  dialog: null,
  error: null,
  busy: false,
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  setDialog: (dialog) => set({ dialog, error: null }),
  setError: (error) => set({ error }),
  load: async () => {
    const [info, profiles, settings] = await Promise.all([window.api.remote.info(), window.api.remote.listProfiles(), window.api.remote.getSettings()])
    set({
      ...(info.ok ? { info: info.data } : {}),
      ...(profiles.ok ? { profiles: profiles.data } : {}),
      ...(settings.ok ? { settings: settings.data } : {})
    })
  },
  loadKnownHosts: async () => {
    const res = await window.api.remote.listKnownHosts()
    if (res.ok) set({ knownHosts: res.data })
  },
  upsertSession: (session) =>
    set((s) => {
      const exists = s.sessions.some((x) => x.sessionId === session.sessionId)
      return {
        sessions: exists ? s.sessions.map((x) => (x.sessionId === session.sessionId ? session : x)) : [...s.sessions, session],
        ...(exists ? {} : { activeId: session.sessionId })
      }
    }),
  removeSession: (sessionId) =>
    set((s) => {
      const index = s.sessions.findIndex((x) => x.sessionId === sessionId)
      if (index < 0) return s
      const sessions = s.sessions.filter((x) => x.sessionId !== sessionId)
      const activeId = s.activeId === sessionId ? (sessions[Math.min(index, sessions.length - 1)]?.sessionId ?? null) : s.activeId
      return { sessions, activeId }
    }),
  setActive: (activeId) => set({ activeId }),
  run: async (task) => {
    set({ busy: true, error: null })
    try {
      const res = await task()
      if (!res.ok) {
        set({ error: { code: res.code, ...(res.detail ? { detail: res.detail } : {}) } })
        return null
      }
      return res.data
    } catch {
      set({ error: { code: 'failed' } })
      return null
    } finally {
      set({ busy: false })
    }
  }
}))

/** Sessão ativa (a aba escolhida). */
export const activeSession = (): RemoteSessionInfo | null => {
  const { sessions, activeId } = useRemote.getState()
  return sessions.find((s) => s.sessionId === activeId) ?? null
}
