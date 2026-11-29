// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Impressão (Arquivo → Imprimir, Ctrl+P). O Renderer monta a página do documento (HTML estático) e o Main
 * a abre numa janela oculta e isolada para mostrar a janela de impressão do sistema.
 *
 * Segurança: a página fica num arquivo de uma pasta temporária nova (apagada ao terminar) e a janela não tem
 * preload, Node nem JavaScript; a página leva uma CSP sem rede (só estilos embutidos e imagens data:), não
 * abre janelas e não navega.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { BrowserWindow, session } from 'electron'
import { z } from 'zod'
import { IpcChannels, type PrintResult } from '../../shared/ipc'
import { handle } from './secure'

const htmlSchema = z.string().max(64 * 1024 * 1024)

/** Uma impressão por vez: um segundo Ctrl+P com a janela do sistema aberta é ignorado. */
let printing = false

/** Sessão própria (só na memória) das janelas ocultas de impressão e exportação. */
const ISOLATED_PARTITION = 'mea-print'
let networkBlocked = false

/** Nenhuma requisição de rede sai dessas janelas (a CSP da página já proíbe; esta é a segunda barreira). */
function blockNetwork(): void {
  if (networkBlocked) return
  networkBlocked = true
  session.fromPartition(ISOLATED_PARTITION).webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_details, callback) => callback({ cancel: true }))
}

/**
 * Abre a página numa janela oculta e isolada (sem preload, Node nem JavaScript, sem abrir janelas nem navegar),
 * a partir de um arquivo numa pasta temporária nova, e chama `use` com ela. A janela e a pasta são apagadas no fim.
 * Também usada na exportação para PDF (Arquivo → Exportar como PDF).
 */
export async function withIsolatedPage<T>(parent: BrowserWindow | null, html: string, use: (win: BrowserWindow) => Promise<T>): Promise<T> {
  const dir = await mkdtemp(join(tmpdir(), 'mea-print-'))
  const win = new BrowserWindow({
    show: false,
    parent: parent ?? undefined,
    webPreferences: { partition: ISOLATED_PARTITION, sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: false, webSecurity: true, spellcheck: false }
  })
  blockNetwork()
  try {
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    win.webContents.on('will-navigate', (event) => event.preventDefault())
    win.webContents.on('will-frame-navigate', (event) => event.preventDefault())
    const file = join(dir, 'imprimir.html')
    await writeFile(file, html, 'utf8')
    await win.loadFile(file)
    return await use(win)
  } finally {
    if (!win.isDestroyed()) win.destroy()
    await rm(dir, { recursive: true, force: true }).catch(() => undefined)
  }
}

function printHtml(parent: BrowserWindow | null, html: string): Promise<PrintResult> {
  return withIsolatedPage(
    parent,
    html,
    (win) =>
      new Promise<PrintResult>((resolve) => {
        win.webContents.print({ silent: false, printBackground: true }, (success, failureReason) => {
          if (success) resolve('printed')
          else resolve(/cancel/i.test(failureReason) ? 'cancelled' : 'failed')
        })
      })
  )
}

export function registerPrintHandlers(): void {
  handle(IpcChannels.printHtml, async (e, raw: unknown): Promise<PrintResult> => {
    const html = htmlSchema.parse(raw)
    if (printing) return 'cancelled'
    printing = true
    try {
      return await printHtml(BrowserWindow.fromWebContents(e.sender), html)
    } finally {
      printing = false
    }
  })
}
