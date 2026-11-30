// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Ações do console SSH/Telnet (menu Ferramentas, barra superior e o próprio painel). Carregadas no primeiro uso. */
import { translate } from '@shared/i18n'
import type { RemoteOpenInput } from '@shared/remote'
import { useLocale } from '@/i18n'
import { useNotice } from '@/store/notice'
import { forgetView, startRemoteBus } from './bus'
import { activeSession, useRemote, type RemoteCredentialPrompt } from './store'

const st = () => useRemote.getState()
const notice = (key: Parameters<typeof translate>[1]): void => useNotice.getState().show(translate(useLocale.getState().locale, key))

/** Tamanho inicial (a tela ajusta logo que aparece). */
const INITIAL = { cols: 100, rows: 30 }

/** Ferramentas → Abrir o console SSH/Telnet: abre o painel (com a lista de conexões quando não há sessão). */
export async function openConsole(): Promise<void> {
  startRemoteBus()
  st().setPanelOpen(true)
  await st().load()
}

export function closePanel(): void {
  st().setPanelOpen(false)
}

/** Erros que pedem algo ao usuário (senha, frase secreta) abrem a janela certa em vez de só mostrar o erro. */
function askIfNeeded(code: string, prompt: Omit<RemoteCredentialPrompt, 'kind'>): boolean {
  if (code === 'passwordMissing') {
    st().setDialog({ kind: 'credentials', prompt: { ...prompt, kind: 'password' } })
    return true
  }
  if (code === 'passphraseMissing') {
    st().setDialog({ kind: 'credentials', prompt: { ...prompt, kind: 'passphrase' } })
    return true
  }
  return false
}

/** Abre uma sessão nova (aba nova) com o perfil. */
export async function connectProfile(profileId: string, extra: Pick<RemoteOpenInput, 'password' | 'passphrase' | 'remember'> = {}): Promise<boolean> {
  startRemoteBus()
  st().setPanelOpen(true)
  const res = await window.api.remote.open({ profileId, ...INITIAL, ...extra })
  if (!res.ok) {
    if (askIfNeeded(res.code, { profileId })) return false
    st().setError({ code: res.code, ...(res.detail ? { detail: res.detail } : {}) })
    return false
  }
  st().setError(null)
  st().upsertSession(res.data)
  st().setActive(res.data.sessionId)
  void st().load()
  return true
}

/** Reconecta a aba (mesma sessão, com o perfil atual). */
export async function reconnect(sessionId?: string, extra: Pick<RemoteOpenInput, 'password' | 'passphrase' | 'remember'> = {}): Promise<boolean> {
  const session = sessionId ? st().sessions.find((s) => s.sessionId === sessionId) : activeSession()
  if (!session) return false
  const res = await window.api.remote.reconnect(session.sessionId, { ...INITIAL, ...extra })
  if (!res.ok) {
    if (askIfNeeded(res.code, { profileId: session.profileId, sessionId: session.sessionId })) return false
    st().setError({ code: res.code })
    return false
  }
  st().setError(null)
  st().upsertSession(res.data)
  return true
}

/** Resposta da janela de senha: conecta ou reconecta com o que foi digitado. */
export async function submitCredentials(prompt: RemoteCredentialPrompt, secret: string, remember: boolean): Promise<boolean> {
  st().setDialog(null)
  const extra = { ...(prompt.kind === 'password' ? { password: secret } : { passphrase: secret }), remember }
  return prompt.sessionId ? reconnect(prompt.sessionId, extra) : connectProfile(prompt.profileId, extra)
}

export async function closeSession(sessionId: string): Promise<void> {
  forgetView(sessionId)
  st().removeSession(sessionId)
  await window.api.remote.close(sessionId).catch(() => {})
}

/** Fecha a aba ativa. */
export async function closeActive(): Promise<void> {
  const s = activeSession()
  if (s) await closeSession(s.sessionId)
}

/** Liga ou desliga o registro local da aba ativa (a primeira vez o Main mostra um aviso). */
export async function toggleLog(): Promise<void> {
  const s = activeSession()
  if (!s) return notice('remote.noSession')
  const res = await window.api.remote.setLogging(s.sessionId, !s.logging)
  if (res.ok) st().upsertSession(res.data)
  else st().setError({ code: res.code })
}

export async function openLogsFolder(): Promise<void> {
  await st().run(() => window.api.remote.openLogsFolder())
}

export async function showConnections(editId?: string | 'new'): Promise<void> {
  await st().load()
  st().setDialog({ kind: 'connections', ...(editId ? { editId } : {}) })
}

export async function showSettings(): Promise<void> {
  await Promise.all([st().load(), st().loadKnownHosts()])
  st().setDialog({ kind: 'settings' })
}

/**
 * Abrir SFTP: cria (ou atualiza) a conexão das Transferências ligada ao perfil, com "enviar ao salvar" ligado, e
 * abre o gerenciador conectado. Editar um arquivo do servidor e salvar (Ctrl+S) envia a alteração.
 */
export async function openSftp(profileId?: string): Promise<void> {
  const id = profileId ?? activeSession()?.profileId
  if (!id) return notice('remote.noSession')
  const res = await st().run(() => window.api.remote.openSftp(id))
  if (!res) return
  const transfer = await import('@/transfer/actions')
  const { useTransfer } = await import('@/store/transfer')
  useTransfer.getState().setSidebarOn(true)
  await useTransfer.getState().load()
  transfer.revealPanel()
  if (await transfer.connect(res.connectionId)) transfer.openManager()
}
