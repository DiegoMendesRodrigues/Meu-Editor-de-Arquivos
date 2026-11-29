// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Editar → Alinhamento de código. Só os espaços mudam: o texto de cada linha, a ordem das linhas e as quebras
 * ficam como estavam. Textos entre aspas são respeitados (um "=" dentro de um texto não é separador).
 * Linhas sem o separador não são alteradas.
 */

export type AlignmentMode = 'left' | 'right' | 'separator' | 'equals' | 'delimiters' | 'remove'

/** Posição de cada ocorrência de `sep` fora de aspas (na linha). */
function separatorPositions(line: string, sep: string): number[] {
  const out: number[] = []
  let quote: string | null = null
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = null
      continue
    }
    if ((c === '"' || c === "'" || c === '`') && sep !== c) {
      quote = c
      continue
    }
    if (line.startsWith(sep, i)) {
      out.push(i)
      i += sep.length - 1
    }
  }
  return out
}

/**
 * Primeiro operador de atribuição da linha: "=" (não ==, ===, !=, <=, >=, =>), incluindo os compostos
 * (+=, -=, *=, /=, %=, &=, |=, ^=, :=, ??=, <<=, >>=). Devolve o início do operador e seu tamanho.
 */
export function assignmentOperator(line: string): { index: number; length: number } | null {
  let quote: string | null = null
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c
      continue
    }
    if (c !== '=') continue
    const next = line[i + 1]
    if (next === '=' || next === '>' || next === '~') {
      // ==, ===, =>, =~: pula o operador inteiro.
      while (line[i + 1] === '=' || line[i + 1] === '>') i++
      continue
    }
    const prev = line[i - 1]
    if (prev === '!' || prev === '=') continue
    if ((prev === '<' || prev === '>') && line[i - 2] !== prev) continue // <= e >= (mas <<= e >>= são atribuição)
    let start = i
    while (start > 0 && '+-*/%&|^:?<>.'.includes(line[start - 1]!)) start--
    return { index: start, length: i + 1 - start }
  }
  return null
}

const lead = (line: string): string => /^[ \t]*/.exec(line)![0]

/**
 * Alinha as linhas; `separator` é usado em 'separator' (primeira ocorrência) e 'delimiters' (todas).
 * Em 'right', as linhas ficam alinhadas pela direita (espaços à esquerda até o fim da mais longa).
 */
export function alignLines(lines: string[], mode: AlignmentMode, separator = ','): string[] {
  if (lines.length === 0) return lines
  switch (mode) {
    case 'left': {
      // Todas com o recuo da primeira linha com texto.
      const first = lines.find((l) => l.trim() !== '')
      const indent = first ? lead(first) : ''
      return lines.map((l) => (l.trim() === '' ? l : indent + l.trimStart()))
    }
    case 'right': {
      const width = Math.max(...lines.map((l) => [...l.trimEnd()].length))
      return lines.map((l) => (l.trim() === '' ? l : ' '.repeat(width - [...l.trimEnd()].length) + l.trimEnd()))
    }
    case 'equals': {
      const ops = lines.map(assignmentOperator)
      const targets = lines.map((l, i) => (ops[i] ? l.slice(0, ops[i]!.index).trimEnd().length : -1))
      const col = Math.max(...targets)
      if (col < 0) return lines
      // Operadores compostos (+=, :=) alinham pelo "=" final: ficam à esquerda da coluna.
      const width = Math.max(...ops.map((o) => (o ? o.length : 0)))
      return lines.map((l, i) => {
        const op = ops[i]
        if (!op) return l
        const before = l.slice(0, op.index).trimEnd()
        const after = l.slice(op.index + op.length).trimStart()
        const opText = l.slice(op.index, op.index + op.length)
        return `${before}${' '.repeat(col - before.length + 1 + (width - op.length))}${opText}${after ? ' ' + after : ''}`
      })
    }
    case 'separator':
    case 'delimiters': {
      if (!separator) return lines
      const all = mode === 'delimiters'
      // Divide cada linha nos separadores (fora de aspas) e alinha coluna por coluna.
      const cells = lines.map((l) => {
        const pos = separatorPositions(l, separator)
        const used = all ? pos : pos.slice(0, 1)
        if (used.length === 0) return null
        const parts: string[] = []
        let last = 0
        for (const p of used) {
          parts.push(l.slice(last, p))
          last = p + separator.length
        }
        parts.push(l.slice(last))
        return parts
      })
      const columns = Math.max(...cells.map((c) => (c ? c.length : 0)))
      const widths: number[] = []
      for (let k = 0; k < columns - 1; k++) {
        widths[k] = Math.max(...cells.map((c) => (c && k < c.length - 1 ? [...(k === 0 ? c[k]!.trimEnd() : c[k]!.trim())].length : 0)))
      }
      const spaced = separator !== '\t' && !/^\s+$/.test(separator)
      const trailing = [',', ';', ':'].includes(separator)
      return lines.map((l, i) => {
        const c = cells[i]
        if (!c) return l
        let out = ''
        for (let k = 0; k < c.length; k++) {
          const isLast = k === c.length - 1
          const value = k === 0 ? c[k]!.trimEnd() : isLast ? c[k]!.trim() : c[k]!.trim()
          if (isLast) {
            out += value === '' ? '' : (spaced && k > 0 ? ' ' : '') + value
            break
          }
          const cell = (k > 0 && spaced ? ' ' : '') + value
          const pad = ' '.repeat(widths[k]! - [...value].length)
          // Vírgula, ponto e vírgula e dois-pontos ficam colados ao texto; o espaço vem depois deles.
          out += trailing ? cell + separator + pad : cell + pad + (spaced ? ' ' : '') + separator
        }
        return out.trimEnd()
      })
    }
    case 'remove': {
      // Desfaz alinhamentos: espaços repetidos (fora do recuo e de aspas) viram um só.
      return lines.map((l) => {
        const indent = lead(l)
        let body = ''
        let quote: string | null = null
        const rest = l.slice(indent.length)
        for (let i = 0; i < rest.length; i++) {
          const c = rest[i]!
          if (quote) {
            body += c
            if (c === '\\' && i + 1 < rest.length) body += rest[++i]
            else if (c === quote) quote = null
            continue
          }
          if (c === '"' || c === "'" || c === '`') quote = c
          if ((c === ' ' || c === '\t') && (rest[i + 1] === ' ' || rest[i + 1] === '\t')) continue
          body += c === '\t' && body.length > 0 ? ' ' : c
        }
        return indent + body
      })
    }
  }
}
