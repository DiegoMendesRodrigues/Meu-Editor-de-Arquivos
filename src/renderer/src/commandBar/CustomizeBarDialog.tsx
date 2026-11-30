// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * "Personalizar barra...": escolhe os ícones da barra simples para cada tipo de documento (incluir, tirar,
 * reordenar, separadores) e restaura o padrão do tipo. Grava só o que difere do padrão (`prefs.simpleBarCustom`).
 */
import { useId, useMemo, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { useT } from '@/i18n'
import { useDialogs } from '@/store/dialogs'
import { usePrefs } from '@/store/prefs'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { BAR_ACTIONS, SEPARATOR, offeredFor } from './catalog'
import { plainLabel } from './CommandButton'
import { DOC_KINDS, type DocKind } from './docKind'
import { defaultSimpleBar, simpleBarFor, withCustomBar } from './simpleProfiles'
import { useBarContext } from './context'

const iconButton = `${buttonClass} flex items-center justify-center !px-2`

export function CustomizeBarDialog() {
  const t = useT()
  const close = useDialogs((s) => s.close)
  const ctx = useBarContext()
  const custom = usePrefs((s) => s.prefs.simpleBarCustom)
  const update = usePrefs((s) => s.update)
  const [kind, setKind] = useState<DocKind>(ctx.kind)
  // Listas em edição de cada tipo (só as que o usuário mexeu).
  const [draft, setDraft] = useState<Partial<Record<DocKind, string[]>>>({})
  const list = draft[kind] ?? simpleBarFor(kind, custom)
  const [selected, setSelected] = useState<number>(-1)
  const [available, setAvailable] = useState<string>('')
  const kindId = useId()
  const availId = useId()
  const listId = useId()

  const name = (id: string): string => (id === SEPARATOR ? `── ${t('customizeBar.separator')} ──` : plainLabel(BAR_ACTIONS.get(id)?.label(t) ?? id))

  const offered = useMemo(
    () =>
      [...BAR_ACTIONS.values()]
        .filter((a) => offeredFor(a, kind) && !list.includes(a.id))
        .map((a) => ({ id: a.id, label: plainLabel(a.label(t)) }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [kind, list, t]
  )

  const setList = (next: string[], select = selected): void => {
    setDraft({ ...draft, [kind]: next })
    setSelected(select)
  }
  const add = (): void => {
    if (!available) return
    const at = selected >= 0 ? selected + 1 : list.length
    setList([...list.slice(0, at), available, ...list.slice(at)], at)
    setAvailable('')
  }
  const addSeparator = (): void => {
    const at = selected >= 0 ? selected + 1 : list.length
    setList([...list.slice(0, at), SEPARATOR, ...list.slice(at)], at)
  }
  const remove = (): void => {
    if (selected < 0) return
    setList(list.filter((_, i) => i !== selected), Math.min(selected, list.length - 2))
  }
  const move = (delta: number): void => {
    const to = selected + delta
    if (selected < 0 || to < 0 || to >= list.length) return
    const next = [...list]
    ;[next[selected], next[to]] = [next[to]!, next[selected]!]
    setList(next, to)
  }
  const restore = (): void => setList(defaultSimpleBar(kind), -1)

  const save = (): void => {
    let next = { ...custom }
    for (const k of DOC_KINDS) if (draft[k]) next = withCustomBar(next, k, draft[k]!)
    void update({ simpleBarCustom: next })
    close()
  }

  return (
    <Modal title={t('customizeBar.title')} description={t('customizeBar.description')} onClose={close}>
      <div className="flex flex-col gap-3 p-4 text-sm">
        <div className="flex items-center gap-2">
          <label htmlFor={kindId} className="font-medium">
            {t('customizeBar.kind')}
          </label>
          <select
            id={kindId}
            value={kind}
            onChange={(e) => {
              setKind(e.target.value as DocKind)
              setSelected(-1)
              setAvailable('')
            }}
            className={`${fieldClass} w-auto`}
          >
            {DOC_KINDS.map((k) => (
              <option key={k} value={k}>
                {t(`bar.kind.${k}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr_auto] gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor={availId} className="font-medium">
              {t('customizeBar.available')}
            </label>
            <select id={availId} size={14} value={available} onChange={(e) => setAvailable(e.target.value)} onDoubleClick={add} className={`${fieldClass} h-[min(18rem,40vh)]`}>
              {offered.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-center gap-2">
            <button type="button" className={iconButton} onClick={add} disabled={!available} title={t('customizeBar.add')} aria-label={t('customizeBar.add')}>
              <ArrowRight size={15} />
            </button>
            <button type="button" className={iconButton} onClick={remove} disabled={selected < 0} title={t('customizeBar.remove')} aria-label={t('customizeBar.remove')}>
              <ArrowLeft size={15} />
            </button>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={listId} className="font-medium">
              {t('customizeBar.onBar')}
            </label>
            <select
              id={listId}
              size={14}
              value={selected >= 0 ? String(selected) : ''}
              onChange={(e) => setSelected(Number(e.target.value))}
              onDoubleClick={remove}
              className={`${fieldClass} h-[min(18rem,40vh)]`}
            >
              {list.map((id, i) => (
                <option key={`${id}-${i}`} value={String(i)}>
                  {name(id)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-center gap-2">
            <button type="button" className={iconButton} onClick={() => move(-1)} disabled={selected <= 0} title={t('customizeBar.up')} aria-label={t('customizeBar.up')}>
              <ArrowUp size={15} />
            </button>
            <button
              type="button"
              className={iconButton}
              onClick={() => move(1)}
              disabled={selected < 0 || selected >= list.length - 1}
              title={t('customizeBar.down')}
              aria-label={t('customizeBar.down')}
            >
              <ArrowDown size={15} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className={buttonClass} onClick={addSeparator}>
            {t('customizeBar.addSeparator')}
          </button>
          <button type="button" className={buttonClass} onClick={restore}>
            {t('customizeBar.restore')}
          </button>
          <div className="flex-1" />
          <button type="button" className={buttonClass} onClick={close}>
            {t('common.cancel')}
          </button>
          <button type="button" className={primaryButtonClass} onClick={save}>
            {t('common.save')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
