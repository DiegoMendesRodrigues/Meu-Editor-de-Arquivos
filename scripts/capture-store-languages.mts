// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Tela da Microsoft Store que mostra a instalação de um idioma: Preferências → Idioma do Meu Editor de Arquivos
 * → "Instalar um novo idioma...", com a janela listando os pacotes de langpacks/ (site falso em loopback,
 * MEA_TEST_LANGUAGES_URL, como no e2e/languages.spec.ts). Uma tela por idioma (os seis embutidos e os
 * pacotes, estes já instalados), gravada em docs/store/<pasta>/screenshots/src-languages.png e usada pelo
 * scripts/store-assets.py.
 *
 *   npm run build && npx tsx scripts/capture-store-languages.mts [código...]
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron as electron } from '@playwright/test'
import { LOCALES, registerPack, translate, type MessageKey } from '../src/shared/i18n/index.ts'
import { cleanMessages, manifestSchema } from '../src/shared/languagePack.ts'
import { ptBR } from '../src/shared/i18n/pt-BR.ts'

const PACKS = readdirSync(resolve('langpacks'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(resolve('langpacks', d.name, 'manifest.json')))
  .map((d) => d.name)
  .sort()
/** Pasta de docs/store de cada idioma (a mesma do store-assets.py). */
export const STORE_DIR: Record<string, string> = { 'pt-BR': 'pt-BR', 'pt-PT': 'pt-PT', en: 'en', es: 'es', fr: 'fr', de: 'de' }
for (const p of PACKS) STORE_DIR[p] = p
const SYSTEM: Record<string, string> = { 'pt-BR': 'pt-BR', 'pt-PT': 'pt-PT', en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' }

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

const index = {
  format: 1,
  packs: PACKS.map((code) => {
    const m = JSON.parse(readFileSync(resolve('langpacks', code, 'manifest.json'), 'utf8')) as { name: string; englishName: string; version: string; appVersion: string }
    const file = `meu-editor-idioma-${code}-${m.version}.zip`
    const zip = resolve('dist-langpacks', file)
    return { code, name: m.name, englishName: m.englishName, version: m.version, appVersion: m.appVersion, file, size: existsSync(zip) ? readFileSync(zip).length : 3_000_000, sha256: '0'.repeat(64), coverage: 100 }
  })
}
const server = createServer((req, res) => {
  if (req.url === '/languages/index.json') {
    res.setHeader('Content-Type', 'application/json')
    return void res.end(JSON.stringify(index))
  }
  res.statusCode = 404
  res.end()
})
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
const url = `http://127.0.0.1:${(server.address() as { port: number }).port}`

/** Pacote instalado como pelo site (manifesto com o SHA-256 de messages.json). */
function stagePack(code: string, userData: string): string {
  const dir = resolve('langpacks', code)
  const raw = readFileSync(join(dir, 'messages.json'))
  const manifest = manifestSchema.omit({ files: true }).parse(JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')))
  const { messages } = cleanMessages(JSON.parse(raw.toString('utf8')), ptBR)
  registerPack({ code: manifest.code, name: manifest.name, englishName: manifest.englishName, baseLocale: manifest.baseLocale, monaco: manifest.monaco }, messages)
  const target = join(userData, 'languages', code)
  mkdirSync(target, { recursive: true })
  writeFileSync(join(target, 'messages.json'), raw)
  writeFileSync(join(target, 'manifest.json'), JSON.stringify({ ...manifest, files: { 'messages.json': createHash('sha256').update(raw).digest('hex') } }, null, 2))
  const demo = resolve('langpacks', code, 'demo.json')
  return existsSync(demo) ? (JSON.parse(readFileSync(demo, 'utf8')) as { system: string }).system : code
}

async function capture(code: string): Promise<void> {
  const userData = join(tmpdir(), 'mea-store-lang', code)
  rmSync(userData, { recursive: true, force: true })
  mkdirSync(userData, { recursive: true })
  const isPack = PACKS.includes(code)
  const system = isPack ? stagePack(code, userData) : SYSTEM[code]!
  if (isPack) writeFileSync(join(userData, 'preferences.json'), JSON.stringify({ locale: code }))
  const t = (key: MessageKey): string => translate(code as never, key)
  const app = await electron.launch({
    args: [resolve('out/main/index.js'), `--user-data-dir=${userData}`, `--lang=${system}`],
    env: { ...process.env, MEA_TEST_LANGUAGES_URL: url } as Record<string, string>,
    colorScheme: 'light'
  })
  try {
    const page = await app.firstWindow()
    await app.evaluate(({ BrowserWindow }) => {
      const w = BrowserWindow.getAllWindows()[0]
      w.unmaximize()
      w.setSize(1120, 720)
    })
    await page.waitForSelector('[role=tab]')
    await sleep(800)
    await page.locator('nav button').nth(7).click()
    await page.getByRole('menu').waitFor()
    await page.getByRole('menuitem', { name: t('menu.prefs.language'), exact: true }).hover()
    await page.getByRole('menuitem', { name: t('menu.prefs.installLanguage'), exact: true }).click()
    await page.getByTestId('language-available').first().waitFor()
    await sleep(500)
    const out = resolve('docs', 'store', STORE_DIR[code]!, 'screenshots')
    mkdirSync(out, { recursive: true })
    await page.screenshot({ path: join(out, 'src-languages.png') })
    console.log(`${code}: ok`)
  } finally {
    await app.close()
  }
}

const wanted = process.argv.slice(2)
for (const code of [...LOCALES.map((l) => l.code as string), ...PACKS]) {
  if (wanted.length === 0 || wanted.includes(code)) await capture(code)
}
server.close()
