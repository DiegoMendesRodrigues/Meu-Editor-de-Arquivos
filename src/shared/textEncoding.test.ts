// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it } from 'vitest'
import { countUnencodable, decodeBytes, detectEncoding, encodeString, ENCODINGS, isValidUtf8, legacyEncoding, reinterpret } from './textEncoding'

const bytes = (...b: number[]): Uint8Array => Uint8Array.from(b)

describe('detectEncoding', () => {
  it('reconhece os BOMs', () => {
    expect(detectEncoding(bytes(0xef, 0xbb, 0xbf, 0x61))).toBe('UTF-8 BOM')
    expect(detectEncoding(bytes(0xff, 0xfe, 0x61, 0))).toBe('UCS-2 LE BOM')
    expect(detectEncoding(bytes(0xfe, 0xff, 0, 0x61))).toBe('UCS-2 BE BOM')
  })

  it('sem BOM: UTF-8 válido é UTF-8; o resto é ANSI', () => {
    expect(detectEncoding(new TextEncoder().encode('ação'))).toBe('UTF-8')
    expect(detectEncoding(bytes(0x61, 0xe7, 0xe3, 0x6f))).toBe('ANSI') // "açãо" em Windows-1252
    expect(detectEncoding(bytes())).toBe('UTF-8')
  })

  it('UTF-8 inválido: sobrelongo, substituto, truncado', () => {
    expect(isValidUtf8(bytes(0xc0, 0xaf))).toBe(false)
    expect(isValidUtf8(bytes(0xed, 0xa0, 0x80))).toBe(false)
    expect(isValidUtf8(bytes(0xe2, 0x82))).toBe(false)
    expect(isValidUtf8(new TextEncoder().encode('€ 😀'))).toBe(true)
  })
})

describe('ida e volta', () => {
  const text = 'Olá, coração — “aspas” € 😀\nfim'
  for (const enc of ENCODINGS) {
    if (enc === 'ANSI') continue
    it(enc, () => expect(decodeBytes(encodeString(text, enc), enc)).toBe(text))
  }

  it('ANSI preserva os caracteres do Windows-1252 e troca o resto por "?"', () => {
    const latin = 'Olá, coração — “aspas” € Œ'
    expect(decodeBytes(encodeString(latin, 'ANSI'), 'ANSI')).toBe(latin)
    expect(countUnencodable(latin, 'ANSI')).toBe(0)
    expect(decodeBytes(encodeString('a😀ж', 'ANSI'), 'ANSI')).toBe('a??')
    expect(countUnencodable('a😀ж', 'ANSI')).toBe(2)
  })

  it('os 256 bytes do ANSI voltam iguais', () => {
    const all = Uint8Array.from({ length: 256 }, (_, i) => i)
    expect(encodeString(decodeBytes(all, 'ANSI'), 'ANSI')).toEqual(all)
  })

  it('BOM e ordem dos bytes do UCS-2', () => {
    expect(encodeString('A', 'UCS-2 BE BOM')).toEqual(bytes(0xfe, 0xff, 0, 0x41))
    expect(encodeString('A', 'UCS-2 LE BOM')).toEqual(bytes(0xff, 0xfe, 0x41, 0))
    expect(encodeString('A', 'UTF-8 BOM')).toEqual(bytes(0xef, 0xbb, 0xbf, 0x41))
  })
})

describe('reinterpret ("Codificar em")', () => {
  it('UTF-8 lido como ANSI mostra os bytes; e volta', () => {
    const garbled = reinterpret('ação', 'UTF-8', 'ANSI')
    expect(garbled).toBe('aÃ§Ã£o')
    expect(reinterpret(garbled, 'ANSI', 'UTF-8')).toBe('ação')
  })

  it('UTF-8 e UTF-8 com BOM têm o mesmo texto', () => {
    expect(reinterpret('ação', 'UTF-8', 'UTF-8 BOM')).toBe('ação')
  })
})

it('nuvem e área de trabalho: só UTF-8 ou UTF-8 com BOM', () => {
  expect(legacyEncoding('UTF-8 BOM')).toBe('UTF-8 BOM')
  expect(legacyEncoding('ANSI')).toBe('UTF-8')
  expect(legacyEncoding('UCS-2 LE BOM')).toBe('UTF-8')
})
