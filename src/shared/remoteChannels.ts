// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Canais IPC do console SSH/Telnet, sem dependências em tempo de execução (o preload roda em sandbox e não carrega
 * o zod). Os canais de chamada (invoke) e o de eventos ficam em mapas separados.
 */
import type { RemoteApi } from './remote'

export const RemoteChannels = {
  info: 'remote:info',
  listProfiles: 'remote:profiles:list',
  saveProfile: 'remote:profiles:save',
  deleteProfile: 'remote:profiles:delete',
  setSecrets: 'remote:secrets:set',
  pickPrivateKey: 'remote:secrets:pick-key',
  clearSecrets: 'remote:secrets:clear',
  listKnownHosts: 'remote:known-hosts:list',
  forgetKnownHost: 'remote:known-hosts:forget',
  getSettings: 'remote:settings:get',
  setSettings: 'remote:settings:set',
  open: 'remote:session:open',
  reconnect: 'remote:session:reconnect',
  write: 'remote:session:write',
  resize: 'remote:session:resize',
  ack: 'remote:session:ack',
  close: 'remote:session:close',
  setLogging: 'remote:session:logging',
  openLogsFolder: 'remote:logs:open-folder',
  openSftp: 'remote:sftp:open'
} as const satisfies Record<Exclude<keyof RemoteApi, 'onEvent'>, string>

export const RemoteEventChannels = {
  event: 'remote:event'
} as const
