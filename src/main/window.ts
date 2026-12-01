// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Criação das janelas do aplicativo: a principal e as destacadas (abas levadas para outra janela, para usar
 * vários monitores). Todas têm as mesmas regras de segurança: isolamento de contexto, sandbox, sem Node.js,
 * sem janelas novas nem navegação para fora; a CSP vem do próprio index.html.
 */
import { join } from 'node:path'
import { app, BrowserWindow, shell, type Rectangle } from 'electron'
import { windowIcon } from './icon'
import { guardWindowClose, reportFullScreen, windowBackground } from './ipc/app'
import { setWatchTarget } from './watcher'
import { isPreviewUrl } from './htmlPreview/service'
import { DETACH_QUERY } from '@shared/detachChannels'

let primary: BrowserWindow | null = null

/** A janela principal (a que guarda a sessão); null depois de fechada. */
export const primaryWindow = (): BrowserWindow | null => (primary && !primary.isDestroyed() ? primary : null)

export interface WindowOptions {
  /** Ficha do pacote de abas: a janela abre em modo destacado. */
  detachToken?: string
  /** Posição e tamanho iniciais (janela destacada). */
  bounds?: Partial<Rectangle>
}

export function createWindow(options: WindowOptions = {}): BrowserWindow {
  const detached = !!options.detachToken
  const win = new BrowserWindow({
    icon: windowIcon(),
    width: 1280,
    height: 800,
    ...(options.bounds ?? {}),
    minWidth: detached ? 480 : 800,
    minHeight: detached ? 320 : 500,
    show: false,
    title: 'Meu Editor de Arquivos',
    backgroundColor: windowBackground(),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  })

  // A janela principal abre maximizada; as destacadas mantêm a posição e o tamanho pedidos.
  win.once('ready-to-show', () => {
    if (!detached) win.maximize()
    win.show()
  })
  guardWindowClose(win)
  reportFullScreen(win)
  if (!detached) {
    primary = win
    // O monitoramento de alterações externas fica com a janela principal.
    setWatchTarget(win.webContents)
    win.on('closed', () => {
      setWatchTarget(null)
      if (primary === win) primary = null
    })
  }

  // Links externos abrem no navegador do sistema; nenhuma janela nova no app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const u = new URL(url)
      if (u.protocol === 'http:' || u.protocol === 'https:') void shell.openExternal(u.href)
    } catch {
      /* endereço inválido: ignora */
    }
    return { action: 'deny' }
  })
  // Impede que o conteúdo navegue a janela para outro endereço.
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault()
  })
  // Subquadros (iframes) também não navegam para fora; a única exceção são os links do Exibir HTML que ficam
  // dentro de uma sessão de preview existente (o próprio protocolo confere a raiz de cada recurso).
  win.webContents.on('will-frame-navigate', (event) => {
    if (!event.isMainFrame && isPreviewUrl(event.url)) return
    event.preventDefault()
  })

  // F12 abre as ferramentas de desenvolvimento apenas fora do pacote final.
  if (!app.isPackaged) {
    win.webContents.on('before-input-event', (_e, input) => {
      if (input.type === 'keyDown' && input.key === 'F12') win.webContents.toggleDevTools()
    })
  }

  const query = options.detachToken ? { [DETACH_QUERY]: options.detachToken } : undefined
  const devUrl = process.env['ELECTRON_RENDERER_URL']
  if (!app.isPackaged && devUrl) {
    const url = new URL(devUrl)
    if (query) url.search = new URLSearchParams(query).toString()
    void win.loadURL(url.href)
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'), query ? { query } : undefined)
  }
  return win
}
