// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Janelas das ferramentas de documento: editor de colunas, alinhamento por separador, inserção HTML, Ir para...,
 * configuração dos analisadores, estrutura do XML, relatório do CSV, símbolos, JSON Schema e exportação.
 * A substituição múltipla e a consulta de CSV têm arquivos próprios.
 */
import { useEffect, useId, useMemo, useState } from 'react'
import { useT } from '@/i18n'
import type { MessageKey } from '@shared/i18n'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { useDocuments } from '@/store/documents'
import { useNotice } from '@/store/notice'
import { useView } from '@/store/view'
import { CSV_DELIMITERS, DEFAULT_LINT_SETTINGS, type CsvDelimiter, type LintSettings, type ToolProblem } from '@shared/documentTools/types'
import { delimiterLabel } from '@shared/documentTools/csv'
import { EXPORT_MAX_CHARS, type ExportFormat } from '@shared/documentTools/api'
import { blockFromSelection, columnEdits, type ColumnOperation } from '@/editor/documentTools/columns'
import { buildHtml, HTML_ELEMENTS, safeUrl, type HtmlInsertKind } from '@/editor/documentTools/webEdit'
import { exportHtml, exportRtf, exportText } from '@/export/documentExport'
import { useDocTools, type CsvReportSection, type ExportChoice, type SymbolLocation, type ToolDialog } from './store'
import { activeDoc, align, csvValidate, docText, editorFor, goToSymbol, insertAtCursor, openProblem, problemText, reportDocProblems } from './actions'
import { MultiReplaceDialog } from './MultiReplaceDialog'
import { CsvQueryDialog } from './CsvQueryDialog'

const label = 'flex flex-col gap-1 text-sm'
const check = 'flex items-center gap-2 text-sm'
const errorText = 'text-sm text-red-600'
const remoteMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err)).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')

function Footer({ onCancel, onOk, okLabel, disabled }: { onCancel: () => void; onOk: () => void; okLabel: string; disabled?: boolean }) {
  const t = useT()
  return (
    <div className="mt-4 flex justify-end gap-2">
      <button type="button" className={buttonClass} onClick={onCancel}>
        {t('common.cancel')}
      </button>
      <button type="submit" className={primaryButtonClass} disabled={disabled} onClick={onOk}>
        {okLabel}
      </button>
    </div>
  )
}

// ---------------------------------------------------------------- Editor de colunas

const COLUMN_OPS = ['insert', 'replace', 'delete', 'prefix', 'suffix', 'number'] as const

function ColumnsDialog() {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const [op, setOp] = useState<(typeof COLUMN_OPS)[number]>('insert')
  const [text, setText] = useState('')
  const [start, setStart] = useState(1)
  const [step, setStep] = useState(1)
  const [pad, setPad] = useState(false)

  // Bloco: das seleções (seleção por coluna = várias seleções na mesma faixa de colunas).
  const block = useMemo(() => {
    const doc = activeDoc()
    const m = doc ? editorFor(doc) : null
    const sels = m?.ed.getSelections() ?? []
    if (!m || !sels.length) return null
    const startLine = Math.min(...sels.map((s) => s.startLineNumber))
    const endLine = Math.max(...sels.map((s) => s.endLineNumber))
    const startColumn = Math.min(...sels.map((s) => s.startColumn))
    const endColumn = Math.max(...sels.map((s) => (s.startLineNumber === s.endLineNumber ? s.endColumn : s.startColumn)))
    return blockFromSelection({ line: startLine, column: startColumn }, { line: endLine, column: endColumn })
  }, [])

  const apply = (): void => {
    const doc = activeDoc()
    const m = doc ? editorFor(doc) : null
    if (!m || !block) return close()
    const operation: ColumnOperation =
      op === 'delete' ? { kind: 'delete' } : op === 'number' ? { kind: 'number', start, step, pad } : { kind: op, text }
    const lines = m.model.getLinesContent()
    const edits = columnEdits(lines, block, operation)
    m.ed.pushUndoStop()
    m.ed.executeEdits(
      'columns',
      edits.map((e) => ({ range: { startLineNumber: e.line, startColumn: e.startColumn, endLineNumber: e.line, endColumn: e.endColumn }, text: e.text }))
    )
    m.ed.pushUndoStop()
    close()
    m.ed.focus()
  }

  return (
    <Modal title={t('columns.title')} size="sm" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          apply()
        }}
        className="flex flex-col gap-3"
        data-testid="columns-dialog"
      >
        {block && <p className="text-xs text-zinc-500">{t('columns.block', { from: block.startLine, to: block.endLine, column: block.startColumn })}</p>}
        <fieldset className="grid grid-cols-2 gap-1.5">
          {COLUMN_OPS.map((o) => (
            <label key={o} className={check}>
              <input type="radio" name="op" checked={op === o} onChange={() => setOp(o)} />
              {t(`columns.op.${o}` as MessageKey)}
            </label>
          ))}
        </fieldset>
        {op !== 'delete' && op !== 'number' && (
          <label className={label}>
            {t('columns.text')}
            <input className={fieldClass} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
          </label>
        )}
        {op === 'number' && (
          <div className="flex items-end gap-3">
            <label className={label}>
              {t('columns.start')}
              <input type="number" className={`${fieldClass} w-24`} value={start} onChange={(e) => setStart(Number(e.target.value) || 0)} />
            </label>
            <label className={label}>
              {t('columns.step')}
              <input type="number" className={`${fieldClass} w-24`} value={step} onChange={(e) => setStep(Number(e.target.value) || 0)} />
            </label>
            <label className={`${check} pb-1.5`}>
              <input type="checkbox" checked={pad} onChange={(e) => setPad(e.target.checked)} />
              {t('columns.pad')}
            </label>
          </div>
        )}
        <Footer onCancel={close} onOk={() => undefined} okLabel={t('tools.apply')} disabled={!block} />
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Alinhar por separador

function AlignDialog({ mode }: { mode: 'separator' | 'delimiters' }) {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const [separator, setSeparator] = useState(mode === 'separator' ? '=' : ',')
  return (
    <Modal title={t(mode === 'separator' ? 'menu.align.separator' : 'menu.align.delimiters')} size="sm" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          close()
          align(mode, separator)
        }}
        className="flex flex-col gap-3"
      >
        <p className="text-xs text-zinc-500">{t(mode === 'separator' ? 'align.separatorHint' : 'align.delimitersHint')}</p>
        <label className={label}>
          {t('align.separator')}
          <input className={fieldClass} value={separator} maxLength={10} onChange={(e) => setSeparator(e.target.value)} autoFocus />
        </label>
        <Footer onCancel={close} onOk={() => undefined} okLabel={t('tools.apply')} disabled={!separator} />
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Inserção HTML

const elementLabel = (key: string): string => {
  const template = HTML_ELEMENTS[key]!
  if (key === 'document') return '<!doctype html>'
  if (key === 'comment') return '<!-- -->'
  return /^<[a-z0-9]+/.exec(template)?.[0] + '>'
}

function WebEditDialog({ kind }: { kind: HtmlInsertKind }) {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const tabSize = useView((s) => s.tabSize)
  const insertSpaces = useView((s) => s.insertSpaces)
  const selection = useMemo(() => {
    const doc = activeDoc()
    const m = doc ? editorFor(doc) : null
    const sel = m?.ed.getSelection()
    return m && sel && !sel.isEmpty() ? m.model.getValueInRange(sel) : ''
  }, [])
  const [url, setUrl] = useState('')
  const [text, setText] = useState(selection)
  const [alt, setAlt] = useState('')
  const [rows, setRows] = useState(2)
  const [columns, setColumns] = useState(2)
  const [header, setHeader] = useState(true)
  const [items, setItems] = useState(3)
  const [level, setLevel] = useState(2)
  const [element, setElement] = useState('paragraph')
  const needsUrl = kind === 'link' || kind === 'image'
  const badUrl = needsUrl && url.trim() !== '' && safeUrl(url, kind === 'image') === null

  const insert = (): void => {
    if (badUrl || (needsUrl && !url.trim())) return
    const indent = insertSpaces ? ' '.repeat(tabSize) : '\t'
    // A seleção já é HTML do documento: entra como está (link, título e elemento); o texto digitado é escapado.
    const keepSelection = selection !== '' && text === selection
    const html = buildHtml(kind, { url, text, alt, rows, columns, header, items, level, element, selection: keepSelection ? selection : undefined }, indent)
    close()
    insertAtCursor(html)
  }

  return (
    <Modal title={t(`menu.html.${kind}` as MessageKey).replace(/\.\.\.$/, '')} size="sm" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          insert()
        }}
        className="flex flex-col gap-3"
        data-testid="webedit-dialog"
      >
        {needsUrl && (
          <label className={label}>
            {t(kind === 'image' ? 'webEdit.imageUrl' : 'webEdit.url')}
            <input className={fieldClass} value={url} onChange={(e) => setUrl(e.target.value)} autoFocus placeholder="https://" />
            {badUrl && <span className={errorText}>{t('webEdit.badUrl')}</span>}
          </label>
        )}
        {(kind === 'link' || kind === 'heading') && (
          <label className={label}>
            {t('webEdit.text')}
            <input className={fieldClass} value={text} onChange={(e) => setText(e.target.value)} autoFocus={!needsUrl} />
          </label>
        )}
        {kind === 'image' && (
          <label className={label}>
            {t('webEdit.alt')}
            <input className={fieldClass} value={alt} onChange={(e) => setAlt(e.target.value)} />
          </label>
        )}
        {kind === 'heading' && (
          <label className={label}>
            {t('webEdit.level')}
            <select className={fieldClass} value={level} onChange={(e) => setLevel(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{`<h${n}>`}</option>
              ))}
            </select>
          </label>
        )}
        {kind === 'table' && (
          <div className="flex items-end gap-3">
            <label className={label}>
              {t('webEdit.rows')}
              <input type="number" min={1} max={100} className={`${fieldClass} w-20`} value={rows} onChange={(e) => setRows(Number(e.target.value) || 1)} />
            </label>
            <label className={label}>
              {t('webEdit.columns')}
              <input type="number" min={1} max={30} className={`${fieldClass} w-20`} value={columns} onChange={(e) => setColumns(Number(e.target.value) || 1)} />
            </label>
            <label className={`${check} pb-1.5`}>
              <input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} />
              {t('webEdit.header')}
            </label>
          </div>
        )}
        {(kind === 'unorderedList' || kind === 'orderedList') && !selection && (
          <label className={label}>
            {t('webEdit.items')}
            <input type="number" min={1} max={100} className={`${fieldClass} w-20`} value={items} onChange={(e) => setItems(Number(e.target.value) || 1)} />
          </label>
        )}
        {kind === 'element' && (
          <label className={label}>
            {t('webEdit.element')}
            <select className={fieldClass} value={element} onChange={(e) => setElement(e.target.value)} autoFocus>
              {Object.keys(HTML_ELEMENTS).map((key) => (
                <option key={key} value={key}>
                  {elementLabel(key)}
                </option>
              ))}
            </select>
          </label>
        )}
        {selection && kind !== 'image' && kind !== 'table' && <p className="text-xs text-zinc-500">{t('webEdit.usesSelection')}</p>}
        <Footer onCancel={close} onOk={() => undefined} okLabel={t('webEdit.insert')} disabled={badUrl || (needsUrl && !url.trim())} />
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Ir para...

function GoToDialog() {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const [target, setTarget] = useState<'line' | 'offset'>('line')
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const info = useMemo(() => {
    const doc = activeDoc()
    const m = doc ? editorFor(doc) : null
    return m ? { lines: m.model.getLineCount(), chars: m.model.getValueLength() } : null
  }, [])

  const go = (): void => {
    const doc = activeDoc()
    const m = doc ? editorFor(doc) : null
    if (!m) return close()
    let position: { lineNumber: number; column: number } | null = null
    if (target === 'line') {
      const match = /^\s*(\d+)\s*(?:[:,]\s*(\d+))?\s*$/.exec(value)
      if (match) {
        const line = Number(match[1])
        if (line >= 1 && line <= m.model.getLineCount()) position = { lineNumber: line, column: Math.min(Number(match[2] ?? 1) || 1, m.model.getLineMaxColumn(line)) }
      }
    } else {
      const offset = /^\s*\d+\s*$/.test(value) ? Number(value) : NaN
      if (offset >= 0 && offset <= m.model.getValueLength()) position = m.model.getPositionAt(offset)
    }
    if (!position) return setError(true)
    close()
    m.ed.setPosition(position)
    m.ed.revealPositionInCenter(position)
    m.ed.focus()
  }

  return (
    <Modal title={t('menu.search.goTo').replace(/\.\.\.$/, '')} size="sm" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          go()
        }}
        className="flex flex-col gap-3"
        data-testid="goto-dialog"
      >
        <div className="flex gap-4">
          {(['line', 'offset'] as const).map((k) => (
            <label key={k} className={check}>
              <input type="radio" name="target" checked={target === k} onChange={() => setTarget(k)} />
              {t(k === 'line' ? 'goTo.line' : 'goTo.offset')}
            </label>
          ))}
        </div>
        <label className={label}>
          {t('goTo.value')}
          <input
            className={fieldClass}
            value={value}
            autoFocus
            onChange={(e) => {
              setValue(e.target.value)
              setError(false)
            }}
          />
        </label>
        {info && <p className="text-xs text-zinc-500">{t('goTo.hint', { lines: info.lines, chars: info.chars })}</p>}
        {error && <p className={errorText}>{t('goTo.invalid')}</p>}
        <Footer onCancel={close} onOk={() => undefined} okLabel={t('goTo.go')} disabled={!value.trim()} />
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Configurar analisadores

const LINT_RULES: (keyof LintSettings)[] = ['syntax', 'monaco', 'trailingWhitespace', 'mixedIndentation', 'todoComments', 'finalNewline', 'longLines']

function LintConfigDialog() {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const current = useDocTools((s) => s.lintSettings)
  const setLintSettings = useDocTools((s) => s.setLintSettings)
  const [settings, setSettings] = useState(current)
  return (
    <Modal title={t('menu.lint.config').replace(/\.\.\.$/, '')} size="sm" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setLintSettings({ ...settings, maxLineLength: Math.min(1000, Math.max(20, Math.round(settings.maxLineLength))) })
          close()
        }}
        className="flex flex-col gap-2"
        data-testid="lint-config"
      >
        {LINT_RULES.map((rule) => (
          <label key={rule} className={check}>
            <input type="checkbox" checked={settings[rule] as boolean} onChange={(e) => setSettings({ ...settings, [rule]: e.target.checked })} />
            {t(`lint.rule.${rule}` as MessageKey)}
          </label>
        ))}
        <label className={`${label} ml-6`}>
          {t('lint.rule.maxLineLength')}
          <input type="number" min={20} max={1000} disabled={!settings.longLines} className={`${fieldClass} w-24`} value={settings.maxLineLength} onChange={(e) => setSettings({ ...settings, maxLineLength: Number(e.target.value) || 120 })} />
        </label>
        <div className="mt-2 flex items-center justify-between">
          <button type="button" className={buttonClass} onClick={() => setSettings(DEFAULT_LINT_SETTINGS)}>
            {t('tools.defaults')}
          </button>
          <div className="flex gap-2">
            <button type="button" className={buttonClass} onClick={close}>
              {t('common.cancel')}
            </button>
            <button type="submit" className={primaryButtonClass}>
              {t('common.save')}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Lista de problemas (janelas de relatório)

function ProblemList({ problems, max = 200 }: { problems: ToolProblem[]; max?: number }) {
  const t = useT()
  const doc = activeDoc()
  if (!problems.length) return <p className="text-sm text-green-700">{t('tools.noProblems')}</p>
  return (
    <div className="flex flex-col gap-1">
      <ul className="max-h-56 overflow-auto rounded border border-border text-sm">
        {problems.slice(0, max).map((p, i) => (
          <li key={i}>
            <button
              type="button"
              className="flex w-full gap-2 px-2 py-1 text-left hover:bg-zinc-100"
              onClick={() => {
                useDocTools.getState().close()
                if (doc) void openProblem({ ...p, docId: doc.id, file: doc.name })
              }}
            >
              <span className={p.severity === 'error' ? 'text-red-600' : p.severity === 'warning' ? 'text-amber-600' : 'text-sky-600'}>{t(`problems.severity.${p.severity}` as MessageKey)}</span>
              <span className="shrink-0 text-zinc-500">{t('problems.position', { line: p.line, column: p.column })}</span>
              <span className="min-w-0 flex-1 truncate">{problemText(p)}</span>
            </button>
          </li>
        ))}
      </ul>
      {problems.length > max && <p className="text-xs text-zinc-500">{t('tools.moreProblems', { n: problems.length - max })}</p>}
    </div>
  )
}

// ---------------------------------------------------------------- Estrutura do XML

function XmlStructureDialog({ dialog }: { dialog: Extract<ToolDialog, { kind: 'xmlStructure' }> }) {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const s = dialog.structure
  const rows: [MessageKey, string | number][] = [
    ['xml.structure.root', s.root ?? '—'],
    ['xml.structure.elements', s.elements],
    ['xml.structure.attributes', s.attributes],
    ['xml.structure.depth', s.maxDepth],
    ['xml.structure.namespaces', s.namespaces.length ? s.namespaces.join(', ') : '—']
  ]
  return (
    <Modal title={t('xml.structure.title', { name: dialog.docName })} onClose={close}>
      <div className="flex flex-col gap-3" data-testid="xml-structure">
        <p className={s.valid ? 'text-sm text-green-700' : 'text-sm text-red-600'}>{t(s.valid ? 'xml.structure.ok' : 'xml.structure.problems')}</p>
        <table className="text-sm">
          <tbody>
            {rows.map(([key, value]) => (
              <tr key={key}>
                <th className="w-48 py-0.5 pr-3 text-left font-medium text-zinc-600">{t(key)}</th>
                <td className="break-all">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ProblemList problems={s.problems} />
      </div>
    </Modal>
  )
}

// ---------------------------------------------------------------- Relatório do CSV

const CSV_SECTIONS: CsvReportSection[] = ['all', 'delimiters', 'headers', 'inconsistencies']

function CsvReportDialog({ dialog }: { dialog: Extract<ToolDialog, { kind: 'csvReport' }> }) {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const options = useDocTools((s) => s.csvOptions)
  const setCsvOptions = useDocTools((s) => s.setCsvOptions)
  const [section, setSection] = useState(dialog.section)
  const r = dialog.report
  const ids = { delimiter: useId(), quote: useId() }

  const rerun = (next: Parameters<typeof setCsvOptions>[0]): void => {
    setCsvOptions(next)
    void csvValidate(section)
  }
  const headerProblems = r.problems.filter((p) => p.code.startsWith('csv.emptyHeader') || p.code.startsWith('csv.duplicateHeader') || p.code.startsWith('csv.headerSpaces'))
  const rowProblems = r.problems.filter((p) => !headerProblems.includes(p))
  const show = (s: CsvReportSection): boolean => section === 'all' || section === s

  return (
    <Modal title={t('csv.report.title', { name: dialog.docName })} size="xl" onClose={close}>
      <div className="flex h-full flex-col gap-3 text-sm" data-testid="csv-report">
        <div className="flex flex-wrap items-end gap-4">
          <div role="tablist" className="flex gap-1">
            {CSV_SECTIONS.map((s) => (
              <button key={s} type="button" role="tab" aria-selected={section === s} className={`rounded px-2 py-1 ${section === s ? 'bg-accent text-white' : 'hover:bg-zinc-100'}`} onClick={() => setSection(s)}>
                {t(`csv.section.${s}` as MessageKey)}
              </button>
            ))}
          </div>
          <label htmlFor={ids.delimiter} className="ml-auto">
            {t('csv.delimiter')}
          </label>
          <select id={ids.delimiter} className={`${fieldClass} w-36`} value={options.delimiter ?? ''} onChange={(e) => rerun({ delimiter: (e.target.value || null) as CsvDelimiter | null })}>
            <option value="">{t('csv.detect')}</option>
            {CSV_DELIMITERS.map((d) => (
              <option key={d} value={d}>
                {delimiterLabel(d)}
              </option>
            ))}
          </select>
          <label htmlFor={ids.quote}>{t('csv.quote')}</label>
          <select id={ids.quote} className={`${fieldClass} w-16`} value={options.quote} onChange={(e) => rerun({ quote: e.target.value as '"' | "'" })}>
            <option value={'"'}>"</option>
            <option value="'">'</option>
          </select>
          <label className={check}>
            <input type="checkbox" checked={options.hasHeader} onChange={(e) => rerun({ hasHeader: e.target.checked })} />
            {t('csv.hasHeader')}
          </label>
        </div>

        <p data-testid="csv-summary" className={r.valid ? 'text-green-700' : 'text-red-600'}>
          {t('csv.summary', { rows: r.rowCount, columns: r.columnCount, delimiter: delimiterLabel(r.delimiter) })} {r.detected ? t('csv.detected') : ''}{' '}
          {r.problems.length ? t('tools.problemsFound', { n: r.problems.length, errors: r.problems.filter((p) => p.severity === 'error').length }) : t('tools.noProblems')}
        </p>

        <div className="min-h-0 flex-1 overflow-auto">
          {show('delimiters') && (
            <section className="mb-4">
              <h3 className="mb-1 font-semibold">{t('csv.section.delimiters')}</h3>
              <table className="text-sm">
                <thead>
                  <tr className="text-left text-zinc-600">
                    <th className="pr-6">{t('csv.delimiter')}</th>
                    <th className="pr-6">{t('csv.linesWith')}</th>
                    <th>{t('csv.consistent')}</th>
                  </tr>
                </thead>
                <tbody>
                  {r.delimiterScores.map((d) => (
                    <tr key={d.delimiter} className={d.delimiter === r.delimiter ? 'font-semibold' : ''}>
                      <td className="pr-6">{delimiterLabel(d.delimiter)}</td>
                      <td className="pr-6">{d.lines}</td>
                      <td>{d.consistent ? t('csv.yes') : t('csv.no')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {show('headers') && (
            <section className="mb-4">
              <h3 className="mb-1 font-semibold">{t('csv.section.headers')}</h3>
              <table className="text-sm">
                <thead>
                  <tr className="text-left text-zinc-600">
                    <th className="pr-6">#</th>
                    <th className="pr-6">{t('csv.column')}</th>
                    <th>{t('csv.type')}</th>
                  </tr>
                </thead>
                <tbody>
                  {r.columns.slice(0, 500).map((c) => (
                    <tr key={c.index}>
                      <td className="pr-6 text-zinc-500">{c.index + 1}</td>
                      <td className="pr-6">{c.name}</td>
                      <td>{t(`csv.type.${c.inferredType}` as MessageKey)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {section === 'headers' && <ProblemList problems={headerProblems} />}
            </section>
          )}
          {show('inconsistencies') && (
            <section className="mb-4">
              <h3 className="mb-1 font-semibold">{t('csv.section.inconsistencies')}</h3>
              <ul className="mb-2">
                {r.columnHistogram.map((h) => (
                  <li key={h.columns}>{t('csv.histogram', { columns: h.columns, rows: h.rows })}</li>
                ))}
              </ul>
              {section === 'inconsistencies' && <ProblemList problems={rowProblems} />}
            </section>
          )}
          {section === 'all' && <ProblemList problems={r.problems} />}
        </div>
      </div>
    </Modal>
  )
}

// ---------------------------------------------------------------- Símbolos

function SymbolsDialog({ dialog }: { dialog: Extract<ToolDialog, { kind: 'symbols' }> }) {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const [filter, setFilter] = useState(dialog.mode === 'references' ? '' : dialog.query)
  const [index, setIndex] = useState(0)
  const results = useMemo(() => {
    const q = filter.trim().toLowerCase()
    const list = dialog.results ?? []
    return (q ? list.filter((s) => s.name.toLowerCase().includes(q) || (s.preview ?? '').toLowerCase().includes(q)) : list).slice(0, 500)
  }, [filter, dialog.results])
  useEffect(() => setIndex(0), [filter])
  const title = t(`symbols.title.${dialog.mode}` as MessageKey, { name: dialog.query })
  const go = (s: SymbolLocation | undefined): void => void (s && goToSymbol(s))

  return (
    <Modal title={title} onClose={close}>
      <div className="flex flex-col gap-2 text-sm" data-testid="symbols-dialog">
        <input
          className={fieldClass}
          autoFocus
          placeholder={t('symbols.filter')}
          aria-label={t('symbols.filter')}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setIndex((i) => Math.min(results.length - 1, i + 1))
            else if (e.key === 'ArrowUp') setIndex((i) => Math.max(0, i - 1))
            else if (e.key === 'Enter') go(results[index])
            else return
            e.preventDefault()
          }}
        />
        {dialog.note && <p className="text-xs text-zinc-500">{dialog.note}</p>}
        {results.length === 0 ? (
          <p className="text-zinc-500">{t('symbols.empty')}</p>
        ) : (
          <ul role="listbox" aria-label={title} className="max-h-[50vh] overflow-auto rounded border border-border">
            {results.map((s, i) => (
              <li key={`${s.docId ?? s.path}-${s.line}-${s.column}-${i}`} role="option" aria-selected={i === index}>
                <button type="button" className={`flex w-full items-baseline gap-2 px-2 py-1 text-left ${i === index ? 'bg-accent text-white' : 'hover:bg-zinc-100'}`} onClick={() => go(s)} onMouseEnter={() => setIndex(i)}>
                  <span className="w-20 shrink-0 text-xs opacity-70">{s.kind}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{s.preview ?? s.name}</span>
                  <span className="shrink-0 text-xs opacity-70">
                    {s.file}:{s.line}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}

// ---------------------------------------------------------------- JSON Schema

function JsonSchemaDialog() {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const documents = useDocuments((s) => s.documents)
  const doc = activeDoc()
  const [schemaDoc, setSchemaDoc] = useState(() => documents.find((d) => d.id !== doc?.id && /schema/i.test(d.name))?.id ?? '')
  const [file, setFile] = useState<{ name: string; content: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const id = useId()

  const pick = async (): Promise<void> => {
    try {
      const [f] = await window.api.openFiles(undefined)
      if (f) {
        setFile({ name: f.name, content: f.content })
        setSchemaDoc('')
      }
    } catch (err) {
      setError(remoteMessage(err))
    }
  }

  const validate = async (): Promise<void> => {
    if (!doc) return close()
    const schemaText = file?.content ?? (schemaDoc ? docText(documents.find((d) => d.id === schemaDoc)!) : '')
    if (!schemaText) return
    setBusy(true)
    try {
      const problems = await window.api.documentTools.jsonSchema(docText(doc), schemaText)
      reportDocProblems(doc, problems)
      useNotice.getState().show(problems.length ? t('tools.problemsFound', { n: problems.length, errors: problems.length }) : t('json.schemaValid'))
      close()
    } catch (err) {
      setError(remoteMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={t('menu.json.schema').replace(/\.\.\.$/, '')} size="sm" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void validate()
        }}
        className="flex flex-col gap-3"
        data-testid="json-schema"
      >
        <p className="text-xs text-zinc-500">{t('json.schemaHint', { name: doc?.name ?? '' })}</p>
        <label htmlFor={id} className="text-sm">
          {t('json.schemaSource')}
        </label>
        <select
          id={id}
          className={fieldClass}
          value={file ? '__file' : schemaDoc}
          onChange={(e) => {
            setFile(null)
            setSchemaDoc(e.target.value)
          }}
        >
          <option value="">{t('compare.none')}</option>
          {file && <option value="__file">{file.name}</option>}
          {documents
            .filter((d) => d.id !== doc?.id)
            .map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
        </select>
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void pick()}>
          {t('compare.openFile')}
        </button>
        {error && <p className={errorText}>{error}</p>}
        <Footer onCancel={close} onOk={() => undefined} okLabel={t('json.schemaValidate')} disabled={busy || (!file && !schemaDoc)} />
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Exportar

const EXPORT_CHOICES: ExportChoice[] = ['html', 'rtf', 'pdf', 'txt', 'syntax']

function ExportDialog({ initial }: { initial: ExportChoice }) {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const [format, setFormat] = useState<ExportChoice>(initial)
  const [lineNumbers, setLineNumbers] = useState(true)
  const [syntax, setSyntax] = useState(true)
  const [bom, setBom] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const doc = activeDoc()
  const markdownFormatted = doc?.language === 'markdown' && doc.mode === 'preview'

  const run = async (): Promise<void> => {
    if (!doc) return close()
    const text = docText(doc)
    if (text.length > EXPORT_MAX_CHARS) return setError(t('export.tooLarge'))
    setBusy(true)
    setError('')
    try {
      const options = { lineNumbers, syntax }
      if (format === 'syntax') {
        const html = await exportHtml(doc, text, options)
        await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })])
        useNotice.getState().show(t('export.copied'))
        return close()
      }
      const content = format === 'rtf' ? await exportRtf(doc, text, options) : format === 'txt' ? exportText(doc, text) : await exportHtml(doc, text, options)
      const base = doc.name.replace(/\.[^.]*$/, '') || doc.name
      const result = await window.api.documentTools.exportFile({ format: format as ExportFormat, suggestedName: base, content, documentPath: doc.path ?? undefined, bom: format === 'txt' ? bom : undefined })
      if (result.status === 'saved') {
        useNotice.getState().show(t('export.saved', { path: result.path }))
        close()
      }
    } catch (err) {
      setError(remoteMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={t('export.title', { name: doc?.name ?? '' })} size="sm" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void run()
        }}
        className="flex flex-col gap-3"
        data-testid="export-dialog"
      >
        <fieldset className="flex flex-col gap-1.5">
          {EXPORT_CHOICES.map((f) => (
            <label key={f} className={check}>
              <input type="radio" name="format" checked={format === f} onChange={() => setFormat(f)} />
              {t(`export.format.${f}` as MessageKey)}
            </label>
          ))}
        </fieldset>
        {format !== 'txt' && !markdownFormatted && (
          <div className="flex flex-col gap-1.5 border-t border-border pt-2">
            <label className={check}>
              <input type="checkbox" checked={syntax} onChange={(e) => setSyntax(e.target.checked)} />
              {t('export.syntax')}
            </label>
            <label className={check}>
              <input type="checkbox" checked={lineNumbers} onChange={(e) => setLineNumbers(e.target.checked)} />
              {t('export.lineNumbers')}
            </label>
          </div>
        )}
        {format !== 'txt' && markdownFormatted && <p className="text-xs text-zinc-500">{t('export.markdownNote')}</p>}
        {format === 'txt' && (
          <label className={check}>
            <input type="checkbox" checked={bom} onChange={(e) => setBom(e.target.checked)} />
            {t('export.bom')}
          </label>
        )}
        {format === 'rtf' && <p className="text-xs text-zinc-500">{t('export.rtfNote')}</p>}
        {error && <p className={errorText}>{error}</p>}
        <Footer onCancel={close} onOk={() => undefined} okLabel={format === 'syntax' ? t('export.copy') : t('export.run')} disabled={busy} />
      </form>
    </Modal>
  )
}

/** A janela de ferramenta aberta no momento. */
export function DocToolDialogs() {
  const dialog = useDocTools((s) => s.dialog)
  if (!dialog) return null
  switch (dialog.kind) {
    case 'columns':
      return <ColumnsDialog />
    case 'align':
      return <AlignDialog mode={dialog.mode} />
    case 'webEdit':
      return <WebEditDialog kind={dialog.html} />
    case 'goTo':
      return <GoToDialog />
    case 'lintConfig':
      return <LintConfigDialog />
    case 'xmlStructure':
      return <XmlStructureDialog dialog={dialog} />
    case 'csvReport':
      return <CsvReportDialog key={JSON.stringify(dialog.report.delimiterScores) + dialog.report.rowCount} dialog={dialog} />
    case 'csvQuery':
      return <CsvQueryDialog />
    case 'symbols':
      return <SymbolsDialog dialog={dialog} />
    case 'jsonSchema':
      return <JsonSchemaDialog />
    case 'multiReplace':
      return <MultiReplaceDialog />
    case 'export':
      return <ExportDialog initial={dialog.format} />
  }
}
