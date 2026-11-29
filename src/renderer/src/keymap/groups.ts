// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Ajuda → Atalhos de teclado: os atalhos em uso (com as trocas do usuário), agrupados por menu. */
import type { MessageKey, Params } from '@shared/i18n'
import { displayCombo } from './keys'
import { effectiveKeys, KEY_COMMANDS } from './registry'

type Translate = (key: MessageKey, params?: Params) => string

export interface ShortcutGroup {
  title: string
  items: { keys: string; action: string }[]
}

/** Teclas fixas (do editor ou do mouse), que não passam pelo mapeador. */
const FIXED: { group: MessageKey; keys: (t: Translate) => string; action: MessageKey }[] = [
  { group: 'menu.edit', keys: (t) => t('sc.altClickKeys'), action: 'sc.addCursor' },
  { group: 'menu.edit', keys: (t) => t('menu.edit.columnSelectionKeys'), action: 'menu.edit.columnSelection' },
  { group: 'menu.edit', keys: () => 'Tab / Shift+Tab', action: 'sc.indent' },
  { group: 'menu.edit', keys: () => 'Ctrl+.', action: 'spell.suggestions' },
  { group: 'menu.view', keys: (t) => t('sc.zoomWheelKeys'), action: 'sc.zoomWheel' },
  { group: 'menu.tools', keys: () => 'Ctrl+Enter', action: 'sc.apiSend' },
  { group: 'menu.tools', keys: () => 'Esc', action: 'sc.apiCancel' }
]

export function currentShortcutGroups(t: Translate, overrides: Record<string, string[]>): ShortcutGroup[] {
  const groups = new Map<MessageKey, ShortcutGroup>()
  const group = (key: MessageKey): ShortcutGroup => {
    let g = groups.get(key)
    if (!g) groups.set(key, (g = { title: t(key), items: [] }))
    return g
  }
  for (const command of KEY_COMMANDS) {
    const keys = effectiveKeys(command, overrides)
    if (keys.length > 0) group(command.group).items.push({ keys: keys.map(displayCombo).join(' / '), action: command.label(t) })
  }
  for (const fixed of FIXED) group(fixed.group).items.push({ keys: fixed.keys(t), action: t(fixed.action) })
  return [...groups.values()]
}
