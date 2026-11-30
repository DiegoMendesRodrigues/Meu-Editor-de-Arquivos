// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { join } from 'node:path'
import { app, BrowserWindow, Menu, session, shell } from 'electron'
import log from 'electron-log/main'
import { windowIcon } from './icon'
import { registerFileHandlers } from './ipc/files'
import { guardWindowClose, registerAppHandlers, reportFullScreen, windowBackground } from './ipc/app'
import { registerFolderHandlers } from './ipc/folders'
import { registerSearchHandlers } from './ipc/search'
import { loadRecent, registerRecentHandlers } from './ipc/recent'
import { setWatchTarget } from './watcher'
import { loadAccount, registerAccountHandlers } from './ipc/account'
import { registerLibraryHandlers } from './ipc/library'
import { registerSessionHandlers } from './ipc/session'
import { registerDocumentToolsHandlers } from './ipc/documentTools'
import { closeAllLargeSessions, registerLargeFileHandlers } from './ipc/largeFile'
import { killAllTerminals, registerTerminalHandlers } from './ipc/terminal'
import { registerFormatHandlers } from './ipc/format'
import { registerPrintHandlers } from './ipc/print'
import { loadPrefs, registerPrefsHandlers } from './ipc/prefs'
import { registerGitHandlers } from './ipc/git'
import { loadGitSettings } from './git/detector'
import { registerGitHubHandlers } from './ipc/github'
import { initGitHub } from './providers/github'
import { registerGitLabHandlers } from './ipc/gitlab'
import { initGitLab } from './providers/gitlab'
import { registerApiHandlers } from './api/ipc'
import { registerAiHandlers } from './ai/aiIpc'
import { registerTransferHandlers } from './ipc/transfer'
import { initTransfer, shutdownTransfers } from './transfer'
import { registerHtmlPreviewHandlers } from './ipc/htmlPreview'
import { registerLanguageHandlers } from './ipc/languages'
import { loadInstalledPacks } from './languages/service'
import { registerRemoteHandlers, shutdownRemoteSessions } from './ipc/remote'
import { installPreviewProtocol, isPreviewUrl, registerPreviewScheme } from './htmlPreview/service'

log.initialize()

// Exibir HTML: o esquema do preview precisa ser registrado antes do `ready`.
registerPreviewScheme()

// Uma única instância: duas janelas gravariam a mesma sessão e os mesmos arquivos de dados.
const isPrimaryInstance = app.requestSingleInstanceLock()
if (!isPrimaryInstance) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0]
    if (win) {
      if (win.isMinimized()) win.restore()
      win.focus()
    }
  })
}

// Endurecimento de qualquer conteúdo web: sem <webview>, sem navegação para fora, sem permissões de dispositivo.
app.on('web-contents-created', (_e, contents) => {
  contents.on('will-attach-webview', (event) => event.preventDefault())
  contents.on('will-redirect', (event) => event.preventDefault())
})
log.info(`Iniciando Meu Editor de Arquivos ${app.getVersion()} em ${process.platform}`)

function createWindow(): void {
  const win = new BrowserWindow({
    icon: windowIcon(),
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 500,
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

  win.once('ready-to-show', () => win.show())
  guardWindowClose(win)
  reportFullScreen(win)
  setWatchTarget(win.webContents)
  win.on('closed', () => setWatchTarget(null))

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

  const devUrl = process.env['ELECTRON_RENDERER_URL']
  if (!app.isPackaged && devUrl) {
    void win.loadURL(devUrl)
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// O menu principal é desenhado pelo Renderer (React), então o menu nativo é removido.
Menu.setApplicationMenu(null)

app.whenReady().then(async () => {
  // Segunda instância: só avisa a primeira (second-instance) e sai, sem abrir janela nem tocar nos dados.
  if (!isPrimaryInstance) return
  // Editor de texto: nenhuma permissão (câmera, microfone, notificações, localização...) é concedida.
  session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false))
  session.defaultSession.setPermissionCheckHandler(() => false)
  installPreviewProtocol()
  await loadRecent()
  // Depois dos recentes: o limite de Preferências corta a lista.
  await loadPrefs()
  await loadGitSettings()
  await initGitHub()
  await initGitLab()
  await loadAccount()
  await initTransfer()
  registerFileHandlers()
  registerFolderHandlers()
  registerSearchHandlers()
  registerRecentHandlers()
  registerSessionHandlers()
  registerLibraryHandlers()
  registerAccountHandlers()
  registerAppHandlers()
  registerTerminalHandlers()
  registerFormatHandlers()
  registerPrintHandlers()
  registerDocumentToolsHandlers()
  registerLargeFileHandlers()
  registerPrefsHandlers()
  registerGitHandlers()
  registerGitHubHandlers()
  registerGitLabHandlers()
  registerApiHandlers()
  registerAiHandlers()
  registerTransferHandlers()
  registerHtmlPreviewHandlers()
  registerRemoteHandlers()
  registerLanguageHandlers()
  // Pacotes de idioma instalados: conferidos e registrados antes da janela (o Renderer pede a lista ao abrir).
  await loadInstalledPacks()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Nenhum shell do terminal integrado fica rodando depois que o app fecha.
app.on('will-quit', () => {
  killAllTerminals()
  void closeAllLargeSessions()
})

// Transferências em andamento são canceladas e as conexões FTP/SFTP fechadas antes de sair.
let transfersClosed = false
app.on('before-quit', (event) => {
  if (transfersClosed) return
  event.preventDefault()
  transfersClosed = true
  void Promise.allSettled([shutdownTransfers(), shutdownRemoteSessions()]).finally(() => app.quit())
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
