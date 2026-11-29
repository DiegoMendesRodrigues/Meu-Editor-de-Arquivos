// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { GITHUB_LIMITS, type GitHubPage, type GitHubRelease } from '@shared/github'
import type { GitHubClient } from './github-provider'
import { num, optStr, str } from './github-repositories'

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toRelease(raw: any): GitHubRelease {
  return {
    id: num(raw?.id),
    tagName: str(raw?.tag_name),
    name: optStr(raw?.name),
    draft: raw?.draft === true,
    prerelease: raw?.prerelease === true,
    htmlUrl: str(raw?.html_url),
    publishedAt: optStr(raw?.published_at),
    assets: (Array.isArray(raw?.assets) ? raw.assets : []).map((a: any) => ({
      id: num(a?.id),
      name: str(a?.name),
      size: num(a?.size),
      downloadCount: num(a?.download_count),
      updatedAt: str(a?.updated_at)
    }))
  }
}

const base = (owner: string, repo: string) => `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases`

export async function listReleases(client: GitHubClient, owner: string, repo: string, page: number): Promise<GitHubPage<GitHubRelease>> {
  const res = await client.request<any[]>(base(owner, repo), { query: { per_page: GITHUB_LIMITS.perPage, page } })
  return { items: (Array.isArray(res.data) ? res.data : []).map(toRelease), hasMore: res.hasMore }
}

export async function releaseByTag(client: GitHubClient, owner: string, repo: string, tag: string): Promise<GitHubRelease> {
  return toRelease((await client.request<any>(`${base(owner, repo)}/tags/${encodeURIComponent(tag)}`)).data)
}

export async function createRelease(
  client: GitHubClient,
  owner: string,
  repo: string,
  input: { tagName: string; name?: string; body?: string; draft: boolean; prerelease: boolean; target?: string }
): Promise<GitHubRelease> {
  const res = await client.request<any>(base(owner, repo), {
    method: 'POST',
    json: {
      tag_name: input.tagName,
      name: input.name || input.tagName,
      body: input.body ?? '',
      draft: input.draft,
      prerelease: input.prerelease,
      ...(input.target ? { target_commitish: input.target } : {})
    }
  })
  return toRelease(res.data)
}

export async function deleteRelease(client: GitHubClient, owner: string, repo: string, id: number): Promise<void> {
  await client.request(`${base(owner, repo)}/${id}`, { method: 'DELETE' })
}

/** Conteúdo pequeno de um asset (o arquivo de checksums), pela API (Accept: octet-stream não é usado aqui). */
export async function releaseAssetText(client: GitHubClient, owner: string, repo: string, assetId: number): Promise<string> {
  const res = await client.request<unknown>(`${base(owner, repo)}/assets/${assetId}`, { raw: true })
  return typeof res.data === 'string' ? res.data : ''
}
