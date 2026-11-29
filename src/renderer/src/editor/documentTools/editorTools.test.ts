// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it } from 'vitest'
import { applyColumnEdits, blockFromSelection, columnEdits, cursorsForBlock, splitSelectionIntoLines } from './columns'
import { alignLines, assignmentOperator } from './alignment'
import { enclosingPair, findPairs, matchingBracket } from './brackets'
import { buildHtml, escapeHtmlAttribute, isHtmlLanguage, safeUrl } from './webEdit'
import { applyRules, moveRule, newRule, validateRules } from './multiReplace'
import { ByteCache, applyNibble, asciiChar, editRuns, hexByte, hexOffset, parseHexSequence, parseOffset } from './hexModel'
import { buildRtf, plainRtfLines, rtfEscape } from '../../export/rtf'

describe('Editor de colunas', () => {
  const lines = ['abcdef', 'ab', 'abcdef']
  const block = blockFromSelection({ line: 3, column: 5 }, { line: 1, column: 3 })

  it('normaliza o bloco e insere com espaços nas linhas curtas', () => {
    expect(block).toEqual({ startLine: 1, endLine: 3, startColumn: 3, endColumn: 5 })
    const out = applyColumnEdits(lines, columnEdits(lines, { ...block, startColumn: 4, endColumn: 4 }, { kind: 'insert', text: '|' }))
    expect(out).toEqual(['abc|def', 'ab |', 'abc|def'])
  })

  it('exclui, substitui e numera', () => {
    expect(applyColumnEdits(lines, columnEdits(lines, block, { kind: 'delete' }))).toEqual(['abef', 'ab', 'abef'])
    expect(applyColumnEdits(lines, columnEdits(lines, block, { kind: 'replace', text: 'X' }))).toEqual(['abXef', 'abX', 'abXef'])
    const numbered = applyColumnEdits(lines, columnEdits(lines, { ...block, startColumn: 1, endColumn: 1 }, { kind: 'number', start: 9, step: 1, pad: true }))
    expect(numbered).toEqual(['09abcdef', '10ab', '11abcdef'])
    expect(applyColumnEdits(lines, columnEdits(lines, block, { kind: 'suffix', text: ';' }))).toEqual(['abcdef;', 'ab;', 'abcdef;'])
  })

  it('divide a seleção em linhas e cria cursores', () => {
    expect(splitSelectionIntoLines(lines, { line: 1, column: 2 }, { line: 3, column: 1 })).toEqual([
      { line: 1, startColumn: 2, endColumn: 7 },
      { line: 2, startColumn: 1, endColumn: 3 }
    ])
    expect(cursorsForBlock(lines, block).map((c) => c.column)).toEqual([3, 3, 3])
  })
})

describe('Alinhamento', () => {
  it('alinha pelo sinal de atribuição sem confundir comparações', () => {
    expect(alignLines(['a = 1', 'longo = 2', 'b += 3'], 'equals')).toEqual(['a      = 1', 'longo  = 2', 'b     += 3'])
    expect(assignmentOperator('if (a == b) x = 1')!.index).toBe(14)
    expect(assignmentOperator('a <= b')).toBeNull()
    expect(assignmentOperator('s = "a=b"')!.index).toBe(2)
  })

  it('alinha por separador em colunas e remove o alinhamento', () => {
    const cols = alignLines(['a,bb,c', 'aaa,b,c'], 'delimiters', ',')
    expect(cols[0]!.indexOf('c')).toBe(cols[1]!.lastIndexOf('c'))
    expect(alignLines(['  a', '      b'], 'left')).toEqual(['  a', '  b'])
    expect(alignLines(['a', 'bbb'], 'right')).toEqual(['  a', 'bbb'])
  })
})

describe('Delimitadores', () => {
  it('ignora delimitadores dentro de textos e comentários', () => {
    const text = 'f(a, "(", [1]) // )'
    const pairs = findPairs(text, 'javascript')
    const paren = pairs.find((p) => p.openChar === '(')!
    expect(paren.close).toBe(text.indexOf(')', 10))
    expect(matchingBracket(pairs, 1)).toEqual({ from: 1, to: paren.close })
    expect(enclosingPair(pairs, 12)!.openChar).toBe('[')
  })
})

describe('Inserção HTML', () => {
  it('recusa endereços perigosos e escapa os valores', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull()
    expect(safeUrl('data:text/html,x', true)).toBeNull()
    expect(safeUrl('https://exemplo.test/a?b=1')).toBe('https://exemplo.test/a?b=1')
    expect(escapeHtmlAttribute('"<x>"')).toBe('&quot;&lt;x&gt;&quot;')
    expect(isHtmlLanguage('php')).toBe(true)
    expect(isHtmlLanguage('python')).toBe(false)
  })

  it('monta link, tabela e listas', () => {
    expect(buildHtml('link', { url: 'https://a.test', text: 'A & B' })).toBe('<a href="https://a.test">A &amp; B</a>')
    const table = buildHtml('table', { rows: 2, columns: 2, header: true })
    expect((table.match(/<tr>/g) ?? []).length).toBe(3)
    expect(table).toContain('<th>')
    expect((buildHtml('orderedList', { items: 3 }).match(/<li>/g) ?? []).length).toBe(3)
  })
})

describe('Substituição múltipla', () => {
  it('aplica as regras em ordem, com regex e palavra inteira', () => {
    const rules = [newRule({ search: 'gato', replace: 'cão', wholeWord: true }), newRule({ search: '(\\d+)', replace: '[$1]', useRegex: true }), newRule({ search: 'x', replace: 'y', enabled: false })]
    const r = applyRules('gato gatos 12 x', rules)
    expect(r.text).toBe('cão gatos [12] x')
    expect(r.total).toBe(2)
  })

  it('valida e reordena regras', () => {
    const bad = [newRule({ search: 'a' }), newRule({ search: '(', useRegex: true })]
    expect(validateRules(bad)!.ruleIndex).toBe(1)
    expect(moveRule(bad, 1, -1)[0]!.search).toBe('(')
  })
})

describe('Modelo hexadecimal', () => {
  it('formata bytes, posições e caracteres', () => {
    expect(hexByte(10)).toBe('0A')
    expect(hexOffset(255)).toBe('000000FF')
    expect(asciiChar(65)).toBe('A')
    expect(asciiChar(10)).toBe('.')
  })

  it('lê sequências e posições', () => {
    expect(parseHexSequence('4D 5a')).toEqual([0x4d, 0x5a])
    expect(parseHexSequence('4')).toBeNull()
    expect(parseHexSequence('Hi', true)).toEqual([72, 105])
    expect(parseOffset('ff', 1000)).toBe(255)
    expect(parseOffset('#10', 1000)).toBe(10)
    expect(parseOffset('ffff', 100)).toBeNull()
  })

  it('edita meios bytes e agrupa as alterações contíguas', () => {
    expect(applyNibble(0x12, 'a', true)).toBe(0xa2)
    expect(applyNibble(0x12, 'f', false)).toBe(0x1f)
    expect(editRuns(new Map([[5, 1], [3, 2], [4, 3], [10, 4]]))).toEqual([
      { offset: 3, bytes: [2, 3, 1] },
      { offset: 10, bytes: [4] }
    ])
    expect(typeof ByteCache).toBe('function')
  })
})

describe('RTF', () => {
  it('escapa caracteres especiais e fora do ASCII', () => {
    expect(rtfEscape('a{b}\\c')).toBe('a\\{b\\}\\\\c')
    expect(rtfEscape('é')).toBe('\\u233?')
  })

  it('gera documento com tabela de cores e números de linha', () => {
    const rtf = buildRtf([[{ text: 'x', color: '#ff0000', bold: true }], [{ text: 'y' }]], { lineNumbers: true })
    expect(rtf.startsWith('{\\rtf1')).toBe(true)
    expect(rtf).toContain('\\red255\\green0\\blue0')
    expect(rtf).toContain('\\b ')
    expect(plainRtfLines('a\r\nb\nc')).toHaveLength(3)
  })
})
