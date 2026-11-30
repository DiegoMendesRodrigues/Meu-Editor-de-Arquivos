// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Faixa de opções (Ribbon), logo abaixo do menu clássico. Abas fixas e contextuais; cada aba tem grupos com
 * botões grandes e pequenos. Em janelas estreitas a faixa encolhe aos poucos: primeiro os pequenos perdem o texto,
 * depois os grandes viram pequenos e, por fim, os grupos da direita viram um botão com lista. Duplo clique numa
 * aba ou Ctrl+F1 recolhe a faixa (fica só a linha de abas; clicar numa aba abre o painel por cima do editor).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, ChevronUp } from 'lucide-react'
import * as cmd from '@/commands'
import { useT } from '@/i18n'
import { useShortcutText } from '@/keymap/dispatch'
import { usePrefs } from '@/store/prefs'
import { contentClass, Entries, type Entry } from '@/components/MenuBar'
import { BAR_ACTIONS, type BarAction } from './catalog'
import { CommandButton, useBarTip } from './CommandButton'
import { PreviewToggle } from './PreviewToggle'
import { actionEntry } from './SimpleBar'
import { visibleGroups, visibleTabs, type RibbonGroup, type RibbonTab } from './ribbonTabs'
import type { BarContext } from './context'

const TAB_KEY = 'ribbon.tab'
// As abas da faixa são um grupo de opções (role radio), para não se confundir com as abas dos documentos (role tab).

const actionsOf = (ids: readonly string[] | undefined): BarAction[] => (ids ?? []).map((id) => BAR_ACTIONS.get(id)).filter((a): a is BarAction => !!a)

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

/** Grupo inteiro como um botão com lista (último nível de redução). */
function CollapsedGroup({ group, ctx }: { group: RibbonGroup; ctx: BarContext }) {
  const t = useT()
  const actions = [...actionsOf(group.large), ...actionsOf(group.small)]
  const Icon = actions[0]?.icon
  return (
    <div className="flex h-full shrink-0 flex-col border-r border-border px-1" data-group={group.id}>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          title={t(group.label)}
          aria-label={t(group.label)}
          onMouseDown={(e) => e.preventDefault()}
          className="mea-toolbar-icon mt-1 flex h-[66px] min-w-11 max-w-[84px] flex-col items-center justify-start gap-1 rounded px-1 pt-1.5 text-center text-[11.5px] leading-tight text-zinc-700 outline-none hover:bg-zinc-200 data-[state=open]:bg-zinc-200"
        >
          {Icon && <Icon size={22} strokeWidth={1.75} />}
          <span className="line-clamp-2">{t(group.label)}</span>
          <ChevronDown size={11} />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={2} className={contentClass} onCloseAutoFocus={(e) => e.preventDefault()}>
            <GroupEntries actions={actions} ctx={ctx} />
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <div className="mt-auto truncate pb-0.5 text-center text-[11px] text-zinc-500">{' '}</div>
    </div>
  )
}

function GroupEntries({ actions, ctx }: { actions: BarAction[]; ctx: BarContext }) {
  const t = useT()
  const tip = useBarTip()
  const items: Entry[] = actions.map((a) => actionEntry(a, ctx, t, tip))
  return <Entries items={items} />
}

function Group({ group, ctx, level }: { group: RibbonGroup; ctx: BarContext; level: number }) {
  const t = useT()
  const large = actionsOf(group.large)
  const small = actionsOf(group.small)
  const smallTextless = group.iconsOnly || level >= 1
  const largeAsSmall = level >= 2
  const smallList = largeAsSmall ? [...large, ...small] : small
  // Grade só de ícones (formatação): mais colunas, três linhas.
  const rows = 3
  return (
    <div role="group" aria-label={t(group.label)} className="flex h-full shrink-0 flex-col border-r border-border px-1.5 last:border-r-0" data-group={group.id}>
      <div className="flex flex-1 items-start gap-0.5 pt-1">
        {!largeAsSmall && large.map((a) => <CommandButton key={a.id} action={a} ctx={ctx} size="large" />)}
        {chunk(smallList, rows).map((column, i) => (
          <div key={i} className="flex flex-col items-start">
            {column.map((a) => (
              <CommandButton key={a.id} action={a} ctx={ctx} size="small" textless={smallTextless} />
            ))}
          </div>
        ))}
      </div>
      <div className="truncate pb-0.5 text-center text-[11px] text-zinc-500">{t(group.label)}</div>
    </div>
  )
}

function Panel({ tab, ctx, onAction }: { tab: RibbonTab; ctx: BarContext; onAction?: () => void }) {
  const groups = visibleGroups(tab, ctx)
  const rowRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const key = `${tab.id}|${groups.map((g) => g.id).join(',')}|${width}`
  const [fit, setFit] = useState({ key: '', level: 0 })
  const level = fit.key === key ? fit.level : 0
  const maxLevel = 2 + groups.length

  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) return
    setWidth(row.clientWidth)
    const observer = new ResizeObserver(() => setWidth(row.clientWidth))
    observer.observe(row)
    return () => observer.disconnect()
  }, [])

  // Reduz um nível por vez até caber (antes de pintar a tela).
  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) return
    if (row.scrollWidth > row.clientWidth + 1 && level < maxLevel) setFit({ key, level: level + 1 })
    else if (fit.key !== key) setFit({ key, level })
  })

  const collapsedFrom = Math.max(0, groups.length - Math.max(0, level - 2))
  return (
    <div
      ref={rowRef}
      role="region"
      id={`ribbon-panel-${tab.id}`}
      aria-labelledby={`ribbon-tab-${tab.id}`}
      data-testid="ribbon-panel"
      data-level={level}
      className="flex h-[92px] items-stretch overflow-hidden px-1"
      onClick={(e) => {
        const button = (e.target as HTMLElement).closest('button')
        if (button && !button.hasAttribute('aria-haspopup')) onAction?.()
      }}
    >
      {groups.map((g, i) => (i >= collapsedFrom ? <CollapsedGroup key={g.id} group={g} ctx={ctx} /> : <Group key={g.id} group={g} ctx={ctx} level={level} />))}
    </div>
  )
}

export function Ribbon({ ctx }: { ctx: BarContext }) {
  const t = useT()
  const k = useShortcutText()
  const collapsed = usePrefs((s) => s.prefs.ribbonCollapsed)
  const tabs = visibleTabs(ctx)
  const [chosen, setChosen] = useState<string>(() => localStorage.getItem(TAB_KEY) ?? 'home')
  const active = tabs.find((tab) => tab.id === chosen) ?? tabs[0]!
  const [overlay, setOverlay] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef(new Map<string, HTMLButtonElement>())

  const choose = (id: string): void => {
    setChosen(id)
    localStorage.setItem(TAB_KEY, id)
  }

  // Recolhida: o painel aberto por cima fecha ao clicar fora (menus do Radix ficam fora da faixa, mas contam como dentro).
  useEffect(() => {
    if (!overlay) return
    const onDown = (e: PointerEvent): void => {
      const target = e.target as HTMLElement
      if (rootRef.current?.contains(target) || target.closest('[data-radix-popper-content-wrapper]')) return
      setOverlay(false)
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOverlay(false)
    }
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('keydown', onKey)
    }
  }, [overlay])

  useEffect(() => {
    if (!collapsed) setOverlay(false)
  }, [collapsed])

  const onTabKey = (e: React.KeyboardEvent, index: number): void => {
    let next = index
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    else return
    e.preventDefault()
    const id = tabs[next]!.id
    choose(id)
    tabRefs.current.get(id)?.focus()
  }

  const collapseKeys = k('view.ribbonCollapse')
  const collapseLabel = (key: 'bar.ribbonCollapse' | 'bar.ribbonExpand'): string => (collapseKeys ? `${t(key)} (${collapseKeys})` : t(key))
  const showPanel = !collapsed || overlay

  return (
    <div ref={rootRef} className="relative z-30 shrink-0 border-b border-border bg-surface" data-testid="ribbon" data-collapsed={collapsed ? 'true' : 'false'}>
      <div className="flex h-[30px] items-end gap-0.5 px-2">
        <div role="radiogroup" aria-label={t('bar.ribbon')} className="flex min-w-0 flex-1 items-end gap-0.5 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((tab, i) => {
            const selected = tab.id === active.id && showPanel
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  if (el) tabRefs.current.set(tab.id, el)
                  else tabRefs.current.delete(tab.id)
                }}
                type="button"
                role="radio"
                id={`ribbon-tab-${tab.id}`}
                aria-checked={tab.id === active.id}
                aria-controls={`ribbon-panel-${tab.id}`}
                tabIndex={tab.id === active.id ? 0 : -1}
                data-contextual={tab.contextual ? 'true' : undefined}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  if (collapsed) setOverlay(!(overlay && tab.id === active.id))
                  choose(tab.id)
                }}
                onDoubleClick={() => {
                  setOverlay(false)
                  cmd.toggleRibbonCollapsed()
                }}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`shrink-0 whitespace-nowrap rounded-t px-3 py-1 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
                  tab.contextual ? 'font-medium text-accent' : 'text-zinc-700'
                } ${selected ? '-mb-px border border-b-surface border-border bg-surface' : 'border border-transparent hover:bg-zinc-100'} ${
                  tab.contextual ? 'border-t-2 border-t-accent' : ''
                }`}
              >
                {t(tab.label)}
              </button>
            )
          })}
        </div>
        <div className="flex shrink-0 items-center gap-1 pb-0.5">
          <PreviewToggle ctx={ctx} />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setOverlay(false)
              cmd.toggleRibbonCollapsed()
            }}
            title={collapsed ? collapseLabel('bar.ribbonExpand') : collapseLabel('bar.ribbonCollapse')}
            aria-label={collapsed ? collapseLabel('bar.ribbonExpand') : collapseLabel('bar.ribbonCollapse')}
            className="rounded p-1 text-zinc-600 hover:bg-zinc-200"
          >
            {collapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        </div>
      </div>
      {showPanel && (
        <div className={`border-t border-border bg-surface ${collapsed ? 'absolute inset-x-0 top-full shadow-lg' : ''}`}>
          <Panel key={active.id} tab={active} ctx={ctx} onAction={collapsed ? () => setOverlay(false) : undefined} />
        </div>
      )}
    </div>
  )
}
