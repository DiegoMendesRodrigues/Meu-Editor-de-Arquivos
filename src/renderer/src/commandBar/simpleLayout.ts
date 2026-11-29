// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Largura dos itens da barra simples e quantos cabem (puro, para ser testado sozinho). */
import { BAR_ACTIONS, SEPARATOR } from './catalog'

const GAP = 2
const SEPARATOR_WIDTH = 9
const MORE_WIDTH = 27

/** Largura fixa de cada botão (os ícones têm sempre o mesmo tamanho): dá para calcular o que cabe sem medir. */
export function itemWidth(id: string): number {
  if (id === SEPARATOR) return SEPARATOR_WIDTH
  const action = BAR_ACTIONS.get(id)
  if (!action) return 0
  if (action.menu && action.run) return 42
  if (action.menu) return 37
  return 27
}

/** Quantos itens da lista cabem em `width` (reservando o "⋯" quando nem todos cabem). */
export function fitCount(ids: readonly string[], width: number): number {
  const total = ids.reduce((sum, id, i) => sum + itemWidth(id) + (i > 0 ? GAP : 0), 0)
  if (total + GAP + MORE_WIDTH <= width) return ids.length
  let used = MORE_WIDTH
  let count = 0
  for (const id of ids) {
    const w = itemWidth(id) + GAP
    if (used + w > width) break
    used += w
    count++
  }
  // Não termina num separador.
  while (count > 0 && ids[count - 1] === SEPARATOR) count--
  return count
}
