// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { GITHUB_LIMITS, type GitHubPage, type GitHubPullRequest } from '@shared/github'
import type { GitHubClient } from './github-provider'
import { num, str } from './github-repositories'

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toPull(raw: any): GitHubPullRequest {
  return {
    number: num(raw?.number),
    title: str(raw?.title),
    state: raw?.state === 'closed' ? 'closed' : 'open',
    draft: raw?.draft === true,
    merged: !!raw?.merged_at,
    author: str(raw?.user?.login),
    head: str(raw?.head?.ref),
    base: str(raw?.base?.ref),
    htmlUrl: str(raw?.html_url),
    createdAt: str(raw?.created_at)
  }
}

const path = (owner: string, repo: string) => `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls`

export async function listPulls(client: GitHubClient, owner: string, repo: string, state: string, page: number): Promise<GitHubPage<GitHubPullRequest>> {
  const res = await client.request<any[]>(path(owner, repo), { query: { state, per_page: GITHUB_LIMITS.perPage, page } })
  return { items: (Array.isArray(res.data) ? res.data : []).map(toPull), hasMore: res.hasMore }
}

export async function createPull(
  client: GitHubClient,
  owner: string,
  repo: string,
  input: { title: string; body?: string; head: string; base: string; draft?: boolean }
): Promise<GitHubPullRequest> {
  const res = await client.request<any>(path(owner, repo), { method: 'POST', json: { title: input.title, body: input.body ?? '', head: input.head, base: input.base, draft: !!input.draft } })
  return toPull(res.data)
}
