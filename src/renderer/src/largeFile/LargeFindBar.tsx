// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Barras do arquivo grande: localizar/substituir no arquivo inteiro (com a lista de ocorrências) e ir para linha.
 * As buscas rodam no Main (thread com tempo limite); o progresso e o "Cancelar" vêm da situação da sessão.
 */
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, CaseSensitive, List, Regex, Replace, ReplaceAll, WholeWord, X } from 'lucide-react'
import { useT } from '@/i18n'
import { fieldClass } from '@/components/Modal'
import { useDocuments } from '@/store/documents'
import { useLarge, useLargeEntry } from './store'
import { cancelLargeOp, goToLargeMatch, largeFindAll, largeFindNext, largeReplaceAll, largeReplaceOne } from './client'

const iconButton = 'grid h-7 w-7 place-items-center rounded hover:bg-zinc-200 disabled:opacity-40 dark:hover:bg-zinc-700'
const toggleClass = (on: boolean): string => `${iconButton} ${on ? 'bg-accent/20 text-accent' : ''}`

export function LargeFindBar({ docId }: { docId: string }) {
  const t = useT()
  const find = useLarge((s) => s.find)
  const setFind = useLarge((s) => s.setFind)
  const status = useLargeEntry(docId)?.status
  const name = useDocuments((s) => s.documents.find((d) => d.id === docId)?.name ?? '')
  const input = useRef<HTMLInputElement>(null)
  const running = !!status?.op

  useEffect(() => {
    input.current?.focus()
    input.current?.select()
  }, [find.replace])

  const close = (): void => setFind({ open: false, message: null })
  const onKey = (e: React.KeyboardEvent): void => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      void largeFindNext(e.shiftKey)
    } else if (e.key === 'F3') {
      e.preventDefault()
      void largeFindNext(e.shiftKey)
    }
  }
  const results = find.results?.docId === docId ? find.results : null

  return (
    <div className="border-b border-border bg-zinc-50 text-sm dark:bg-zinc-900" role="search" aria-label={t('large.find.find')} data-testid="large-find">
      <div className="flex flex-wrap items-center gap-1 px-2 py-1">
        <input
          ref={input}
          className={`${fieldClass} max-w-80`}
          placeholder={t('large.find.find')}
          aria-label={t('large.find.find')}
          value={find.query}
          onChange={(e) => setFind({ query: e.target.value, message: null })}
          onKeyDown={onKey}
        />
        <button type="button" className={toggleClass(find.matchCase)} title={t('large.find.matchCase')} aria-pressed={find.matchCase} onClick={() => setFind({ matchCase: !find.matchCase })}>
          <CaseSensitive size={16} />
        </button>
        <button type="button" className={toggleClass(find.wholeWord)} title={t('large.find.wholeWord')} aria-pressed={find.wholeWord} onClick={() => setFind({ wholeWord: !find.wholeWord })}>
          <WholeWord size={16} />
        </button>
        <button type="button" className={toggleClass(find.regex)} title={t('large.find.regex')} aria-pressed={find.regex} onClick={() => setFind({ regex: !find.regex })}>
          <Regex size={16} />
        </button>
        <button type="button" className={iconButton} title={t('large.find.previous')} aria-label={t('large.find.previous')} disabled={running || !find.query} onClick={() => void largeFindNext(true)}>
          <ArrowUp size={16} />
        </button>
        <button type="button" className={iconButton} title={t('large.find.next')} aria-label={t('large.find.next')} disabled={running || !find.query} onClick={() => void largeFindNext(false)}>
          <ArrowDown size={16} />
        </button>
        <button type="button" className={iconButton} title={t('large.find.all')} aria-label={t('large.find.all')} disabled={running || !find.query} onClick={() => void largeFindAll()}>
          <List size={16} />
        </button>
        <button type="button" className={toggleClass(find.replace)} title={t('large.find.replace')} aria-pressed={find.replace} onClick={() => setFind({ replace: !find.replace })}>
          <Replace size={16} />
        </button>
        {running && status?.op && (
          <span className="ml-2 flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300" data-testid="large-op">
            {t(`large.op.${status.op.kind}`)} {Math.round(status.op.progress * 100)}%
            <button type="button" className="rounded border border-border px-2 py-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700" onClick={cancelLargeOp}>
              {t('large.op.cancel')}
            </button>
          </span>
        )}
        {!running && find.message && (
          <span className="ml-2 text-xs text-zinc-600 dark:text-zinc-300" role="status" data-testid="large-find-message">
            {find.message}
          </span>
        )}
        <button type="button" className={`${iconButton} ml-auto`} title={t('large.find.close')} aria-label={t('large.find.close')} onClick={close}>
          <X size={16} />
        </button>
      </div>
      {find.replace && (
        <div className="flex items-center gap-1 px-2 pb-1">
          <input
            className={`${fieldClass} max-w-80`}
            placeholder={t('large.find.replace')}
            aria-label={t('large.find.replace')}
            value={find.replacement}
            onChange={(e) => setFind({ replacement: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              if (e.key === 'Enter') {
                e.preventDefault()
                void largeReplaceOne()
              }
            }}
          />
          <button type="button" className={iconButton} title={t('large.find.replaceOne')} aria-label={t('large.find.replaceOne')} disabled={running || !find.query} onClick={() => void largeReplaceOne()}>
            <Replace size={16} />
          </button>
          <button type="button" className={iconButton} title={t('large.find.replaceAll')} aria-label={t('large.find.replaceAll')} disabled={running || !find.query} onClick={() => void largeReplaceAll()}>
            <ReplaceAll size={16} />
          </button>
        </div>
      )}
      {results && results.matches.length > 0 && (
        <div className="max-h-48 overflow-auto border-t border-border" aria-label={t('large.find.resultsTitle', { name })} data-testid="large-results">
          {results.matches.map((m, i) => (
            <button
              key={i}
              type="button"
              className="block w-full truncate px-3 py-0.5 text-left font-mono text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800"
              onClick={() => void goToLargeMatch(m.line, m.column + 1, m.length)}
            >
              <span className="mr-2 text-zinc-500">{t('large.find.line', { n: m.line + 1 })}</span>
              {m.preview}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function LargeGotoBar({ total, onGo }: { total: number; onGo: (line: number) => void }) {
  const t = useT()
  const [value, setValue] = useState('')
  const close = (): void => useLarge.getState().setGotoOpen(false)
  const go = (): void => {
    const n = Number.parseInt(value, 10)
    if (!Number.isFinite(n)) return
    close()
    onGo(Math.min(Math.max(1, n), total) - 1)
  }
  return (
    <form
      className="flex items-center gap-2 border-b border-border bg-zinc-50 px-2 py-1 text-sm dark:bg-zinc-900"
      onSubmit={(e) => {
        e.preventDefault()
        go()
      }}
      data-testid="large-goto"
    >
      <label className="flex items-center gap-2">
        {t('large.goto.prompt', { max: total.toLocaleString() })}
        <input
          autoFocus
          inputMode="numeric"
          className={`${fieldClass} w-40`}
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ''))}
          onKeyDown={(e) => e.key === 'Escape' && close()}
        />
      </label>
      <button type="submit" className="rounded border border-border px-3 py-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700">
        {t('large.goto.go')}
      </button>
      <button type="button" className={`${iconButton} ml-auto`} aria-label={t('large.find.close')} onClick={close}>
        <X size={16} />
      </button>
    </form>
  )
}
