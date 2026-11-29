// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Barra simples: só ícones, com o núcleo comum e o perfil do tipo de documento ativo (ou a lista personalizada
 * dele). O que não couber na largura vai para o botão "⋯ Mais", que também abre "Personalizar barra...".
 */
import { useLayoutEffect, useRef, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { MoreHorizontal } from 'lucide-react'
import * as cmd from '@/commands'
import { useT } from '@/i18n'
import { usePrefs } from '@/store/prefs'
import { contentClass, Entries, type Entry } from '@/components/MenuBar'
import { BAR_ACTIONS, SEPARATOR, isChecked, isEnabled, type BarAction, type Translate } from './catalog'
import { CommandButton, useBarTip } from './CommandButton'
import { PreviewToggle } from './PreviewToggle'
import { simpleBarFor } from './simpleProfiles'
import { fitCount } from './simpleLayout'
import type { BarContext } from './context'

/** Ações extras que aparecem sozinhas (arquivo remoto, problemas), fora da personalização. */
function contextualExtras(ctx: BarContext, ids: readonly string[]): string[] {
  const extra: string[] = []
  if (ctx.remote) extra.push('remote.publish', 'remote.refresh', 'remote.compare')
  if (ctx.problemCount > 0 && !ids.includes('lint.panel')) extra.push('lint.panel')
  return extra.length > 0 ? [SEPARATOR, ...extra] : []
}

/** Item do menu "⋯ Mais" para uma ação. */
export function actionEntry(action: BarAction, ctx: BarContext, t: Translate, tip: (a: BarAction) => string): Entry {
  const enabled = isEnabled(action, ctx)
  const label = tip(action)
  if (action.menu) {
    const items = enabled ? action.menu(t, ctx) : []
    return { label, items: action.run ? [{ label, action: enabled ? () => void action.run!() : undefined }, 'separator', ...items] : items }
  }
  return { label, checked: isChecked(action, ctx), action: enabled && action.run ? () => void action.run!() : undefined }
}

function MoreMenu({ ids, ctx }: { ids: readonly string[]; ctx: BarContext }) {
  const t = useT()
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        title={t('bar.more')}
        aria-label={t('bar.more')}
        onMouseDown={(e) => e.preventDefault()}
        className="mea-toolbar-icon flex shrink-0 items-center rounded p-[5px] text-zinc-700 outline-none hover:bg-zinc-200 data-[state=open]:bg-zinc-200"
      >
        <MoreHorizontal size={17} strokeWidth={1.75} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={2} className={contentClass} onCloseAutoFocus={(e) => e.preventDefault()}>
          <MoreItems ids={ids} ctx={ctx} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

function MoreItems({ ids, ctx }: { ids: readonly string[]; ctx: BarContext }) {
  const t = useT()
  const tip = useBarTip()
  const items: Entry[] = []
  for (const id of ids) {
    if (id === SEPARATOR) {
      if (items.length > 0 && items[items.length - 1] !== 'separator') items.push('separator')
      continue
    }
    const action = BAR_ACTIONS.get(id)
    if (action) items.push(actionEntry(action, ctx, t, tip))
  }
  if (items.length > 0 && items[items.length - 1] !== 'separator') items.push('separator')
  items.push({ label: t('menu.view.customizeBar'), action: cmd.openCustomizeBar })
  return <Entries items={items} />
}

export function SimpleBar({ ctx }: { ctx: BarContext }) {
  const custom = usePrefs((s) => s.prefs.simpleBarCustom)
  const base = simpleBarFor(ctx.kind, custom)
  const ids = [...base, ...contextualExtras(ctx, base)]
  const boxRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(10_000)

  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    setWidth(box.clientWidth)
    const observer = new ResizeObserver(() => setWidth(box.clientWidth))
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  const count = fitCount(ids, width)
  const shown = ids.slice(0, count)
  const hidden = ids.slice(count)

  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border bg-surface px-2" data-testid="simple-bar" data-kind={ctx.kind}>
      <div ref={boxRef} className="flex min-w-0 flex-1 items-center gap-0.5 overflow-hidden" data-testid="toolbar-icons">
        {shown.map((id, i) => {
          if (id === SEPARATOR) return <div key={`sep-${i}`} className="mx-1 h-5 w-px shrink-0 bg-zinc-300" />
          const action = BAR_ACTIONS.get(id)
          return action ? <CommandButton key={id} action={action} ctx={ctx} /> : null
        })}
        <MoreMenu ids={hidden} ctx={ctx} />
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <PreviewToggle ctx={ctx} />
      </div>
    </div>
  )
}
