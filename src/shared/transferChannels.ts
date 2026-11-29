// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Nomes dos canais IPC da Transferência de Arquivos, sem dependências em tempo de execução (o preload roda em
 * sandbox e não carrega o zod). Os canais de chamada (invoke) e o de eventos ficam em mapas separados.
 */
import type { TransferApi } from './transfer'

export const TransferChannels = {
  info: 'transfer:info',
  getSettings: 'transfer:settings:get',
  setSettings: 'transfer:settings:set',
  listConnections: 'transfer:connections:list',
  saveConnection: 'transfer:connections:save',
  deleteConnection: 'transfer:connections:delete',
  setCredentials: 'transfer:credentials:set',
  pickPrivateKey: 'transfer:credentials:pick-key',
  clearCredentials: 'transfer:credentials:clear',
  forgetServerIdentity: 'transfer:connections:forget-identity',
  testConnection: 'transfer:connections:test',
  connect: 'transfer:connect',
  disconnect: 'transfer:disconnect',
  connectionStatuses: 'transfer:connections:status',
  listDirectory: 'transfer:directory:list',
  createDirectory: 'transfer:directory:create',
  renameEntry: 'transfer:entry:rename',
  deleteEntry: 'transfer:entry:delete',
  upload: 'transfer:upload',
  pickAndUpload: 'transfer:upload:pick',
  download: 'transfer:download',
  pickAndDownload: 'transfer:download:pick',
  pickLocalFolder: 'transfer:local:pick-folder',
  listTasks: 'transfer:tasks:list',
  cancelTask: 'transfer:task:cancel',
  clearFinishedTasks: 'transfer:tasks:clear',
  openRemote: 'transfer:remote:open',
  workCopyInfo: 'transfer:remote:info',
  publish: 'transfer:remote:publish',
  refreshWorkCopy: 'transfer:remote:refresh',
  readRemoteText: 'transfer:remote:read-text'
} as const satisfies Record<Exclude<keyof TransferApi, 'onEvent'>, string>

export const TransferEventChannels = {
  event: 'transfer:event'
} as const
