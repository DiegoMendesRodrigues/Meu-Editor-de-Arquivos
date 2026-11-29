// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Editar → Seleção e colunas: operações sobre um bloco retangular (linhas × colunas), em funções puras que
 * devolvem as alterações; o comando as aplica no Monaco de uma vez (um único Desfazer).
 * Colunas a partir de 1, como no Monaco; tabulação conta como uma coluna (o editor faz o mesmo nas posições).
 */

export interface ColumnBlock {
  startLine: number
  endLine: number
  /** Coluna inicial (inclusive) e final (exclusive) do bloco. */
  startColumn: number
  endColumn: number
}

export type ColumnOperation = { kind: 'insert'; text: string } | { kind: 'replace'; text: string } | { kind: 'delete' } | { kind: 'prefix'; text: string } | { kind: 'suffix'; text: string } | { kind: 'number'; start: number; step: number; pad: boolean }

export interface ColumnEdit {
  line: number
  startColumn: number
  endColumn: number
  text: string
}

/** Bloco a partir de uma seleção (início e fim em qualquer ordem). */
export function blockFromSelection(a: { line: number; column: number }, b: { line: number; column: number }): ColumnBlock {
  return {
    startLine: Math.min(a.line, b.line),
    endLine: Math.max(a.line, b.line),
    startColumn: Math.min(a.column, b.column),
    endColumn: Math.max(a.column, b.column)
  }
}

/**
 * Alterações da operação no bloco. Linhas mais curtas que a coluna do bloco recebem espaços até ela no inserir
 * e no numerar (como os editores de coluna); no excluir e substituir, só a parte existente muda.
 */
export function columnEdits(lines: string[], block: ColumnBlock, op: ColumnOperation): ColumnEdit[] {
  const edits: ColumnEdit[] = []
  const count = block.endLine - block.startLine + 1
  const width = op.kind === 'number' ? String(op.start + op.step * (count - 1)).length : 0
  for (let line = block.startLine; line <= block.endLine; line++) {
    const text = lines[line - 1] ?? ''
    const len = text.length
    const maxColumn = len + 1
    const idx = line - block.startLine
    switch (op.kind) {
      case 'prefix':
        edits.push({ line, startColumn: 1, endColumn: 1, text: op.text })
        break
      case 'suffix':
        edits.push({ line, startColumn: maxColumn, endColumn: maxColumn, text: op.text })
        break
      case 'insert':
      case 'number': {
        const value = op.kind === 'insert' ? op.text : String(op.start + op.step * idx).padStart(op.pad ? width : 0, op.pad ? '0' : ' ')
        if (block.startColumn > maxColumn) edits.push({ line, startColumn: maxColumn, endColumn: maxColumn, text: ' '.repeat(block.startColumn - maxColumn) + value })
        else edits.push({ line, startColumn: block.startColumn, endColumn: block.startColumn, text: value })
        break
      }
      case 'replace':
      case 'delete': {
        const start = Math.min(block.startColumn, maxColumn)
        const end = Math.min(block.endColumn, maxColumn)
        const value = op.kind === 'replace' ? op.text : ''
        if (start === end && op.kind === 'delete') break
        if (start === end && block.startColumn > maxColumn) {
          // Linha curta demais: o texto substituto vai na coluna do bloco.
          edits.push({ line, startColumn: maxColumn, endColumn: maxColumn, text: ' '.repeat(block.startColumn - maxColumn) + value })
        } else edits.push({ line, startColumn: start, endColumn: end, text: value })
        break
      }
    }
  }
  return edits
}

/** Aplica as alterações (do fim para o começo de cada linha) — para os testes e para o texto fora do Monaco. */
export function applyColumnEdits(lines: string[], edits: ColumnEdit[]): string[] {
  const out = [...lines]
  const byLine = new Map<number, ColumnEdit[]>()
  for (const e of edits) byLine.set(e.line, [...(byLine.get(e.line) ?? []), e])
  for (const [line, list] of byLine) {
    let text = out[line - 1] ?? ''
    for (const e of [...list].sort((a, b) => b.startColumn - a.startColumn)) text = text.slice(0, e.startColumn - 1) + e.text + text.slice(e.endColumn - 1)
    out[line - 1] = text
  }
  return out
}

/**
 * Converter seleção em linhas: uma seleção por linha do trecho selecionado (do início ao fim de cada linha,
 * respeitando o começo e o fim da seleção original). Linhas vazias do meio também ganham cursor.
 */
export function splitSelectionIntoLines(lines: string[], start: { line: number; column: number }, end: { line: number; column: number }): { line: number; startColumn: number; endColumn: number }[] {
  const out: { line: number; startColumn: number; endColumn: number }[] = []
  // Seleção que termina na coluna 1 da linha seguinte não inclui essa linha.
  const lastLine = end.column === 1 && end.line > start.line ? end.line - 1 : end.line
  for (let line = start.line; line <= lastLine; line++) {
    const len = (lines[line - 1] ?? '').length
    const s = line === start.line ? start.column : 1
    const e = line === end.line ? end.column : len + 1
    out.push({ line, startColumn: s, endColumn: Math.max(s, e) })
  }
  return out
}

/** Cursores em cada linha do bloco, na mesma coluna (Editar múltiplas colunas). */
export function cursorsForBlock(lines: string[], block: ColumnBlock): { line: number; column: number }[] {
  const out: { line: number; column: number }[] = []
  for (let line = block.startLine; line <= block.endLine; line++) out.push({ line, column: Math.min(block.startColumn, (lines[line - 1] ?? '').length + 1) })
  return out
}
