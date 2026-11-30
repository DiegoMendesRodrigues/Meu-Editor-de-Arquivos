// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { Encoding, Eol } from '@shared/ipc'
import { fromStoredText, predominantEol } from '@shared/eol'
import { decodeBytes, detectEncoding, encodeString } from '@shared/textEncoding'

/**
 * Decodifica um arquivo de texto: detecta a codificação (BOM UTF-8/UTF-16; sem BOM, UTF-8 ou ANSI) e o tipo de quebra
 * de linha. Com `forced`, lê na codificação pedida ("Codificar em"). Arquivos no formato Mac (CR) chegam com LF; a
 * conversão de volta é feita ao gravar.
 */
export function decodeText(buf: Buffer, forced?: Encoding): { content: string; encoding: Encoding; eol: Eol } {
  const encoding = forced ?? detectEncoding(buf)
  const raw = decodeBytes(buf, encoding)
  const eol = detectEol(raw)
  return { content: fromStoredText(raw, eol), encoding, eol }
}

export function encodeText(content: string, encoding: Encoding): Buffer {
  const bytes = encodeString(content, encoding)
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
}

/** Usa a quebra de linha predominante; arquivos sem quebra seguem o padrão da plataforma. */
export function detectEol(content: string): Eol {
  return predominantEol(content) ?? (process.platform === 'win32' ? 'CRLF' : 'LF')
}
