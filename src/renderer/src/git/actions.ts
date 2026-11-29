// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Comandos do menu Ferramentas → Utilizar Git (e da barra lateral). */
import type { GitRepoRef, GitResponse } from '@shared/git'
import { translate } from '@shared/i18n'
import { useLocale } from '@/i18n'
import { useNotice } from '@/store/notice'
import { useSidebarLayout } from '@/store/sidebarLayout'
import { useVersionControl, type GitView } from '@/store/versionControl'
import { useWorkspace } from '@/store/workspace'
import { showSection } from '@/sidebarVisibility'

const vc = () => useVersionControl.getState()
const t = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]): string => translate(useLocale.getState().locale, key, params)

/** Mostra a área Controle de versão aberta na barra lateral. */
export function revealPanel(): void {
  showSection('git')
  const layout = useSidebarLayout.getState()
  if (layout.collapsed.includes('git')) layout.toggle('git')
  requestAnimationFrame(() => document.querySelector('[data-section="git"]')?.scrollIntoView({ block: 'nearest' }))
}

/** Sem Git instalado: abre a janela de instalação e diz que não dá para continuar. */
async function ensureGit(): Promise<boolean> {
  const installation = vc().installation ?? (await vc().detect())
  if (installation.installed) return true
  vc().show('install')
  return false
}

async function ensureRepo(): Promise<boolean> {
  if (!(await ensureGit())) return false
  if (vc().repo) return true
  revealPanel()
  useNotice.getState().show(t('git.noRepository'))
  return false
}

async function openRef(res: GitResponse<GitRepoRef | null>): Promise<void> {
  if (!res.ok) return vc().setError({ code: res.code, detail: res.detail })
  if (!res.data) return
  useWorkspace.getState().setFolder({ path: res.data.path, name: res.data.name })
  await vc().openFolder(res.data.path)
  revealPanel()
}

export async function initRepository(): Promise<void> {
  if (!(await ensureGit())) return
  const folder = useWorkspace.getState().folder
  // Pasta aberta que ainda não é repositório: inicializa nela; senão pergunta a pasta no diálogo do sistema.
  const path = folder && !vc().repo ? folder.path : undefined
  await openRef(await window.api.git.init({ path }))
}

export async function cloneRepository(): Promise<void> {
  if (await ensureGit()) vc().show('clone')
}

export async function openRepository(): Promise<void> {
  if (await ensureGit()) await openRef(await window.api.git.pickRepository())
}

export async function showChanges(): Promise<void> {
  if (await ensureRepo()) revealPanel()
}

export async function focusCommit(): Promise<void> {
  if (!(await ensureRepo())) return
  revealPanel()
  requestAnimationFrame(() => (document.querySelector('[data-testid="git-commit-message"]') as HTMLTextAreaElement | null)?.focus())
}

export async function showView(view: GitView): Promise<void> {
  if (view === 'settings' ? await ensureGit() : await ensureRepo()) vc().show(view)
}

const done = (key: Parameters<typeof t>[0]) => () => useNotice.getState().show(t(key))

export async function fetchRepo(): Promise<void> {
  if (!(await ensureRepo())) return
  if (await vc().run('fetch', (path, opId) => window.api.git.fetch({ path, opId, prune: true }))) done('git.done.fetch')()
}

export async function pullRepo(): Promise<void> {
  if (!(await ensureRepo())) return
  if (await vc().run('pull', (path, opId) => window.api.git.pull({ path, opId }))) done('git.done.pull')()
}

export async function pushRepo(): Promise<void> {
  if (!(await ensureRepo())) return
  if (await vc().run('push', (path, opId) => window.api.git.push({ path, opId }))) done('git.done.push')()
}

export async function commitNow(amend = false): Promise<boolean> {
  const message = vc().commitMessage.trim()
  if (!message) return false
  const res = await vc().run('commit', (path) => window.api.git.commit({ path, message, amend }), (data) => {
    vc().setRepo(data.state)
    vc().setCommitMessage('')
  })
  if (res) useNotice.getState().show(t('git.done.commit', { hash: res.commit.slice(0, 7) }))
  return res !== null
}

/** Liga o Git à pasta aberta e atualiza o estado depois de salvar (eventos, sem consulta periódica). */
export function startVersionControl(): () => void {
  let last: string | null = null
  const sync = (path: string | null): void => {
    if (path === last) return
    last = path
    void vc().openFolder(path)
  }
  const initial = useWorkspace.getState().folder?.path ?? null
  // Sem pasta aberta, só detecta o Git (com pasta, openFolder já detecta).
  if (!initial) void vc().detect()
  sync(initial)
  return useWorkspace.subscribe((s) => sync(s.folder?.path ?? null))
}

let refreshTimer: ReturnType<typeof setTimeout> | undefined
/** Depois de salvar um arquivo do repositório: uma única atualização (agrupa vários salvamentos seguidos). */
export function refreshAfterSave(filePath: string | null): void {
  const repo = vc().repo
  if (!repo || !filePath) return
  const norm = (p: string) => p.replace(/\\/g, '/').toLowerCase()
  if (!norm(filePath).startsWith(norm(repo.repositoryPath) + '/')) return
  clearTimeout(refreshTimer)
  refreshTimer = setTimeout(() => void vc().refresh(), 300)
}
