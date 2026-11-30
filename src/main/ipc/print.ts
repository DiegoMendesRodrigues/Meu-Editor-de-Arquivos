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
import { pathToFileURL } from 'node:url'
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

/** Páginas (file:) que essas janelas podem abrir: só o arquivo temporário de cada impressão. */
const allowedPages = new Set<string>()

/** CSP fixa do Main, somada à da página: nada de scripts, quadros nem arquivos locais, imagens só data:. */
const PRINT_CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">`

/** Coloca a CSP do Main no começo do <head> (ou do documento), antes de qualquer marcação vinda do Renderer. */
export function withPrintCsp(html: string): string {
  const head = /<head(\s[^>]*)?>/i.exec(html)
  if (head) return html.slice(0, head.index + head[0].length) + PRINT_CSP + html.slice(head.index + head[0].length)
  return PRINT_CSP + html
}

/**
 * Nenhuma requisição de rede sai dessas janelas e nenhum arquivo local além da própria página é lido (a CSP da
 * página já proíbe; esta é a segunda barreira).
 */
function blockNetwork(): void {
  if (networkBlocked) return
  networkBlocked = true
  session.fromPartition(ISOLATED_PARTITION).webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (details, callback) => {
    const url = details.url
    if (url.startsWith('data:') || url.startsWith('devtools:')) return callback({})
    callback({ cancel: !(url.startsWith('file:') && allowedPages.has(url.split(/[?#]/, 1)[0]!)) })
  })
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
  let page = ''
  try {
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    win.webContents.on('will-navigate', (event) => event.preventDefault())
    win.webContents.on('will-frame-navigate', (event) => event.preventDefault())
    const file = join(dir, 'imprimir.html')
    await writeFile(file, withPrintCsp(html), 'utf8')
    page = pathToFileURL(file).href
    allowedPages.add(page)
    await win.loadFile(file)
    return await use(win)
  } finally {
    if (page) allowedPages.delete(page)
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
