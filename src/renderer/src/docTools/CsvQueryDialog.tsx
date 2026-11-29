// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas → Dados tabulares (CSV) → Consultar dados: o CSV do documento vira a tabela `data` e o usuário
 * consulta com SQL (só SELECT: um interpretador próprio, sem acesso a arquivos nem rede) ou monta a consulta
 * na aba visual (colunas, filtros, agrupamento, ordenação e limite). O resultado pode virar um documento CSV novo.
 * Roda na thread de ferramentas, com tempo limite.
 */
import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useT } from '@/i18n'
import type { MessageKey } from '@shared/i18n'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { useDocuments } from '@/store/documents'
import { buildVisualSql, type VisualQuery } from '@shared/documentTools/csvQuery'
import { toCsv } from '@shared/documentTools/csv'
import type { CsvQueryResult } from '@shared/documentTools/types'
import { useDocTools } from './store'
import { activeDoc, docText } from './actions'
import { runTool } from './toolsClient'

const MAX_ROWS = 10_000
const SHOWN_ROWS = 1000
const OPS: VisualQuery['filters'][number]['op'][] = ['=', '<>', '<', '<=', '>', '>=', 'CONTAINS', 'LIKE', 'NOT LIKE', 'IS NULL', 'IS NOT NULL']

export function CsvQueryDialog() {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const sql = useDocTools((s) => s.csvSql)
  const setSql = useDocTools((s) => s.setCsvSql)
  const options = useDocTools((s) => s.csvOptions)
  const [tab, setTab] = useState<'sql' | 'visual'>('sql')
  const [columns, setColumns] = useState<string[]>([])
  const [visual, setVisual] = useState<VisualQuery>({ columns: [], filters: [], groupBy: null, orderBy: null, limit: 100 })
  const [result, setResult] = useState<CsvQueryResult | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const doc = useMemo(() => activeDoc(), [])

  // Nomes das colunas (para a consulta visual).
  useEffect(() => {
    if (!doc) return
    void runTool({ op: 'csvValidate', text: docText(doc), options }).then((res) => {
      if (res.ok && res.csv) setColumns(res.csv.columns.map((c) => c.name))
    })
  }, [doc, options])

  const visualSql = buildVisualSql(visual)

  const run = async (query: string): Promise<void> => {
    if (!doc) return
    setBusy(true)
    setError('')
    const res = await runTool({ op: 'csvQuery', text: docText(doc), options, sql: query, maxRows: MAX_ROWS })
    setBusy(false)
    if (res.ok && res.query) return setResult(res.query)
    setResult(null)
    if (!res.ok) {
      const e = res.error
      setError(
        e.kind === 'sql'
          ? t(`problem.${e.code}` as MessageKey, e.params)
          : e.kind === 'timeout'
            ? t('tools.err.timeout')
            : e.kind === 'problem'
              ? t(`problem.${e.problem.code}` as MessageKey, e.problem.params)
              : t('tools.err.failed', { detail: e.kind === 'failed' ? e.detail : '' })
      )
    }
  }

  const toDocument = (): void => {
    if (!result || !doc) return
    const base = doc.name.replace(/\.[^.]*$/, '')
    useDocuments.getState().newDocumentWithContent(`${base}-${t('csvQuery.resultName')}.csv`, toCsv([result.columns, ...result.rows], options.delimiter ?? ','))
    close()
  }

  const setFilter = (i: number, patch: Partial<VisualQuery['filters'][number]>): void => setVisual({ ...visual, filters: visual.filters.map((f, j) => (j === i ? { ...f, ...patch } : f)) })

  return (
    <Modal title={t('csvQuery.title', { name: doc?.name ?? '' })} size="xl" onClose={close}>
      <div className="flex h-full min-h-0 flex-col gap-2 text-sm" data-testid="csv-query">
        <div role="tablist" className="flex gap-1">
          {(['sql', 'visual'] as const).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={`rounded px-2 py-1 ${tab === k ? 'bg-accent text-white' : 'hover:bg-zinc-100'}`} onClick={() => setTab(k)}>
              {t(k === 'sql' ? 'csvQuery.tab.sql' : 'csvQuery.tab.visual')}
            </button>
          ))}
          <span className="ml-auto self-center text-xs text-zinc-500">{t('csvQuery.tableHint')}</span>
        </div>

        {tab === 'sql' ? (
          <div className="flex flex-col gap-2">
            <textarea
              className={`${fieldClass} h-28 font-mono`}
              aria-label={t('csvQuery.tab.sql')}
              value={sql}
              spellCheck={false}
              onChange={(e) => setSql(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  e.preventDefault()
                  void run(sql)
                }
              }}
            />
            <div className="flex items-center gap-2">
              <button type="button" className={primaryButtonClass} disabled={busy || !sql.trim()} onClick={() => void run(sql)}>
                {t('common.run')}
              </button>
              <span className="text-xs text-zinc-500">{t('csvQuery.sqlHint')}</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{t('csvQuery.columns')}</span>
              {columns.map((c) => (
                <label key={c} className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={visual.columns.includes(c)}
                    onChange={(e) => setVisual({ ...visual, columns: e.target.checked ? [...visual.columns, c] : visual.columns.filter((x) => x !== c) })}
                  />
                  {c}
                </label>
              ))}
            </div>
            {visual.filters.map((f, i) => (
              <div key={i} className="flex items-center gap-2" data-testid="csv-filter">
                <select className={`${fieldClass} w-48`} aria-label={t('csvQuery.filterColumn')} value={f.column} onChange={(e) => setFilter(i, { column: e.target.value })}>
                  {columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select className={`${fieldClass} w-36`} aria-label={t('csvQuery.filterOp')} value={f.op} onChange={(e) => setFilter(i, { op: e.target.value as typeof f.op })}>
                  {OPS.map((op) => (
                    <option key={op} value={op}>
                      {op === 'CONTAINS' ? t('csvQuery.contains') : op}
                    </option>
                  ))}
                </select>
                {!f.op.startsWith('IS ') && <input className={`${fieldClass} w-48`} aria-label={t('csvQuery.filterValue')} value={f.value} onChange={(e) => setFilter(i, { value: e.target.value })} />}
                <button type="button" className="rounded p-1 hover:bg-zinc-200" aria-label={t('csvQuery.removeFilter')} onClick={() => setVisual({ ...visual, filters: visual.filters.filter((_, j) => j !== i) })}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={`${buttonClass} flex items-center gap-1`} disabled={!columns.length} onClick={() => setVisual({ ...visual, filters: [...visual.filters, { column: columns[0]!, op: '=', value: '' }] })}>
                <Plus size={14} />
                {t('csvQuery.addFilter')}
              </button>
              <label className="flex items-center gap-1">
                {t('csvQuery.groupBy')}
                <select className={`${fieldClass} w-40`} value={visual.groupBy ?? ''} onChange={(e) => setVisual({ ...visual, groupBy: e.target.value || null })}>
                  <option value="">—</option>
                  {columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1">
                {t('csvQuery.orderBy')}
                <select className={`${fieldClass} w-40`} value={visual.orderBy?.column ?? ''} onChange={(e) => setVisual({ ...visual, orderBy: e.target.value ? { column: e.target.value, desc: visual.orderBy?.desc ?? false } : null })}>
                  <option value="">—</option>
                  {[...(visual.groupBy ? ['total'] : []), ...columns].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={visual.orderBy?.desc ?? false} disabled={!visual.orderBy} onChange={(e) => visual.orderBy && setVisual({ ...visual, orderBy: { ...visual.orderBy, desc: e.target.checked } })} />
                {t('csvQuery.desc')}
              </label>
              <label className="flex items-center gap-1">
                {t('csvQuery.limit')}
                <input type="number" min={0} className={`${fieldClass} w-24`} value={visual.limit ?? 0} onChange={(e) => setVisual({ ...visual, limit: Number(e.target.value) || null })} />
              </label>
            </div>
            <pre className="rounded bg-zinc-100 p-2 font-mono text-xs" data-testid="csv-visual-sql">
              {visualSql}
            </pre>
            <div className="flex gap-2">
              <button type="button" className={primaryButtonClass} disabled={busy} onClick={() => void run(visualSql)}>
                {t('common.run')}
              </button>
              <button
                type="button"
                className={buttonClass}
                onClick={() => {
                  setSql(visualSql)
                  setTab('sql')
                }}
              >
                {t('csvQuery.editSql')}
              </button>
            </div>
          </div>
        )}

        {error && (
          <p className="text-red-600" data-testid="csv-query-error">
            {error}
          </p>
        )}
        {result && (
          <div className="flex min-h-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2 text-xs text-zinc-600">
              <span data-testid="csv-query-summary">{t('csvQuery.summary', { n: result.rowCount, ms: result.elapsedMs })}</span>
              {(result.truncated || result.rows.length > SHOWN_ROWS) && <span>{t('csvQuery.truncated', { n: Math.min(result.rows.length, SHOWN_ROWS) })}</span>}
              <button type="button" className={`${buttonClass} ml-auto`} onClick={toDocument}>
                {t('csvQuery.toDocument')}
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto rounded border border-border">
              <table className="w-max min-w-full text-xs" data-testid="csv-query-result">
                <thead className="sticky top-0 bg-chrome">
                  <tr>
                    {result.columns.map((c, i) => (
                      <th key={i} className="border-b border-border px-2 py-1 text-left">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.slice(0, SHOWN_ROWS).map((row, i) => (
                    <tr key={i} className="odd:bg-zinc-50">
                      {row.map((cell, j) => (
                        <td key={j} className={`px-2 py-0.5 ${typeof cell === 'number' ? 'text-right' : ''}`}>
                          {cell === null ? <span className="text-zinc-400">NULL</span> : String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
