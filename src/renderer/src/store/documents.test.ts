// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { canPreview, isDirty, isLarge, isLight, setForeignPaths, useDocuments } from './documents'

const file = { path: '/p/a.md', name: 'a.md', content: 'um\ndois\n', encoding: 'UTF-8' as const, eol: 'LF' as const, size: 8 }

describe('novo documento por tipo', () => {
  beforeEach(() => useDocuments.setState({ documents: [], activeId: null, untitledCounter: 0 }))

  it('usa Markdown por padrão e a extensão escolhida define a linguagem', () => {
    const s = useDocuments.getState()
    s.newDocument()
    s.newDocument('txt')
    s.newDocument('py')
    s.newDocument('sql')
    const docs = useDocuments.getState().documents
    expect(docs.map((d) => [d.name, d.language, d.mode])).toEqual([
      ['Sem título 1.md', 'markdown', 'edit'],
      ['Sem título 2.txt', 'plaintext', 'edit'],
      ['Sem título 3.py', 'python', 'edit'],
      ['Sem título 4.sql', 'sql', 'edit']
    ])
  })
})

describe('conversões do documento', () => {
  beforeEach(() => useDocuments.setState({ documents: [], activeId: null, untitledCounter: 0 }))
  const doc = () => useDocuments.getState().documents[0]

  it('converter quebra de linha altera o texto e marca como alterado', () => {
    useDocuments.getState().addOpenedFiles([file])
    expect(isDirty(doc())).toBe(false)
    useDocuments.getState().setEol(doc().id, 'CRLF')
    expect(doc().content).toBe('um\r\ndois\r\n')
    expect(doc().eol).toBe('CRLF')
    expect(isDirty(doc())).toBe(true)
    useDocuments.getState().setEol(doc().id, 'LF')
    expect(isDirty(doc())).toBe(false)
  })

  it('converter para Mac (CR) mantém LF no app e marca como alterado até salvar', () => {
    useDocuments.getState().addOpenedFiles([file])
    useDocuments.getState().setEol(doc().id, 'CR')
    expect(doc().content).toBe('um\ndois\n')
    expect(doc().eol).toBe('CR')
    expect(isDirty(doc())).toBe(true)
    useDocuments.getState().markSaved(doc().id, { path: '/p/a.md', name: 'a.md', size: 8 }, doc().content)
    expect(isDirty(doc())).toBe(false)
  })

  it('converter codificação marca como alterado até salvar', () => {
    useDocuments.getState().addOpenedFiles([file])
    useDocuments.getState().setEncoding(doc().id, 'UTF-8 BOM')
    expect(isDirty(doc())).toBe(true)
    useDocuments.getState().markSaved(doc().id, { path: '/p/a.md', name: 'a.md', size: 11 }, doc().content)
    expect(isDirty(doc())).toBe(false)
  })

  it('trocar para linguagem sem visualização leva ao modo de edição', () => {
    useDocuments.getState().addOpenedFiles([file])
    expect(doc().mode).toBe('preview')
    useDocuments.getState().setLanguage(doc().id, 'python')
    expect(doc()).toMatchObject({ language: 'python', mode: 'edit' })
  })
})

describe('arquivos grandes', () => {
  beforeEach(() => useDocuments.setState({ documents: [], activeId: null, untitledCounter: 0 }))
  const MB = 1024 * 1024

  it('acima de 50 MB: sem texto no Renderer, alterado só pelo aviso do Main', () => {
    useDocuments.getState().addOpenedFiles([{ ...file, path: '/p/g.md', name: 'g.md', content: '', size: 60 * MB, large: { size: 60 * MB, mtimeMs: 1 } }])
    const d = useDocuments.getState().documents[0]!
    expect(isLarge(d)).toBe(true)
    expect(isLight(d)).toBe(false)
    expect(canPreview(d)).toBe(false)
    expect(d.mode).toBe('edit')
    expect(isDirty(d)).toBe(false)
    useDocuments.getState().syncLarge(d.id, { dirty: true, eol: 'CRLF', encoding: 'UTF-8 BOM' })
    const after = useDocuments.getState().documents[0]!
    expect(isDirty(after)).toBe(true)
    expect([after.eol, after.encoding]).toEqual(['CRLF', 'UTF-8 BOM'])
    useDocuments.getState().markLargeSaved(d.id, { path: '/p/h.md', name: 'h.md', size: 61 * MB })
    const saved = useDocuments.getState().documents[0]!
    expect([saved.path, saved.name, isDirty(saved), saved.large?.size]).toEqual(['/p/h.md', 'h.md', false, 61 * MB])
  })

  it('de 10 a 50 MB: edição leve, abre no texto (sem visualização formatada)', () => {
    useDocuments.getState().addOpenedFiles([{ ...file, size: 20 * MB }])
    const d = useDocuments.getState().documents[0]!
    expect(isLight(d)).toBe(true)
    expect(canPreview(d)).toBe(false)
    expect(d.mode).toBe('edit')
  })
})

describe('abas fixadas e documentos vindos de outra janela', () => {
  beforeEach(() => useDocuments.setState({ documents: [], activeId: null, untitledCounter: 0 }))
  const names = () => useDocuments.getState().documents.map((d) => `${d.name}${d.pinned ? '*' : ''}`)

  it('fixar leva a aba para o fim das fixadas; desafixar a põe logo depois delas', () => {
    const s = useDocuments.getState()
    s.addOpenedFiles([file, { ...file, path: '/p/b.md', name: 'b.md' }, { ...file, path: '/p/c.md', name: 'c.md' }])
    const [a, , c] = useDocuments.getState().documents
    s.togglePinned(c!.id)
    expect(names()).toEqual(['c.md*', 'a.md', 'b.md'])
    s.togglePinned(a!.id)
    expect(names()).toEqual(['c.md*', 'a.md*', 'b.md'])
    s.togglePinned(c!.id)
    expect(names()).toEqual(['a.md*', 'c.md', 'b.md'])
  })

  it('adota documentos com ids novos, ativa o indicado e mantém as fixadas no começo', () => {
    const s = useDocuments.getState()
    s.addOpenedFiles([file])
    const base = { content: 'x', savedContent: '', language: 'plaintext', encoding: 'UTF-8' as const, eol: 'LF' as const, mode: 'edit' as const }
    s.adoptDocuments([{ ...base, path: '/p/x.txt', name: 'x.txt' }, { ...base, path: null, name: 'y.txt', pinned: true }], 0)
    expect(names()).toEqual(['y.txt*', 'a.md', 'x.txt'])
    const active = useDocuments.getState().documents.find((d) => d.id === useDocuments.getState().activeId)
    expect(active?.name).toBe('x.txt')
    expect(isDirty(active!)).toBe(true)
  })

  it('arquivo aberto em outra janela não abre de novo aqui', () => {
    const focusPath = vi.fn(async () => true)
    vi.stubGlobal('window', { api: { detach: { focusPath } } })
    setForeignPaths(['/P/A.md'])
    useDocuments.getState().addOpenedFiles([file])
    expect(useDocuments.getState().documents).toEqual([])
    // A janela que tem o arquivo vem para a frente.
    expect(focusPath).toHaveBeenCalledWith('/p/a.md')
    setForeignPaths([])
    vi.unstubAllGlobals()
  })
})
