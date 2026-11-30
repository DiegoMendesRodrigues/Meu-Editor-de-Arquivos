// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Textos internos do Monaco (janela de correções, busca, paleta de comandos...) no idioma do app.
 * O Monaco lê as traduções uma única vez, ao carregar; por isso elas são escolhidas antes de ele ser
 * importado. Se o idioma mudar com o app aberto, os textos internos acompanham na próxima abertura.
 */
import { isLocale, packInfo, type Locale, type UiLocale } from '@shared/i18n'
import { MONACO_LANGUAGES, type MonacoLanguageCode } from '@shared/languagePack'

type MonacoLanguage = MonacoLanguageCode | null

const forBuiltin = (locale: Locale): MonacoLanguage => (locale === 'pt-BR' || locale === 'pt-PT' ? 'pt-br' : locale === 'en' ? null : locale)

/**
 * Tradução do Monaco que corresponde ao idioma do app (inglês é o texto original). Pacote de idioma: a indicada
 * no manifest (`monaco`) ou a do idioma base dele.
 */
const forLocale = (locale: UiLocale): MonacoLanguage => {
  if (isLocale(locale)) return forBuiltin(locale)
  const pack = packInfo(locale)
  if (pack?.monaco && (MONACO_LANGUAGES as readonly string[]).includes(pack.monaco)) return pack.monaco as MonacoLanguageCode
  return forBuiltin(pack?.baseLocale ?? 'en')
}

/** Traduções do Monaco (um pedaço do bundle cada, carregado só quando usado). O pt-br vem vazio: ver abaixo. */
const BUNDLES: Record<Exclude<MonacoLanguageCode, 'pt-br'>, () => Promise<unknown>> = {
  cs: () => import('monaco-editor/nls/lang/cs'),
  de: () => import('monaco-editor/nls/lang/de'),
  es: () => import('monaco-editor/nls/lang/es'),
  fr: () => import('monaco-editor/nls/lang/fr'),
  it: () => import('monaco-editor/nls/lang/it'),
  ja: () => import('monaco-editor/nls/lang/ja'),
  ko: () => import('monaco-editor/nls/lang/ko'),
  pl: () => import('monaco-editor/nls/lang/pl'),
  ru: () => import('monaco-editor/nls/lang/ru'),
  tr: () => import('monaco-editor/nls/lang/tr'),
  'zh-cn': () => import('monaco-editor/nls/lang/zh-cn'),
  'zh-tw': () => import('monaco-editor/nls/lang/zh-tw')
}

let loaded: MonacoLanguage = null

/** Textos do Monaco em português, pelo índice da mensagem (ver lookupMessage em monaco-editor/esm/vs/nls.js). */
export const PT_MESSAGES: Record<number, string> = {
  904: 'Correção rápida...',
  915: 'Ocultar desativadas',
  916: 'Mostrar desativadas',
  917: 'Mais ações...',
  918: 'Correção rápida',
  930: 'Executar: {0}',
  931: 'Mostrar ações de código. Correção rápida preferida disponível ({0})',
  932: 'Mostrar ações de código ({0})',
  933: 'Mostrar ações de código',
  1195: 'Ver problema',
  1196: 'Nenhuma correção rápida disponível',
  1197: 'Procurando correções rápidas...',
  1198: 'Nenhuma correção rápida disponível',
  1199: 'Correção rápida...',
  1668: 'Correção rápida'
}

/** Carrega as traduções do Monaco; precisa rodar antes da primeira importação do 'monaco-editor'. */
export async function loadMonacoNls(locale: UiLocale): Promise<void> {
  const lang = forLocale(locale)
  if (lang === 'pt-br') {
    // O pacote pt-br do Monaco vem vazio: os textos da janela de correções e do balão de erro
    // são fornecidos aqui (índices das mensagens do monaco-editor 0.57; os demais ficam em inglês).
    ;(globalThis as { _VSCODE_NLS_MESSAGES?: (string | null)[] })._VSCODE_NLS_MESSAGES = Object.assign([], PT_MESSAGES)
  } else if (lang) {
    await BUNDLES[lang]()
  }
  loaded = lang
}

/** Os textos internos já carregados estão no idioma atual do app? */
export const monacoSpeaks = (locale: UiLocale): boolean => forLocale(locale) === loaded
