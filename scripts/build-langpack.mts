// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Gera o pacote de idioma (ZIP) para publicar no site, no formato de docs/pacotes-de-idioma.md.
 *
 * Entrada: langpacks/<código>/manifest.json (sem "files") e messages.json; o manual vem de
 * docs/manual/src/<código>.md, com as telas capturadas no próprio idioma.
 * Saída: dist-langpacks/meu-editor-idioma-<código>-<versão>.zip e dist-langpacks/index.json (as outras
 * entradas do index.json são mantidas; a do mesmo código é trocada).
 *
 * Uso: npm run langpack -- it-IT                  (compila o app, captura as telas, gera o manual e o ZIP)
 *      npm run langpack -- it-IT --no-capture     (usa as telas já em langpacks/it-IT/manual/img)
 *      npm run langpack -- it-IT --no-manual      (só os textos, sem manual)
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { cleanMessages, indexSchema, isAllowedPackFile, manifestSchema, PACK_CODE, PACK_LIMITS, packFileLimit, type PackIndexEntry } from '../src/shared/languagePack.ts'
import { ptBR } from '../src/shared/i18n/pt-BR.ts'
import { readZip, writeZip } from '../src/main/languages/zip.ts'

const args = process.argv.slice(2)
const code = args.find((a) => !a.startsWith('--'))
if (!code || !PACK_CODE.test(code)) {
  console.error('Uso: npm run langpack -- <código> [--no-capture] [--no-manual]   (ex.: it-IT)')
  process.exit(1)
}
const noManual = args.includes('--no-manual')
const noCapture = noManual || args.includes('--no-capture')

const dir = resolve('langpacks', code)
const out = resolve('dist-langpacks')
const sha = (data: Buffer): string => createHash('sha256').update(data).digest('hex')
const run = (cmd: string, cmdArgs: string[]): void => void execFileSync(cmd, cmdArgs, { stdio: 'inherit', shell: process.platform === 'win32' })

// 1. Manifesto e textos: só chaves conhecidas, mesmas variáveis {nome}, sem caracteres de controle.
const manifest = manifestSchema.omit({ files: true }).parse(JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')))
if (manifest.code !== code) throw new Error(`manifest.json traz o código ${manifest.code}, não ${code}.`)
const messagesRaw = readFileSync(join(dir, 'messages.json'))
const { messages, coverage, rejected } = cleanMessages(JSON.parse(messagesRaw.toString('utf8')), ptBR)
if (rejected.length > 0) {
  console.error(`Textos recusados (${rejected.length}):\n  ${rejected.slice(0, 40).join('\n  ')}`)
  process.exit(1)
}
console.log(`${code}: ${Object.keys(messages).length} textos, ${coverage}% traduzido.`)

// 2. Manual: telas no idioma e HTML a partir de docs/manual/src/<código>.md.
if (!noManual) {
  if (!existsSync(resolve('docs/manual/src', `${code}.md`))) throw new Error(`Falta docs/manual/src/${code}.md (ou use --no-manual).`)
  if (!noCapture) {
    run('npm', ['run', 'build'])
    run('npx', ['tsx', 'scripts/capture-manual.mts', code])
  }
  run('npx', ['tsx', 'scripts/build-manual.mts', '--pack', code])
}

// 3. Arquivos do pacote, cada um com o SHA-256 no manifesto.
const files: { name: string; data: Buffer }[] = [{ name: 'messages.json', data: messagesRaw }]
if (!noManual) {
  files.push({ name: 'manual/index.html', data: readFileSync(join(dir, 'manual', 'index.html')) })
  const imgDir = join(dir, 'manual', 'img')
  for (const name of existsSync(imgDir) ? readdirSync(imgDir).sort() : []) files.push({ name: `manual/img/${name}`, data: readFileSync(join(imgDir, name)) })
}
for (const f of files) {
  if (!isAllowedPackFile(f.name)) throw new Error(`Arquivo não previsto no pacote: ${f.name}`)
  if (f.data.length > packFileLimit(f.name)) throw new Error(`Arquivo acima do limite: ${f.name}`)
}
const fullManifest = manifestSchema.parse({ ...manifest, files: Object.fromEntries(files.map((f) => [f.name, sha(f.data)])) })
const zip = writeZip([{ name: 'manifest.json', data: Buffer.from(JSON.stringify(fullManifest, null, 2) + '\n') }, ...files])
if (zip.length > PACK_LIMITS.zipBytes) throw new Error(`O ZIP passou de ${PACK_LIMITS.zipBytes} bytes.`)

// Confere lendo de volta com o mesmo leitor do aplicativo.
const back = readZip(zip, { entries: PACK_LIMITS.entries, totalBytes: PACK_LIMITS.totalBytes, allowed: isAllowedPackFile, fileLimit: packFileLimit })
for (const f of files) if (!back.get(f.name)?.equals(f.data)) throw new Error(`Conferência do ZIP falhou em ${f.name}`)

// 4. ZIP e index.json.
mkdirSync(out, { recursive: true })
const file = `meu-editor-idioma-${code}-${manifest.version}.zip`
writeFileSync(join(out, file), zip)
const indexPath = join(out, 'index.json')
const previous = existsSync(indexPath) ? indexSchema.parse(JSON.parse(readFileSync(indexPath, 'utf8'))).packs : []
const entry: PackIndexEntry = {
  code,
  name: manifest.name,
  englishName: manifest.englishName,
  version: manifest.version,
  appVersion: manifest.appVersion,
  file,
  size: zip.length,
  sha256: sha(zip),
  coverage
}
const index = indexSchema.parse({ format: 1, packs: [...previous.filter((p) => p.code !== code), entry].sort((a, b) => a.code.localeCompare(b.code)) })
writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n')
console.log(`\nPacote: ${join(out, file)} (${(zip.length / 1024 / 1024).toFixed(1)} MB)\nÍndice: ${indexPath}\nPublique os dois em ${'https://meueditordearquivos.aplicativoia.online/languages/'}.`)
