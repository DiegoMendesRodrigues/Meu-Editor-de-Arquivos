// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir → Visualização hexadecimal: o modelo do editor de bytes. Os bytes vêm do Main em blocos (o arquivo
 * nunca é lido inteiro) e as alterações ficam num mapa deslocamento → byte, separado dos blocos lidos: os
 * bytes nunca passam por decodificação de texto, e descartar volta exatamente ao conteúdo do disco.
 */

export const HEX_BYTES_PER_ROW = 16
/** Tamanho de cada bloco lido do Main (e limite por chamada de leitura e de gravação). */
export const HEX_CHUNK = 64 * 1024

export const hexByte = (b: number): string => b.toString(16).toUpperCase().padStart(2, '0')

/** Deslocamento em hexadecimal, com pelo menos 8 dígitos. */
export const hexOffset = (offset: number): string => offset.toString(16).toUpperCase().padStart(8, '0')

/** Caractere da coluna ASCII: só os imprimíveis (0x20 a 0x7E); o resto vira ponto. */
export const asciiChar = (b: number): string => (b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.')

/**
 * Sequência de bytes digitada pelo usuário ("4D 5A", "4d5a90", "0x4D,0x5A"); null se inválida.
 * Com `asText`, o texto vira os bytes do UTF-8.
 */
export function parseHexSequence(input: string, asText = false): number[] | null {
  if (asText) return input ? [...new TextEncoder().encode(input)] : null
  const clean = input.replace(/0x/gi, '').replace(/[\s,;:-]/g, '')
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) return null
  const out: number[] = []
  for (let i = 0; i < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16))
  return out
}

/** Deslocamento digitado ("1A0", "0x1A0" ou decimal com "#": "#416"); null se inválido. */
export function parseOffset(input: string, size: number): number | null {
  const s = input.trim()
  let n: number
  if (/^#\d+$/.test(s)) n = Number(s.slice(1))
  else if (/^(0x)?[0-9a-f]+$/i.test(s)) n = parseInt(s.replace(/^0x/i, ''), 16)
  else return null
  return Number.isSafeInteger(n) && n >= 0 && n < Math.max(1, size) ? n : null
}

/** Edição de um byte por dígitos: o primeiro dígito troca a metade alta; o segundo, a baixa. */
export function applyNibble(current: number, digit: string, high: boolean): number {
  const v = parseInt(digit, 16)
  if (Number.isNaN(v)) return current
  return high ? ((v << 4) | (current & 0x0f)) & 0xff : ((current & 0xf0) | v) & 0xff
}

/** Agrupa as alterações em trechos contíguos (para gravar com poucas chamadas), cada um até `HEX_CHUNK`. */
export function editRuns(edits: Map<number, number>): { offset: number; bytes: number[] }[] {
  const offsets = [...edits.keys()].sort((a, b) => a - b)
  const runs: { offset: number; bytes: number[] }[] = []
  for (const off of offsets) {
    const last = runs[runs.length - 1]
    if (last && last.offset + last.bytes.length === off && last.bytes.length < HEX_CHUNK) last.bytes.push(edits.get(off)!)
    else runs.push({ offset: off, bytes: [edits.get(off)!] })
  }
  return runs
}

/** Cache de blocos lidos: byte de um deslocamento (undefined enquanto o bloco não chegou). */
export class ByteCache {
  private chunks = new Map<number, Uint8Array>()

  constructor(readonly size: number) {}

  chunkIndex(offset: number): number {
    return Math.floor(offset / HEX_CHUNK)
  }

  has(index: number): boolean {
    return this.chunks.has(index)
  }

  put(index: number, bytes: Uint8Array): void {
    this.chunks.set(index, bytes)
    // Mantém só os blocos mais recentes (arquivos grandes não enchem a memória).
    if (this.chunks.size > 64) this.chunks.delete(this.chunks.keys().next().value!)
  }

  byte(offset: number): number | undefined {
    const chunk = this.chunks.get(this.chunkIndex(offset))
    return chunk ? chunk[offset % HEX_CHUNK] : undefined
  }

  clear(): void {
    this.chunks.clear()
  }
}
