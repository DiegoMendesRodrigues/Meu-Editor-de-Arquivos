// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Histórico: commits em páginas; escolher um mostra o diff dele em relação ao commit anterior. */
import { useCallback, useEffect, useState } from 'react'
import type { GitCommitSummary } from '@shared/git'
import { useLocale, useT } from '@/i18n'
import { useVersionControl, type GitFailure } from '@/store/versionControl'
import { buttonClass } from '@/components/Modal'
import { DiffView } from './GitDiff'
import { GitErrorBox } from './GitErrorBox'

const PAGE = 50
/** Hash da árvore vazia (SHA-1), base do diff do primeiro commit. */
const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'

export function GitHistoryBody() {
  const t = useT()
  const locale = useLocale((s) => s.locale)
  const repo = useVersionControl((s) => s.repo)
  const [commits, setCommits] = useState<GitCommitSummary[]>([])
  const [more, setMore] = useState(false)
  const [selected, setSelected] = useState<GitCommitSummary | null>(null)
  const [diff, setDiff] = useState<string | null>(null)
  const [error, setError] = useState<GitFailure | null>(null)

  const load = useCallback(
    async (skip: number) => {
      if (!repo) return
      const res = await window.api.git.log({ path: repo.repositoryPath, limit: PAGE, skip })
      if (!res.ok) return setError({ code: res.code, detail: res.detail })
      setCommits((list) => (skip === 0 ? res.data : [...list, ...res.data]))
      setMore(res.data.length === PAGE)
    },
    [repo]
  )
  useEffect(() => void load(0), [load])

  const pick = async (c: GitCommitSummary, index: number): Promise<void> => {
    if (!repo) return
    setSelected(c)
    setDiff(null)
    // O commit mais antigo do repositório não tem pai: compara com a árvore vazia do Git.
    const parent = commits[index + 1]?.hash ?? (more ? `${c.hash}~1` : EMPTY_TREE)
    const res = await window.api.git.diff({ path: repo.repositoryPath, refA: parent, refB: c.hash })
    if (res.ok) setDiff(res.data)
    else setError({ code: res.code, detail: res.detail })
  }

  const date = (iso: string): string => {
    try {
      return new Date(iso).toLocaleString(locale)
    } catch {
      return iso
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      {error && <GitErrorBox error={error} onClose={() => setError(null)} />}
      {commits.length === 0 && !error && <p className="text-zinc-500">{t('git.history.empty')}</p>}
      <ul className="max-h-[35vh] overflow-auto rounded border border-border" data-testid="git-history">
        {commits.map((c, i) => (
          <li key={c.hash}>
            <button
              type="button"
              onClick={() => void pick(c, i)}
              className={`flex w-full items-baseline gap-2 border-b border-border px-2 py-1 text-left last:border-b-0 hover:bg-zinc-100 ${selected?.hash === c.hash ? 'bg-blue-50' : ''}`}
            >
              <span className="font-mono text-[12px] text-accent">{c.shortHash}</span>
              <span className="min-w-0 flex-1 truncate">{c.subject}</span>
              {c.refs && <span className="max-w-40 truncate rounded bg-zinc-100 px-1 text-[11px] text-zinc-600">{c.refs}</span>}
              <span className="shrink-0 text-[11px] text-zinc-500">
                {c.authorName} · {date(c.date)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void load(commits.length)}>
          {t('git.history.more')}
        </button>
      )}
      {selected && (
        <div>
          <p className="mb-1 text-[12px] text-zinc-600">
            <span className="font-mono">{selected.hash}</span> — {selected.authorName} &lt;{selected.authorEmail}&gt;
          </p>
          {diff !== null && <DiffView text={diff} />}
        </div>
      )}
    </div>
  )
}
