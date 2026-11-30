// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Quantos marcadores tem o documento do editor ativo (a barra superior e os menus liberam os comandos por aqui). */
import { create } from 'zustand'

interface BookmarksState {
  count: number
  setCount(count: number): void
}

export const useBookmarks = create<BookmarksState>((set) => ({
  count: 0,
  setCount: (count) => set((s) => (s.count === count ? s : { count }))
}))
