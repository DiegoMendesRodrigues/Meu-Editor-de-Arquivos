// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Canais IPC da associação de extensões e dos arquivos recebidos na linha de comando (só tipos: o preload roda em sandbox). */
import type { FileAssocApi } from './fileAssociations'

export const FileAssocChannels = {
  status: 'fileAssoc:status',
  apply: 'fileAssoc:apply',
  openDefaultApps: 'fileAssoc:openDefaultApps'
} as const satisfies Record<keyof FileAssocApi, string>

export const LaunchChannels = {
  /** Renderer → Main: caminhos recebidos na abertura (ou depois) ainda não entregues. */
  take: 'launch:take',
  /** Main → Renderer: arquivos abertos pelo sistema com o aplicativo já aberto. */
  files: 'launch:files'
} as const
