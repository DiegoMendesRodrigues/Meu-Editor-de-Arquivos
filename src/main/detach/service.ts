// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Janelas destacadas: guarda o pacote de abas até a janela nova pedi-lo, transfere a posse dos shells do terminal
 * e das sessões SSH/Telnet entre as janelas e devolve as abas à janela principal. Cada janela informa os caminhos
 * que tem abertos, para um mesmo arquivo nunca ficar editável em duas janelas.
 */
import { randomBytes } from 'node:crypto'
import { BrowserWindow, type IpcMainInvokeEvent, type WebContents } from 'electron'
import log from 'electron-log/main'
import { z } from 'zod'
import { DETACH_LIMITS, detachPathKey, detachPayloadSchema, detachTokenSchema, openPathsSchema, type DetachPayload } from '@shared/detach'
import { DetachChannels, DetachEventChannels } from '@shared/detachChannels'
import { handle } from '../ipc/secure'
import { closeWithoutAsking } from '../ipc/app'
import { transferTerminal } from '../ipc/terminal'
import { remoteSessions } from '../ipc/remote'
import { createWindow, primaryWindow } from '../window'

interface Pending {
  payload: DetachPayload
  /** Janela de origem (dona dos shells e sessões até a entrega). */
  from: WebContents
  /** webContents da janela criada para o pacote: só ela pode pegá-lo. */
  target: number
}

const pending = new Map<string, Pending>()
/** Janelas destacadas abertas (id do webContents → janela). */
const detached = new Map<number, BrowserWindow>()
/** Caminhos abertos em cada janela (id do webContents → chaves dos caminhos). */
const openPaths = new Map<number, string[]>()

const windowOf = (wc: WebContents): BrowserWindow | null => BrowserWindow.fromWebContents(wc)

/** Passa os shells e as sessões do pacote de uma janela para outra; os que não eram da origem ficam de fora. */
export function transferOwnership(payload: DetachPayload, from: WebContents, to: WebContents): DetachPayload {
  return {
    ...payload,
    terminals: payload.terminals.filter((id) => transferTerminal(id, from, to)),
    remoteSessions: payload.remoteSessions.filter((id) => remoteSessions.transfer(from, to, id))
  }
}

/** Avisa cada janela dos caminhos abertos nas outras. */
function broadcastPaths(): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (win.isDestroyed() || win.webContents.isDestroyed()) continue
    const own = win.webContents.id
    const others = new Set<string>()
    for (const [id, keys] of openPaths) if (id !== own) for (const k of keys) others.add(k)
    win.webContents.send(DetachEventChannels.foreignPaths, [...others])
  }
}

function forget(wcId: number): void {
  detached.delete(wcId)
  if (openPaths.delete(wcId)) broadcastPaths()
  for (const [token, p] of pending) if (p.target === wcId) pending.delete(token)
}

/** Janela nova perto da de origem (o usuário a leva para o outro monitor). */
function openDetachedWindow(from: WebContents, token: string): BrowserWindow {
  const source = windowOf(from)
  const b = source && !source.isDestroyed() ? source.getBounds() : null
  const bounds = b
    ? { x: b.x + 48, y: b.y + 48, width: Math.max(640, Math.round(b.width * 0.7)), height: Math.max(420, Math.round(b.height * 0.8)) }
    : { width: 960, height: 680 }
  const win = createWindow({ detachToken: token, bounds })
  const wcId = win.webContents.id
  detached.set(wcId, win)
  win.on('closed', () => forget(wcId))
  return win
}

/** Espera as janelas fecharem (ou o tempo acabar). */
function waitClosed(wins: BrowserWindow[], timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const open = wins.filter((w) => !w.isDestroyed())
    let left = open.length
    if (left === 0) return resolve()
    const timer = setTimeout(resolve, timeoutMs)
    for (const w of open) {
      w.once('closed', () => {
        if (--left === 0) {
          clearTimeout(timer)
          resolve()
        }
      })
    }
  })
}

export function registerDetachHandlers(): void {
  handle(DetachChannels.open, (e: IpcMainInvokeEvent, raw: unknown) => {
    const payload = detachPayloadSchema.parse(raw)
    if (detached.size >= DETACH_LIMITS.windows) throw new Error('Limite de janelas destacadas.')
    const token = randomBytes(16).toString('hex')
    const win = openDetachedWindow(e.sender, token)
    pending.set(token, { payload, from: e.sender, target: win.webContents.id })
    log.info(
      `Janela destacada aberta (${payload.documents.length + payload.reopenPaths.length} documento(s), ${payload.terminals.length} terminal(is), ${payload.remoteSessions.length} sessão(ões) remota(s))`
    )
  })

  handle(DetachChannels.take, (e, raw: unknown): DetachPayload | null => {
    const token = detachTokenSchema.parse(raw)
    const p = pending.get(token)
    if (!p || p.target !== e.sender.id) return null
    pending.delete(token)
    // A posse passa só agora: a janela nova já escuta a saída dos shells e das sessões.
    return p.from.isDestroyed() ? { ...p.payload, terminals: [], remoteSessions: [] } : transferOwnership(p.payload, p.from, e.sender)
  })

  handle(DetachChannels.giveBack, (e, raw: unknown, rawClose: unknown) => {
    const payload = detachPayloadSchema.parse(raw)
    const close = z.boolean().parse(rawClose)
    const win = detached.get(e.sender.id)
    if (!win) throw new Error('Só uma janela destacada devolve abas.')
    const main = primaryWindow()
    if (!main) throw new Error('A janela principal não está aberta.')
    main.webContents.send(DetachEventChannels.incoming, transferOwnership(payload, e.sender, main.webContents))
    if (close) closeWithoutAsking(win)
    else if (main.isMinimized()) main.restore()
  })

  handle(DetachChannels.recallAll, async (e) => {
    const main = primaryWindow()
    if (!main || main.webContents.id !== e.sender.id) return
    const wins = [...detached.values()].filter((w) => !w.isDestroyed())
    for (const w of wins) w.webContents.send(DetachEventChannels.recall)
    await waitClosed(wins, 15_000)
  })

  handle(DetachChannels.reportPaths, (e, raw: unknown) => {
    const keys = [...new Set(openPathsSchema.parse(raw).map(detachPathKey))]
    const id = e.sender.id
    if (!openPaths.has(id)) e.sender.once('destroyed', () => forget(id))
    openPaths.set(id, keys)
    broadcastPaths()
  })

  handle(DetachChannels.focusPath, (e, raw: unknown): boolean => {
    const key = detachPathKey(z.string().min(1).max(4096).parse(raw))
    for (const [id, keys] of openPaths) {
      if (id === e.sender.id || !keys.includes(key)) continue
      const win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed() && w.webContents.id === id)
      if (!win) continue
      if (win.isMinimized()) win.restore()
      win.focus()
      return true
    }
    return false
  })
}
