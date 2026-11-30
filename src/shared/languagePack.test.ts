// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ptBR } from './i18n/pt-BR'
import { cleanMessages, compareVersions, isAllowedPackFile, manifestSchema, placeholders } from './languagePack'

const ROOT = resolve('langpacks')
const packs = existsSync(ROOT) ? readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []

describe('regras dos pacotes de idioma', () => {
  it('nomes de arquivo permitidos no ZIP', () => {
    for (const ok of ['manifest.json', 'messages.json', 'manual/index.html', 'manual/img/s01-overview.png', 'manual/img/a.webp']) expect(isAllowedPackFile(ok), ok).toBe(true)
    for (const bad of ['../x', 'manual/x.js', 'manual/img/a.svg', 'Manual/index.html', 'manual/img/sub/a.png', '.x', 'manual\\index.html']) expect(isAllowedPackFile(bad), bad).toBe(false)
  })

  it('textos: só chaves conhecidas, mesmas variáveis e sem caracteres de controle', () => {
    const { messages, rejected } = cleanMessages({ 'menu.file': 'File', 'doc.untitled': 'Senza titolo {x}', 'x.y': 'z', 'menu.edit': 'A\u0007b' }, ptBR)
    expect(messages).toEqual({ 'menu.file': 'File' })
    expect(rejected.sort()).toEqual(['doc.untitled', 'menu.edit', 'x.y'])
    expect(placeholders('Olá {nome}, {n} itens')).toEqual(['n', 'nome'])
    expect(compareVersions('1.10.0', '1.9.3')).toBeGreaterThan(0)
  })
})

describe.each(packs)('pacote langpacks/%s', (code) => {
  const dir = join(ROOT, code)

  it('manifesto válido, com o código da pasta', () => {
    const manifest = manifestSchema.omit({ files: true }).parse(JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')))
    expect(manifest.code).toBe(code)
  })

  it('traduz todas as chaves, sem texto recusado', () => {
    const raw = JSON.parse(readFileSync(join(dir, 'messages.json'), 'utf8')) as Record<string, string>
    const { rejected, coverage } = cleanMessages(raw, ptBR)
    expect(rejected, 'chaves desconhecidas ou com variáveis diferentes').toEqual([])
    expect(Object.keys(ptBR).filter((k) => !(k in raw)), 'chaves sem tradução').toEqual([])
    expect(coverage).toBe(100)
  })
})
