// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { contextBridge, ipcRenderer, webUtils, type IpcRendererEvent } from 'electron'
import { IpcChannels, type CloudUsageChange, type EditorApi, type FileChange } from '@shared/ipc'
import type { GitApi } from '@shared/git'
import type { GitHubApi } from '@shared/github'
import type { GitLabApi } from '@shared/gitlab'
import { GitChannels, GitHubChannels, GitLabChannels } from '@shared/vcsChannels'
import type { TransferApi, TransferEvent } from '@shared/transfer'
import type { DocumentToolsApi } from '@shared/documentTools/api'
import { TransferChannels, TransferEventChannels } from '@shared/transferChannels'
import type { LargeFileApi } from '@shared/largeFile'
import { LargeFileChannels } from '@shared/largeFileChannels'
import type { HtmlPreviewApi } from '@shared/htmlPreview'
import { HtmlPreviewChannels } from '@shared/htmlPreviewChannels'
import type { LanguagesApi } from '@shared/languagePack'
import { LanguageChannels } from '@shared/languageChannels'
import type { FileAssocApi } from '@shared/fileAssociations'
import type { LaunchRequest } from '@shared/cliArgs'
import { FileAssocChannels, LaunchChannels } from '@shared/fileAssocChannels'
import type { RemoteApi, RemoteEvent } from '@shared/remote'
import { RemoteChannels, RemoteEventChannels } from '@shared/remoteChannels'
import type { DetachApi, DetachPayload } from '@shared/detach'
import { DETACH_QUERY, DetachChannels, DetachEventChannels } from '@shared/detachChannels'

/**
 * Única ponte entre o Renderer e o sistema operacional.
 * Apenas estas funções ficam disponíveis em window.api; o Renderer não acessa Node.js.
 */
/** Git: cada método vira uma chamada ao canal do mesmo nome (o Main valida tudo). */
const git = Object.fromEntries(
  Object.entries(GitChannels).map(([name, channel]) => [name, (...args: unknown[]) => ipcRenderer.invoke(channel, ...args)])
) as unknown as GitApi
/** GitHub: idem; o token nunca passa por aqui. */
const github = Object.fromEntries(
  Object.entries(GitHubChannels).map(([name, channel]) => [name, (...args: unknown[]) => ipcRenderer.invoke(channel, ...args)])
) as unknown as GitHubApi
/** GitLab: idem; os tokens nunca passam por aqui. */
const gitlab = Object.fromEntries(
  Object.entries(GitLabChannels).map(([name, channel]) => [name, (...args: unknown[]) => ipcRenderer.invoke(channel, ...args)])
) as unknown as GitLabApi

/** Transferência de Arquivos: um método por canal de chamada e a assinatura de eventos (sem expor o evento do Electron). */
const transferInvoke = Object.fromEntries(
  Object.entries(TransferChannels).map(([name, channel]) => [name, (...args: unknown[]) => ipcRenderer.invoke(channel, ...args)])
) as unknown as Omit<TransferApi, 'onEvent'>
const transfer: TransferApi = {
  ...transferInvoke,
  onEvent: (listener) => {
    const handler = (_e: IpcRendererEvent, event: TransferEvent): void => listener(event)
    ipcRenderer.on(TransferEventChannels.event, handler)
    return () => void ipcRenderer.off(TransferEventChannels.event, handler)
  }
}

/** Ferramentas de documento: um método por canal fixo (o Main valida e confere a autorização de cada caminho). */
const documentTools: DocumentToolsApi = {
  binaryInfo: (path) => ipcRenderer.invoke(IpcChannels.binaryInfo, path),
  binaryRead: (input) => ipcRenderer.invoke(IpcChannels.binaryRead, input),
  binaryWrite: (input) => ipcRenderer.invoke(IpcChannels.binaryWrite, input),
  binaryFind: (input) => ipcRenderer.invoke(IpcChannels.binaryFind, input),
  exportFile: (input) => ipcRenderer.invoke(IpcChannels.exportFile, input),
  projectSymbols: (folder) => ipcRenderer.invoke(IpcChannels.projectSymbols, folder),
  projectLint: (folder, settings) => ipcRenderer.invoke(IpcChannels.projectLint, folder, settings),
  jsonSchema: (text, schema) => ipcRenderer.invoke(IpcChannels.jsonSchema, text, schema)
}

/** Arquivos grandes: um método por canal fixo (o Main valida, confere a dona da sessão e a autorização). */
const largeFile = Object.fromEntries(
  Object.entries(LargeFileChannels).map(([name, channel]) => [name, (arg: unknown) => ipcRenderer.invoke(channel, arg)])
) as unknown as LargeFileApi

/** Exibir HTML: abrir/atualizar/fechar a sessão do preview; o conteúdo chega ao iframe pelo protocolo do Main. */
const htmlPreview = Object.fromEntries(
  Object.entries(HtmlPreviewChannels).map(([name, channel]) => [name, (arg: unknown) => ipcRenderer.invoke(channel, arg)])
) as unknown as HtmlPreviewApi

/** Console SSH/Telnet: um método por canal de chamada e a assinatura de eventos (saída e estado das sessões). */
const remoteInvoke = Object.fromEntries(
  Object.entries(RemoteChannels).map(([name, channel]) => [name, (...args: unknown[]) => ipcRenderer.invoke(channel, ...args)])
) as unknown as Omit<RemoteApi, 'onEvent'>
const remote: RemoteApi = {
  ...remoteInvoke,
  onEvent: (listener) => {
    const handler = (_e: IpcRendererEvent, event: RemoteEvent): void => listener(event)
    ipcRenderer.on(RemoteEventChannels.event, handler)
    return () => void ipcRenderer.off(RemoteEventChannels.event, handler)
  }
}

/** Pacotes de idioma: listar, instalar e desinstalar (o Main baixa, confere e grava). */
const languages = Object.fromEntries(
  Object.entries(LanguageChannels).map(([name, channel]) => [name, (arg?: unknown) => ipcRenderer.invoke(channel, arg)])
) as unknown as LanguagesApi

/** Janelas destacadas: abas levadas para outra janela e trazidas de volta. */
function onEvent<T extends unknown[]>(channel: string, listener: (...args: T) => void): () => void {
  const handler = (_e: IpcRendererEvent, ...args: unknown[]): void => listener(...(args as T))
  ipcRenderer.on(channel, handler)
  return () => void ipcRenderer.off(channel, handler)
}
const detach: DetachApi = {
  token: () => new URLSearchParams(window.location.search).get(DETACH_QUERY),
  open: (payload) => ipcRenderer.invoke(DetachChannels.open, payload),
  take: (token) => ipcRenderer.invoke(DetachChannels.take, token),
  giveBack: (payload, close) => ipcRenderer.invoke(DetachChannels.giveBack, payload, close),
  recallAll: () => ipcRenderer.invoke(DetachChannels.recallAll),
  reportPaths: (paths) => ipcRenderer.invoke(DetachChannels.reportPaths, paths),
  focusPath: (path) => ipcRenderer.invoke(DetachChannels.focusPath, path),
  onIncoming: (listener) => onEvent<[DetachPayload]>(DetachEventChannels.incoming, listener),
  onRecall: (listener) => onEvent<[]>(DetachEventChannels.recall, listener),
  onForeignPaths: (listener) => onEvent<[string[]]>(DetachEventChannels.foreignPaths, listener)
}

/** Associação de extensões: a lista é conferida no Main. */
const fileAssoc: FileAssocApi = {
  status: () => ipcRenderer.invoke(FileAssocChannels.status),
  apply: (extensions) => ipcRenderer.invoke(FileAssocChannels.apply, extensions),
  openDefaultApps: () => ipcRenderer.invoke(FileAssocChannels.openDefaultApps)
}

const api: EditorApi = {
  fileAssoc,
  takeLaunchFiles: () => ipcRenderer.invoke(LaunchChannels.take),
  onLaunchFiles: (listener) => onEvent<[LaunchRequest]>(LaunchChannels.files, listener),
  detach,
  largeFile,
  languages,
  htmlPreview,
  remote,
  git,
  github,
  gitlab,
  transfer,
  documentTools,
  openFiles: (documentPath) => ipcRenderer.invoke(IpcChannels.openFiles, documentPath),
  // Só arquivos reais do disco têm caminho (um File criado pela página devolve ''), então a página
  // não consegue pedir um caminho qualquer por aqui.
  openDroppedFiles: (files) =>
    ipcRenderer.invoke(
      IpcChannels.openDropped,
      Array.from(files)
        .map((f) => webUtils.getPathForFile(f))
        .filter(Boolean)
    ),
  readFile: (path, encoding) => ipcRenderer.invoke(IpcChannels.readFile, encoding ? { path, encoding } : path),
  saveFile: (req) => ipcRenderer.invoke(IpcChannels.saveFile, req),
  saveFileAs: (req) => ipcRenderer.invoke(IpcChannels.saveFileAs, req),
  unwatchFile: (path) => ipcRenderer.invoke(IpcChannels.unwatchFile, path),
  onFileChanged: (listener) => {
    // O evento do Electron não é repassado ao Renderer, só os dados.
    const handler = (_e: IpcRendererEvent, change: FileChange) => listener(change)
    ipcRenderer.on(IpcChannels.fileChanged, handler)
    return () => void ipcRenderer.off(IpcChannels.fileChanged, handler)
  },

  openFolder: () => ipcRenderer.invoke(IpcChannels.openFolder),
  listFolder: (path) => ipcRenderer.invoke(IpcChannels.listFolder, path),
  renameEntry: (path, newName) => ipcRenderer.invoke(IpcChannels.renameEntry, path, newName),
  deleteEmptyFolder: (path) => ipcRenderer.invoke(IpcChannels.deleteEmptyFolder, path),
  searchFolder: (req) => ipcRenderer.invoke(IpcChannels.searchFolder, req),
  replaceInFiles: (req) => ipcRenderer.invoke(IpcChannels.replaceInFiles, req),

  getRecentFiles: () => ipcRenderer.invoke(IpcChannels.recentList),
  clearRecentFiles: () => ipcRenderer.invoke(IpcChannels.recentClear),

  confirmUnsaved: (names) => ipcRenderer.invoke(IpcChannels.confirmUnsaved, names),
  confirmReload: (name) => ipcRenderer.invoke(IpcChannels.confirmReload, name),

  loadSession: () => ipcRenderer.invoke(IpcChannels.sessionLoad),
  saveSession: (data) => ipcRenderer.invoke(IpcChannels.sessionSave, data),

  loadSnippets: () => ipcRenderer.invoke(IpcChannels.libraryLoad, 'snippets'),
  saveSnippets: (items) => ipcRenderer.invoke(IpcChannels.librarySave, 'snippets', items),
  loadMacros: () => ipcRenderer.invoke(IpcChannels.libraryLoad, 'macros'),
  saveMacros: (items) => ipcRenderer.invoke(IpcChannels.librarySave, 'macros', items),

  accountStatus: () => ipcRenderer.invoke(IpcChannels.accountStatus),
  accountNotices: () => ipcRenderer.invoke(IpcChannels.accountNotices),
  accountAckPurgeNotice: () => ipcRenderer.invoke(IpcChannels.accountAckPurgeNotice),
  accountAckExpiryNotice: () => ipcRenderer.invoke(IpcChannels.accountAckExpiryNotice),
  accountManageSubscription: () => ipcRenderer.invoke(IpcChannels.accountManageSubscription),
  accountSetServer: (url) => ipcRenderer.invoke(IpcChannels.accountSetServer, url),
  accountLogin: (email, password) => ipcRenderer.invoke(IpcChannels.accountLogin, email, password),
  accountLogout: () => ipcRenderer.invoke(IpcChannels.accountLogout),
  accountUpdateProfile: (name) => ipcRenderer.invoke(IpcChannels.accountUpdateProfile, name),
  accountChangePassword: (current, next) => ipcRenderer.invoke(IpcChannels.accountChangePassword, current, next),
  accountRequestReset: (email) => ipcRenderer.invoke(IpcChannels.accountRequestReset, email),
  accountConfirmReset: (token, next) => ipcRenderer.invoke(IpcChannels.accountConfirmReset, token, next),
  cloudList: () => ipcRenderer.invoke(IpcChannels.cloudList),
  cloudRead: (id) => ipcRenderer.invoke(IpcChannels.cloudRead, id),
  cloudReadIfExists: (id) => ipcRenderer.invoke(IpcChannels.cloudReadIfExists, id),
  cloudSave: (req) => ipcRenderer.invoke(IpcChannels.cloudSave, req),
  cloudDelete: (id) => ipcRenderer.invoke(IpcChannels.cloudDelete, id),
  cloudMove: (id, path) => ipcRenderer.invoke(IpcChannels.cloudMove, id, path),
  workspaceGet: () => ipcRenderer.invoke(IpcChannels.workspaceGet),
  workspacePut: (data, baseVersion) => ipcRenderer.invoke(IpcChannels.workspacePut, data, baseVersion),
  cloudFolders: () => ipcRenderer.invoke(IpcChannels.cloudFolders),
  cloudCreateFolder: (path) => ipcRenderer.invoke(IpcChannels.cloudCreateFolder, path),
  cloudDeleteFolder: (path) => ipcRenderer.invoke(IpcChannels.cloudDeleteFolder, path),
  cloudRenameFolder: (from, to) => ipcRenderer.invoke(IpcChannels.cloudRenameFolder, from, to),
  cloudStorage: () => ipcRenderer.invoke(IpcChannels.cloudStorage),
  onCloudStorageChanged: (listener) => {
    const handler = (_e: unknown, usage: CloudUsageChange) => listener(usage)
    ipcRenderer.on(IpcChannels.cloudStorageChanged, handler)
    return () => void ipcRenderer.off(IpcChannels.cloudStorageChanged, handler)
  },

  openManual: () => ipcRenderer.invoke(IpcChannels.openManual),
  openSupport: () => ipcRenderer.invoke(IpcChannels.openSupport),
  openCloudPlans: () => ipcRenderer.invoke(IpcChannels.openCloudPlans),
  checkUpdate: () => ipcRenderer.invoke(IpcChannels.checkUpdate),
  setLocale: (locale) => ipcRenderer.invoke(IpcChannels.setLocale, locale),
  getAppInfo: () => ipcRenderer.invoke(IpcChannels.appInfo),
  terminalCreate: (size) => ipcRenderer.invoke(IpcChannels.terminalCreate, size),
  terminalWrite: (id, data) => ipcRenderer.invoke(IpcChannels.terminalWrite, id, data),
  terminalResize: (id, size) => ipcRenderer.invoke(IpcChannels.terminalResize, id, size),
  terminalKill: (id) => ipcRenderer.invoke(IpcChannels.terminalKill, id),
  onTerminalData: (listener) => {
    const handler = (_e: unknown, id: number, data: string) => listener(id, data)
    ipcRenderer.on(IpcChannels.terminalData, handler)
    return () => void ipcRenderer.off(IpcChannels.terminalData, handler)
  },
  onTerminalExit: (listener) => {
    const handler = (_e: unknown, id: number, exitCode: number) => listener(id, exitCode)
    ipcRenderer.on(IpcChannels.terminalExit, handler)
    return () => void ipcRenderer.off(IpcChannels.terminalExit, handler)
  },
  setTheme: (theme) => ipcRenderer.invoke(IpcChannels.setTheme, theme),
  setFullScreen: (on) => ipcRenderer.invoke(IpcChannels.setFullScreen, on),
  onFullScreenChanged: (listener) => {
    const handler = (_e: unknown, on: boolean) => listener(on)
    ipcRenderer.on(IpcChannels.fullScreenChanged, handler)
    return () => void ipcRenderer.off(IpcChannels.fullScreenChanged, handler)
  },
  hashText: (algorithm, text) => ipcRenderer.invoke(IpcChannels.hashText, algorithm, text),
  formatCode: (language, extension, text) => ipcRenderer.invoke(IpcChannels.formatCode, language, extension, text),
  copyText: (text) => ipcRenderer.invoke(IpcChannels.copyText, text),
  readClipboardText: () => ipcRenderer.invoke(IpcChannels.readClipboardText),
  printHtml: (html) => ipcRenderer.invoke(IpcChannels.printHtml, html),
  editCommand: (command) => ipcRenderer.invoke(IpcChannels.editCommand, command),
  prefsGet: () => ipcRenderer.invoke(IpcChannels.prefsGet),
  prefsSet: (prefs) => ipcRenderer.invoke(IpcChannels.prefsSet, prefs),
  prefsPickDir: () => ipcRenderer.invoke(IpcChannels.prefsPickDir),
  listFonts: () => ipcRenderer.invoke(IpcChannels.listFonts),
  apiSecretsInfo: () => ipcRenderer.invoke(IpcChannels.apiSecretsInfo),
  apiSecretSet: (scope, name, value) => ipcRenderer.invoke(IpcChannels.apiSecretSet, scope, name, value),
  apiSecretHas: (scope, name) => ipcRenderer.invoke(IpcChannels.apiSecretHas, scope, name),
  apiSecretNames: (scope) => ipcRenderer.invoke(IpcChannels.apiSecretNames, scope),
  apiSecretDelete: (scope, name) => ipcRenderer.invoke(IpcChannels.apiSecretDelete, scope, name),
  apiSend: (input) => ipcRenderer.invoke(IpcChannels.apiSend, input),
  apiCancel: (runId) => ipcRenderer.invoke(IpcChannels.apiCancel, runId),
  apiHistoryList: () => ipcRenderer.invoke(IpcChannels.apiHistoryList),
  apiHistoryClear: () => ipcRenderer.invoke(IpcChannels.apiHistoryClear),
  apiCookiesList: (jar) => ipcRenderer.invoke(IpcChannels.apiCookiesList, jar),
  apiCookiesClear: (jar, domain, name) => ipcRenderer.invoke(IpcChannels.apiCookiesClear, jar, domain, name),
  apiPickFiles: (purpose, multiple) => ipcRenderer.invoke(IpcChannels.apiPickFiles, purpose, multiple),
  apiImportParse: (input) => ipcRenderer.invoke(IpcChannels.apiImportParse, input),
  apiWriteFiles: (input) => ipcRenderer.invoke(IpcChannels.apiWriteFiles, input),
  apiRunStart: (input) => ipcRenderer.invoke(IpcChannels.apiRunStart, input),
  apiRunCancel: (runId) => ipcRenderer.invoke(IpcChannels.apiRunCancel, runId),
  onApiRunProgress: (listener) => {
    const handler = (_e: IpcRendererEvent, progress: Parameters<typeof listener>[0]): void => listener(progress)
    ipcRenderer.on(IpcChannels.apiRunProgress, handler)
    return () => void ipcRenderer.off(IpcChannels.apiRunProgress, handler)
  },
  apiOAuthAuthorize: (input) => ipcRenderer.invoke(IpcChannels.apiOAuthAuthorize, input),
  apiOAuthCancel: (runId) => ipcRenderer.invoke(IpcChannels.apiOAuthCancel, runId),
  onApiOAuthProgress: (listener) => {
    const handler = (_e: IpcRendererEvent, progress: Parameters<typeof listener>[0]): void => listener(progress)
    ipcRenderer.on(IpcChannels.apiOAuthProgress, handler)
    return () => void ipcRenderer.off(IpcChannels.apiOAuthProgress, handler)
  },
  apiOAuthTokenInfo: (scope, tokenVar) => ipcRenderer.invoke(IpcChannels.apiOAuthTokenInfo, scope, tokenVar),
  apiOAuthClear: (scope, tokenVar) => ipcRenderer.invoke(IpcChannels.apiOAuthClear, scope, tokenVar),
  apiWsConnect: (input) => ipcRenderer.invoke(IpcChannels.apiWsConnect, input),
  apiWsSend: (connId, message) => ipcRenderer.invoke(IpcChannels.apiWsSend, connId, message),
  apiWsClose: (connId, code) => ipcRenderer.invoke(IpcChannels.apiWsClose, connId, code),
  onApiWsEvent: (listener) => {
    const handler = (_e: IpcRendererEvent, event: Parameters<typeof listener>[0]): void => listener(event)
    ipcRenderer.on(IpcChannels.apiWsEvent, handler)
    return () => void ipcRenderer.off(IpcChannels.apiWsEvent, handler)
  },
  apiMockStart: (input) => ipcRenderer.invoke(IpcChannels.apiMockStart, input),
  apiMockStop: (mockId) => ipcRenderer.invoke(IpcChannels.apiMockStop, mockId),
  onApiMockLog: (listener) => {
    const handler = (_e: IpcRendererEvent, entry: Parameters<typeof listener>[0]): void => listener(entry)
    ipcRenderer.on(IpcChannels.apiMockLog, handler)
    return () => void ipcRenderer.off(IpcChannels.apiMockLog, handler)
  },
  apiGrpcLoad: (input) => ipcRenderer.invoke(IpcChannels.apiGrpcLoad, input),
  apiGrpcStart: (input) => ipcRenderer.invoke(IpcChannels.apiGrpcStart, input),
  apiGrpcSend: (callId, message) => ipcRenderer.invoke(IpcChannels.apiGrpcSend, callId, message),
  apiGrpcEnd: (callId) => ipcRenderer.invoke(IpcChannels.apiGrpcEnd, callId),
  apiGrpcCancel: (callId) => ipcRenderer.invoke(IpcChannels.apiGrpcCancel, callId),
  onApiGrpcEvent: (listener) => {
    const handler = (_e: IpcRendererEvent, event: Parameters<typeof listener>[0]): void => listener(event)
    ipcRenderer.on(IpcChannels.apiGrpcEvent, handler)
    return () => void ipcRenderer.off(IpcChannels.apiGrpcEvent, handler)
  },
  apiMonitorList: () => ipcRenderer.invoke(IpcChannels.apiMonitorList),
  apiMonitorSave: (input) => ipcRenderer.invoke(IpcChannels.apiMonitorSave, input),
  apiMonitorDelete: (id) => ipcRenderer.invoke(IpcChannels.apiMonitorDelete, id),
  apiMonitorRunNow: (id) => ipcRenderer.invoke(IpcChannels.apiMonitorRunNow, id),
  onApiMonitorEvent: (listener) => {
    const handler = (_e: IpcRendererEvent, event: Parameters<typeof listener>[0]): void => listener(event)
    ipcRenderer.on(IpcChannels.apiMonitorEvent, handler)
    return () => void ipcRenderer.off(IpcChannels.apiMonitorEvent, handler)
  },
  apiScriptTrust: (input) => ipcRenderer.invoke(IpcChannels.apiScriptTrust, input),
  apiScriptIsTrusted: (input) => ipcRenderer.invoke(IpcChannels.apiScriptIsTrusted, input),
  aiStatus: () => ipcRenderer.invoke(IpcChannels.aiStatus),
  aiGetSettings: () => ipcRenderer.invoke(IpcChannels.aiGetSettings),
  aiSetSettings: (settings) => ipcRenderer.invoke(IpcChannels.aiSetSettings, settings),
  aiChat: (input) => ipcRenderer.invoke(IpcChannels.aiChat, input),
  aiCancel: (id) => ipcRenderer.invoke(IpcChannels.aiCancel, id),
  onAiChunk: (listener) => {
    const handler = (_e: IpcRendererEvent, chunk: Parameters<typeof listener>[0]): void => listener(chunk)
    ipcRenderer.on(IpcChannels.aiChunk, handler)
    return () => void ipcRenderer.off(IpcChannels.aiChunk, handler)
  },
  aiInstallInfo: () => ipcRenderer.invoke(IpcChannels.aiInstallInfo),
  aiInstallStart: () => ipcRenderer.invoke(IpcChannels.aiInstallStart),
  aiInstallCancel: () => ipcRenderer.invoke(IpcChannels.aiInstallCancel),
  aiStartServer: () => ipcRenderer.invoke(IpcChannels.aiStartServer),
  aiPull: (model) => ipcRenderer.invoke(IpcChannels.aiPull, model),
  aiPullCancel: () => ipcRenderer.invoke(IpcChannels.aiPullCancel),
  aiDeleteModel: (model) => ipcRenderer.invoke(IpcChannels.aiDeleteModel, model),
  onAiInstallProgress: (listener) => {
    const handler = (_e: IpcRendererEvent, progress: Parameters<typeof listener>[0]): void => listener(progress)
    ipcRenderer.on(IpcChannels.aiInstallProgress, handler)
    return () => void ipcRenderer.off(IpcChannels.aiInstallProgress, handler)
  },
  onBeforeClose: (listener) => {
    const handler = () => listener()
    ipcRenderer.on(IpcChannels.beforeClose, handler)
    return () => void ipcRenderer.off(IpcChannels.beforeClose, handler)
  },
  closeWindow: () => ipcRenderer.invoke(IpcChannels.closeWindow)
}

contextBridge.exposeInMainWorld('api', api)
