// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Leitura da saída do Git em formatos estáveis (porcelain v2, -z e campos separados por \x1f/\x1e). */
import { GIT_LIMITS, redactUrl, type GitBranch, type GitCommitSummary, type GitFileChange, type GitFileStatus, type GitRemote, type GitStash, type GitTag } from '@shared/git'

export interface ParsedStatus {
  branch: string | null
  detachedAt: string | null
  upstream: string | null
  ahead: number
  behind: number
  isEmpty: boolean
  changes: GitFileChange[]
  truncated: boolean
}

const CODE: Record<string, GitFileStatus> = { M: 'modified', A: 'added', D: 'deleted', R: 'renamed', C: 'copied', T: 'typechange', U: 'conflicted' }
const side = (c: string): GitFileStatus | null => (c === '.' ? null : (CODE[c] ?? 'modified'))

/** `git status --porcelain=v2 --branch -z --untracked-files=all` */
export function parseStatus(raw: string): ParsedStatus {
  const result: ParsedStatus = { branch: null, detachedAt: null, upstream: null, ahead: 0, behind: 0, isEmpty: false, changes: [], truncated: false }
  const fields = raw.split('\0')
  for (let i = 0; i < fields.length; i++) {
    const line = fields[i]!
    if (!line) continue
    if (line.startsWith('# ')) {
      const [, key, ...rest] = line.split(' ')
      const value = rest.join(' ')
      if (key === 'branch.oid') {
        if (value === '(initial)') result.isEmpty = true
        else result.detachedAt = value.slice(0, 7)
      } else if (key === 'branch.head') {
        if (value !== '(detached)') result.branch = value
      } else if (key === 'branch.upstream') result.upstream = value
      else if (key === 'branch.ab') {
        const m = /^\+(\d+) -(\d+)$/.exec(value)
        if (m) {
          result.ahead = Number(m[1])
          result.behind = Number(m[2])
        }
      }
      continue
    }
    if (result.changes.length >= GIT_LIMITS.changes) {
      result.truncated = true
      continue
    }
    const kind = line[0]
    if (kind === '?') {
      result.changes.push({ path: line.slice(2), index: null, worktree: 'untracked', staged: false, unstaged: true, untracked: true, conflicted: false })
    } else if (kind === '1' || kind === '2') {
      // 1 XY sub mH mI mW hH hI path   |   2 XY sub mH mI mW hH hI Xscore path \0 origPath
      const parts = line.split(' ')
      const xy = parts[1]!
      const path = parts.slice(kind === '1' ? 8 : 9).join(' ')
      const change: GitFileChange = {
        path,
        index: side(xy[0]!),
        worktree: side(xy[1]!),
        staged: xy[0] !== '.',
        unstaged: xy[1] !== '.',
        untracked: false,
        conflicted: false
      }
      if (kind === '2') change.oldPath = fields[++i]
      result.changes.push(change)
    } else if (kind === 'u') {
      // u XY sub m1 m2 m3 mW h1 h2 h3 path
      const parts = line.split(' ')
      result.changes.push({ path: parts.slice(10).join(' '), index: 'conflicted', worktree: 'conflicted', staged: false, unstaged: true, untracked: false, conflicted: true })
    }
  }
  if (result.branch && result.detachedAt) result.detachedAt = null
  return result
}

export const LOG_FORMAT = '%H%x1f%h%x1f%an%x1f%ae%x1f%aI%x1f%s%x1f%D%x1e'

export function parseLog(raw: string): GitCommitSummary[] {
  return raw
    .split('\x1e')
    .map((r) => r.replace(/^\n/, ''))
    .filter(Boolean)
    .map((record) => {
      const [hash = '', shortHash = '', authorName = '', authorEmail = '', date = '', subject = '', refs = ''] = record.split('\x1f')
      return { hash, shortHash, authorName, authorEmail, date, subject, refs }
    })
    .filter((c) => /^[0-9a-f]{7,64}$/.test(c.hash))
}

export const BRANCH_FORMAT = '%(refname)%1f%(refname:short)%1f%(HEAD)%1f%(upstream:short)%1f%(upstream:track)'

export function parseBranches(raw: string): GitBranch[] {
  const list: GitBranch[] = []
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue
    const [refname = '', name = '', head = '', upstream = '', track = ''] = line.split('\x1f')
    const remote = refname.startsWith('refs/remotes/')
    if (remote && refname.endsWith('/HEAD')) continue
    const branch: GitBranch = { name, current: head === '*', remote }
    if (upstream) branch.upstream = upstream
    const ahead = /ahead (\d+)/.exec(track)
    const behind = /behind (\d+)/.exec(track)
    if (ahead) branch.ahead = Number(ahead[1])
    if (behind) branch.behind = Number(behind[1])
    list.push(branch)
  }
  return list
}

export function parseStashes(raw: string): GitStash[] {
  return raw
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [ref = '', message = ''] = line.split('\x1f')
      const index = Number(/^stash@\{(\d+)\}$/.exec(ref)?.[1] ?? -1)
      return { index, ref, message }
    })
    .filter((s) => s.index >= 0)
}

export function parseTags(raw: string): GitTag[] {
  return raw
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [name = '', hash = '', subject = ''] = line.split('\x1f')
      return { name, hash, subject }
    })
}

/** `git remote -v`: um remote por nome (a URL de fetch), sem credenciais. */
export function parseRemotes(raw: string): GitRemote[] {
  const map = new Map<string, string>()
  for (const line of raw.split('\n')) {
    const m = /^(\S+)\t(\S+) \((fetch|push)\)$/.exec(line.trim())
    if (m && (m[3] === 'fetch' || !map.has(m[1]!))) map.set(m[1]!, redactUrl(m[2]!))
  }
  return [...map].map(([name, url]) => ({ name, url }))
}
