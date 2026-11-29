// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { GITHUB_LIMITS, type GitHubPage, type GitHubPermissions, type GitHubRepository } from '@shared/github'
import type { GitHubClient } from './github-provider'

/* eslint-disable @typescript-eslint/no-explicit-any */
export const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)
export const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
export const optStr = (v: unknown): string | null => (typeof v === 'string' ? v : null)

export function toPermissions(raw: any): GitHubPermissions {
  return { admin: raw?.admin === true, maintain: raw?.maintain === true, push: raw?.push === true, pull: raw?.pull !== false }
}

export function toRepository(raw: any): GitHubRepository {
  return {
    owner: str(raw?.owner?.login),
    name: str(raw?.name),
    fullName: str(raw?.full_name),
    private: raw?.private === true,
    description: optStr(raw?.description),
    htmlUrl: str(raw?.html_url),
    cloneUrl: str(raw?.clone_url),
    defaultBranch: str(raw?.default_branch, 'main'),
    updatedAt: str(raw?.updated_at),
    permissions: toPermissions(raw?.permissions)
  }
}

const enc = encodeURIComponent

export async function listRepositories(client: GitHubClient, page: number): Promise<GitHubPage<GitHubRepository>> {
  const res = await client.request<any[]>('/user/repos', { query: { per_page: GITHUB_LIMITS.perPage, page, sort: 'updated', affiliation: 'owner,collaborator,organization_member' } })
  return { items: (Array.isArray(res.data) ? res.data : []).map(toRepository), hasMore: res.hasMore }
}

export async function getRepository(client: GitHubClient, owner: string, repo: string): Promise<GitHubRepository> {
  return toRepository((await client.request<any>(`/repos/${enc(owner)}/${enc(repo)}`)).data)
}

export async function createRepository(client: GitHubClient, input: { name: string; description?: string; private: boolean }): Promise<GitHubRepository> {
  const res = await client.request<any>('/user/repos', {
    method: 'POST',
    json: { name: input.name, description: input.description || undefined, private: input.private, auto_init: false }
  })
  return toRepository(res.data)
}
