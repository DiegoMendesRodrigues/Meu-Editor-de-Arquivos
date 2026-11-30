// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { loadMonacoNls } from './editor/monacoNls'
import { initLocale, useLocale } from './i18n'

// Pacotes de idioma instalados e o idioma inicial; depois, as traduções do Monaco, que precisam estar prontas
// antes de ele ser carregado (pelo bootstrap).
await initLocale()
await loadMonacoNls(useLocale.getState().locale)
await import('./bootstrap')
