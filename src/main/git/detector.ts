// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Localiza o Git do sistema: o caminho escolhido pelo usuário (Configurações Git), o PATH e os locais
 * de instalação padrão (assim um Git recém-instalado no Windows é achado sem reiniciar o app).
 * Nada fica rodando: o resultado é guardado até alguém pedir para procurar de novo.
 */
import { access, readFile, writeFile } from 'node:fs/promises'
import { renameWithRetry } from '../fsRetry'
import { basename, join } from 'node:path'
import { app } from 'electron'
import { z } from 'zod'
import type { GitInstallationStatus, GitInstallMethod, GitSettings } from '@shared/git'
import { GitError, runGit } from './run'

const settingsPath = (): string => join(app.getPath('userData'), 'git-settings.json')
let settings: GitSettings = { executablePath: '' }
let cached: GitInstallationStatus | null = null

const settingsSchema = z.object({ executablePath: z.string().max(4096).default('') })

export async function loadGitSettings(): Promise<void> {
  try {
    settings = settingsSchema.parse(JSON.parse(await readFile(settingsPath(), 'utf8')))
  } catch {
    settings = { executablePath: '' }
  }
}

export const getGitSettings = (): GitSettings => ({ ...settings })

export async function setGitSettings(next: GitSettings): Promise<void> {
  settings = settingsSchema.parse(next)
  const tmp = `${settingsPath()}.tmp`
  await writeFile(tmp, JSON.stringify(settings, null, 2), 'utf8')
  await renameWithRetry(tmp, settingsPath())
  cached = null
}

/** Nome aceito para o executável escolhido pelo usuário. */
export const isGitExecutableName = (path: string): boolean => /^git(\.exe)?$/i.test(basename(path))

function candidates(platform: NodeJS.Platform, env: NodeJS.ProcessEnv): string[] {
  const list: string[] = []
  if (settings.executablePath) list.push(settings.executablePath)
  list.push(platform === 'win32' ? 'git.exe' : 'git')
  if (platform === 'win32') {
    for (const base of [env['ProgramFiles'], env['ProgramW6432'], env['ProgramFiles(x86)'], env['LOCALAPPDATA'] && join(env['LOCALAPPDATA'], 'Programs')]) {
      if (base) list.push(join(base, 'Git', 'cmd', 'git.exe'))
    }
  } else {
    list.push('/usr/bin/git', '/usr/local/bin/git', '/opt/homebrew/bin/git')
  }
  return [...new Set(list)]
}

const exists = async (p: string): Promise<boolean> => {
  try {
    await access(p)
    return true
  } catch {
    return false
  }
}

/** Formas de instalar, na ordem recomendada para o sistema. */
export async function installMethods(platform: NodeJS.Platform): Promise<GitInstallMethod[]> {
  if (platform === 'win32') {
    const winget = process.env['LOCALAPPDATA'] && (await exists(join(process.env['LOCALAPPDATA'], 'Microsoft', 'WindowsApps', 'winget.exe')))
    return winget ? ['winget', 'download'] : ['download']
  }
  if (platform === 'darwin') return ['brew', 'download']
  const managers: [GitInstallMethod, string][] = [
    ['apt', '/usr/bin/apt-get'],
    ['dnf', '/usr/bin/dnf'],
    ['pacman', '/usr/bin/pacman'],
    ['zypper', '/usr/bin/zypper']
  ]
  const found: GitInstallMethod[] = []
  for (const [method, bin] of managers) if (await exists(bin)) found.push(method)
  return [...found, 'download']
}

export async function detectGit(force = false): Promise<GitInstallationStatus> {
  if (cached && !force) return cached
  const platform = (['win32', 'linux', 'darwin'].includes(process.platform) ? process.platform : 'linux') as GitInstallationStatus['platform']
  for (const candidate of candidates(process.platform, process.env)) {
    // Caminho absoluto que não existe: nem tenta executar.
    if (/[\\/]/.test(candidate) && !(await exists(candidate))) continue
    try {
      const { stdout } = await runGit(candidate, ['--version'], { timeout: 10_000 })
      const version = /git version (\S+)/.exec(stdout)?.[1]
      if (version) {
        cached = { installed: true, executablePath: candidate, version, platform, installMethods: [] }
        return cached
      }
    } catch (err) {
      if (!(err instanceof GitError)) throw err
    }
  }
  cached = { installed: false, platform, installMethods: await installMethods(process.platform) }
  return cached
}

/** Executável do Git, ou erro `gitMissing`. */
export async function gitExecutable(): Promise<string> {
  const status = await detectGit()
  if (!status.installed || !status.executablePath) throw new GitError('gitMissing')
  return status.executablePath
}
