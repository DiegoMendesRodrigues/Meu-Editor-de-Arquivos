// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Comparação dos metadados remotos antes de publicar uma cópia de trabalho. Muitos servidores FTP/SFTP não
 * oferecem checksum: a comparação usa tamanho e data de modificação e diz quando não dá para garantir nada.
 */
import type { TransferRemoteEntry } from '@shared/transfer'

export interface RemoteSnapshot {
  size?: number
  modifiedAt?: number
}

/**
 * - `unchanged`: tamanho e data conferem;
 * - `changed`: algo mudou (ou o arquivo sumiu);
 * - `unknown`: o servidor não informou dados suficientes (a verificação é limitada).
 */
export type SnapshotComparison = 'unchanged' | 'changed' | 'unknown'

export const snapshotOf = (entry: TransferRemoteEntry | null): RemoteSnapshot | null =>
  entry ? { ...(entry.size !== undefined ? { size: entry.size } : {}), ...(entry.modifiedAt !== undefined ? { modifiedAt: entry.modifiedAt } : {}) } : null

/** Datas de FTP costumam ter resolução de segundos (MDTM/LIST): diferenças menores que 1 s são ignoradas. */
const sameTime = (a: number, b: number): boolean => Math.abs(a - b) < 1000

export function compareSnapshots(before: RemoteSnapshot | null, current: RemoteSnapshot | null): SnapshotComparison {
  if (!current) return before ? 'changed' : 'unknown'
  if (!before) return 'unknown'
  if (before.size !== undefined && current.size !== undefined && before.size !== current.size) return 'changed'
  if (before.modifiedAt !== undefined && current.modifiedAt !== undefined && !sameTime(before.modifiedAt, current.modifiedAt)) return 'changed'
  const sizeKnown = before.size !== undefined && current.size !== undefined
  const timeKnown = before.modifiedAt !== undefined && current.modifiedAt !== undefined
  return sizeKnown && timeKnown ? 'unchanged' : 'unknown'
}
