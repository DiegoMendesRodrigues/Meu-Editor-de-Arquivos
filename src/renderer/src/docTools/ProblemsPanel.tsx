// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Painel inferior → Problemas: os resultados da análise de código e das validações de JSON, XML e CSV, com
 * severidade, arquivo, linha, coluna e regra. Filtra por severidade e por texto; clicar leva ao local.
 */
import { useMemo } from 'react'
import { AlertCircle, AlertTriangle, Info, Trash2 } from 'lucide-react'
import { useT } from '@/i18n'
import type { MessageKey } from '@shared/i18n'
import type { ProblemSeverity } from '@shared/documentTools/types'
import { severityCounts, useProblems, type PanelProblem } from '@/store/problems'
import { fieldClass } from '@/components/Modal'

const ICONS = { error: AlertCircle, warning: AlertTriangle, info: Info } as const
const COLORS = { error: 'text-red-600', warning: 'text-amber-600', info: 'text-sky-600' } as const
const SEVERITIES: ProblemSeverity[] = ['error', 'warning', 'info']
const MAX_SHOWN = 2000

export function ProblemsPanel() {
  const t = useT()
  const { problems, filter, text, status, setFilter, setText } = useProblems()
  const counts = useMemo(() => severityCounts(problems), [problems])
  const shown = useMemo(() => {
    const q = text.trim().toLowerCase()
    return problems.filter((p) => filter[p.severity] && (!q || p.file.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.source.toLowerCase().includes(q)))
  }, [problems, filter, text])

  const open = (p: PanelProblem): void => void import('./actions').then((a) => a.openProblem(p))
  const message = (p: PanelProblem): string => p.message ?? t(`problem.${p.code}` as MessageKey, p.params)

  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="problems-panel">
      <div className="flex items-center gap-3 border-b border-border px-3 py-1 text-xs">
        {SEVERITIES.map((s) => {
          const Icon = ICONS[s]
          return (
            <label key={s} className="flex items-center gap-1">
              <input type="checkbox" checked={filter[s]} onChange={(e) => setFilter(s, e.target.checked)} />
              <Icon size={13} className={COLORS[s]} />
              {t(`problems.filter.${s}` as MessageKey, { n: counts[s] })}
            </label>
          )
        })}
        <input className={`${fieldClass} ml-2 w-56 py-0.5 text-xs`} placeholder={t('problems.search')} aria-label={t('problems.search')} value={text} onChange={(e) => setText(e.target.value)} />
        {status === 'running' && <span className="text-zinc-500">{t('problems.running')}</span>}
        <button type="button" className="ml-auto flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-zinc-200" onClick={() => void import('./actions').then((a) => a.clearProblems())}>
          <Trash2 size={13} />
          {t('menu.lint.clear')}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {shown.length === 0 ? (
          <p className="p-3 text-sm text-zinc-500">{problems.length ? t('problems.noneFiltered') : t('problems.none')}</p>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-chrome text-left text-zinc-600">
              <tr>
                <th className="w-20 px-2 py-1">{t('problems.col.severity')}</th>
                <th className="px-2 py-1">{t('problems.col.message')}</th>
                <th className="w-48 px-2 py-1">{t('problems.col.file')}</th>
                <th className="w-24 px-2 py-1">{t('problems.col.position')}</th>
                <th className="w-40 px-2 py-1">{t('problems.col.rule')}</th>
              </tr>
            </thead>
            <tbody>
              {shown.slice(0, MAX_SHOWN).map((p, i) => {
                const Icon = ICONS[p.severity]
                return (
                  <tr key={i} className="cursor-pointer hover:bg-zinc-100" onClick={() => open(p)} data-testid="problem-row">
                    <td className={`px-2 py-0.5 ${COLORS[p.severity]}`}>
                      <span className="flex items-center gap-1">
                        <Icon size={13} />
                        {t(`problems.severity.${p.severity}` as MessageKey)}
                      </span>
                    </td>
                    <td className="px-2 py-0.5">{message(p)}</td>
                    <td className="truncate px-2 py-0.5" title={p.path ?? p.file}>
                      {p.file}
                    </td>
                    <td className="px-2 py-0.5">{t('problems.position', { line: p.line, column: p.column })}</td>
                    <td className="truncate px-2 py-0.5 text-zinc-500">
                      {p.source}: {p.code}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {shown.length > MAX_SHOWN && <p className="p-2 text-xs text-zinc-500">{t('tools.moreProblems', { n: shown.length - MAX_SHOWN })}</p>}
      </div>
    </div>
  )
}
