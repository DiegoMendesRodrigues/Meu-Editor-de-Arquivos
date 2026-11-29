// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Atalhos em uso: os padrão do registro com as trocas do usuário (Preferências → Mapeador de atalhos do teclado).
 * - Comandos do app: um ouvinte na janela (fase de captura) atende antes do Monaco e dos campos.
 * - Comandos do editor de código: o atalho trocado vira regra do Monaco (tira o padrão e põe o novo).
 */
import { useEffect } from 'react'
import type { IDisposable } from 'monaco-editor'
import { monaco } from '@/editor/monacoSetup'
import { usePrefs } from '@/store/prefs'
import { comboFromEvent, displayCombo, monacoParts } from './keys'
import { effectiveKeys, KEY_COMMAND_BY_ID, KEY_COMMANDS, type KeyCommand } from './registry'
export { commandsUsing } from './edit'

const DEFAULT_MONACO_WHEN = 'editorTextFocus && !editorReadonly'

/** Enquanto o mapeador grava um atalho, as teclas não disparam comandos. */
let suspended = false
export const suspendShortcuts = (on: boolean): void => {
  suspended = on
}

type Overrides = Record<string, string[]>

let indexFor: Overrides | null = null
let index = new Map<string, KeyCommand[]>()

/** Teclas → comandos do app (os do Monaco ficam com ele). */
function appIndex(overrides: Overrides): Map<string, KeyCommand[]> {
  if (indexFor === overrides) return index
  index = new Map()
  for (const command of KEY_COMMANDS) {
    if (command.monaco) continue
    // Atalho do sistema (Alt+F4) só é atendido aqui se o usuário trocou.
    if (command.system && !overrides[command.id]) continue
    for (const combo of effectiveKeys(command, overrides)) index.set(combo, [...(index.get(combo) ?? []), command])
  }
  indexFor = overrides
  return index
}

/** Texto do atalho de um comando nos menus e dicas ("Ctrl+S"), ou undefined se não tiver. */
export function shortcutText(id: string, overrides: Overrides): string | undefined {
  const command = KEY_COMMAND_BY_ID.get(id)
  const first = command ? effectiveKeys(command, overrides)[0] : undefined
  return first ? displayCombo(first) : undefined
}

/** Função para os menus: id do comando → texto do atalho atual. */
export function useShortcutText(): (id: string) => string | undefined {
  const overrides = usePrefs((s) => s.prefs.keybindings)
  return (id) => shortcutText(id, overrides)
}

function monacoKeybinding(combo: string): number | null {
  const parts = monacoParts(combo)
  const code = parts ? (monaco.KeyCode as unknown as Record<string, number>)[parts.keyCode] : undefined
  if (!parts || code === undefined) return null
  const { KeyMod } = monaco
  return (parts.ctrl ? KeyMod.CtrlCmd : 0) | (parts.alt ? KeyMod.Alt : 0) | (parts.shift ? KeyMod.Shift : 0) | code
}

let monacoRules: IDisposable | null = null

/** Refaz as regras do Monaco para os comandos de editor com atalho trocado. */
export function applyMonacoKeybindings(overrides: Overrides): void {
  monacoRules?.dispose()
  const rules: { keybinding: number; command: string; when?: string }[] = []
  for (const command of KEY_COMMANDS) {
    if (!command.monaco || !overrides[command.id]) continue
    for (const combo of command.keys ?? []) {
      const keybinding = monacoKeybinding(combo)
      if (keybinding !== null) rules.push({ keybinding, command: `-${command.monaco}` })
    }
    for (const combo of overrides[command.id]!) {
      const keybinding = monacoKeybinding(combo)
      if (keybinding !== null) rules.push({ keybinding, command: command.monaco, when: command.monacoWhen ?? DEFAULT_MONACO_WHEN })
    }
  }
  monacoRules = rules.length > 0 ? monaco.editor.addKeybindingRules(rules) : null
}

/** Atende os atalhos do app e mantém as regras do Monaco em dia com as preferências. */
export function useKeymap(): void {
  const overrides = usePrefs((s) => s.prefs.keybindings)
  useEffect(() => applyMonacoKeybindings(overrides), [overrides])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (suspended) return
      const combo = comboFromEvent(e)
      if (!combo) return
      const { prefs } = usePrefs.getState()
      const target = e.target instanceof Element ? e.target : null
      // Autocompletar desligado: Ctrl+Espaço também não abre as sugestões do editor.
      if (!prefs.autocomplete && combo === 'Ctrl+Space' && target?.closest('.monaco-editor')) {
        e.preventDefault()
        e.stopPropagation()
        return
      }
      // No terminal, as teclas vão para o shell (Ctrl+W apaga palavra, Ctrl+R busca no histórico...).
      const inTerminal = !!target?.closest('[data-terminal]')
      for (const command of appIndex(prefs.keybindings).get(combo) ?? []) {
        if (inTerminal && !command.inTerminal) continue
        if (command.when && !command.when()) continue
        e.preventDefault()
        e.stopPropagation()
        void command.run()
        return
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])
}
