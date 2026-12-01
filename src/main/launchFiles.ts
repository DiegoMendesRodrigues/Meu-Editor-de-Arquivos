// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Linha de comando (associação de extensões, "Abrir com", atalhos): na abertura e de uma segunda instância
 * (`second-instance`, com as opções já lidas pela outra instância em `additionalData`). Cada arquivo existente
 * fica autorizado como um escolhido no diálogo; `-openFolder` autoriza a pasta como "Abrir pasta". O pedido
 * (arquivos, pasta, linha/coluna/posição, impressão rápida) vai ao Renderer; "sempre no topo" e a ajuda
 * ficam aqui.
 */
import { stat } from 'node:fs/promises'
import { basename, dirname, resolve } from 'node:path'
import { dialog, type BrowserWindow } from 'electron'
import { LaunchChannels } from '@shared/fileAssocChannels'
import { cliForwardSchema, parseCliArgs, type CliOptions, type LaunchRequest } from '@shared/cliArgs'
import { authorizeFile, authorizeRoot } from './ipc/access'
import { handle } from './ipc/secure'
import { tm } from './i18n'
import { isSecondaryInstance } from './instance'

/** Usado pelo teste antigo e por quem só quer os caminhos. */
export const argvCandidates = (argv: readonly string[], defaultApp: boolean): string[] => parseCliArgs(argv, defaultApp).paths

async function kindOf(path: string): Promise<'file' | 'dir' | null> {
  try {
    const s = await stat(path)
    return s.isFile() ? 'file' : s.isDirectory() ? 'dir' : null
  } catch {
    return null
  }
}

/** Opções lidas → pedido para o Renderer, com os caminhos conferidos e autorizados. */
export async function buildLaunchRequest(cli: CliOptions, cwd: string): Promise<LaunchRequest | null> {
  const req: LaunchRequest = { paths: [], quickPrint: cli.quickPrint }
  if (cli.line !== undefined) req.line = cli.line
  if (cli.column !== undefined) req.column = cli.column
  if (cli.position !== undefined) req.position = cli.position
  for (const raw of cli.paths) {
    const path = resolve(cwd, raw)
    if (process.platform === 'win32' && /^[a-z]:.*:/i.test(path)) continue // fluxos alternativos
    const kind = await kindOf(path)
    if (cli.openFolder) {
      // O caminho é a pasta do Explorador (de um arquivo, a pasta dele); só o primeiro vale.
      if (!kind || req.folder) continue
      const folder = kind === 'dir' ? path : dirname(path)
      authorizeRoot(folder)
      req.folder = { path: folder, name: basename(folder) || folder }
      continue
    }
    if (kind === 'file') {
      authorizeFile(path)
      req.paths.push(path)
    }
  }
  return req.paths.length || req.folder ? req : null
}

let queue: LaunchRequest[] = []
let rendererReady = false

function deliver(req: LaunchRequest, win: BrowserWindow | null): void {
  if (win && rendererReady && !win.isDestroyed()) win.webContents.send(LaunchChannels.files, req)
  else queue.push(req)
}

/** Ajuda dos argumentos: caixa de diálogo nativa (app sem console); no Linux, também no stdout. */
export async function showCliHelp(win: BrowserWindow | null): Promise<void> {
  const usage = tm('cli.help.usage')
  const body = tm('cli.help.body')
  if (process.platform === 'linux') process.stdout.write(`${usage}\n\n${body}\n`)
  const options = { type: 'info' as const, title: tm('cli.help.title'), message: usage, detail: body, buttons: ['OK'] }
  await (win ? dialog.showMessageBox(win, options) : dialog.showMessageBox(options))
}

/** Abertura: o pedido fica na fila até o Renderer pedir. */
export async function collectLaunchFiles(cli: CliOptions): Promise<void> {
  const req = await buildLaunchRequest(cli, process.cwd())
  if (req) queue.push(req)
}

/** Segunda instância: usa as opções que ela mandou (conferidas) ou, sem elas, os argumentos recebidos. */
export async function receiveSecondInstance(argv: string[], cwd: string, data: unknown, win: BrowserWindow | null): Promise<void> {
  const forwarded = cliForwardSchema.safeParse(data)
  const cli = forwarded.success ? forwarded.data.cli : parseCliArgs(argv, !!process.defaultApp)
  const dir = forwarded.success ? forwarded.data.cwd : cwd
  if (cli.help) return showCliHelp(win)
  if (cli.alwaysOnTop && win && !win.isDestroyed()) win.setAlwaysOnTop(true)
  const req = await buildLaunchRequest(cli, dir)
  if (req) deliver(req, win)
}

export function registerLaunchHandlers(): void {
  handle(LaunchChannels.take, () => {
    rendererReady = true
    const requests = queue
    queue = []
    return { requests, secondary: isSecondaryInstance() }
  })
}
