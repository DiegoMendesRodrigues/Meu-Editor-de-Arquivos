// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ dir: '' }))
vi.mock('electron', () => ({ app: { getPath: () => h.dir, getVersion: () => '1.2.0', isPackaged: false } }))
vi.mock('electron-log/main', () => ({ default: { info: () => undefined, warn: () => undefined, error: () => undefined } }))

import { isUiLocale, translate, unregisterPack } from '@shared/i18n'
import { isAllowedPackFile, PACK_LIMITS, packFileLimit } from '@shared/languagePack'
import { availablePacks, installPack, LanguagePackError, loadInstalledPacks, packsDir, siteOrigin, uninstallPack, validatePack } from './service'
import { readZip, writeZip, ZipError } from './zip'

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex')
const limits = { entries: PACK_LIMITS.entries, totalBytes: PACK_LIMITS.totalBytes, allowed: isAllowedPackFile, fileLimit: packFileLimit }

function packFiles(overrides: { messages?: object; manifest?: object; extra?: [string, Buffer][] } = {}): [string, Buffer][] {
  const messages = Buffer.from(JSON.stringify(overrides.messages ?? { 'menu.file': 'File (IT)', 'doc.untitled': 'Senza titolo {n}', 'menu.file.open': 'Apri...' }))
  const manual = Buffer.from('<!doctype html><title>Manuale</title><p>Ciao</p>')
  const files: [string, Buffer][] = [['messages.json', messages], ['manual/index.html', manual], ...(overrides.extra ?? [])]
  const manifest = {
    format: 1,
    code: 'it-IT',
    name: 'Italiano',
    englishName: 'Italian',
    version: '1.0.0',
    appVersion: '1.2.0',
    baseLocale: 'en',
    monaco: 'it',
    files: Object.fromEntries(files.map(([n, d]) => [n, sha(d)])),
    ...overrides.manifest
  }
  return [['manifest.json', Buffer.from(JSON.stringify(manifest))], ...files]
}

const asMap = (files: [string, Buffer][]): Map<string, Buffer> => new Map(files)

describe('ZIP dos pacotes de idioma', () => {
  it('grava e lê de volta (deflate e stored), conferindo o CRC', () => {
    const files = packFiles()
    const zip = writeZip(files.map(([name, data]) => ({ name, data })))
    const back = readZip(zip, limits)
    expect([...back.keys()]).toEqual(files.map(([n]) => n))
    for (const [name, data] of files) expect(back.get(name)!.equals(data)).toBe(true)
  })

  it('recusa nomes fora da lista (pastas, .., barra invertida, arquivos ocultos, tipos não previstos)', () => {
    for (const name of ['../evil.json', 'manual/../../x.png', 'manual\\img\\a.png', '.hidden', 'manual/img/a.svg', 'manual/', 'script.js', 'manual/img/a.png/b.png']) {
      const zip = writeZip([{ name, data: Buffer.from('x') }])
      expect(() => readZip(zip, limits), name).toThrow(ZipError)
    }
  })

  it('recusa arquivo acima do limite, CRC errado e ZIP truncado', () => {
    const big = writeZip([{ name: 'messages.json', data: Buffer.alloc(PACK_LIMITS.messagesBytes + 1, 32) }])
    expect(() => readZip(big, limits)).toThrow(/fileSize/)
    const ok = writeZip([{ name: 'messages.json', data: Buffer.from('{"a":"b"}') }])
    const broken = Buffer.from(ok)
    broken.writeUInt32LE(0xdeadbeef, 14) // CRC do cabeçalho local não é usado; troca o do diretório central
    const cd = broken.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]))
    broken.writeUInt32LE(0xdeadbeef, cd + 16)
    expect(() => readZip(broken, limits)).toThrow(/crc/)
    expect(() => readZip(ok.subarray(0, ok.length - 10), limits)).toThrow(ZipError)
  })

  it('não descompacta além do tamanho declarado (bomba de compressão)', () => {
    const zip = writeZip([{ name: 'messages.json', data: Buffer.alloc(1024 * 1024, 65) }])
    // Declara 10 bytes descompactados no diretório central: inflate é cortado e o pacote recusado.
    const cd = zip.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]))
    zip.writeUInt32LE(10, cd + 24)
    expect(() => readZip(zip, limits)).toThrow(ZipError)
  })
})

describe('validação do pacote', () => {
  it('aceita um pacote íntegro e limpa os textos', () => {
    const pack = validatePack(asMap(packFiles({ messages: { 'menu.file': 'File', 'nao.existe': 'x', 'doc.untitled': 'Senza titolo', 'menu.file.open': 'Apri {extra}' } })), '1.2.0')
    expect(pack.manifest.code).toBe('it-IT')
    expect(pack.messages).toEqual({ 'menu.file': 'File' })
  })

  it('recusa hash divergente, arquivo sem hash, código embutido e versão do app mais nova', () => {
    const files = packFiles()
    files[1] = ['messages.json', Buffer.from('{"menu.file":"alterado"}')]
    expect(() => validatePack(asMap(files), '1.2.0')).toThrow(LanguagePackError)
    expect(() => validatePack(asMap([...packFiles(), ['manual/img/a.png', Buffer.from('png')]]), '1.2.0')).toThrow(LanguagePackError)
    expect(() => validatePack(asMap(packFiles({ manifest: { code: 'en' } })), '1.2.0')).toThrow(LanguagePackError)
    expect(() => validatePack(asMap(packFiles({ manifest: { appVersion: '9.0.0' } })), '1.2.0')).toThrow(LanguagePackError)
    expect(() => validatePack(asMap(packFiles({ manifest: { name: '<img src=x>' } })), '1.2.0')).toThrow(LanguagePackError)
  })
})

describe('instalar e desinstalar pelo site', () => {
  let server: Server
  let index: object = {}
  let zip: Buffer = Buffer.alloc(0)

  beforeAll(async () => {
    server = createServer((req, res) => {
      if (req.url === '/languages/index.json') return void res.end(JSON.stringify(index))
      if (req.url === '/languages/meu-editor-idioma-it-IT-1.0.0.zip') return void res.end(zip)
      res.statusCode = 404
      res.end()
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    const { port } = server.address() as { port: number }
    process.env['MEA_TEST_LANGUAGES_URL'] = `http://127.0.0.1:${port}`
  })
  afterAll(() => {
    server.close()
    delete process.env['MEA_TEST_LANGUAGES_URL']
  })
  beforeEach(() => {
    h.dir = mkdtempSync(join(tmpdir(), 'mea-lang-'))
    zip = writeZip(packFiles().map(([name, data]) => ({ name, data })))
    index = { format: 1, packs: [{ code: 'it-IT', name: 'Italiano', englishName: 'Italian', version: '1.0.0', appVersion: '1.2.0', file: 'meu-editor-idioma-it-IT-1.0.0.zip', size: zip.length, sha256: sha(zip) }] }
  })

  it('o endereço de teste só vale em loopback e fora do pacote', () => {
    expect(siteOrigin(true, { MEA_TEST_LANGUAGES_URL: 'http://127.0.0.1:1' })).toBe('https://meueditordearquivos.aplicativoia.online')
    expect(siteOrigin(false, { MEA_TEST_LANGUAGES_URL: 'http://evil.example' })).toBe('https://meueditordearquivos.aplicativoia.online')
    expect(siteOrigin(false, { MEA_TEST_LANGUAGES_URL: 'http://127.0.0.1:1' })).toBe('http://127.0.0.1:1')
  })

  it('lista, instala, registra os textos, recarrega do disco e desinstala', async () => {
    expect((await availablePacks())[0]).toMatchObject({ code: 'it-IT', installedVersion: null, needsNewerApp: false })
    const pack = await installPack('it-IT')
    expect(pack).toMatchObject({ code: 'it-IT', hasManual: true, monaco: 'it' })
    expect(isUiLocale('it-IT')).toBe(true)
    expect(translate('it-IT', 'menu.file')).toBe('File (IT)')
    // Texto que o pacote não traz: o do idioma base (inglês).
    expect(translate('it-IT', 'menu.edit')).toBe(translate('en', 'menu.edit'))
    expect(readFileSync(join(packsDir(), 'it-IT', 'manual', 'index.html'), 'utf8')).toContain('Ciao')
    expect((await availablePacks())[0]!.installedVersion).toBe('1.0.0')

    await uninstallPack('it-IT')
    expect(isUiLocale('it-IT')).toBe(false)
    expect(existsSync(join(packsDir(), 'it-IT'))).toBe(false)
  })

  it('na abertura, carrega o pacote íntegro e ignora o alterado no disco', async () => {
    const writePackDir = (tamper: boolean): void => {
      for (const [name, data] of packFiles()) {
        const path = join(packsDir(), 'it-IT', ...name.split('/'))
        mkdirSync(dirname(path), { recursive: true })
        writeFileSync(path, tamper && name === 'messages.json' ? Buffer.from('{"menu.file":"trocado"}') : data)
      }
    }
    writePackDir(true)
    expect(await loadInstalledPacks()).toEqual([])
    expect(isUiLocale('it-IT')).toBe(false)
    writePackDir(false)
    expect((await loadInstalledPacks()).map((p) => p.code)).toEqual(['it-IT'])
    expect(translate('it-IT', 'menu.file')).toBe('File (IT)')
    await uninstallPack('it-IT')
    rmSync(h.dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  it('SHA-256 do ZIP diferente do index.json: recusa e não grava nada', async () => {
    index = { ...index, packs: [{ ...(index as { packs: object[] }).packs[0], sha256: 'a'.repeat(64) }] }
    await expect(installPack('it-IT')).rejects.toBeInstanceOf(LanguagePackError)
    expect(existsSync(join(packsDir(), 'it-IT'))).toBe(false)
  })

  it('código inválido não chega à rede nem ao disco', async () => {
    await expect(installPack('../x')).rejects.toBeInstanceOf(LanguagePackError)
    await expect(uninstallPack('../../etc')).rejects.toBeInstanceOf(LanguagePackError)
  })
})
