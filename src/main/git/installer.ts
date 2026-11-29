// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Instalação assistida do Git. O app nunca instala sozinho nem pede elevação: devolve o comando oficial
 * do sistema, que o Renderer digita no terminal integrado SEM Enter (a pessoa revisa e confirma, e a senha
 * do sudo ou a janela do UAC aparecem para ela), ou a página oficial de download.
 */
import type { GitInstallMethod, GitInstallPlan } from '@shared/git'

export const GIT_DOWNLOAD_URL = {
  win32: 'https://git-scm.com/downloads/win',
  linux: 'https://git-scm.com/downloads/linux',
  darwin: 'https://git-scm.com/downloads/mac'
} as const

const COMMANDS: Partial<Record<GitInstallMethod, string>> = {
  winget: 'winget install --id Git.Git -e --source winget',
  apt: 'sudo apt-get install -y git',
  dnf: 'sudo dnf install -y git',
  pacman: 'sudo pacman -S --needed git',
  zypper: 'sudo zypper install -y git',
  brew: 'brew install git'
}

export function installPlan(method: GitInstallMethod, platform: NodeJS.Platform): GitInstallPlan {
  const command = COMMANDS[method]
  if (command) return { method, command }
  const key = platform === 'win32' || platform === 'darwin' ? platform : 'linux'
  return { method: 'download', url: GIT_DOWNLOAD_URL[key] }
}
