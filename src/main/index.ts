// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { app, BrowserWindow, Menu, session } from 'electron'
import log from 'electron-log/main'
import { registerFileHandlers } from './ipc/files'
import { registerAppHandlers } from './ipc/app'
import { registerFolderHandlers } from './ipc/folders'
import { registerSearchHandlers } from './ipc/search'
import { loadRecent, registerRecentHandlers } from './ipc/recent'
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
import { registerFileAssocHandlers } from './ipc/fileAssoc'
import { collectLaunchFiles, receiveSecondInstance, registerLaunchHandlers } from './launchFiles'
import { loadInstalledPacks } from './languages/service'
import { registerRemoteHandlers, shutdownRemoteSessions } from './ipc/remote'
import { installPreviewProtocol, registerPreviewScheme } from './htmlPreview/service'
import { createWindow, primaryWindow } from './window'
import { registerDetachHandlers } from './detach/service'

log.initialize()

// Exibir HTML: o esquema do preview precisa ser registrado antes do `ready`.
registerPreviewScheme()

// Uma única instância: duas janelas gravariam a mesma sessão e os mesmos arquivos de dados.
const isPrimaryInstance = app.requestSingleInstanceLock()
if (!isPrimaryInstance) {
  app.quit()
} else {
  app.on('second-instance', (_e, argv, cwd) => {
    const win = primaryWindow()
    void receiveSecondInstance(argv, cwd, win)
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
  registerFileAssocHandlers()
  registerLaunchHandlers()
  await collectLaunchFiles()
  registerDetachHandlers()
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
