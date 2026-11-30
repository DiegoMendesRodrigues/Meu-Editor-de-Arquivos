// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { existsSync } from 'node:fs'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { app, BrowserWindow, session, shell } from 'electron'
import { baseLocale } from '@shared/i18n'
import { currentLocale, tm } from './i18n'
import { windowIcon } from './icon'
import { packManualDir } from './languages/service'

/**
 * Pasta dos manuais: dentro do pacote (resources/manual) ou, em desenvolvimento, docs/manual do projeto
 * (o app pode ser iniciado pela raiz do projeto ou direto por out/main/index.js).
 */
function manualRoot(): string {
  if (app.isPackaged) return join(process.resourcesPath, 'manual')
  const appPath = app.getAppPath()
  const found = [appPath, resolve(appPath, '..', '..')].map((dir) => join(dir, 'docs', 'manual')).find((dir) => existsSync(dir))
  return found ?? join(appPath, 'docs', 'manual')
}

/**
 * index.html do manual no idioma atual e a pasta que ele pode ler: o manual de um pacote de idioma fica em
 * userData/languages/<código>/manual; sem manual no pacote, vale o do idioma base.
 */
function manualFor(): { root: string; file: string } {
  const locale = currentLocale()
  const packDir = packManualDir(locale)
  if (packDir) return { root: packDir, file: join(packDir, 'index.html') }
  const root = manualRoot()
  return { root, file: join(root, baseLocale(locale), 'index.html') }
}

/** Sessão própria do manual: só arquivos dentro da pasta permitida no momento (nada de rede nem de outras pastas). */
const MANUAL_PARTITION = 'manual'
let allowedRoot = ''
let guarded = false

function guardManualSession(): Electron.Session {
  const ses = session.fromPartition(MANUAL_PARTITION)
  if (guarded) return ses
  guarded = true
  ses.webRequest.onBeforeRequest((details, callback) => {
    let ok = false
    try {
      const url = new URL(details.url)
      if (url.protocol === 'file:') {
        const rel = relative(allowedRoot, resolve(fileURLToPath(url)))
        ok = rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
      } else if (url.protocol === 'devtools:') ok = true
    } catch {
      ok = false
    }
    callback({ cancel: !ok })
  })
  ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false))
  return ses
}

let manualWindow: BrowserWindow | null = null

/**
 * Abre o manual do usuário, no idioma atual do aplicativo, numa janela própria (sem acesso a Node.js nem à API do app).
 * O manual não tem troca de idioma: ele sempre acompanha o idioma do aplicativo (se o usuário trocar
 * o idioma com o manual aberto, a janela recarrega no novo idioma). Links externos abrem no navegador do sistema.
 */
export function openManual(): void {
  const { root, file } = manualFor()
  if (!existsSync(file)) throw new Error(tm('err.manualMissing'))
  allowedRoot = resolve(root)

  if (manualWindow && !manualWindow.isDestroyed()) {
    void manualWindow.loadFile(file)
    if (manualWindow.isMinimized()) manualWindow.restore()
    manualWindow.focus()
    return
  }

  const rootUrl = pathToFileURL(root).href
  const win = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 640,
    minHeight: 480,
    title: tm('menu.help.manual'),
    icon: windowIcon(),
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    // Sem JavaScript: o manual é só HTML e imagens (o de um pacote de idioma vem do site).
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, javascript: false, session: guardManualSession() }
  })
  win.removeMenu()
  manualWindow = win
  win.on('closed', () => {
    manualWindow = null
  })

  const external = (url: string): void => {
    try {
      const u = new URL(url)
      if (u.protocol === 'http:' || u.protocol === 'https:') void shell.openExternal(u.href)
    } catch {
      /* endereço inválido: ignora */
    }
  }
  win.webContents.setWindowOpenHandler(({ url }) => {
    external(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    // Só páginas dentro da pasta do manual (a barra final evita pastas vizinhas como manual-x).
    if (!url.startsWith(rootUrl.endsWith('/') ? rootUrl : `${rootUrl}/`)) {
      event.preventDefault()
      external(url)
    }
  })

  // Subquadros (iframes) não navegam.
  win.webContents.on('will-frame-navigate', (event) => {
    if (!event.isMainFrame) event.preventDefault()
  })

  void win.loadFile(file)
}

/** Se o manual estiver aberto, passa para o idioma atual do aplicativo (chamado quando o usuário troca o idioma). */
export function refreshManual(): void {
  if (!manualWindow || manualWindow.isDestroyed()) return
  const { root, file } = manualFor()
  if (!existsSync(file)) return
  // A pasta pode mudar (pacote de idioma ↔ embutido): a janela é recriada para valer a nova raiz na navegação.
  if (resolve(root) !== allowedRoot) {
    manualWindow.close()
    openManual()
    return
  }
  void manualWindow.loadFile(file)
  manualWindow.setTitle(tm('menu.help.manual'))
}
