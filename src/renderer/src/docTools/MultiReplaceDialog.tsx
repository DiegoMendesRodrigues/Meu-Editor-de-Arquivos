// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Pesquisar → Substituição múltipla: uma lista de regras localizar/substituir (texto ou expressão regular,
 * maiúsculas, palavra inteira) aplicadas em ordem no documento ou na seleção. "Contar" mostra quantas trocas
 * cada regra faria sem alterar nada; "Substituir tudo" aplica tudo num único passo de Desfazer.
 * O trabalho roda na thread de ferramentas, com tempo limite. As regras ficam só na memória.
 */
import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { useT } from '@/i18n'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { useNotice } from '@/store/notice'
import { moveRule, newRule, validateRules, type MultiReplaceRule } from '@/editor/documentTools/multiReplace'
import { useDocTools } from './store'
import { activeDoc, docText, editorFor, setDocText } from './actions'
import { runTool } from './toolsClient'

export function MultiReplaceDialog() {
  const t = useT()
  const close = useDocTools((s) => s.close)
  const rules = useDocTools((s) => s.rules)
  const setRules = useDocTools((s) => s.setRules)
  const selectionOnly = useDocTools((s) => s.selectionOnly)
  const setSelectionOnly = useDocTools((s) => s.setSelectionOnly)
  const [counts, setCounts] = useState<Record<string, number> | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (index: number, patch: Partial<MultiReplaceRule>): void => {
    setRules(rules.map((r, i) => (i === index ? { ...r, ...patch } : r)))
    setCounts(null)
    setError('')
  }

  /** Texto alvo: a seleção (se marcada e existente) ou o documento inteiro. */
  const target = (): { text: string; apply(next: string): void } | null => {
    const doc = activeDoc()
    if (!doc) return null
    const m = editorFor(doc)
    const sel = m?.ed.getSelection()
    if (selectionOnly && m && sel && !sel.isEmpty()) {
      return {
        text: m.model.getValueInRange(sel),
        apply: (next) => {
          m.ed.pushUndoStop()
          m.ed.executeEdits('multiReplace', [{ range: sel, text: next }])
          m.ed.pushUndoStop()
        }
      }
    }
    return { text: docText(doc), apply: (next) => setDocText(doc, next, 'multiReplace') }
  }

  const run = async (apply: boolean): Promise<void> => {
    const invalid = validateRules(rules)
    if (invalid) return setError(t('multiReplace.ruleError', { n: invalid.ruleIndex + 1, detail: invalid.detail }))
    const tg = target()
    if (!tg) return
    setBusy(true)
    setError('')
    const res = await runTool({ op: 'multiReplace', text: tg.text, rules })
    setBusy(false)
    if (!res.ok) {
      const e = res.error
      return setError(e.kind === 'rule' ? t('multiReplace.ruleError', { n: e.index + 1, detail: e.detail }) : e.kind === 'timeout' ? t('tools.err.timeout') : t('tools.err.failed', { detail: e.kind === 'failed' ? e.detail : '' }))
    }
    const outcome = res.replace!
    setCounts(outcome.counts)
    if (!apply) return setMessage(t('multiReplace.wouldReplace', { n: outcome.total }))
    if (outcome.total > 0) tg.apply(outcome.text)
    setMessage(t('multiReplace.replaced', { n: outcome.total }))
    useNotice.getState().show(t('multiReplace.replaced', { n: outcome.total }))
  }

  const icon = 'rounded p-1 hover:bg-zinc-200 disabled:opacity-30'

  return (
    <Modal title={t('menu.search.multiReplace').replace(/\.\.\.$/, '')} onClose={close}>
      <div className="flex flex-col gap-3 text-sm" data-testid="multi-replace">
        <p className="text-xs text-zinc-500">{t('multiReplace.hint')}</p>
        <ol className="flex flex-col gap-2">
          {rules.map((r, i) => (
            <li key={r.id} className="rounded border border-border p-2" data-testid="multi-replace-rule">
              <div className="flex items-center gap-2">
                <input type="checkbox" aria-label={t('multiReplace.enabled')} title={t('multiReplace.enabled')} checked={r.enabled} onChange={(e) => update(i, { enabled: e.target.checked })} />
                <span className="w-5 text-right text-zinc-500">{i + 1}.</span>
                <input className={fieldClass} aria-label={t('multiReplace.search', { n: i + 1 })} placeholder={t('multiReplace.searchPlaceholder')} value={r.search} onChange={(e) => update(i, { search: e.target.value })} />
                <span className="text-zinc-400">→</span>
                <input className={fieldClass} aria-label={t('multiReplace.replace', { n: i + 1 })} placeholder={t('multiReplace.replacePlaceholder')} value={r.replace} onChange={(e) => update(i, { replace: e.target.value })} />
                <span className="w-14 shrink-0 text-right text-xs text-zinc-500" data-testid="multi-replace-count">
                  {counts && r.enabled ? (counts[r.id] ?? 0) : ''}
                </span>
                <button type="button" className={icon} disabled={i === 0} onClick={() => setRules(moveRule(rules, i, -1))} aria-label={t('multiReplace.up')} title={t('multiReplace.up')}>
                  <ArrowUp size={14} />
                </button>
                <button type="button" className={icon} disabled={i === rules.length - 1} onClick={() => setRules(moveRule(rules, i, 1))} aria-label={t('multiReplace.down')} title={t('multiReplace.down')}>
                  <ArrowDown size={14} />
                </button>
                <button type="button" className={icon} disabled={rules.length === 1} onClick={() => setRules(rules.filter((_, j) => j !== i))} aria-label={t('multiReplace.remove')} title={t('multiReplace.remove')}>
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="mt-1 flex gap-4 pl-12 text-xs">
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={r.useRegex} onChange={(e) => update(i, { useRegex: e.target.checked })} />
                  {t('multiReplace.regex')}
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={r.matchCase} onChange={(e) => update(i, { matchCase: e.target.checked })} />
                  {t('multiReplace.matchCase')}
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={r.wholeWord} onChange={(e) => update(i, { wholeWord: e.target.checked })} />
                  {t('multiReplace.wholeWord')}
                </label>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className={`${buttonClass} flex items-center gap-1 self-start`} onClick={() => setRules([...rules, newRule()])}>
          <Plus size={14} />
          {t('multiReplace.add')}
        </button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={selectionOnly} onChange={(e) => setSelectionOnly(e.target.checked)} />
          {t('multiReplace.selectionOnly')}
        </label>
        {error && <p className="text-red-600">{error}</p>}
        {message && !error && (
          <p className="text-zinc-600" aria-live="polite" data-testid="multi-replace-message">
            {message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={close}>
            {t('common.close')}
          </button>
          <button type="button" className={buttonClass} disabled={busy} onClick={() => void run(false)}>
            {t('multiReplace.count')}
          </button>
          <button type="button" className={primaryButtonClass} disabled={busy} onClick={() => void run(true)}>
            {t('multiReplace.replaceAll')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
