// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Endereços do GitHub e configuração da integração (Client ID do GitHub App em userData/github-settings.json).
 * No app empacotado os endereços são sempre os oficiais; só em desenvolvimento a variável MEA_TEST_GITHUB_URL
 * (loopback) troca github.com e api.github.com por um servidor de teste.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { renameWithRetry } from '../../fsRetry'
import { join } from 'node:path'
import { clientIdSchema, type GitHubSettings } from '@shared/github'

export const TEST_URL_ENV = 'MEA_TEST_GITHUB_URL'
const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]'])

/** Client ID padrão do GitHub App do projeto (o usuário pode informar outro; campo vazio volta a este). */
export const DEFAULT_CLIENT_ID = 'Iv23liHb10YpTbcHM0LX'

export interface GitHubEndpoints {
  /** Login e Device Flow (github.com). */
  web: string
  /** API REST (api.github.com). */
  api: string
  /** Host dos remotos Git que recebem o token. */
  gitHost: string
  test: boolean
}

const OFFICIAL: GitHubEndpoints = { web: 'https://github.com', api: 'https://api.github.com', gitHost: 'github.com', test: false }

export function resolveEndpoints(isPackaged: boolean, env: NodeJS.ProcessEnv): GitHubEndpoints {
  const override = env[TEST_URL_ENV]
  if (isPackaged || !override) return OFFICIAL
  try {
    const url = new URL(override)
    if (!LOOPBACK.has(url.hostname) || (url.protocol !== 'http:' && url.protocol !== 'https:')) return OFFICIAL
    const base = url.origin
    return { web: base, api: `${base}/api`, gitHost: url.host, test: true }
  } catch {
    return OFFICIAL
  }
}

let settings: GitHubSettings = { clientId: DEFAULT_CLIENT_ID }
let settingsFile = ''

export async function loadGitHubSettings(userData: string): Promise<void> {
  settingsFile = join(userData, 'github-settings.json')
  try {
    const raw = JSON.parse(await readFile(settingsFile, 'utf8')) as Partial<GitHubSettings>
    const id = clientIdSchema.safeParse(raw.clientId)
    settings = { clientId: id.success && id.data ? id.data : DEFAULT_CLIENT_ID }
  } catch {
    settings = { clientId: DEFAULT_CLIENT_ID }
  }
}

export const getGitHubSettings = (): GitHubSettings => ({ ...settings })

export async function setGitHubSettings(next: GitHubSettings): Promise<void> {
  settings = { clientId: clientIdSchema.parse(next.clientId) || DEFAULT_CLIENT_ID }
  if (!settingsFile) return
  const tmp = `${settingsFile}.tmp`
  await writeFile(tmp, JSON.stringify(settings, null, 2), 'utf8')
  await renameWithRetry(tmp, settingsFile)
}
