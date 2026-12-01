// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Argumentos da linha de comando (sintaxe no estilo do Notepad++):
 *   'Meu Editor de Arquivos.exe' [-help] [-multiInst] [-nLinha] [-cColuna] [-pPosição] [-alwaysOnTop] [-quickPrint] [-openFolder] caminho
 * Nomes sem diferença de maiúsculas; números inválidos e opções desconhecidas são ignorados; as opções do
 * Electron/Chromium (`--x`, `--x=y`, `--`) também.
 */
import { z } from 'zod'

export interface CliOptions {
  help: boolean
  multiInst: boolean
  alwaysOnTop: boolean
  quickPrint: boolean
  openFolder: boolean
  /** Linha (base 1). */
  line?: number
  /** Coluna (base 1). */
  column?: number
  /** Posição em caracteres (base 0); vale quando não há linha. */
  position?: number
  /** Caminhos como vieram (relativos ao diretório de trabalho de quem chamou). */
  paths: string[]
}

const MAX_PATHS = 100
const MAX_NUMBER = 2_000_000_000

const FLAGS: Record<string, keyof Pick<CliOptions, 'help' | 'multiInst' | 'alwaysOnTop' | 'quickPrint' | 'openFolder'>> = {
  '-help': 'help',
  '-multiinst': 'multiInst',
  '-alwaysontop': 'alwaysOnTop',
  '-quickprint': 'quickPrint',
  '-openfolder': 'openFolder'
}

function number(raw: string, min: number): number | undefined {
  if (!/^\d{1,10}$/.test(raw)) return undefined
  const n = Number(raw)
  return n >= min && n <= MAX_NUMBER ? n : undefined
}

/** Lê os argumentos depois do executável (e, sem pacote, do script do aplicativo). */
export function parseCliArgs(argv: readonly string[], defaultApp: boolean): CliOptions {
  const out: CliOptions = { help: false, multiInst: false, alwaysOnTop: false, quickPrint: false, openFolder: false, paths: [] }
  for (const arg of argv.slice(defaultApp ? 2 : 1)) {
    if (typeof arg !== 'string' || !arg || arg.includes('\0') || arg.length >= 4096) continue
    if (arg.startsWith('--')) continue // Electron/Chromium
    if (arg.startsWith('-')) {
      const flag = FLAGS[arg.toLowerCase()]
      if (flag) {
        out[flag] = true
        continue
      }
      const m = /^-([ncp])(.*)$/i.exec(arg)
      if (!m) continue
      const kind = m[1]!.toLowerCase()
      const value = number(m[2]!, kind === 'p' ? 0 : 1)
      if (value === undefined) continue
      if (kind === 'n') out.line = value
      else if (kind === 'c') out.column = value
      else out.position = value
      continue
    }
    if (out.paths.length < MAX_PATHS) out.paths.push(arg)
  }
  return out
}

/** O que a segunda instância manda para a primeira (`additionalData` do single-instance lock). */
export const cliForwardSchema = z.object({
  cwd: z.string().max(4096),
  cli: z.object({
    help: z.boolean(),
    multiInst: z.boolean(),
    alwaysOnTop: z.boolean(),
    quickPrint: z.boolean(),
    openFolder: z.boolean(),
    line: z.number().int().min(1).max(MAX_NUMBER).optional(),
    column: z.number().int().min(1).max(MAX_NUMBER).optional(),
    position: z.number().int().min(0).max(MAX_NUMBER).optional(),
    paths: z.array(z.string().min(1).max(4095)).max(MAX_PATHS)
  })
})

/** Pedido entregue ao Renderer: arquivos já autorizados, pasta a abrir e onde posicionar o cursor. */
export interface LaunchRequest {
  paths: string[]
  folder?: { path: string; name: string }
  line?: number
  column?: number
  position?: number
  quickPrint: boolean
}

/** Linha e coluna (base 1) de uma posição em caracteres (base 0); fora do texto, vai para o fim. */
export function offsetToLineColumn(text: string, offset: number): { line: number; column: number } {
  const end = Math.max(0, Math.min(offset, text.length))
  let line = 1
  let lineStart = 0
  for (let i = 0; i < end; i++) {
    if (text.charCodeAt(i) === 10) {
      line++
      lineStart = i + 1
    }
  }
  return { line, column: end - lineStart + 1 }
}
