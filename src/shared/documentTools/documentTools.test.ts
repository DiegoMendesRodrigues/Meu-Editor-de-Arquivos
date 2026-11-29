// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it } from 'vitest'
import { escapeJsonString, formatJson, minifyJson, sortJson, unescapeJsonString, validateJson } from './json'
import { checkXmlStructure, indentXml, minifyXml, validateXml } from './xml'
import { detectDelimiter, parseCsv, toCsv, validateCsv } from './csv'
import { buildVisualSql, cellValue, quoteIdentifier, runCsvQuery, sqlLiteral } from './csvQuery'
import { extractSymbols, findWordOccurrences, hasSymbolSupport, wordAt } from './symbols'
import { lintText } from './lint'
import { DEFAULT_CSV_OPTIONS, DEFAULT_LINT_SETTINGS, positionAt } from './types'

describe('JSON', () => {
  it('formata, minimiza e ordena as chaves', () => {
    expect(formatJson('{"b":1,"a":[1,2]}', { indent: 2 } as never)).toContain('\n  "b": 1')
    expect(minifyJson('{ "a" : [ 1 , 2 ] }')).toBe('{"a":[1,2]}')
    const sorted = sortJson('{"b":1,"a":{"d":1,"c":2}}', 2)
    expect(sorted.indexOf('"a"')).toBeLessThan(sorted.indexOf('"b"'))
    expect(sorted.indexOf('"c"')).toBeLessThan(sorted.indexOf('"d"'))
  })

  it('preserva números grandes ao minimizar', () => {
    expect(minifyJson('{"z":12345678901234567890,"a":1.50}')).toBe('{"z":12345678901234567890,"a":1.50}')
  })

  it('aponta erros de sintaxe com linha e coluna', () => {
    const r = validateJson('{\n  "a": 1,\n}')
    expect(r.valid).toBe(false)
    expect(r.problems[0]).toMatchObject({ severity: 'error', line: 3 })
    expect(validateJson('[1, 2]').valid).toBe(true)
  })

  it('avisa sobre chaves repetidas', () => {
    const r = validateJson('{"a":1,"a":2}')
    expect(r.problems.some((p) => p.code === 'json.duplicateKey')).toBe(true)
  })

  it('escapa e desfaz o escape de textos', () => {
    const raw = 'linha "1"\n\tfim\\'
    expect(unescapeJsonString(escapeJsonString(raw))).toBe(raw)
    expect(escapeJsonString('a"b')).toBe('a\\"b')
  })
})

describe('XML', () => {
  it('valida XML bem formado e acusa marcas sem par', () => {
    expect(validateXml('<a><b x="1"/></a>').valid).toBe(true)
    const r = validateXml('<a>\n<b></a>')
    expect(r.valid).toBe(false)
    expect(r.problems[0]!.severity).toBe('error')
  })

  it('não resolve entidades do DOCTYPE (sem XXE)', () => {
    const src = '<?xml version="1.0"?><!DOCTYPE a [<!ENTITY x SYSTEM "file:///etc/passwd">]><a>&x;</a>'
    const r = validateXml(src)
    expect(r.problems.some((p) => p.code === 'xml.doctypeEntities')).toBe(true)
  })

  it('formata e minimiza', () => {
    const pretty = indentXml('<a><b>1</b><c/></a>', 2)
    expect(pretty).toContain('\n  <b>1</b>')
    expect(minifyXml(pretty)).toBe('<a><b>1</b><c/></a>')
  })

  it('resume a estrutura', () => {
    const s = checkXmlStructure('<r xmlns:p="urn:x"><p:a k="1"/><b><c/></b></r>')
    expect(s.root).toBe('r')
    expect(s.elements).toBe(4)
    expect(s.maxDepth).toBe(3)
    expect(s.namespaces).toContain('urn:x')
    expect(checkXmlStructure('<r><x:a/></r>').problems.some((p) => p.code === 'xml.undeclaredPrefix')).toBe(true)
  })
})

describe('CSV', () => {
  it('detecta o separador e lê campos entre aspas', () => {
    expect(detectDelimiter('a;b;c\n1;2;3\n')).toBe(';')
    const r = parseCsv('a,b\n"x, y","z ""q"""\n', ',')
    expect(r.records[1]!.fields).toEqual(['x, y', 'z "q"'])
  })

  it('aponta linhas com quantidade diferente de campos e cabeçalhos repetidos', () => {
    const r = validateCsv('a,b,a\n1,2,3\n4,5\n', DEFAULT_CSV_OPTIONS)
    expect(r.valid).toBe(false)
    expect(r.problems.some((p) => p.code === 'csv.tooFewFields' && p.line === 3)).toBe(true)
    expect(r.problems.some((p) => p.code === 'csv.duplicateHeader')).toBe(true)
    expect(r.columnCount).toBe(3)
  })

  it('gera CSV com aspas quando preciso', () => {
    expect(toCsv([['a', 'b,c'], [1, null]])).toBe('a,"b,c"\n1,\n')
  })
})

describe('Consulta SQL sobre CSV', () => {
  const table = {
    columns: ['nome', 'idade', 'cidade'],
    rows: [
      ['Ana', 30, 'Recife'],
      ['Bruno', 25, 'Natal'],
      ['Carla', 41, 'Recife']
    ]
  }

  it('filtra, ordena e limita', () => {
    const r = runCsvQuery(table, 'SELECT nome FROM data WHERE idade > 26 ORDER BY idade DESC LIMIT 1', { maxRows: 100 })
    expect(r.rows).toEqual([['Carla']])
  })

  it('agrupa com funções de agregação', () => {
    const r = runCsvQuery(table, 'SELECT cidade, COUNT(*) AS n, AVG(idade) FROM data GROUP BY cidade ORDER BY cidade', { maxRows: 100 })
    expect(r.columns[1]).toBe('n')
    expect(r.rows).toEqual([
      ['Natal', 1, 25],
      ['Recife', 2, 35.5]
    ])
  })

  it('recusa o que não é SELECT e colunas desconhecidas', () => {
    expect(() => runCsvQuery(table, 'DELETE FROM data', { maxRows: 10 })).toThrow()
    expect(() => runCsvQuery(table, 'SELECT x FROM data', { maxRows: 10 })).toThrow()
  })

  it('converte células e monta o SQL visual', () => {
    expect(cellValue('42', false)).toBe(42)
    expect(cellValue('42', true)).toBe('42')
    expect(cellValue('', false)).toBeNull()
    expect(quoteIdentifier('a"b')).toBe('"a""b"')
    expect(sqlLiteral("d'água")).toBe("'d''água'")
    const sql = buildVisualSql({ columns: ['nome'], filters: [{ column: 'cidade', op: 'CONTAINS', value: 'ci' }], groupBy: null, orderBy: { column: 'nome', desc: true }, limit: 5 })
    expect(runCsvQuery(table, sql, { maxRows: 100 }).rows).toEqual([['Carla'], ['Ana']])
  })
})

describe('Símbolos', () => {
  it('extrai funções e classes', () => {
    const syms = extractSymbols('class Foo {}\nfunction bar() {}\nconst baz = () => 1\n', 'typescript')
    expect(syms.map((s) => s.name)).toEqual(expect.arrayContaining(['Foo', 'bar', 'baz']))
    expect(syms.find((s) => s.name === 'bar')!.line).toBe(2)
    expect(hasSymbolSupport('python')).toBe(true)
  })

  it('acha a palavra do cursor e as ocorrências inteiras', () => {
    expect(wordAt('const valor = 1', 8)).toBe('valor')
    expect(findWordOccurrences('a ab a\nb a', 'a').length).toBe(3)
  })
})

describe('Analisador', () => {
  it('aponta espaços no fim, TODO e mistura de tabulação', () => {
    const problems = lintText({ text: 'x = 1  \n\t  y\n# TODO revisar\n', language: 'python', name: 'a.py' }, DEFAULT_LINT_SETTINGS)
    const codes = problems.map((p) => p.code)
    expect(codes).toContain('lint.trailingWhitespace')
    expect(codes).toContain('lint.mixedIndentation')
    expect(codes).toContain('lint.todo')
  })

  it('valida a sintaxe de JSON e respeita as regras desligadas', () => {
    expect(lintText({ text: '{', language: 'json', name: 'a.json' }, DEFAULT_LINT_SETTINGS).some((p) => p.severity === 'error')).toBe(true)
    expect(lintText({ text: 'a  \n', language: 'plaintext', name: 'a.txt' }, { ...DEFAULT_LINT_SETTINGS, trailingWhitespace: false })).toEqual([])
  })

  it('converte deslocamento em linha e coluna', () => {
    expect(positionAt('ab\ncd', 4)).toEqual({ line: 2, column: 2 })
  })
})
