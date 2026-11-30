// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Idiomas do aplicativo. Os textos ficam em dicionários por idioma (um arquivo cada);
 * o português do Brasil é a referência e os demais precisam ter exatamente as mesmas chaves
 * (o TypeScript recusa a compilação se faltar alguma).
 */
import { de } from './de'
import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import { ptBR, type Messages } from './pt-BR'
import { ptPT } from './pt-PT'

export type MessageKey = keyof Messages
export type Params = Record<string, string | number>

export const LOCALES = [
  { code: 'de', name: 'Deutsch' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'pt-PT', name: 'Português (Portugal)' }
] as const

export type Locale = (typeof LOCALES)[number]['code']

export const DEFAULT_LOCALE: Locale = 'en'

export const isLocale = (value: unknown): value is Locale => LOCALES.some((l) => l.code === value)

/**
 * Idioma da interface: um dos embutidos ou o código de um pacote de idioma instalado (docs/pacotes-de-idioma.md).
 * O que só existe para os embutidos (páginas do site, corretor, Monaco) usa o `baseLocale` do pacote.
 */
export type UiLocale = string

export interface PackLocale {
  code: string
  name: string
  englishName: string
  baseLocale: Locale
  monaco?: string
}

const dictionaries: Record<string, Record<string, string>> = { de, es, fr, en, 'pt-BR': ptBR, 'pt-PT': ptPT }
const packs = new Map<string, PackLocale>()

/** Registra (ou atualiza) um pacote de idioma já validado; os textos que faltam caem no idioma base. */
export function registerPack(info: PackLocale, messages: Record<string, string>): void {
  if (isLocale(info.code)) return
  packs.set(info.code, info)
  dictionaries[info.code] = messages
}

export function unregisterPack(code: string): void {
  if (!packs.has(code)) return
  packs.delete(code)
  delete dictionaries[code]
}

export const packInfo = (code: string): PackLocale | undefined => packs.get(code)

export const isUiLocale = (value: unknown): value is UiLocale => isLocale(value) || (typeof value === 'string' && packs.has(value))

/** Idioma embutido que responde pelo idioma da interface (ele mesmo, ou o base do pacote). */
export const baseLocale = (locale: UiLocale): Locale => (isLocale(locale) ? locale : (packs.get(locale)?.baseLocale ?? DEFAULT_LOCALE))

/** Idiomas que a interface pode usar agora: os embutidos e os pacotes instalados. */
export const uiLocales = (): { code: UiLocale; name: string }[] => [...LOCALES, ...[...packs.values()].map((p) => ({ code: p.code, name: p.name }))]

/**
 * Como detectLocale, mas considera também os pacotes instalados (ex.: sistema em italiano com o pacote it-IT):
 * primeiro o código exato, depois só o idioma. Sem pacote correspondente, cai nos embutidos.
 */
export function detectUiLocale(preferred: readonly string[]): UiLocale {
  for (const raw of preferred) {
    const tag = raw.replace('_', '-')
    const lang = tag.split('-')[0]!.toLowerCase()
    if (['pt', 'de', 'es', 'fr', 'en'].includes(lang)) return detectLocale([raw])
    const exact = [...packs.keys()].find((c) => c.toLowerCase() === tag.toLowerCase())
    const sameLang = exact ?? [...packs.keys()].find((c) => c.split('-')[0] === lang)
    if (sameLang) return sameLang
  }
  return detectLocale(preferred)
}

/**
 * Escolhe o idioma a partir da lista de preferências do sistema (ex.: navigator.languages).
 * Usa o primeiro idioma disponível; se nenhum for, inglês.
 */
export function detectLocale(preferred: readonly string[]): Locale {
  for (const raw of preferred) {
    const tag = raw.replace('_', '-').toLowerCase()
    const [lang, region] = tag.split('-')
    if (lang === 'pt') {
      // "pt" sem região e pt-BR usam o português do Brasil; as demais regiões (PT, AO, MZ...) o de Portugal.
      return !region || region === 'br' ? 'pt-BR' : 'pt-PT'
    }
    if (lang === 'de' || lang === 'es' || lang === 'fr' || lang === 'en') return lang
  }
  return DEFAULT_LOCALE
}

/**
 * Traduz uma chave, trocando {nome} pelos parâmetros.
 * Com o parâmetro `n`, usa a variante singular "chave.one" quando a regra de plural do idioma pede (a chave
 * sem sufixo é o plural).
 */
export function translate(locale: UiLocale, key: MessageKey, params?: Params): string {
  const dict = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE]!
  let text = dict[key]
  if (params && typeof params.n === 'number') {
    if (pluralOne(locale, params.n)) text = dict[`${key}.one`] ?? text
  }
  // Pacote sem o texto: o idioma base dele; depois o inglês.
  if (text === undefined && !isLocale(locale)) {
    const base = dictionaries[baseLocale(locale)]!
    text = params && typeof params.n === 'number' && pluralOne(locale, params.n) ? (base[`${key}.one`] ?? base[key]) : base[key]
  }
  text ??= dictionaries[DEFAULT_LOCALE]![key] ?? key
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in params ? String(params[name]) : all))
}

function pluralOne(locale: UiLocale, n: number): boolean {
  try {
    return new Intl.PluralRules(locale).select(n) === 'one'
  } catch {
    return n === 1
  }
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Número de um nome de documento sem título ("Sem título 3.md", "Untitled 3.txt"...), em qualquer idioma;
 * 0 se o nome não for desse tipo. Serve para continuar a numeração ao restaurar a sessão.
 */
export function untitledNumber(name: string): number {
  for (const dict of Object.values(dictionaries)) {
    const untitled = dict['doc.untitled']
    if (!untitled) continue
    const pattern = escapeRegExp(untitled).replace(escapeRegExp('{n}'), '(\\d+)')
    const match = new RegExp(`^${pattern}(?:\\.|$)`).exec(name)
    if (match) return Number(match[1])
  }
  return 0
}
