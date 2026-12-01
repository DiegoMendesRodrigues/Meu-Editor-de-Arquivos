// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Arquivos recebidos na linha de comando (associação de extensões, "Abrir com", arrastar para o atalho):
 * na abertura e de uma segunda instância (`second-instance`). Cada arquivo existente fica autorizado como um
 * escolhido no diálogo e é entregue ao Renderer, que o abre pelo caminho.
 */
import { stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { type BrowserWindow } from 'electron'
import { LaunchChannels } from '@shared/fileAssocChannels'
import { authorizeFile } from './ipc/access'
import { handle } from './ipc/secure'

const MAX_FILES = 100

/**
 * Candidatos a arquivo nos argumentos: depois do executável (e, sem pacote, do script do aplicativo),
 * sem opções (`-x`, `--x`), sem NUL e com tamanho razoável.
 */
export function argvCandidates(argv: readonly string[], defaultApp: boolean): string[] {
  return argv
    .slice(defaultApp ? 2 : 1)
    .filter((a) => a && !a.startsWith('-') && a.length < 4096 && !a.includes('\0'))
    .slice(0, MAX_FILES)
}

async function existingFiles(argv: readonly string[], cwd: string): Promise<string[]> {
  const out: string[] = []
  for (const arg of argvCandidates(argv, !!process.defaultApp)) {
    const path = resolve(cwd, arg)
    if (process.platform === 'win32' && /^[a-z]:.*:/i.test(path)) continue // fluxos alternativos
    try {
      if ((await stat(path)).isFile()) out.push(path)
    } catch {
      /* não existe */
    }
  }
  return out
}

let queue: string[] = []
let rendererReady = false

/** Arquivos da abertura (antes da janela). */
export async function collectLaunchFiles(): Promise<void> {
  const files = await existingFiles(process.argv, process.cwd())
  files.forEach(authorizeFile)
  queue.push(...files)
}

/** Segunda instância: entrega à janela principal (ou guarda até o Renderer pedir). */
export async function receiveSecondInstance(argv: string[], cwd: string, win: BrowserWindow | null): Promise<void> {
  const files = await existingFiles(argv, cwd)
  if (!files.length) return
  files.forEach(authorizeFile)
  if (win && rendererReady && !win.isDestroyed()) win.webContents.send(LaunchChannels.files, files)
  else queue.push(...files)
}

export function registerLaunchHandlers(): void {
  handle(LaunchChannels.take, () => {
    rendererReady = true
    const files = queue
    queue = []
    return files
  })
}
