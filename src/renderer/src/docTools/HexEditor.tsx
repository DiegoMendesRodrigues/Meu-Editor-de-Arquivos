// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir → Visualização hexadecimal: os bytes do arquivo no disco (deslocamento, hexadecimal e ASCII), lidos em
 * blocos pelo Main (o arquivo nunca é carregado inteiro; só as linhas visíveis são desenhadas). Editar troca bytes
 * sem mudar o tamanho do arquivo; gravar confere tamanho e data no Main (alterado por outro programa → confirmação
 * nativa). Ir para deslocamento e localizar sequência (hexadecimal ou texto) também rodam no Main.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FileText, Save, Undo2 } from 'lucide-react'
import { useT } from '@/i18n'
import { fieldClass, buttonClass, primaryButtonClass } from '@/components/Modal'
import { useNotice } from '@/store/notice'
import type { EditorDocument } from '@/store/documents'
import type { BinaryFileInfo } from '@shared/documentTools/api'
import { applyNibble, asciiChar, ByteCache, editRuns, HEX_BYTES_PER_ROW, HEX_CHUNK, hexByte, hexOffset, parseHexSequence, parseOffset } from '@/editor/documentTools/hexModel'
import { useDocTools } from './store'

const ROW_HEIGHT = 20
const remoteMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err)).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')

export function HexEditor({ doc }: { doc: EditorDocument }) {
  const t = useT()
  const path = doc.path!
  const showOffsets = useDocTools((s) => s.hexShowOffsets)
  const showHex = useDocTools((s) => s.hexShowHex)
  const showAscii = useDocTools((s) => s.hexShowAscii)
  const toggleColumn = useDocTools((s) => s.toggleHexColumn)
  const [info, setInfo] = useState<BinaryFileInfo | null>(null)
  const [error, setError] = useState('')
  const [, setVersion] = useState(0)
  const cache = useRef<ByteCache | null>(null)
  const loading = useRef(new Set<number>())
  const [edits, setEdits] = useState(() => new Map<number, number>())
  const [cursor, setCursor] = useState(0)
  const [highNibble, setHighNibble] = useState(true)
  const [pane, setPane] = useState<'hex' | 'ascii'>('hex')
  const [scrollTop, setScrollTop] = useState(0)
  const [height, setHeight] = useState(400)
  const [offsetInput, setOffsetInput] = useState('')
  const [findInput, setFindInput] = useState('')
  const [findAsText, setFindAsText] = useState(false)
  const [busy, setBusy] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    try {
      const i = await window.api.documentTools.binaryInfo(path)
      cache.current = new ByteCache(i.size)
      loading.current.clear()
      setInfo(i)
      setError('')
    } catch (err) {
      setError(remoteMessage(err))
    }
  }, [path])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const observer = new ResizeObserver(() => setHeight(el.clientHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [info])

  const rows = info ? Math.max(1, Math.ceil(info.size / HEX_BYTES_PER_ROW)) : 0
  const firstRow = Math.floor(scrollTop / ROW_HEIGHT)
  const visibleRows = Math.ceil(height / ROW_HEIGHT) + 1

  // Lê os blocos das linhas visíveis que ainda não chegaram.
  useEffect(() => {
    const c = cache.current
    if (!info || !c || info.size === 0) return
    const from = c.chunkIndex(firstRow * HEX_BYTES_PER_ROW)
    const to = c.chunkIndex(Math.min(info.size - 1, (firstRow + visibleRows) * HEX_BYTES_PER_ROW))
    for (let index = from; index <= to; index++) {
      if (c.has(index) || loading.current.has(index)) continue
      loading.current.add(index)
      const offset = index * HEX_CHUNK
      window.api.documentTools
        .binaryRead({ path, offset, length: Math.min(HEX_CHUNK, info.size - offset) })
        .then((res) => {
          if (cache.current !== c) return
          c.put(index, res.bytes)
          setVersion((v) => v + 1)
        })
        .catch((err) => setError(remoteMessage(err)))
        .finally(() => loading.current.delete(index))
    }
  }, [info, path, firstRow, visibleRows])

  const byteAt = (offset: number): number | undefined => edits.get(offset) ?? cache.current?.byte(offset)

  const moveTo = (offset: number, nibbleHigh = true): void => {
    if (!info || info.size === 0) return
    const next = Math.max(0, Math.min(info.size - 1, offset))
    setCursor(next)
    setHighNibble(nibbleHigh)
    const row = Math.floor(next / HEX_BYTES_PER_ROW)
    const el = scroller.current
    if (el) {
      if (row * ROW_HEIGHT < el.scrollTop) el.scrollTop = row * ROW_HEIGHT
      else if ((row + 1) * ROW_HEIGHT > el.scrollTop + el.clientHeight) el.scrollTop = (row + 1) * ROW_HEIGHT - el.clientHeight
    }
  }

  const setByte = (offset: number, value: number): void => {
    if (info?.readOnly) return useNotice.getState().show(t('hex.readOnly'))
    const original = cache.current?.byte(offset)
    const next = new Map(edits)
    if (original === value) next.delete(offset)
    else next.set(offset, value)
    setEdits(next)
  }

  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (!info) return
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -HEX_BYTES_PER_ROW, ArrowDown: HEX_BYTES_PER_ROW, PageUp: -HEX_BYTES_PER_ROW * (visibleRows - 1), PageDown: HEX_BYTES_PER_ROW * (visibleRows - 1) }
    if (e.key in step) {
      e.preventDefault()
      return moveTo(cursor + step[e.key]!)
    }
    if (e.key === 'Home') return void (e.preventDefault(), moveTo(e.ctrlKey ? 0 : cursor - (cursor % HEX_BYTES_PER_ROW)))
    if (e.key === 'End') return void (e.preventDefault(), moveTo(e.ctrlKey ? info.size - 1 : cursor - (cursor % HEX_BYTES_PER_ROW) + HEX_BYTES_PER_ROW - 1))
    if (e.key === 'Tab') {
      e.preventDefault()
      return setPane(pane === 'hex' ? 'ascii' : 'hex')
    }
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1) return
    const current = byteAt(cursor)
    if (current === undefined) return
    if (pane === 'hex') {
      if (!/^[0-9a-fA-F]$/.test(e.key)) return
      e.preventDefault()
      setByte(cursor, applyNibble(current, e.key, highNibble))
      if (highNibble) setHighNibble(false)
      else moveTo(cursor + 1)
    } else {
      const code = e.key.charCodeAt(0)
      if (code < 0x20 || code > 0x7e) return
      e.preventDefault()
      setByte(cursor, code)
      moveTo(cursor + 1)
    }
  }

  const save = async (): Promise<void> => {
    if (!info || edits.size === 0) return
    setBusy(true)
    try {
      const result = await window.api.documentTools.binaryWrite({ path, edits: editRuns(edits), expectedSize: info.size, expectedMtimeMs: info.mtimeMs })
      if (result.status === 'saved') {
        setEdits(new Map())
        cache.current = new ByteCache(result.info.size)
        loading.current.clear()
        setInfo(result.info)
        useNotice.getState().show(t('hex.saved', { n: edits.size }))
      }
    } catch (err) {
      setError(remoteMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const goToOffset = (): void => {
    if (!info) return
    const offset = parseOffset(offsetInput, info.size)
    if (offset === null) return useNotice.getState().show(t('hex.badOffset'))
    moveTo(offset)
    grid.current?.focus()
  }

  const find = async (backwards: boolean): Promise<void> => {
    const pattern = parseHexSequence(findInput, findAsText)
    if (!pattern) return useNotice.getState().show(t('hex.badPattern'))
    setBusy(true)
    try {
      const at = await window.api.documentTools.binaryFind({ path, pattern, from: backwards ? cursor - 1 : cursor + 1, backwards })
      if (at < 0) useNotice.getState().show(t('hex.notFound'))
      else moveTo(at)
      grid.current?.focus()
    } catch (err) {
      setError(remoteMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const rowsToDraw = useMemo(() => {
    const list: number[] = []
    for (let r = firstRow; r < Math.min(rows, firstRow + visibleRows); r++) list.push(r)
    return list
  }, [firstRow, visibleRows, rows])

  const cursorValue = byteAt(cursor)

  return (
    <div className="flex h-full flex-col bg-surface text-sm" data-testid="hex-editor">
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-chrome px-2 py-1">
        <button type="button" className={`${buttonClass} flex items-center gap-1`} onClick={() => useDocTools.getState().setHex(doc.id, false)} title={t('hex.backToText')}>
          <FileText size={14} />
          {t('hex.backToText')}
        </button>
        <button type="button" className={`${primaryButtonClass} flex items-center gap-1`} disabled={busy || edits.size === 0} onClick={() => void save()}>
          <Save size={14} />
          {t('hex.save')}
        </button>
        <button type="button" className={`${buttonClass} flex items-center gap-1`} disabled={edits.size === 0} onClick={() => setEdits(new Map())}>
          <Undo2 size={14} />
          {t('hex.discard')}
        </button>
        <form
          className="flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            goToOffset()
          }}
        >
          <input className={`${fieldClass} w-28`} aria-label={t('hex.offset')} placeholder={t('hex.offset')} value={offsetInput} onChange={(e) => setOffsetInput(e.target.value)} />
          <button type="submit" className={buttonClass}>
            {t('goTo.go')}
          </button>
        </form>
        <form
          className="flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            void find(false)
          }}
        >
          <input className={`${fieldClass} w-40`} aria-label={t('hex.find')} placeholder={findAsText ? t('hex.findText') : t('hex.findHex')} value={findInput} onChange={(e) => setFindInput(e.target.value)} />
          <label className="flex items-center gap-1 text-xs">
            <input type="checkbox" checked={findAsText} onChange={(e) => setFindAsText(e.target.checked)} />
            {t('hex.asText')}
          </label>
          <button type="submit" className={buttonClass} disabled={busy}>
            {t('hex.findNext')}
          </button>
          <button type="button" className={buttonClass} disabled={busy} onClick={() => void find(true)}>
            {t('hex.findPrevious')}
          </button>
        </form>
        <div className="ml-auto flex items-center gap-2 text-xs">
          {(['hexShowOffsets', 'hexShowHex', 'hexShowAscii'] as const).map((c) => (
            <label key={c} className="flex items-center gap-1">
              <input type="checkbox" checked={c === 'hexShowOffsets' ? showOffsets : c === 'hexShowHex' ? showHex : showAscii} onChange={() => toggleColumn(c)} />
              {t(c === 'hexShowOffsets' ? 'hex.col.offset' : c === 'hexShowHex' ? 'hex.col.hex' : 'hex.col.ascii')}
            </label>
          ))}
        </div>
      </div>
      {error && <p className="px-3 py-1 text-red-600">{error}</p>}
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-auto font-mono text-[13px] outline-none"
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      >
        <div
          ref={grid}
          tabIndex={0}
          role="grid"
          aria-label={t('menu.view.hex')}
          className="relative outline-none"
          style={{ height: rows * ROW_HEIGHT }}
          onKeyDown={onKeyDown}
        >
          {rowsToDraw.map((r) => {
            const base = r * HEX_BYTES_PER_ROW
            const count = info ? Math.min(HEX_BYTES_PER_ROW, info.size - base) : 0
            const cells = Array.from({ length: Math.max(0, count) }, (_, i) => base + i)
            return (
              <div key={r} role="row" className="absolute left-0 flex gap-4 whitespace-pre px-3" style={{ top: r * ROW_HEIGHT, height: ROW_HEIGHT, lineHeight: `${ROW_HEIGHT}px` }}>
                {showOffsets && <span className="text-zinc-400">{hexOffset(base)}</span>}
                {showHex && (
                  <span className="flex">
                    {cells.map((off, i) => {
                      const b = byteAt(off)
                      const selected = off === cursor
                      return (
                        <span
                          key={off}
                          role="gridcell"
                          data-offset={off}
                          onMouseDown={() => {
                            setPane('hex')
                            moveTo(off)
                          }}
                          className={`${i === 8 ? 'ml-2' : ''} mr-1 cursor-default ${edits.has(off) ? 'text-red-600' : ''} ${selected ? (pane === 'hex' ? 'bg-accent text-white' : 'outline outline-1 outline-accent') : ''}`}
                        >
                          {b === undefined ? '··' : hexByte(b)}
                        </span>
                      )
                    })}
                  </span>
                )}
                {showAscii && (
                  <span className="flex">
                    {cells.map((off) => {
                      const b = byteAt(off)
                      const selected = off === cursor
                      return (
                        <span
                          key={off}
                          onMouseDown={() => {
                            setPane('ascii')
                            moveTo(off)
                          }}
                          className={`cursor-default ${edits.has(off) ? 'text-red-600' : ''} ${selected ? (pane === 'ascii' ? 'bg-accent text-white' : 'outline outline-1 outline-accent') : ''}`}
                        >
                          {b === undefined ? ' ' : asciiChar(b)}
                        </span>
                      )
                    })}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div className="flex gap-4 border-t border-border bg-chrome px-3 py-0.5 text-xs text-zinc-600" data-testid="hex-status">
        {info && (
          <>
            <span>{t('hex.size', { n: info.size })}</span>
            <span>{t('hex.position', { hex: hexOffset(cursor), dec: cursor })}</span>
            {cursorValue !== undefined && <span>{t('hex.value', { hex: hexByte(cursorValue), dec: cursorValue })}</span>}
            {edits.size > 0 && <span className="text-red-600">{t('hex.changes', { n: edits.size })}</span>}
            {info.readOnly && <span>{t('hex.readOnly')}</span>}
          </>
        )}
      </div>
    </div>
  )
}
