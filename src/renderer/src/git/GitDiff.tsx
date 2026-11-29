// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Diff de um arquivo (alterações, staged) e "Comparar versões" entre dois commits/branches/tags. */
import { useEffect, useId, useState } from 'react'
import type { GitBranch, GitCommitSummary, GitTag } from '@shared/git'
import { useT } from '@/i18n'
import { useVersionControl, type GitFailure } from '@/store/versionControl'
import { fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitErrorBox } from './GitErrorBox'

/** Diff unificado com cores por linha (adições, remoções, cabeçalhos). */
export function DiffView({ text }: { text: string }) {
  const t = useT()
  if (!text) return <p className="text-zinc-500">{t('git.diff.empty')}</p>
  const lines = text.split('\n')
  return (
    <pre className="max-h-[60vh] overflow-auto rounded border border-border bg-surface font-mono text-[12px] leading-[1.45]" data-testid="git-diff">
      {lines.map((line, i) => {
        const cls = line.startsWith('+++') || line.startsWith('---') || line.startsWith('diff ') || line.startsWith('index ')
          ? 'text-zinc-500'
          : line.startsWith('@@')
            ? 'bg-blue-50 text-blue-700'
            : line.startsWith('+')
              ? 'bg-green-50 text-green-800'
              : line.startsWith('-')
                ? 'bg-red-50 text-red-800'
                : ''
        return (
          <div key={i} className={`px-2 ${cls}`}>
            {line || ' '}
          </div>
        )
      })}
    </pre>
  )
}

export function GitDiffBody() {
  const repo = useVersionControl((s) => s.repo)
  const target = useVersionControl((s) => s.diffTarget)
  const [text, setText] = useState<string | null>(null)
  const [error, setError] = useState<GitFailure | null>(null)

  useEffect(() => {
    if (!repo || !target) return
    let alive = true
    void window.api.git.diff({ path: repo.repositoryPath, ...target }).then((res) => {
      if (!alive) return
      if (res.ok) setText(res.data)
      else setError({ code: res.code, detail: res.detail })
    })
    return () => {
      alive = false
    }
  }, [repo, target])

  if (error) return <GitErrorBox error={error} />
  return text === null ? null : <DiffView text={text} />
}

/** Comparar versões: escolhe duas referências (e opcionalmente um arquivo) e mostra o diff. */
export function GitCompareBody() {
  const t = useT()
  const repo = useVersionControl((s) => s.repo)
  const preset = useVersionControl((s) => s.diffTarget)
  const [refs, setRefs] = useState<string[]>([])
  const [refA, setRefA] = useState(preset?.refA ?? '')
  const [refB, setRefB] = useState(preset?.refB ?? 'HEAD')
  const [file, setFile] = useState(preset?.file ?? '')
  const [text, setText] = useState<string | null>(null)
  const [error, setError] = useState<GitFailure | null>(null)
  const ids = { a: useId(), b: useId(), file: useId(), list: useId() }

  useEffect(() => {
    if (!repo) return
    const path = repo.repositoryPath
    void Promise.all([window.api.git.branches(path), window.api.git.tags(path), window.api.git.log({ path, limit: 50 })]).then(([b, tg, lg]) => {
      const list = [
        'HEAD',
        ...(b.ok ? b.data.map((x: GitBranch) => x.name) : []),
        ...(tg.ok ? tg.data.map((x: GitTag) => x.name) : []),
        ...(lg.ok ? lg.data.map((c: GitCommitSummary) => c.shortHash) : [])
      ]
      setRefs([...new Set(list)])
      if (!refA && lg.ok && lg.data[1]) setRefA(lg.data[1].shortHash)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo?.repositoryPath])

  const compare = async (): Promise<void> => {
    if (!repo || !refA) return
    setError(null)
    const res = await window.api.git.diff({ path: repo.repositoryPath, refA, refB: refB || undefined, file: file.trim() || undefined })
    if (res.ok) setText(res.data)
    else {
      setText(null)
      setError({ code: res.code, detail: res.detail })
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <datalist id={ids.list}>
        {refs.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>
      <div className="flex flex-wrap items-end gap-2">
        <label htmlFor={ids.a} className="flex flex-col gap-1">
          {t('git.compare.from')}
          <input id={ids.a} list={ids.list} value={refA} onChange={(e) => setRefA(e.target.value.trim())} className={`${fieldClass} w-48 font-mono`} />
        </label>
        <label htmlFor={ids.b} className="flex flex-col gap-1">
          {t('git.compare.to')}
          <input id={ids.b} list={ids.list} value={refB} onChange={(e) => setRefB(e.target.value.trim())} className={`${fieldClass} w-48 font-mono`} placeholder={t('git.compare.worktree')} />
        </label>
        <label htmlFor={ids.file} className="flex min-w-40 flex-1 flex-col gap-1">
          {t('git.compare.file')}
          <input id={ids.file} value={file} onChange={(e) => setFile(e.target.value)} className={`${fieldClass} font-mono`} placeholder={t('git.compare.allFiles')} />
        </label>
        <button type="button" className={primaryButtonClass} disabled={!refA} onClick={() => void compare()}>
          {t('git.compare.run')}
        </button>
      </div>
      {error && <GitErrorBox error={error} />}
      {text !== null && <DiffView text={text} />}
    </div>
  )
}
