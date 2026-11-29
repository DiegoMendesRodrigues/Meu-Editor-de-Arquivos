// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { GITHUB_LIMITS, type GitHubIssue, type GitHubPage } from '@shared/github'
import type { GitHubClient } from './github-provider'
import { num, str } from './github-repositories'

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toIssue(raw: any): GitHubIssue {
  return {
    number: num(raw?.number),
    title: str(raw?.title),
    state: raw?.state === 'closed' ? 'closed' : 'open',
    author: str(raw?.user?.login),
    labels: (Array.isArray(raw?.labels) ? raw.labels : []).map((l: any) => (typeof l === 'string' ? l : str(l?.name))).filter(Boolean),
    comments: num(raw?.comments),
    htmlUrl: str(raw?.html_url),
    createdAt: str(raw?.created_at)
  }
}

const base = (owner: string, repo: string) => `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues`

export async function listIssues(client: GitHubClient, owner: string, repo: string, state: string, page: number): Promise<GitHubPage<GitHubIssue>> {
  const res = await client.request<any[]>(base(owner, repo), { query: { state, per_page: GITHUB_LIMITS.perPage, page } })
  // A API de issues também devolve pull requests: ficam de fora.
  const items = (Array.isArray(res.data) ? res.data : []).filter((i) => !i?.pull_request).map(toIssue)
  return { items, hasMore: res.hasMore }
}

export async function createIssue(client: GitHubClient, owner: string, repo: string, input: { title: string; body?: string }): Promise<GitHubIssue> {
  return toIssue((await client.request<any>(base(owner, repo), { method: 'POST', json: { title: input.title, body: input.body ?? '' } })).data)
}

export async function setIssueState(client: GitHubClient, owner: string, repo: string, number: number, state: 'open' | 'closed'): Promise<GitHubIssue> {
  return toIssue((await client.request<any>(`${base(owner, repo)}/${number}`, { method: 'PATCH', json: { state } })).data)
}

export async function commentIssue(client: GitHubClient, owner: string, repo: string, number: number, body: string): Promise<void> {
  await client.request(`${base(owner, repo)}/${number}/comments`, { method: 'POST', json: { body } })
}
