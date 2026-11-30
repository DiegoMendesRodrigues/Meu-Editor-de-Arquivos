// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Leitor e gravador mínimos de ZIP para pacotes de idioma, sem dependências: só "stored" e "deflate",
 * sem criptografia, sem ZIP64, sem pastas nem links. O leitor confere cada limite antes de descompactar
 * (quantidade, tamanho por arquivo, total) e o CRC-32 depois; qualquer desvio recusa o ZIP inteiro.
 */
import { deflateRawSync, inflateRawSync } from 'node:zlib'

export class ZipError extends Error {}

export interface ZipLimits {
  entries: number
  totalBytes: number
  /** Nome aceito? (lista fechada do chamador). */
  allowed(name: string): boolean
  /** Limite de bytes descompactados para este nome. */
  fileLimit(name: string): number
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff
  for (let i = 0; i < data.length; i++) crc = CRC_TABLE[(crc ^ data[i]!) & 0xff]! ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

const EOCD = 0x06054b50
const CENTRAL = 0x02014b50
const LOCAL = 0x04034b50
const S_IFMT = 0o170000
const S_IFREG = 0o100000

function findEocd(buf: Buffer): number {
  // O comentário do ZIP tem no máximo 65535 bytes: o registro final está nos últimos 22 + 65535.
  const min = Math.max(0, buf.length - 22 - 0xffff)
  for (let i = buf.length - 22; i >= min; i--) if (buf.readUInt32LE(i) === EOCD) return i
  throw new ZipError('eocd')
}

/** Lê o ZIP inteiro em memória; devolve nome → conteúdo. */
export function readZip(buf: Buffer, limits: ZipLimits): Map<string, Buffer> {
  if (buf.length < 22) throw new ZipError('short')
  const eocd = findEocd(buf)
  if (buf.readUInt16LE(eocd + 4) !== 0 || buf.readUInt16LE(eocd + 6) !== 0) throw new ZipError('multidisk')
  const count = buf.readUInt16LE(eocd + 10)
  const cdSize = buf.readUInt32LE(eocd + 12)
  const cdOffset = buf.readUInt32LE(eocd + 16)
  if (count !== buf.readUInt16LE(eocd + 8)) throw new ZipError('multidisk')
  if (count === 0 || count > limits.entries) throw new ZipError('entries')
  if (cdOffset + cdSize > eocd) throw new ZipError('central')

  const files = new Map<string, Buffer>()
  let total = 0
  let p = cdOffset
  for (let i = 0; i < count; i++) {
    if (p + 46 > eocd || buf.readUInt32LE(p) !== CENTRAL) throw new ZipError('central')
    const madeBy = buf.readUInt16LE(p + 4) >> 8
    const flags = buf.readUInt16LE(p + 8)
    const method = buf.readUInt16LE(p + 10)
    const crc = buf.readUInt32LE(p + 16)
    const compSize = buf.readUInt32LE(p + 20)
    const size = buf.readUInt32LE(p + 24)
    const nameLen = buf.readUInt16LE(p + 28)
    const extraLen = buf.readUInt16LE(p + 30)
    const commentLen = buf.readUInt16LE(p + 32)
    const external = buf.readUInt32LE(p + 38)
    const localOffset = buf.readUInt32LE(p + 42)
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen)
    p += 46 + nameLen + extraLen + commentLen

    if (flags & 0x1 || flags & 0x40) throw new ZipError('encrypted')
    if (method !== 0 && method !== 8) throw new ZipError('method')
    if (compSize === 0xffffffff || size === 0xffffffff || localOffset === 0xffffffff) throw new ZipError('zip64')
    // Unix (3): só arquivo regular; links simbólicos e outros tipos são recusados.
    const unixType = ((external >>> 16) & S_IFMT) >>> 0
    if (madeBy === 3 && unixType !== 0 && unixType !== S_IFREG) throw new ZipError('type')
    if (!limits.allowed(name)) throw new ZipError(`name:${name}`)
    if (files.has(name)) throw new ZipError('duplicate')
    if (size > limits.fileLimit(name)) throw new ZipError('fileSize')
    total += size
    if (total > limits.totalBytes) throw new ZipError('totalSize')

    if (localOffset + 30 > cdOffset || buf.readUInt32LE(localOffset) !== LOCAL) throw new ZipError('local')
    const localName = buf.readUInt16LE(localOffset + 26)
    const localExtra = buf.readUInt16LE(localOffset + 28)
    const start = localOffset + 30 + localName + localExtra
    if (start + compSize > cdOffset) throw new ZipError('bounds')
    const raw = buf.subarray(start, start + compSize)
    let data: Buffer
    if (method === 0) {
      if (compSize !== size) throw new ZipError('size')
      data = Buffer.from(raw)
    } else {
      try {
        data = inflateRawSync(raw, { maxOutputLength: Math.max(1, size) })
      } catch {
        throw new ZipError('inflate')
      }
    }
    if (data.length !== size || crc32(data) !== crc) throw new ZipError('crc')
    files.set(name, data)
  }
  return files
}

/** Grava um ZIP (deflate) com os arquivos na ordem dada; data/hora fixas para o resultado ser reproduzível. */
export function writeZip(entries: { name: string; data: Buffer }[]): Buffer {
  const locals: Buffer[] = []
  const centrals: Buffer[] = []
  let offset = 0
  const DOS_TIME = 0
  const DOS_DATE = (2026 - 1980) << 9 | 1 << 5 | 1
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8')
    const deflated = deflateRawSync(data, { level: 9 })
    const store = deflated.length >= data.length
    const body = store ? data : deflated
    const crc = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(LOCAL, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6) // nomes em UTF-8
    local.writeUInt16LE(store ? 0 : 8, 8)
    local.writeUInt16LE(DOS_TIME, 10)
    local.writeUInt16LE(DOS_DATE, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(body.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    local.writeUInt16LE(0, 28)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(CENTRAL, 0)
    central.writeUInt16LE((3 << 8) | 20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(store ? 0 : 8, 10)
    central.writeUInt16LE(DOS_TIME, 12)
    central.writeUInt16LE(DOS_DATE, 14)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(body.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt32LE(((S_IFREG | 0o644) << 16) >>> 0, 38)
    central.writeUInt32LE(offset, 42)
    locals.push(local, nameBuf, body)
    centrals.push(central, nameBuf)
    offset += 30 + nameBuf.length + body.length
  }
  const cd = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(EOCD, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(cd.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, cd, end])
}
