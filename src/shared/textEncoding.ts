// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Codificações de texto dos documentos: UTF-8 (com ou sem BOM), ANSI (Windows-1252) e UCS-2 com BOM (big ou little
 * endian). Puro, sem Node nem DOM: serve ao Main (abrir, salvar, busca em pasta) e ao Renderer ("Codificar em" e
 * "Converter para"). UCS-2 aqui é UTF-16: caracteres fora do plano básico seguem como pares substitutos.
 */

export const ENCODINGS = ['UTF-8', 'UTF-8 BOM', 'ANSI', 'UCS-2 BE BOM', 'UCS-2 LE BOM'] as const
export type Encoding = (typeof ENCODINGS)[number]

/** Codificações que a nuvem e a área de trabalho sincronizada conhecem (versões anteriores do app só leem estas). */
export type LegacyEncoding = 'UTF-8' | 'UTF-8 BOM'

const UTF8_BOM = [0xef, 0xbb, 0xbf]
const UTF16BE_BOM = [0xfe, 0xff]
const UTF16LE_BOM = [0xff, 0xfe]

/** Bytes 0x80–0x9F do Windows-1252; os cinco sem caractere viram o controle C1 de mesmo número (ida e volta exata). */
const CP1252_HIGH = [
  0x20ac, 0x81, 0x201a, 0x192, 0x201e, 0x2026, 0x2020, 0x2021, 0x2c6, 0x2030, 0x160, 0x2039, 0x152, 0x8d, 0x17d, 0x8f,
  0x90, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x2dc, 0x2122, 0x161, 0x203a, 0x153, 0x9d, 0x17e, 0x178
]
const CP1252_REVERSE = new Map<number, number>(CP1252_HIGH.map((cp, i) => [cp, 0x80 + i]))

const startsWith = (bytes: Uint8Array, prefix: number[]): boolean => bytes.length >= prefix.length && prefix.every((b, i) => bytes[i] === b)

export function bomOf(encoding: Encoding): number[] {
  if (encoding === 'UTF-8 BOM') return UTF8_BOM
  if (encoding === 'UCS-2 BE BOM') return UTF16BE_BOM
  if (encoding === 'UCS-2 LE BOM') return UTF16LE_BOM
  return []
}

/** UTF-8 válido do começo ao fim (sem trocar bytes inválidos por U+FFFD). */
export function isValidUtf8(bytes: Uint8Array): boolean {
  let i = 0
  const n = bytes.length
  while (i < n) {
    const b = bytes[i]!
    if (b < 0x80) {
      i++
      continue
    }
    let need: number
    let min: number
    if (b >= 0xc2 && b <= 0xdf) [need, min] = [1, 0x80]
    else if (b >= 0xe0 && b <= 0xef) [need, min] = [2, 0x800]
    else if (b >= 0xf0 && b <= 0xf4) [need, min] = [3, 0x10000]
    else return false
    let cp = b & (need === 1 ? 0x1f : need === 2 ? 0x0f : 0x07)
    for (let k = 1; k <= need; k++) {
      const c = bytes[i + k]
      if (c === undefined || (c & 0xc0) !== 0x80) return false
      cp = (cp << 6) | (c & 0x3f)
    }
    if (cp < min || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return false
    i += need + 1
  }
  return true
}

/**
 * Codificação de um arquivo pelos bytes: BOM (UTF-8, UTF-16 BE/LE) primeiro; sem BOM, UTF-8 quando é UTF-8 válido e
 * ANSI (Windows-1252) quando não é — um arquivo antigo do Windows abre com os acentos certos.
 */
export function detectEncoding(bytes: Uint8Array): Encoding {
  if (startsWith(bytes, UTF8_BOM)) return 'UTF-8 BOM'
  if (startsWith(bytes, UTF16LE_BOM)) return 'UCS-2 LE BOM'
  if (startsWith(bytes, UTF16BE_BOM)) return 'UCS-2 BE BOM'
  return isValidUtf8(bytes) ? 'UTF-8' : 'ANSI'
}

function decodeUtf8(bytes: Uint8Array): string {
  return new TextDecoder('utf-8').decode(bytes)
}

function decodeCp1252(bytes: Uint8Array): string {
  let out = ''
  const CHUNK = 8192
  for (let start = 0; start < bytes.length; start += CHUNK) {
    const end = Math.min(bytes.length, start + CHUNK)
    const codes = new Array<number>(end - start)
    for (let i = start; i < end; i++) {
      const b = bytes[i]!
      codes[i - start] = b >= 0x80 && b <= 0x9f ? CP1252_HIGH[b - 0x80]! : b
    }
    out += String.fromCharCode(...codes)
  }
  return out
}

function decodeUtf16(bytes: Uint8Array, bigEndian: boolean): string {
  let out = ''
  const units = Math.floor(bytes.length / 2)
  const CHUNK = 8192
  for (let start = 0; start < units; start += CHUNK) {
    const end = Math.min(units, start + CHUNK)
    const codes = new Array<number>(end - start)
    for (let u = start; u < end; u++) {
      const a = bytes[2 * u]!
      const b = bytes[2 * u + 1]!
      codes[u - start] = bigEndian ? (a << 8) | b : (b << 8) | a
    }
    out += String.fromCharCode(...codes)
  }
  // Byte sobrando no fim (arquivo truncado): aparece como caractere de substituição, sem sumir em silêncio.
  return bytes.length % 2 ? out + '�' : out
}

/** Texto dos bytes na codificação pedida; o BOM dessa codificação, se estiver no começo, é ignorado. */
export function decodeBytes(bytes: Uint8Array, encoding: Encoding): string {
  const bom = bomOf(encoding)
  const body = bom.length && startsWith(bytes, bom) ? bytes.subarray(bom.length) : bytes
  switch (encoding) {
    case 'ANSI':
      return decodeCp1252(body)
    case 'UCS-2 BE BOM':
      return decodeUtf16(body, true)
    case 'UCS-2 LE BOM':
      return decodeUtf16(body, false)
    default:
      return decodeUtf8(body)
  }
}

/** Caracteres do texto que não existem em ANSI (Windows-1252) e seriam gravados como "?". */
export function countUnencodable(text: string, encoding: Encoding): number {
  if (encoding !== 'ANSI') return 0
  let lost = 0
  for (const ch of text) {
    const cp = ch.codePointAt(0)!
    if (!(cp < 0x80 || (cp >= 0xa0 && cp <= 0xff) || CP1252_REVERSE.has(cp))) lost++
  }
  return lost
}

/** Bytes do texto na codificação pedida, com o BOM dela. Em ANSI, o que não existe vira "?". */
export function encodeString(text: string, encoding: Encoding): Uint8Array {
  const bom = bomOf(encoding)
  if (encoding === 'UTF-8' || encoding === 'UTF-8 BOM') {
    const body = new TextEncoder().encode(text)
    if (!bom.length) return body
    const out = new Uint8Array(bom.length + body.length)
    out.set(bom, 0)
    out.set(body, bom.length)
    return out
  }
  if (encoding === 'ANSI') {
    const out: number[] = []
    for (const ch of text) {
      const cp = ch.codePointAt(0)!
      if (cp < 0x80 || (cp >= 0xa0 && cp <= 0xff)) out.push(cp)
      else out.push(CP1252_REVERSE.get(cp) ?? 0x3f)
    }
    return Uint8Array.from(out)
  }
  const bigEndian = encoding === 'UCS-2 BE BOM'
  const out = new Uint8Array(bom.length + text.length * 2)
  out.set(bom, 0)
  for (let i = 0; i < text.length; i++) {
    const unit = text.charCodeAt(i)
    const at = bom.length + 2 * i
    out[at] = bigEndian ? unit >> 8 : unit & 0xff
    out[at + 1] = bigEndian ? unit & 0xff : unit >> 8
  }
  return out
}

/**
 * "Codificar em": relê os mesmos bytes noutra codificação (o texto muda; útil quando o arquivo foi aberto na
 * codificação errada). Os bytes saem do texto atual na codificação atual, sem o BOM dela.
 */
export function reinterpret(text: string, from: Encoding, to: Encoding): string {
  const bytes = encodeString(text, from)
  return decodeBytes(bytes.subarray(bomOf(from).length), to)
}

/** Para a nuvem e a área de trabalho sincronizada: o texto vai igual; ANSI e UCS-2 ficam como UTF-8 (com BOM se tiver). */
export function legacyEncoding(encoding: Encoding): LegacyEncoding {
  return encoding === 'UTF-8 BOM' ? 'UTF-8 BOM' : 'UTF-8'
}
