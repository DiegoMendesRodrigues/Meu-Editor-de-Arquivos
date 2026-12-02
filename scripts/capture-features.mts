// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Capturas e vídeos das páginas de Funcionalidades do site, em cada idioma.
 *
 * Cada cena abre o aplicativo compilado (npm run build) do zero, com o idioma do sistema trocado, grava a janela
 * (recordVideo do Playwright, WebM) e tira as capturas que faltam no manual. Tudo é local: Ollama falso, API de
 * exemplo, servidores SFTP/SSH e GitLab de teste em 127.0.0.1.
 *
 * Narração: o roteiro de cada cena fica em scripts/narration/<idioma>.json (uma frase por ctx.say), falado pelas vozes
 * do Windows (scripts/narration/tts.ps1) e misturado ao vídeo com um ffmpeg completo (MEA_FFMPEG_FULL ou o do PATH).
 *
 * Saída: website/assets/img/screens/<idioma>/feat-*.png e website/assets/video/<idioma>/<cena>.webm|.mp4|.vtt
 *
 * Uso: npx tsx scripts/capture-features.mts [idioma ...] [--scene=nome,nome] [--no-video]
 */
import { execFileSync, spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { homedir, tmpdir } from 'node:os'
import { join, parse, resolve } from 'node:path'
import { _electron as electron, type ElectronApplication, type Locator, type Page } from '@playwright/test'
import { translate, type Locale, type MessageKey } from '../src/shared/i18n/index.ts'
import { startSftpServer } from '../src/main/transfer/testing/sftpServer.ts'
import { FAKE_APP_ID, startFakeGitLab } from '../e2e/fakeGitlab.ts'

const SYSTEM: Record<Locale, string> = { 'pt-BR': 'pt-BR', 'pt-PT': 'pt-PT', en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' }
const MENU = { file: 0, edit: 1, search: 2, view: 3, encoding: 4, language: 5, tools: 6, preferences: 7, help: 8 }
const W = 1280
const H = 800
const SHOTS = resolve('website/assets/img/screens')
const VIDEOS = resolve('website/assets/video')
/** Modo trailer da Microsoft Store (--trailer): 1920x1080, narração de scripts/narration/trailer.json, saída em dist/store-trailer/. */
const TRAILER = process.argv.includes('--trailer')
const TRAILER_DIR = resolve('dist/store-trailer')
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** Textos de exemplo por idioma (o que aparece digitado nas cenas). */
interface Demo {
  folder: string
  md: string
  mdName: string
  mdExtra: string
  question: string
  answer: string
  notes: string
  term: string
  commit: string
  macroList: string
}

const DEMO: Record<Locale, Demo> = {
  'pt-BR': {
    folder: 'projeto-loja', mdName: 'roteiro.md',
    md: '# Roteiro de lançamento\n\nVersão **2.0** do sistema de pedidos.\n\n## Tarefas\n\n- [x] Revisar a tela de pedidos\n- [ ] Atualizar a documentação\n- [ ] Publicar a nota de versão\n\n| Etapa | Responsável |\n| --- | --- |\n| Testes | Ana |\n| Publicação | Bruno |\n',
    mdExtra: 'Próximo passo: enviar o convite para a equipe.',
    question: 'Resuma este roteiro em três tópicos.',
    answer: '**Resumo**\n\n1. A versão **2.0** do sistema de pedidos está em preparação.\n2. Falta atualizar a documentação e publicar a nota de versão.\n3. Ana cuida dos testes e Bruno da publicação.',
    notes: 'pedido 1001 - cliente Ana - pago\npedido 1002 - cliente Bruno - pendente\npedido 1003 - cliente Carla - pago\n',
    term: 'pedido', commit: 'Atualiza o roteiro de lançamento', macroList: 'ana\nbruno\ncarla\ndaniel\n'
  },
  'pt-PT': {
    folder: 'projeto-loja', mdName: 'roteiro.md',
    md: '# Plano de lançamento\n\nVersão **2.0** do sistema de encomendas.\n\n## Tarefas\n\n- [x] Rever o ecrã de encomendas\n- [ ] Atualizar a documentação\n- [ ] Publicar a nota de versão\n\n| Etapa | Responsável |\n| --- | --- |\n| Testes | Ana |\n| Publicação | Bruno |\n',
    mdExtra: 'Próximo passo: enviar o convite à equipa.',
    question: 'Resuma este plano em três tópicos.',
    answer: '**Resumo**\n\n1. A versão **2.0** do sistema de encomendas está em preparação.\n2. Falta atualizar a documentação e publicar a nota de versão.\n3. A Ana trata dos testes e o Bruno da publicação.',
    notes: 'encomenda 1001 - cliente Ana - paga\nencomenda 1002 - cliente Bruno - pendente\nencomenda 1003 - cliente Carla - paga\n',
    term: 'encomenda', commit: 'Atualiza o plano de lançamento', macroList: 'ana\nbruno\ncarla\ndaniel\n'
  },
  en: {
    folder: 'store-project', mdName: 'launch-plan.md',
    md: '# Launch plan\n\nVersion **2.0** of the order system.\n\n## Tasks\n\n- [x] Review the orders screen\n- [ ] Update the documentation\n- [ ] Publish the release notes\n\n| Stage | Owner |\n| --- | --- |\n| Testing | Ana |\n| Release | Bruno |\n',
    mdExtra: 'Next step: send the invitation to the team.',
    question: 'Summarize this plan in three bullet points.',
    answer: '**Summary**\n\n1. Version **2.0** of the order system is being prepared.\n2. The documentation and the release notes are still pending.\n3. Ana owns testing and Bruno owns the release.',
    notes: 'order 1001 - customer Ana - paid\norder 1002 - customer Bruno - pending\norder 1003 - customer Carla - paid\n',
    term: 'order', commit: 'Update the launch plan', macroList: 'ana\nbruno\ncarla\ndaniel\n'
  },
  es: {
    folder: 'proyecto-tienda', mdName: 'plan.md',
    md: '# Plan de lanzamiento\n\nVersión **2.0** del sistema de pedidos.\n\n## Tareas\n\n- [x] Revisar la pantalla de pedidos\n- [ ] Actualizar la documentación\n- [ ] Publicar las notas de la versión\n\n| Etapa | Responsable |\n| --- | --- |\n| Pruebas | Ana |\n| Publicación | Bruno |\n',
    mdExtra: 'Próximo paso: enviar la invitación al equipo.',
    question: 'Resume este plan en tres puntos.',
    answer: '**Resumen**\n\n1. Se prepara la versión **2.0** del sistema de pedidos.\n2. Faltan la documentación y las notas de la versión.\n3. Ana se encarga de las pruebas y Bruno de la publicación.',
    notes: 'pedido 1001 - cliente Ana - pagado\npedido 1002 - cliente Bruno - pendiente\npedido 1003 - cliente Carla - pagado\n',
    term: 'pedido', commit: 'Actualiza el plan de lanzamiento', macroList: 'ana\nbruno\ncarla\ndaniel\n'
  },
  fr: {
    folder: 'projet-boutique', mdName: 'plan.md',
    md: '# Plan de lancement\n\nVersion **2.0** du système de commandes.\n\n## Tâches\n\n- [x] Revoir l’écran des commandes\n- [ ] Mettre à jour la documentation\n- [ ] Publier les notes de version\n\n| Étape | Responsable |\n| --- | --- |\n| Tests | Ana |\n| Publication | Bruno |\n',
    mdExtra: 'Prochaine étape : envoyer l’invitation à l’équipe.',
    question: 'Résume ce plan en trois points.',
    answer: '**Résumé**\n\n1. La version **2.0** du système de commandes est en préparation.\n2. Il reste la documentation et les notes de version.\n3. Ana s’occupe des tests et Bruno de la publication.',
    notes: 'commande 1001 - client Ana - payée\ncommande 1002 - client Bruno - en attente\ncommande 1003 - client Carla - payée\n',
    term: 'commande', commit: 'Met à jour le plan de lancement', macroList: 'ana\nbruno\ncarla\ndaniel\n'
  },
  de: {
    folder: 'shop-projekt', mdName: 'startplan.md',
    md: '# Startplan\n\nVersion **2.0** des Bestellsystems.\n\n## Aufgaben\n\n- [x] Bestellansicht prüfen\n- [ ] Dokumentation aktualisieren\n- [ ] Versionshinweise veröffentlichen\n\n| Schritt | Verantwortlich |\n| --- | --- |\n| Tests | Ana |\n| Veröffentlichung | Bruno |\n',
    mdExtra: 'Nächster Schritt: Einladung an das Team senden.',
    question: 'Fasse diesen Plan in drei Punkten zusammen.',
    answer: '**Zusammenfassung**\n\n1. Version **2.0** des Bestellsystems wird vorbereitet.\n2. Dokumentation und Versionshinweise fehlen noch.\n3. Ana übernimmt die Tests, Bruno die Veröffentlichung.',
    notes: 'Bestellung 1001 - Kundin Ana - bezahlt\nBestellung 1002 - Kunde Bruno - offen\nBestellung 1003 - Kundin Carla - bezahlt\n',
    term: 'Bestellung', commit: 'Startplan aktualisiert', macroList: 'ana\nbruno\ncarla\ndaniel\n'
  }
}

const TS = `// Pedidos da loja
export interface Order {
  id: number
  customer: string
  total: number
  status: 'paid' | 'pending'
}

export function totalPaid(orders: Order[]): number {
  return orders
    .filter((o) => o.status === 'paid')
    .reduce((sum, o) => sum + o.total, 0)
}

export class OrderService {
  constructor(private readonly baseUrl: string) {}

  async list(): Promise<Order[]> {
    const res = await fetch(\`\${this.baseUrl}/orders\`)
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
    return res.json()
  }
}
`
const PY = `from dataclasses import dataclass


@dataclass
class Order:
    id: int
    customer: str
    total: float
    paid: bool


def total_paid(orders: list[Order]) -> float:
    """Soma o total dos pedidos pagos."""
    return sum(o.total for o in orders if o.paid)


if __name__ == "__main__":
    orders = [Order(1, "Ana", 120.5, True), Order(2, "Bruno", 89.9, False)]
    print(f"Total: {total_paid(orders):.2f}")
`
const SQL = `-- Pedidos pagos por cliente
SELECT c.name, COUNT(o.id) AS orders, SUM(o.total) AS total
  FROM customers c
  JOIN orders o ON o.customer_id = c.id
 WHERE o.status = 'paid'
 GROUP BY c.name
 ORDER BY total DESC;
`
const ORDERS = [
  { id: 1001, customer: 'Ana', total: 120.5, status: 'paid' },
  { id: 1002, customer: 'Bruno', total: 89.9, status: 'pending' },
  { id: 1003, customer: 'Carla', total: 245.0, status: 'paid' }
]

interface Ctx {
  locale: Locale
  demo: Demo
  t: (k: MessageKey, p?: Record<string, string | number>) => string
  app: ElectronApplication
  page: Page
  work: string
  folder: string
  img: (name: string) => string
  /** Começa a frase i da narração da cena (espera a anterior terminar). */
  say: (i: number) => Promise<void>
}

// ---------------- utilitários ----------------

async function stubOpen(app: ElectronApplication, paths: string[]): Promise<void> {
  await app.evaluate(({ dialog }, filePaths) => {
    dialog.showOpenDialog = (async () => ({ canceled: false, filePaths })) as typeof dialog.showOpenDialog
  }, paths)
}

async function stubMessageBox(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ dialog }) => {
    dialog.showMessageBox = (async () => ({ response: 1, checkboxChecked: false })) as typeof dialog.showMessageBox
  })
}

async function shot(page: Page, file: string, target?: Locator): Promise<void> {
  mkdirSync(join(file, '..'), { recursive: true })
  await sleep(300)
  if (target) await target.screenshot({ path: file })
  else await page.screenshot({ path: file })
  console.log('   ', file.split(/[\\/]/).slice(-2).join('/'))
}

/** Pausa para quem assiste ao vídeo acompanhar. */
const pause = (ms = 900): Promise<void> => sleep(ms)

async function typeSlow(page: Page, text: string, delay = 45): Promise<void> {
  await page.keyboard.type(text, { delay })
}

async function openFile(ctx: Ctx, path: string): Promise<void> {
  await stubOpen(ctx.app, [path])
  await ctx.page.keyboard.press('Control+O')
  await ctx.page.getByRole('tab', { name: new RegExp(parse(path).base.replace(/[.]/g, '[.]')) }).first().waitFor()
  await pause(600)
}

async function openFolder(ctx: Ctx): Promise<void> {
  await stubOpen(ctx.app, [ctx.folder])
  await ctx.page.keyboard.press('Control+Shift+K')
  await ctx.page.getByRole('tree').first().waitFor()
}

async function menuPath(ctx: Ctx, index: number, path: string[]): Promise<void> {
  await ctx.page.locator('nav button').nth(index).click()
  await pause(400)
  for (let i = 0; i < path.length; i++) {
    const item = ctx.page.getByRole('menu').nth(i).getByRole('menuitem', { name: path[i], exact: true })
    if (i === path.length - 1) await item.click()
    else await item.hover()
    await pause(350)
  }
}

/** Serve os pacotes de idioma gerados (dist-langpacks/) como o site: /languages/index.json e os ZIP. */
function startLangServer(): Promise<{ port: number; close(): void }> {
  const dir = resolve('dist-langpacks')
  const server = createHttpServer((req, res) => {
    const name = (req.url ?? '').replace(/^\/languages\//, '')
    if (!/^[A-Za-z0-9._-]+$/.test(name) || !existsSync(join(dir, name))) {
      res.statusCode = 404
      return void res.end()
    }
    res.setHeader('Content-Type', name.endsWith('.json') ? 'application/json' : 'application/zip')
    res.end(readFileSync(join(dir, name)))
  })
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ port: (server.address() as AddressInfo).port, close: () => server.close() })))
}

function startFakeOllama(answer: string): Promise<{ port: number; close(): void }> {
  const server = createHttpServer((req, res) => {
    res.setHeader('Content-Type', 'application/json')
    if (req.url === '/api/version') return void res.end(JSON.stringify({ version: '0.9.0' }))
    if (req.url === '/api/tags') return void res.end(JSON.stringify({ models: [{ name: 'llama3.2:3b', size: 2019393189 }] }))
    if (req.url === '/api/chat') {
      req.resume()
      res.setHeader('Content-Type', 'application/x-ndjson')
      const pieces = answer.match(/[\s\S]{1,6}/g) ?? []
      let i = 0
      const tick = (): void => {
        if (i < pieces.length) {
          res.write(JSON.stringify({ message: { role: 'assistant', content: pieces[i++] }, done: false }) + '\n')
          setTimeout(tick, 40)
        } else res.end(JSON.stringify({ message: { role: 'assistant', content: '' }, done: true }) + '\n')
      }
      return void tick()
    }
    res.statusCode = 404
    res.end('{}')
  })
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done({ port: (server.address() as AddressInfo).port, close: () => server.close() })))
}

function startSampleApi(): Promise<{ base: string; close(): void }> {
  const server = createHttpServer((req, res) => {
    res.setHeader('Content-Type', 'application/json')
    if (req.url?.startsWith('/orders')) return void res.end(JSON.stringify(ORDERS))
    res.end(JSON.stringify({ ok: true }))
  })
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done({ base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() })))
}

let uid = 0
function apiRequest(name: string, url: string, extra: Record<string, unknown> = {}): string {
  return JSON.stringify({ $schema: 'meu-editor/api-request@1', id: `feat-${++uid}`, name, method: 'GET', url, params: [], headers: [], auth: { type: 'inherit' }, body: { type: 'none' }, tests: [], extract: [], examples: [], ...extra }, null, 2)
}


// ---------------- gravação (screencast do CDP + ffmpeg do Playwright) ----------------
// O recordVideo do Playwright trava a abertura da janela do Electron; a gravação é feita pela screencast.

const FFMPEG = process.env.MEA_FFMPEG || join(homedir(), 'AppData', 'Local', 'ms-playwright', 'ffmpeg-1011', process.platform === 'win32' ? 'ffmpeg-win64.exe' : 'ffmpeg-linux')
const FPS = 15

async function startRecorder(page: Page, out: string): Promise<{ stop: () => Promise<void>; seconds: () => number }> {
  mkdirSync(join(out, '..'), { recursive: true })
  const ff = spawn(FFMPEG, ['-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', 'pipe:0', '-y', '-an',
    '-c:v', 'libvpx', '-b:v', TRAILER ? '8M' : '700k', '-crf', TRAILER ? '6' : '12', '-qmin', '4', '-qmax', '40', '-deadline', 'good', '-cpu-used', '4', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'ignore', 'inherit'] })
  const cdp = await page.context().newCDPSession(page)
  let last: Buffer | null = null
  cdp.on('Page.screencastFrame', (f: { data: string; sessionId: number }) => {
    last = Buffer.from(f.data, 'base64')
    void cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => undefined)
  })
  if (TRAILER) await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1.5, mobile: false })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: TRAILER ? 1920 : W, maxHeight: TRAILER ? 1080 : H, everyNthFrame: 1 })
  let frames = 0
  const timer = setInterval(() => {
    if (last) {
      ff.stdin.write(last)
      frames++
    }
  }, 1000 / FPS)
  const seconds = (): number => frames / FPS
  const stop = async (): Promise<void> => {
    clearInterval(timer)
    await cdp.send('Page.stopScreencast').catch(() => undefined)
    await new Promise<void>((done) => {
      ff.on('close', () => done())
      ff.stdin.end()
    })
  }
  return { stop, seconds }
}

// ---------------- narração ----------------

const NARRATION_DIR = resolve('scripts/narration')
const NARR_CACHE = join(parse(tmpdir()).root, 'Site', 'narr')
const MAX_SECONDS = 120

/** ffmpeg com Opus, AAC e H.264 (o do Playwright só tem VP8). */
function fullFfmpeg(): string {
  const candidates = [process.env.MEA_FFMPEG_FULL, join(homedir(), 'AppData', 'Local', 'hermes', 'tools', 'ffmpeg-9.0.1-win32-x64', 'bin', 'ffmpeg.exe'), 'ffmpeg']
  for (const c of candidates) {
    if (!c) continue
    try {
      if (execFileSync(c, ['-hide_banner', '-encoders'], { encoding: 'utf8' }).includes('libopus')) return c
    } catch {
      /* próximo */
    }
  }
  throw new Error('ffmpeg com libopus não encontrado (defina MEA_FFMPEG_FULL).')
}

function wavSeconds(file: string): number {
  const b = readFileSync(file)
  const byteRate = b.readUInt32LE(28)
  let o = 12
  while (o < b.length - 8) {
    const id = b.toString('ascii', o, o + 4)
    const size = b.readUInt32LE(o + 4)
    if (id === 'data') return Math.min(size, b.length - o - 8) / byteRate
    o += 8 + size + (size % 2)
  }
  return (b.length - 44) / byteRate
}

const VOICES = new Map<string, string>()

/** Gera (ou reaproveita) os WAV das frases de uma cena. */
function narrationFor(locale: Locale, scene: string): { text: string; wav: string; seconds: number }[] {
  const source = TRAILER ? (locale === 'pt-BR' ? 'trailer' : `trailer.${locale}`) : locale
  const all = JSON.parse(readFileSync(join(NARRATION_DIR, `${source}.json`), 'utf8')) as Record<string, string[]>
  const lines = all[scene] ?? []
  const items = lines.map((text, i) => ({ text, wav: join(NARR_CACHE, source, `${scene}-${i}.wav`) }))
  const todo = items.filter((it) => !existsSync(it.wav) || !existsSync(it.wav + '.txt') || readFileSync(it.wav + '.txt', 'utf8') !== it.text)
  if (todo.length) {
    const jobs = join(NARR_CACHE, `jobs-${locale}-${scene}.json`)
    mkdirSync(join(NARR_CACHE, source), { recursive: true })
    writeFileSync(jobs, JSON.stringify(todo.map((it) => ({ text: it.text, lang: locale, out: it.wav.replace(/\\/g, '/') }))))
    const out = execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(NARRATION_DIR, 'tts.ps1'), '-Jobs', jobs], { encoding: 'utf8' })
    for (const line of out.trim().split(/\r?\n/)) {
      const [lang, voice, state] = line.split('\t')
      if (lang && voice) VOICES.set(lang, `${voice}${state === 'fallback' ? ' (voz de reserva em inglês)' : ''}`)
    }
    for (const it of todo) writeFileSync(it.wav + '.txt', it.text)
  }
  return items.map((it) => ({ ...it, seconds: wavSeconds(it.wav) }))
}

const vttTime = (sec: number): string => {
  const ms = Math.round(sec * 1000)
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor(ms / 60_000) % 60
  const s2 = Math.floor(ms / 1000) % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s2).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`
}

/** Junta vídeo e narração: WebM (VP9 + Opus), MP4 (H.264 + AAC) e legendas WebVTT. */
function muxNarration(video: string, cues: { at: number; wav: string; text: string; seconds: number }[], outBase: string): void {
  const ff = fullFfmpeg()
  const inputs = ['-i', video, ...cues.flatMap((c) => ['-i', c.wav])]
  const delays = cues.map((c, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=mono,adelay=${Math.round(c.at * 1000)}:all=1[a${i}]`)
  const filter = `${delays.join(';')};${cues.map((_, i) => `[a${i}]`).join('')}amix=inputs=${cues.length}:normalize=0:duration=longest,apad[aout]`
  const common = [...inputs, '-filter_complex', filter, '-map', '0:v', '-map', '[aout]', '-shortest', '-y']
  execFileSync(ff, ['-loglevel', 'error', ...common, '-c:v', 'libvpx-vp9', '-crf', '40', '-b:v', '0', '-row-mt', '1', '-cpu-used', '4', '-c:a', 'libopus', '-b:a', '48k', outBase + '.webm'])
  execFileSync(ff, ['-loglevel', 'error', ...common, '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '64k', outBase + '.mp4'])
  const vtt = ['WEBVTT', '', ...cues.flatMap((c, i) => [String(i + 1), `${vttTime(c.at)} --> ${vttTime(c.at + c.seconds)}`, c.text, ''])].join('\n')
  writeFileSync(outBase + '.vtt', vtt)
}

// ---------------- cenas ----------------

type Scene = (ctx: Ctx) => Promise<void>

const SCENES: Record<string, Scene> = {
  async code(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'src', 'orders.ts'))
    await pause(1200)
    await ctx.say(1)
    await shot(page, ctx.img('feat-code-01'))
    await page.locator('.monaco-editor .view-lines').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.press('Enter')
    await ctx.say(2)
    await typeSlow(page, 'export const paid = totalPaid([]).toF')
    await page.keyboard.press('Control+Space')
    await page.locator('.suggest-widget.visible').waitFor({ timeout: 5000 }).catch(() => undefined)
    await pause(1200)
    await shot(page, ctx.img('feat-code-02'))
    await page.keyboard.press('Escape')
    await typeSlow(page, 'ixed(2)')
    await pause()
    await ctx.say(3)
    await menuPath(ctx, MENU.view, [t('menu.view.foldAll')])
    await pause(1200)
    await shot(page, ctx.img('feat-code-03'))
    await menuPath(ctx, MENU.view, [t('menu.view.unfoldAll')])
    await pause()
    await ctx.say(4)
    await openFile(ctx, join(ctx.folder, 'scripts', 'orders.py'))
    await pause(1500)
    await openFile(ctx, join(ctx.folder, 'db', 'report.sql'))
    await pause(1500)
  },

  async markdown(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, ctx.demo.mdName))
    await page.waitForSelector('.ProseMirror')
    await pause(1500)
    await shot(page, ctx.img('feat-md-01'))
    await ctx.say(1)
    const pm = page.locator('.ProseMirror').first()
    await pm.locator('p').first().click()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    await typeSlow(page, ctx.demo.mdExtra)
    await ctx.say(2)
    await page.keyboard.press('Shift+Home')
    await pause(500)
    await page.keyboard.press('Control+B')
    await pause(500)
    await page.keyboard.press('Control+I')
    await page.keyboard.press('End')
    await pause(1200)
    await shot(page, ctx.img('feat-md-02'))
    await ctx.say(3)
    await page.getByRole('button', { name: t('toolbar.editText') }).first().click()
    await page.locator('.monaco-editor').waitFor()
    await pause(1800)
    await shot(page, ctx.img('feat-md-03'))
    await page.getByRole('button', { name: new RegExp(`^${t('toolbar.preview')}$`) }).click()
    await page.waitForSelector('.ProseMirror')
    await pause(1500)
  },

  async ai(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFile(ctx, join(ctx.folder, ctx.demo.mdName))
    await page.waitForSelector('.ProseMirror')
    await pause()
    await ctx.say(1)
    await page.keyboard.press('Control+Shift+I')
    const ai = page.getByTestId('ai-panel')
    await ai.getByTestId('ai-status').and(page.locator('[data-state=ok]')).waitFor()
    await pause()
    await ai.getByLabel(t('ai.input.label')).click()
    await typeSlow(page, ctx.demo.question)
    await pause(500)
    await ctx.say(2)
    await ai.getByTestId('ai-send').click()
    await ai.getByTestId('ai-assistant-message').filter({ hasText: 'Bruno' }).waitFor({ timeout: 30_000 })
    await ctx.say(3)
    await ai.getByTestId('ai-send').waitFor()
    await pause(3000)
  },

  async api(ctx) {
    const { page } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'api', 'orders.apireq'))
    await pause(1200)
    await ctx.say(1)
    await page.getByTestId('api-send').first().click()
    await pause(3500)
    await ctx.say(2)
    await openFile(ctx, join(ctx.folder, 'api', 'orders-tests.apireq'))
    await pause(800)
    await page.getByTestId('api-send').first().click()
    await ctx.say(3)
    await pause(4000)
  },

  async mock(ctx) {
    const { page, t } = ctx
    const api = async (item: MessageKey): Promise<void> => {
      await menuPath(ctx, MENU.tools, [t('menu.tools.apiSubmenu'), t(item)])
    }
    await ctx.say(0)
    await api('menu.tools.apiImport')
    await page.getByLabel(t('apiClient.import.paste')).click()
    await typeSlow(page, `curl -X POST 'https://api.example.com/v1/orders' -H 'Content-Type: application/json' -d '{"customer":"Ana","items":[{"sku":"A-10","qty":2}]}'`, 12)
    await pause(500)
    await ctx.say(1)
    await page.getByRole('button', { name: t('apiClient.import.analyze') }).click()
    await page.getByTestId('import-preview').waitFor()
    await pause(3000)
    await page.keyboard.press('Escape')
    await pause()
    await ctx.say(2)
    await api('menu.tools.apiMock')
    const mock = page.getByTestId('mock-dialog')
    await mock.waitFor()
    await mock.getByLabel(t('apiClient.mock.fromOpenApi')).check().catch(() => undefined)
    await stubOpen(ctx.app, [join(ctx.work, 'openapi.json')])
    await pause()
    await mock.getByRole('button', { name: t('apiClient.mock.pickOpenApi') }).click()
    await mock.getByTestId('mock-routes').locator('tbody tr').first().waitFor()
    await pause(1500)
    await mock.getByLabel(t('apiClient.mock.port')).fill('0')
    await ctx.say(3)
    await mock.getByTestId('mock-start').click()
    await mock.getByTestId('mock-url').waitFor()
    await pause(3500)
  },

  async git(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'notes.txt'))
    await page.locator('.monaco-editor .view-lines').click()
    await page.keyboard.press('Control+End')
    await typeSlow(page, `${ctx.demo.term} 1004 - Daniel\n`)
    await page.keyboard.press('Control+S')
    await pause()
    await ctx.say(1)
    await page.locator('aside select').first().selectOption('git')
    const git = page.locator('aside section[data-section="git"]')
    await git.hover()
    await git.getByRole('button', { name: t('sidebar.refresh') }).click()
    await page.getByTestId('git-unstaged').waitFor()
    await pause(1200)
    await ctx.say(2)
    await page.getByTestId('git-unstaged').hover()
    await page.getByTestId('git-unstaged').getByRole('button', { name: t('git.action.stageAll') }).first().click()
    await pause(900)
    await page.getByTestId('git-commit-message').click()
    await typeSlow(page, ctx.demo.commit)
    await pause()
    await git.getByRole('button', { name: t('git.action.commit'), exact: true }).first().click()
    await pause(2500)
    await ctx.say(3)
    await page.keyboard.press('Control+Shift+Y')
    await page.locator('.xterm-rows').first().waitFor()
    await pause(2500)
    await page.locator('.xterm-helper-textarea').first().focus()
    await typeSlow(page, 'git log --oneline --graph\r', 60)
    await pause(3500)
  },

  async gitlab(ctx) {
    const { page, t } = ctx
    const gitlab = await startFakeGitLab()
    try {
      await ctx.say(0)
      await stubMessageBox(ctx.app)
      await menuPath(ctx, MENU.tools, [t('menu.tools.gitlab'), t('menu.gitlab.connect')])
      const dlg = page.getByTestId('gitlab-dialog')
      await dlg.getByRole('button', { name: t('gitlab.instance.add') }).click()
      const form = dlg.getByTestId('gitlab-instance-form')
      await form.getByLabel(t('gitlab.instance.name'), { exact: true }).click()
      await typeSlow(page, 'GitLab Self-Managed')
      await form.getByLabel(t('gitlab.instance.url'), { exact: true }).fill(gitlab.url)
      await form.getByLabel(t('gitlab.instance.applicationId'), { exact: true }).fill(FAKE_APP_ID)
      await form.getByText(t('gitlab.instance.advanced')).click()
      await form.getByLabel(t('gitlab.instance.allowHttp')).check()
      await pause()
      await form.getByRole('button', { name: t('common.save') }).click()
      await ctx.say(1)
      const row = dlg.getByTestId('gitlab-instance').filter({ hasText: 'GitLab Self-Managed' })
      await row.getByRole('button', { name: t('gitlab.connect'), exact: true }).click()
      await row.getByRole('button', { name: t('gitlab.disconnect'), exact: true }).waitFor({ timeout: 20_000 })
      await pause()
      await ctx.say(2)
      await dlg.getByRole('tab', { name: t('gitlab.view.projects') }).click()
      await pause(1200)
      await shot(page, ctx.img('feat-gl-01'), dlg)
      await dlg.getByTestId('gitlab-project-row').getByRole('button', { name: t('gitlab.projects.use') }).first().click()
      await pause()
      await dlg.getByRole('tab', { name: t('gitlab.view.mergeRequests') }).click()
      await pause(1500)
      await shot(page, ctx.img('feat-gl-02'), dlg)
      await dlg.getByRole('tab', { name: t('gitlab.view.issues') }).click()
      await pause(1500)
      await shot(page, ctx.img('feat-gl-03'), dlg)
      await ctx.say(3)
      await dlg.getByRole('tab', { name: t('gitlab.view.pipelines') }).click()
      await pause(1200)
      await dlg.getByTestId('gitlab-pipeline').first().getByRole('button', { name: t('gitlab.pipelines.jobs') }).click()
      await dlg.getByTestId('gitlab-job').filter({ hasText: 'testar' }).getByRole('button', { name: t('gitlab.jobs.log') }).click()
      await dlg.getByTestId('gitlab-job-log').waitFor()
      await pause(3000)
    } finally {
      gitlab.close()
    }
  },

  async ssh(ctx) {
    const { page, t } = ctx
    const root = join(ctx.work, 'ssh')
    const ssh = await startSftpServer({ root, user: 'deploy', password: 'senha-de-exemplo', shell: true, quietResize: true, shellBanner: 'web-01 · Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)' })
    try {
      await ctx.say(0)
      await stubMessageBox(ctx.app)
      await page.locator('nav button').nth(MENU.tools).click()
      await page.getByRole('menuitem', { name: new RegExp(`^${t('menu.tools.sshConsole').replace(/[/]/g, '\\/')}`) }).click()
      const panel = page.getByTestId('remote-console')
      await pause()
      await ctx.say(1)
      await panel.getByRole('button', { name: t('remote.newConnection') }).click()
      const form = page.getByTestId('remote-form')
      await form.getByLabel(t('remote.form.name'), { exact: true }).click()
      await typeSlow(page, 'web-01')
      await form.getByLabel(t('remote.form.host'), { exact: true }).fill('127.0.0.1')
      await form.getByLabel(t('remote.form.port'), { exact: true }).fill(String(ssh.port))
      await form.getByLabel(t('remote.form.username'), { exact: true }).click()
      await typeSlow(page, 'deploy')
      await pause()
      await shot(page, ctx.img('feat-ssh-01'), page.getByRole('dialog'))
      await form.getByRole('button', { name: t('remote.form.save') }).click()
      await pause()
      await shot(page, ctx.img('feat-ssh-02'), page.getByRole('dialog'))
      await ctx.say(2)
      await page.getByTestId('remote-connections').getByRole('button', { name: t('remote.connect'), exact: true }).click()
      const ask = page.getByTestId('remote-credentials')
      await ask.getByRole('textbox').click()
      await typeSlow(page, 'senha-de-exemplo', 30)
      await ask.getByRole('button', { name: t('remote.connect'), exact: true }).click()
      const rows = page.locator('[data-remote-terminal]:visible .xterm-rows')
      await rows.filter({ hasText: 'Ubuntu' }).waitFor()
      await pause()
      await page.locator('[data-remote-terminal]:visible .xterm-helper-textarea').focus()
      await ctx.say(3)
      await typeSlow(page, 'uptime\r', 80)
      await pause(1200)
      await typeSlow(page, 'df -h /var/www\r', 80)
      await pause(2000)
      await shot(page, ctx.img('feat-ssh-03'))
      await pause(1500)
      await panel.getByRole('button', { name: t('remote.closePanel') }).click()
    } finally {
      await ssh.close()
    }
  },

  async transfer(ctx) {
    const { page, t } = ctx
    const root = join(ctx.work, 'servidor')
    mkdirSync(join(root, 'www', 'css'), { recursive: true })
    writeFileSync(join(root, 'www', 'index.html'), '<!doctype html>\n<html>\n  <head>\n    <title>Loja</title>\n    <link rel="stylesheet" href="css/style.css">\n  </head>\n  <body>\n    <h1>Loja</h1>\n  </body>\n</html>\n')
    writeFileSync(join(root, 'www', 'css', 'style.css'), 'body {\n  font-family: sans-serif;\n}\n')
    writeFileSync(join(root, 'www', 'robots.txt'), 'User-agent: *\nAllow: /\n')
    const sftp = await startSftpServer({ root, user: 'deploy', password: 'senha-de-exemplo' })
    try {
      await ctx.say(0)
      await stubMessageBox(ctx.app)
      await openFolder(ctx)
      await ctx.say(1)
      await menuPath(ctx, MENU.tools, [t('menu.tools.transfer'), t('menu.transfer.connections')])
      await page.getByTestId('transfer-connections').getByRole('button', { name: t('transfer.connections.new') }).click()
      const form = page.getByTestId('transfer-form')
      await form.getByLabel(t('transfer.form.name')).click()
      await typeSlow(page, 'Servidor web')
      await form.getByLabel(t('transfer.form.host')).fill('127.0.0.1')
      await form.getByLabel(t('transfer.form.port')).fill(String(sftp.port))
      await form.getByLabel(t('transfer.form.username')).fill('deploy')
      await form.getByLabel(t('transfer.form.password')).fill('senha-de-exemplo')
      await form.getByLabel(t('transfer.form.remoteDirectory')).fill('/www')
      await pause()
      await shot(page, ctx.img('feat-tr-01'), page.getByRole('dialog'))
      await form.getByRole('button', { name: t('common.save') }).click()
      const row = page.getByTestId('transfer-connection').filter({ hasText: 'Servidor web' })
      await row.getByRole('button', { name: t('transfer.action.connect') }).click()
      await row.getByRole('button', { name: t('transfer.action.disconnect') }).waitFor()
      await pause()
      await page.keyboard.press('Escape')
      const panel = page.getByTestId('transfer-panel')
      await pause()
      await ctx.say(2)
      await panel.getByRole('option', { name: /index\.html/ }).dblclick()
      await page.getByTestId('status-transfer').waitFor()
      await pause(1500)
      await page.locator('.monaco-editor .view-lines').click()
      await page.keyboard.press('Control+End')
      await typeSlow(page, '<!-- v2 -->')
      await pause(1500)
      await ctx.say(3)
      await menuPath(ctx, MENU.tools, [t('menu.tools.transfer'), t('menu.transfer.manager')])
      const manager = page.getByTestId('transfer-manager')
      await manager.getByTestId('transfer-local').getByRole('option').first().waitFor()
      await pause()
      await manager.getByTestId('transfer-local').getByRole('option', { name: 'notes.txt' }).click()
      await pause(600)
      await manager.getByRole('button', { name: t('transfer.manager.send'), exact: true }).click()
      await manager.getByTestId('transfer-task').filter({ hasText: 'notes.txt' }).and(page.locator('[data-status=completed]')).first().waitFor()
      await pause(3000)
    } finally {
      await sftp.close()
    }
  },

  async large(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFile(ctx, BIG_LOG)
    await page.getByTestId('large-editor').locator('.view-lines').filter({ hasText: 'request 0 completed' }).waitFor()
    await page.getByTestId('status-large').filter({ hasText: '1000001' }).waitFor({ timeout: 120_000 })
    await pause(1500)
    await shot(page, ctx.img('feat-large-01'))
    await page.getByTestId('large-editor').locator('.view-lines').click()
    await ctx.say(1)
    await page.keyboard.press('Control+G')
    await page.getByTestId('large-goto').getByRole('textbox').click()
    await typeSlow(page, '750000', 120)
    await pause(600)
    await shot(page, ctx.img('feat-large-02'))
    await page.keyboard.press('Enter')
    await page.getByTestId('large-editor').locator('.view-lines').filter({ hasText: 'request 749999 completed' }).waitFor()
    await pause(1500)
    await page.getByTestId('large-editor').locator('.view-lines').click()
    await ctx.say(2)
    await page.keyboard.press('Control+F')
    await page.getByRole('textbox', { name: t('large.find.find') }).click()
    await typeSlow(page, 'ERROR', 120)
    await page.keyboard.press('Enter')
    await page.getByTestId('large-editor').locator('.view-lines').filter({ hasText: 'ERROR' }).waitFor()
    await pause(1500)
    await shot(page, ctx.img('feat-large-03'))
    await page.keyboard.press('Enter')
    await pause(1500)
    await page.keyboard.press('Enter')
    await pause(2000)
  },

  async data(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'data', 'orders.json'))
    await page.getByRole('tree').last().waitFor()
    await pause(1500)
    await page.getByRole('tree').last().getByText('customer').first().click().catch(() => undefined)
    await pause(1500)
    await ctx.say(1)
    await openFile(ctx, join(ctx.folder, 'data', 'sales.csv'))
    await pause(1200)
    await menuPath(ctx, MENU.tools, [t('menu.tools.tabular'), t('menu.csv.query')])
    await ctx.say(2)
    await page.getByTestId('csv-query').locator('textarea').click()
    await page.keyboard.press('Control+A')
    await typeSlow(page, 'SELECT region, SUM(amount) AS total FROM data GROUP BY region ORDER BY total DESC', 25)
    await pause(500)
    await page.getByTestId('csv-query').getByRole('button', { name: t('common.run'), exact: true }).click()
    await page.getByTestId('csv-query-result').waitFor()
    await pause(3500)
  },

  async search(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'notes.txt'))
    await page.keyboard.press('Control+Shift+F')
    await page.getByLabel(t('search.queryLabel')).click()
    await typeSlow(page, `${ctx.demo.term} 100[13]`)
    await pause(400)
    await page.locator('form button[type=submit]').click()
    await page.getByRole('status').filter({ hasText: /\d/ }).first().waitFor()
    await pause(2000)
    await page.keyboard.press('Control+Shift+B')
    await page.keyboard.press('Control+Shift+B')
    await page.locator('.monaco-editor .view-lines').click()
    await ctx.say(1)
    await page.keyboard.press('Control+Shift+H')
    const mr = page.getByTestId('multi-replace')
    await mr.waitFor()
    await mr.getByLabel(t('multiReplace.search', { n: 1 })).click()
    await typeSlow(page, 'Ana')
    await mr.getByLabel(t('multiReplace.replace', { n: 1 })).click()
    await typeSlow(page, 'Ana Souza')
    await pause(1200)
    await shot(page, ctx.img('feat-search-02'), page.getByRole('dialog'))
    await page.keyboard.press('Escape')
    await openFile(ctx, join(ctx.folder, 'src', 'orders.ts'))
    await page.locator('.monaco-editor .view-lines').click()
    await ctx.say(2)
    await page.keyboard.press('Control+T')
    await page.getByTestId('symbols-dialog').waitFor()
    await pause(400)
    await typeSlow(page, 'total', 90)
    await pause(1200)
    await shot(page, ctx.img('feat-search-03'), page.getByRole('dialog'))
    await page.keyboard.press('Enter')
    await pause(2000)
  },

  async compare(ctx) {
    const { page, t } = ctx
    const dir = join(ctx.work, 'comparar')
    await ctx.say(0)
    await page.keyboard.press('Control+Alt+C')
    await page.getByTestId('compare-dialog').waitFor()
    await stubOpen(ctx.app, [join(dir, 'config-1.ini'), join(dir, 'config-2.ini')])
    await pause()
    await page.getByRole('button', { name: t('compare.openFile') }).first().click()
    await page.getByTestId('compare-summary').filter({ hasText: /\d/ }).waitFor()
    await pause(2500)
    await page.keyboard.press('Alt+F5')
    await pause(1200)
    await ctx.say(1)
    await page.getByTestId('compare-dialog').getByLabel(t('compare.inline')).check()
    await pause(2000)
    await shot(page, ctx.img('feat-compare-02'), page.getByRole('dialog'))
    await page.keyboard.press('Escape')
    await pause()
    await ctx.say(2)
    await openFile(ctx, join(dir, 'config-1.ini'))
    await page.locator('.monaco-editor .view-lines').click()
    await page.keyboard.press('Control+End')
    await typeSlow(page, 'language = pt-BR\n')
    await pause()
    await page.locator('nav button').nth(MENU.view).click()
    const cmpItem = page.getByRole('menuitem', { name: t('menu.view.compare'), exact: true })
    await cmpItem.hover()
    await cmpItem.focus()
    await page.keyboard.press('ArrowRight')
    await pause(500)
    await page.getByRole('menu', { name: t('menu.view.compare') }).getByRole('menuitem', { name: t('menu.compare.withSaved') }).click()
    await page.getByTestId('compare-summary').filter({ hasText: /\d/ }).waitFor()
    await pause(2000)
    await shot(page, ctx.img('feat-compare-03'), page.getByRole('dialog'))
    await pause(1500)
  },

  async html(ctx) {
    const { page } = ctx
    const file = join(ctx.work, 'pagina', 'index.html')
    await ctx.say(0)
    await openFile(ctx, file)
    await pause()
    await page.keyboard.press('Control+Shift+V')
    await ctx.say(1)
    await page.getByTestId('html-preview').locator('iframe').waitFor()
    await pause(2000)
    await page.locator('.monaco-editor .view-lines').click()
    await page.keyboard.press('Control+Home')
    for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowDown')
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await ctx.say(2)
    await typeSlow(page, '<li>CSV</li>')
    await page.keyboard.press('Enter')
    await typeSlow(page, '<li>Ollama</li>')
    await pause(2500)
    await shot(page, ctx.img('feat-html-02'))
    await page.getByTestId('html-preview').locator(`button[title="${ctx.t('menu.view.htmlSplit')}"]`).click()
    await pause(2500)
    await shot(page, ctx.img('feat-html-03'))
    await pause(1500)
  },

  async productivity(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFile(ctx, join(ctx.folder, 'names.txt'))
    await page.locator('.monaco-editor .view-lines').click()
    await page.keyboard.press('Control+Home')
    // Macro: "- " no começo e ";" no fim da linha, depois desce.
    await page.keyboard.press('Control+Shift+R')
    await pause(400)
    await page.keyboard.press('Home')
    await typeSlow(page, '- ', 120)
    await page.keyboard.press('End')
    await typeSlow(page, ';', 120)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Control+Shift+R')
    await pause(800)
    await ctx.say(1)
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Control+Shift+M')
      await pause(700)
    }
    await pause(1200)
    await ctx.say(2)
    // Edição por coluna: Alt+Shift e setas.
    await page.keyboard.press('Control+Home')
    await page.keyboard.press('End')
    await page.keyboard.press('Alt+Shift+ArrowDown')
    await page.keyboard.press('Alt+Shift+ArrowDown')
    await page.keyboard.press('Alt+Shift+ArrowDown')
    await pause(500)
    await page.keyboard.press('Backspace')
    await typeSlow(page, ' OK', 150)
    await page.keyboard.press('Escape')
    await pause(1500)
    await shot(page, ctx.img('feat-prod-01'))
    await ctx.say(3)
    await page.keyboard.press('Control+Alt+H')
    await pause(2500)
    await shot(page, ctx.img('feat-prod-02'))
    await page.keyboard.press('Control+Alt+H')
    await pause(800)
    await page.locator('nav button').nth(MENU.encoding).click()
    await pause(2000)
    await page.keyboard.press('Escape')
    await pause(500)
    void t
  },

  async terminal(ctx) {
    const { page } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await page.keyboard.press('Control+Shift+Y')
    await page.locator('.xterm-rows').first().waitFor()
    await pause(3000)
    await page.locator('.xterm-helper-textarea').first().focus()
    await typeSlow(page, `cd '${ctx.folder}'\r`, 30)
    await pause(1500)
    await ctx.say(1)
    await typeSlow(page, 'git status --short\r', 70)
    await pause(2000)
    await typeSlow(page, 'node -e "console.log(\'Node \' + process.version)"\r', 40)
    await pause(2500)
    await ctx.say(2)
    await typeSlow(page, `Select-String -Path notes.txt -Pattern '${ctx.demo.term}' | Measure-Object\r`, 40)
    await pause(3500)
  },

  async languages(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'src', 'orders.ts'))
    await pause(800)
    await page.locator('nav button').nth(MENU.preferences).click()
    await pause(400)
    await page.getByRole('menuitem', { name: t('menu.prefs.language'), exact: true }).hover()
    await pause(2500)
    await page.screenshot({ path: ctx.img('feat-lang-01') })
    await ctx.say(1)
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.prefs.installLanguage'), exact: true }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByTestId('language-available').first().waitFor()
    await pause(1500)
    await page.screenshot({ path: ctx.img('feat-lang-02') })
    await dialog.getByTestId('language-available').last().scrollIntoViewIfNeeded()
    await pause(1500)
    await ctx.say(2)
    const install = async (code: string): Promise<void> => {
      const row = dialog.getByTestId('language-available').filter({ hasText: `(${code})` })
      await row.scrollIntoViewIfNeeded()
      await row.getByRole('button').click()
      await dialog.getByTestId('language-installed').filter({ hasText: `(${code})` }).waitFor({ timeout: 60_000 })
      await pause(800)
      await page.keyboard.press('Escape')
      await pause(2200)
    }
    await install('ja-JP')
    await page.screenshot({ path: ctx.img('feat-lang-03') })
    await ctx.say(3)
    for (const code of ['ru-RU', 'hi-IN']) {
      await reopenLanguages(page)
      await install(code)
    }
    await page.screenshot({ path: ctx.img('feat-lang-04') })
    await pause(1500)
  },

  async detach(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'src', 'orders.ts'))
    await openFile(ctx, join(ctx.folder, ctx.demo.mdName))
    await pause(1200)
    await page.getByRole('tab', { name: /orders\.ts/ }).first().click({ button: 'right' })
    await pause(900)
    await page.getByRole('menuitem', { name: t('detach.toWindow'), exact: true }).hover()
    await pause(1200)
    await page.getByRole('menuitem', { name: t('detach.toWindow'), exact: true }).click()
    await pause(3000)
    await page.bringToFront()
    await pause(2500)
  },

  async yourway(ctx) {
    const { page, t } = ctx
    await ctx.say(0)
    await openFolder(ctx)
    await openFile(ctx, join(ctx.folder, 'src', 'orders.ts'))
    await pause()
    await ctx.say(1)
    await menuPath(ctx, MENU.preferences, [t('menu.view.toggleTheme')])
    await pause(2000)
    await ctx.say(2)
    await menuPath(ctx, MENU.view, [t('menu.view.topBar'), t('menu.view.topBarSimple')])
    await pause(2000)
    await menuPath(ctx, MENU.view, [t('menu.view.topBar'), t('menu.view.topBarRibbon')])
    await pause(1500)
    await menuPath(ctx, MENU.preferences, [t('menu.view.toggleTheme')])
    await pause(1500)
    await page.locator('nav button').nth(MENU.preferences).click()
    await ctx.say(3)
    await page.getByRole('menuitem', { name: t('menu.prefs.language'), exact: true }).hover()
    await pause(2000)
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await menuPath(ctx, MENU.preferences, [t('menu.prefs.keymap')])
    await page.getByRole('dialog').waitFor()
    await pause(2500)
    await page.keyboard.press('Escape')
    await pause(800)
  }
}

/** Reabre a janela de idiomas pelo menu, já num idioma de pacote (sem depender do texto do menu). */
async function reopenLanguages(page: Page): Promise<void> {
  await page.locator('nav button').nth(MENU.preferences).click()
  await pause(400)
  const items = page.getByRole('menu').first().getByRole('menuitem')
  // "Idioma do Meu Editor de Arquivos" é o submenu com os idiomas; o último item dele é "Instalar um novo idioma...".
  const n = await items.count()
  for (let i = 0; i < n; i++) {
    const item = items.nth(i)
    if ((await item.getAttribute('aria-haspopup')) !== 'menu') continue
    await item.hover()
    await pause(400)
    const sub = page.getByRole('menu').nth(1).getByRole('menuitem')
    const last = sub.last()
    if ((await sub.count()) > 5 && ((await last.textContent()) ?? '').includes('...')) {
      await last.click()
      await page.getByRole('dialog').getByTestId('language-available').first().waitFor()
      await pause(1200)
      return
    }
  }
  throw new Error('submenu de idiomas não encontrado')
}

// ---------------- preparação ----------------

const BIG_LOG = join(parse(tmpdir()).root, 'Site', 'logs', 'server.log')

function ensureBigLog(): void {
  if (existsSync(BIG_LOG) && statSync(BIG_LOG).size > 60_000_000) return
  mkdirSync(join(BIG_LOG, '..'), { recursive: true })
  const lines: string[] = []
  for (let i = 0; i < 1_000_000; i++) lines.push(`2026-11-30 10:${String(Math.floor(i / 60_000) % 60).padStart(2, '0')}:${String(Math.floor(i / 1000) % 60).padStart(2, '0')} ${i % 997 === 0 ? 'ERROR' : 'INFO '} [worker-${i % 8}] request ${i} completed in ${(i * 7) % 900} ms`)
  writeFileSync(BIG_LOG, lines.join('\n') + '\n')
}

function prepareWork(locale: Locale, sampleBase: string): { work: string; folder: string } {
  const demo = DEMO[locale]
  const work = join(parse(tmpdir()).root, 'Site', 'feat', locale)
  rmSync(work, { recursive: true, force: true })
  const folder = join(work, demo.folder)
  for (const d of ['src', 'scripts', 'db', 'api', 'data']) mkdirSync(join(folder, d), { recursive: true })
  writeFileSync(join(folder, demo.mdName), demo.md)
  writeFileSync(join(folder, 'notes.txt'), demo.notes)
  writeFileSync(join(folder, 'names.txt'), demo.macroList)
  writeFileSync(join(folder, 'src', 'orders.ts'), TS)
  writeFileSync(join(folder, 'scripts', 'orders.py'), PY)
  writeFileSync(join(folder, 'db', 'report.sql'), SQL)
  writeFileSync(join(folder, 'data', 'orders.json'), JSON.stringify({ store: 'Loja', orders: ORDERS }, null, 2))
  writeFileSync(join(folder, 'data', 'sales.csv'), 'id;region;amount\n1;Norte;1200\n2;Sul;860\n3;Norte;430\n4;Leste;990\n5;Sul;1540\n6;Oeste;300\n')
  writeFileSync(join(folder, 'api', 'orders.apireq'), apiRequest('GET /orders', `${sampleBase}/orders`))
  writeFileSync(join(folder, 'api', 'orders-tests.apireq'), apiRequest('GET /orders + tests', `${sampleBase}/orders?status=paid`, {
    tests: [
      { target: 'status', op: 'eq', expected: 200, enabled: true },
      { target: 'jsonPath', path: '$[0].customer', op: 'eq', expected: 'Ana', enabled: true },
      { target: 'time', op: 'lt', expected: 1000, enabled: true }
    ]
  }))
  // Repositório Git com um commit.
  const git = (...args: string[]): void => void execFileSync('git', ['-C', folder, ...args], { stdio: 'ignore' })
  git('init', '-b', 'main')
  git('config', 'user.name', 'Ana Souza')
  git('config', 'user.email', 'ana@example.com')
  git('config', 'core.autocrlf', 'false')
  git('add', '-A')
  git('commit', '-m', 'Primeira versão')
  // Fora da pasta: comparação, página HTML e OpenAPI.
  mkdirSync(join(work, 'comparar'), { recursive: true })
  writeFileSync(join(work, 'comparar', 'config-1.ini'), '[app]\nname = Meu Editor de Arquivos\nversion = 1.1.0\ntheme = light\nautosave = true\n\n[editor]\nfontSize = 14\ntabSize = 4\n')
  writeFileSync(join(work, 'comparar', 'config-2.ini'), '[app]\nname = Meu Editor de Arquivos\nversion = 1.2.0\ntheme = dark\nautosave = true\nlanguage = pt-BR\n\n[editor]\nfontSize = 16\ntabSize = 4\n')
  mkdirSync(join(work, 'pagina', 'css'), { recursive: true })
  writeFileSync(join(work, 'pagina', 'css', 'estilo.css'), 'body{font-family:system-ui,sans-serif;margin:24px;color:#1f2937}h1{color:#6a35f2;margin:0 0 8px}.card{border:1px solid #cbd5e1;border-radius:8px;padding:12px 16px;background:#f8fafc}li{margin:4px 0}')
  writeFileSync(join(work, 'pagina', 'index.html'), '<!doctype html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <link rel="stylesheet" href="css/estilo.css">\n</head>\n<body>\n  <h1>Meu Editor de Arquivos</h1>\n  <div class="card">\n    <ul>\n      <li>Markdown</li>\n      <li>JSON</li>\n      <li>HTML</li>\n    </ul>\n  </div>\n</body>\n</html>\n')
  writeFileSync(join(work, 'openapi.json'), JSON.stringify({
    openapi: '3.0.3', info: { title: 'Store API', version: '1.0.0' },
    paths: {
      '/orders': { get: { responses: { 200: { description: 'OK', content: { 'application/json': { example: ORDERS } } } } } },
      '/orders/{id}': { get: { parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'OK', content: { 'application/json': { example: ORDERS[0] } } } } } }
    }
  }, null, 2))
  return { work, folder }
}

async function runScene(locale: Locale, name: string, video: boolean, sampleBase: string): Promise<void> {
  const { work, folder } = prepareWork(locale, sampleBase)
  const userData = join(work, 'dados')
  const ollama = await startFakeOllama(DEMO[locale].answer)
  const langs = await startLangServer()
  mkdirSync(userData, { recursive: true })
  writeFileSync(join(userData, 'ai-settings.json'), JSON.stringify({ host: `http://127.0.0.1:${ollama.port}`, model: 'llama3.2:3b', temperature: 0.7, allowRemote: false }))
  const app = await electron.launch({
    args: [resolve('out/main/index.js'), `--user-data-dir=${userData}`, `--lang=${SYSTEM[locale]}`],
    colorScheme: 'light',
    env: { ...process.env, MEA_TEST_LANGUAGES_URL: `http://127.0.0.1:${langs.port}` }
  })
  const page = await app.firstWindow()
  await app.evaluate(({ BrowserWindow }, [w, h]) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.unmaximize()
    if (w === 1280 && h === 720) win.setContentSize(w, h)
    else win.setSize(w, h)
    win.center()
  }, TRAILER ? [1280, 720] : [W, H])
  await page.waitForSelector('[role=tab]')
  await sleep(800)
  const ctx: Ctx = {
    locale, demo: DEMO[locale], app, page, work, folder,
    t: (k, p) => translate(locale, k, p),
    img: (n) => (TRAILER ? join(TRAILER_DIR, 'shots', locale, `${n}.png`) : join(SHOTS, locale, `${n}.png`)),
    say: async () => undefined
  }
  const tmpOut = join(work, `${name}.webm`)
  const narr = video ? narrationFor(locale, name) : []
  const rec = video ? await startRecorder(page, tmpOut) : null
  const cues: { at: number; wav: string; text: string; seconds: number }[] = []
  let busyUntil = 0
  ctx.say = async (i) => {
    if (!rec || !narr[i]) return
    while (rec.seconds() < busyUntil + 0.35) await sleep(50)
    const at = rec.seconds()
    cues.push({ at, ...narr[i] })
    busyUntil = at + narr[i].seconds
  }
  await sleep(600)
  let ok = true
  try {
    await SCENES[name](ctx)
    if (rec) while (rec.seconds() < busyUntil + 1.2) await sleep(50)
    if (rec && cues.length !== narr.length) throw new Error(`narração: ${cues.length} de ${narr.length} frases usadas`)
  } catch (err) {
    ok = false
    console.error(`   !! ${locale}/${name}:`, (err as Error).message.split('\n')[0])
    await page.screenshot({ path: join(parse(tmpdir()).root, 'Site', `erro-${locale}-${name}.png`) }).catch(() => undefined)
  }
  const total = rec ? rec.seconds() : 0
  if (rec) await rec.stop()
  await app.close()
  ollama.close()
  langs.close()
  if (rec && ok && TRAILER) {
    // Trailer: guarda o trecho sem som e os momentos da narração; scripts/compose-trailer.py monta o vídeo final.
    mkdirSync(join(TRAILER_DIR, 'parts', locale), { recursive: true })
    copyFileSync(tmpOut, join(TRAILER_DIR, 'parts', locale, `${name}.webm`))
    writeFileSync(join(TRAILER_DIR, 'parts', locale, `${name}.json`), JSON.stringify({ total, cues }, null, 2))
    console.log('   ', `trailer/${name}`, `${total.toFixed(0)} s`)
    return
  }
  if (rec && ok) {
    if (total > MAX_SECONDS) console.error(`   !! ${locale}/${name}: ${total.toFixed(0)} s (máximo ${MAX_SECONDS})`)
    const outBase = join(VIDEOS, locale, name)
    mkdirSync(join(outBase, '..'), { recursive: true })
    try {
      muxNarration(tmpOut, cues, join(work, `${name}-final`))
    } catch (err) {
      console.error(`   !! ${locale}/${name}: ffmpeg`, (err as Error).message.split('\n')[0])
      return
    }
    for (const ext of ['webm', 'mp4', 'vtt']) copyFileSync(join(work, `${name}-final.${ext}`), `${outBase}.${ext}`)
    console.log('   ', `video/${locale}/${name}`, `${total.toFixed(0)} s`, `webm ${(statSync(outBase + '.webm').size / 1048576).toFixed(1)} MB`, `mp4 ${(statSync(outBase + '.mp4').size / 1048576).toFixed(1)} MB`)
  }
}

const args = process.argv.slice(2)
const locales = (args.filter((a) => !a.startsWith('--')) as Locale[])
const wanted = locales.length ? locales : (Object.keys(SYSTEM) as Locale[])
const sceneArg = args.find((a) => a.startsWith('--scene='))
const scenes = sceneArg ? sceneArg.slice(8).split(',') : Object.keys(SCENES)
const video = !args.includes('--no-video')

const sample = await startSampleApi()
if (scenes.includes('large')) ensureBigLog()
for (const locale of wanted) {
  console.log(`\n== ${locale} ==`)
  for (const name of scenes) {
    console.log(`  ${name}`)
    await runScene(locale, name, video, sample.base)
  }
}
sample.close()
if (VOICES.size) console.log('\nVozes usadas:', [...VOICES].map(([l, v]) => `${l}: ${v}`).join('; '))
process.exit(0)
