// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Canais IPC dos arquivos grandes (um por método de `LargeFileApi`). */
import type { LargeFileApi } from './largeFile'

export const LargeFileChannels: Record<keyof LargeFileApi, string> = {
  open: 'large:open',
  status: 'large:status',
  readWindow: 'large:readWindow',
  commitWindow: 'large:commitWindow',
  find: 'large:find',
  findAll: 'large:findAll',
  replaceAll: 'large:replaceAll',
  convertEol: 'large:convertEol',
  setEncoding: 'large:setEncoding',
  hash: 'large:hash',
  cancel: 'large:cancel',
  undo: 'large:undo',
  redo: 'large:redo',
  save: 'large:save',
  saveAs: 'large:saveAs',
  reload: 'large:reload',
  close: 'large:close'
}
