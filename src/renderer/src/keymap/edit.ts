// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Trocas de atalho do mapeador: as preferências guardam só o que difere do padrão. */
import { effectiveKeys, KEY_COMMAND_BY_ID, KEY_COMMANDS, type KeyCommand } from './registry'

export type Overrides = Record<string, string[]>

/** Comandos que usam o atalho (para o aviso de conflito do mapeador). */
export function commandsUsing(combo: string, overrides: Overrides): KeyCommand[] {
  return KEY_COMMANDS.filter((c) => effectiveKeys(c, overrides).includes(combo))
}

/** Grava as teclas do comando; se forem iguais às padrão, volta a usar o padrão. */
export function withKeys(overrides: Overrides, id: string, keys: string[]): Overrides {
  const next = { ...overrides }
  const defaults = KEY_COMMAND_BY_ID.get(id)?.keys ?? []
  if (keys.length === defaults.length && keys.every((k, i) => k === defaults[i])) delete next[id]
  else next[id] = keys
  return next
}

/** Dá o atalho ao comando e tira dos outros que o usavam. */
export function assignCombo(overrides: Overrides, id: string, combo: string): Overrides {
  let next = overrides
  for (const other of commandsUsing(combo, overrides)) {
    if (other.id !== id) next = withKeys(next, other.id, effectiveKeys(other, next).filter((k) => k !== combo))
  }
  return withKeys(next, id, [combo])
}
