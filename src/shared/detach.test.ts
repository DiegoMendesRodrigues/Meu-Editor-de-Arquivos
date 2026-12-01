// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it } from 'vitest'
import { detachPathKey, detachPayloadSchema, detachTokenSchema, emptyPayload, parentFolder, payloadHasTabs } from './detach'

const doc = {
  path: 'C:\\docs\\a.md',
  name: 'a.md',
  content: '# a',
  savedContent: '',
  language: 'markdown',
  encoding: 'UTF-8',
  eol: 'CRLF',
  mode: 'preview'
}

describe('pacote de abas destacadas', () => {
  it('aceita documentos, terminais e sessões válidos', () => {
    const p = detachPayloadSchema.parse({ ...emptyPayload(), documents: [{ ...doc, pinned: true, htmlPreview: 'split' }], activeIndex: 0, terminals: [3], remoteSessions: ['s0123456789abcdef'] })
    expect(p.documents[0]).toMatchObject({ pinned: true, htmlPreview: 'split' })
    expect(payloadHasTabs(p)).toBe(true)
    expect(payloadHasTabs(emptyPayload())).toBe(false)
  })

  it('recusa campos desconhecidos do arquivo grande, sessões e codificações inválidas', () => {
    expect(detachPayloadSchema.parse({ ...emptyPayload(), documents: [{ ...doc, large: { size: 1, mtimeMs: 1 } }] }).documents[0]).not.toHaveProperty('large')
    expect(() => detachPayloadSchema.parse({ ...emptyPayload(), remoteSessions: ['../x'] })).toThrow()
    expect(() => detachPayloadSchema.parse({ ...emptyPayload(), terminals: [0] })).toThrow()
    expect(() => detachPayloadSchema.parse({ ...emptyPayload(), documents: [{ ...doc, encoding: 'UTF-32' }] })).toThrow()
    expect(() => detachPayloadSchema.parse({ ...emptyPayload(), documents: [{ ...doc, htmlPreview: 'interactive' }] })).toThrow()
  })

  it('ficha com 32 dígitos hexadecimais', () => {
    expect(detachTokenSchema.safeParse('a'.repeat(32)).success).toBe(true)
    expect(detachTokenSchema.safeParse('../../etc').success).toBe(false)
  })

  it('chave de caminho ignora separador e maiúsculas', () => {
    expect(detachPathKey('C:\\Docs\\A.md')).toBe(detachPathKey('c:/docs/a.md'))
  })
})

describe('pasta do arquivo', () => {
  it('Windows, Linux, raiz e nome solto', () => {
    expect(parentFolder('C:\\docs\\a.md')).toBe('C:\\docs')
    expect(parentFolder('C:\\a.md')).toBe('C:\\')
    expect(parentFolder('/home/u/a.md')).toBe('/home/u')
    expect(parentFolder('/a.md')).toBe('/')
    expect(parentFolder('pasta/a.md')).toBe('pasta')
    expect(parentFolder('a.md')).toBe('')
  })
})
