// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Arquivo → Exportar como RTF: um subconjunto documentado do RTF 1.x — fonte monoespaçada, uma tabela de cores
 * (o realce de sintaxe, quando pedido), números de linha opcionais e texto Unicode (\uN). Não há imagens,
 * tabelas nem estilos de parágrafo: é o texto do documento, como no editor.
 */

export interface RtfSpan {
  text: string
  /** Cor em #rrggbb; ausente = cor padrão do texto. */
  color?: string
  bold?: boolean
  italic?: boolean
}

/** Escapa o texto para RTF: \, { e }, tabulação e caracteres fora do ASCII (\uN com "?" de reserva). */
export function rtfEscape(text: string): string {
  let out = ''
  for (const ch of text) {
    const code = ch.codePointAt(0)!
    if (ch === '\\' || ch === '{' || ch === '}') out += `\\${ch}`
    else if (ch === '\t') out += '\\tab '
    else if (code < 0x20) continue
    else if (code < 0x80) out += ch
    else if (code <= 0xffff) out += `\\u${code > 0x7fff ? code - 0x10000 : code}?`
    else {
      // Fora do plano básico: o par substituto (UTF-16), cada metade como \uN.
      const hi = Math.floor((code - 0x10000) / 0x400) + 0xd800
      const lo = ((code - 0x10000) % 0x400) + 0xdc00
      out += `\\u${hi - 0x10000}?\\u${lo - 0x10000}?`
    }
  }
  return out
}

const hexColor = (c: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c.trim())
  return m ? [parseInt(m[1]!, 16), parseInt(m[2]!, 16), parseInt(m[3]!, 16)] : null
}

export interface RtfOptions {
  fontName?: string
  /** Tamanho em pontos. */
  fontSize?: number
  lineNumbers?: boolean
  title?: string
}

/** Documento RTF com as linhas (cada uma, uma lista de trechos com cor). */
export function buildRtf(lines: RtfSpan[][], options: RtfOptions = {}): string {
  const colors: string[] = []
  const colorIndex = (c: string | undefined): number => {
    if (!c || !hexColor(c)) return 0
    const key = c.toLowerCase()
    let idx = colors.indexOf(key)
    if (idx < 0) {
      colors.push(key)
      idx = colors.length - 1
    }
    return idx + 2 // \cf1 é o cinza dos números de linha
  }
  const body: string[] = []
  const width = String(lines.length).length
  lines.forEach((spans, i) => {
    let line = ''
    if (options.lineNumbers) line += `{\\cf1 ${String(i + 1).padStart(width, ' ')}  }`
    for (const s of spans) {
      if (!s.text) continue
      const cf = colorIndex(s.color)
      const fmt = `${cf ? `\\cf${cf}` : ''}${s.bold ? '\\b' : ''}${s.italic ? '\\i' : ''}`
      line += fmt ? `{${fmt} ${rtfEscape(s.text)}}` : rtfEscape(s.text)
    }
    body.push(line)
  })
  const table = ['{\\colortbl ;\\red113\\green113\\blue122;', ...colors.map((c) => {
    const [r, g, b] = hexColor(c)!
    return `\\red${r}\\green${g}\\blue${b};`
  }), '}'].join('')
  const font = (options.fontName ?? 'Consolas').replace(/[\\{};]/g, '')
  const size = Math.round((options.fontSize ?? 10) * 2)
  const info = options.title ? `{\\info{\\title ${rtfEscape(options.title)}}}` : ''
  return `{\\rtf1\\ansi\\ansicpg1252\\deff0\\uc1{\\fonttbl{\\f0\\fmodern ${font};}}${table}${info}\\f0\\fs${size} ${body.join('\\line\n')}}`
}

/** Linhas sem cor (texto puro) para o RTF. */
export const plainRtfLines = (text: string): RtfSpan[][] => text.split(/\r\n|\n|\r/).map((l) => [{ text: l }])
