// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências do usuário (Preferências, Configurações de estilos e Mapeador de atalhos do teclado).
 * Ficam no Main (`userData/preferences.json`): aqui só a cópia em uso, carregada ao abrir o app.
 */
import { create } from 'zustand'
import { DEFAULT_PREFS, type Prefs } from '@shared/prefs'

interface PrefsState {
  prefs: Prefs
  loaded: boolean
  load(): Promise<void>
  /** Altera e grava (o Main confere tudo e devolve o que ficou guardado). */
  update(patch: Partial<Prefs>): Promise<void>
}

export const usePrefs = create<PrefsState>((set, get) => ({
  prefs: DEFAULT_PREFS,
  loaded: false,
  load: async () => {
    try {
      set({ prefs: await window.api.prefsGet(), loaded: true })
    } catch {
      set({ loaded: true })
    }
  },
  update: async (patch) => {
    const next = { ...get().prefs, ...patch }
    set({ prefs: next })
    try {
      set({ prefs: await window.api.prefsSet(next) })
    } catch {
      /* gravação recusada: a cópia em uso continua valendo até reiniciar */
    }
  }
}))
