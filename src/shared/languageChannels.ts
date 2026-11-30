// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Canais IPC dos pacotes de idioma (só tipos importados: o preload roda em sandbox). */
import type { LanguagesApi } from './languagePack'

export const LanguageChannels = {
  installed: 'languages:installed',
  available: 'languages:available',
  install: 'languages:install',
  uninstall: 'languages:uninstall'
} as const satisfies Record<keyof LanguagesApi, string>
