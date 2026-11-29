// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Botão de uma ação do catálogo, comum à barra simples e à faixa de opções. Três tamanhos: só ícone (barra
 * simples), pequeno (ícone e texto numa linha) e grande (ícone em cima, texto embaixo). Ação com lista vira um
 * botão com seta; com clique e lista, um botão dividido (o clique executa, a seta abre a lista).
 */
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown } from 'lucide-react'
import { useT } from '@/i18n'
import { useShortcutText } from '@/keymap/dispatch'
import { contentClass, Entries } from '@/components/MenuBar'
import { isChecked, isEnabled, type BarAction, type Translate } from './catalog'
import type { BarContext } from './context'

export type ButtonSize = 'icon' | 'small' | 'large'

/** Tira as reticências do texto do menu ("Comparar arquivos..." → "Comparar arquivos"). */
export const plainLabel = (text: string): string => text.replace(/\s*(\.\.\.|…)$/, '')

/** Texto do botão: o curto, se houver, senão o completo. */
export const buttonText = (action: BarAction, t: Translate): string => plainLabel((action.short ?? action.label)(t))

/** Dica e texto acessível: o texto completo e o atalho atual (Mapeador de atalhos do teclado). */
export function useBarTip(): (action: BarAction) => string {
  const t = useT()
  const k = useShortcutText()
  return (action) => {
    const label = plainLabel(action.label(t))
    const keys = k(action.shortcutId ?? action.id)
    return keys ? `${label} (${keys})` : label
  }
}

const base =
  'mea-toolbar-icon flex shrink-0 items-center rounded text-zinc-700 outline-none hover:bg-zinc-200 active:bg-zinc-300 disabled:pointer-events-none disabled:text-zinc-300 data-[state=open]:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-accent/60'
const pressed = 'bg-zinc-200 text-accent'

/** Não tira o foco (e a seleção) do editor ao clicar. */
const keepFocus = (e: React.MouseEvent): void => e.preventDefault()

function Icon({ action, size }: { action: BarAction; size: ButtonSize }) {
  const I = action.icon
  return <I size={size === 'large' ? 22 : size === 'small' ? 15 : 17} strokeWidth={1.75} className="shrink-0" />
}

/** Os itens só são montados quando a lista abre (o conteúdo do Radix não existe fechado). */
function MenuItems({ action, ctx }: { action: BarAction; ctx: BarContext }) {
  const t = useT()
  return <Entries items={action.menu!(t, ctx)} />
}

function ActionMenu({ action, ctx }: { action: BarAction; ctx: BarContext }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content align="start" sideOffset={2} className={contentClass} onCloseAutoFocus={(e) => e.preventDefault()}>
        <MenuItems action={action} ctx={ctx} />
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  )
}

export function CommandButton({ action, ctx, size = 'icon', textless = false }: { action: BarAction; ctx: BarContext; size?: ButtonSize; textless?: boolean }) {
  const t = useT()
  const tip = useBarTip()
  const label = tip(action)
  const text = buttonText(action, t)
  const enabled = isEnabled(action, ctx)
  const checked = isChecked(action, ctx)
  const run = action.run
  const menu = action.menu

  const sizeClass =
    size === 'large' ? `${menu && run ? 'h-[52px]' : 'h-[66px]'} w-max min-w-11 max-w-[84px] flex-col justify-start gap-1 px-1 pt-1.5 text-center text-[11.5px] leading-tight` : size === 'small' ? `h-[22px] gap-1.5 text-[12px] ${textless ? 'px-1' : 'px-1.5'}` : 'p-[5px]'
  const caption =
    size === 'icon' || textless ? null : <span className={size === 'large' ? 'line-clamp-2 whitespace-normal break-words' : 'whitespace-nowrap'}>{text}</span>

  const content = <ActionMenu action={action} ctx={ctx} />

  // Só lista: o botão inteiro abre a lista.
  if (menu && !run) {
    return (
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger disabled={!enabled} title={label} aria-label={label} onMouseDown={keepFocus} className={`${base} ${sizeClass}`} data-action={action.id}>
          <Icon action={action} size={size} />
          {size === 'large' ? (
            <span className="line-clamp-2 whitespace-normal break-words">
              {text}
              <ChevronDown size={11} className="ml-0.5 inline align-middle" />
            </span>
          ) : (
            <>
              {caption}
              <ChevronDown size={11} />
            </>
          )}
        </DropdownMenu.Trigger>
        {content}
      </DropdownMenu.Root>
    )
  }

  const main = (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={action.checked ? checked : undefined}
      disabled={!enabled}
      onMouseDown={keepFocus}
      onClick={() => void run?.()}
      className={`${base} ${sizeClass} ${checked ? pressed : ''}`}
      data-action={action.id}
    >
      <Icon action={action} size={size} />
      {caption}
    </button>
  )
  if (!menu) return main

  // Botão dividido: clique + seta.
  const arrowLabel = action.menuLabel ? action.menuLabel(t) : label
  return (
    <div className={`flex shrink-0 ${size === 'large' ? 'flex-col items-stretch' : 'items-center'}`}>
      {main}
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          disabled={!enabled}
          title={arrowLabel}
          aria-label={arrowLabel}
          onMouseDown={keepFocus}
          className={`${base} justify-center ${size === 'large' ? 'h-[14px] px-1' : size === 'small' ? 'h-[22px] px-0.5' : '-ml-1 p-1'}`}
        >
          <ChevronDown size={11} />
        </DropdownMenu.Trigger>
        {content}
      </DropdownMenu.Root>
    </div>
  )
}
