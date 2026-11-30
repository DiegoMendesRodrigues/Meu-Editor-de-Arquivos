// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { create } from 'zustand'
import { detectUiLocale, isUiLocale, registerPack, translate, uiLocales, unregisterPack, type MessageKey, type Params, type UiLocale } from '@shared/i18n'
import type { LoadedPack } from '@shared/languagePack'

interface LocaleState {
  locale: UiLocale
  /** Pacotes de idioma instalados (sem os textos, que ficam no dicionário compartilhado). */
  packs: Omit<LoadedPack, 'messages'>[]
  setLocale(locale: UiLocale): void
}

/** Último idioma escolhido, guardado também aqui para ser lido já na abertura (antes da sessão). */
const STORAGE_KEY = 'meu-editor.locale'

function stored(): UiLocale | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isUiLocale(value) ? value : null
  } catch {
    return null
  }
}

/** Idioma inicial: o último escolhido ou, sem escolha, o principal do sistema (inglês se não houver tradução). */
const initial = (): UiLocale => stored() ?? detectUiLocale([navigator.language])

export const useLocale = create<LocaleState>((set) => ({
  locale: 'en',
  packs: [],
  setLocale: (locale) => set({ locale })
}))

const withoutMessages = ({ messages: _messages, ...info }: LoadedPack): Omit<LoadedPack, 'messages'> => info

/** Registra um pacote (instalado agora ou na abertura) no dicionário compartilhado e na lista. */
export function addPack(pack: LoadedPack): void {
  registerPack({ code: pack.code, name: pack.name, englishName: pack.englishName, baseLocale: pack.baseLocale, ...(pack.monaco ? { monaco: pack.monaco } : {}) }, pack.messages)
  useLocale.setState((s) => ({ packs: [...s.packs.filter((p) => p.code !== pack.code), withoutMessages(pack)] }))
}

export function removePack(code: string): void {
  unregisterPack(code)
  useLocale.setState((s) => ({ packs: s.packs.filter((p) => p.code !== code) }))
}

/**
 * Abertura: carrega os pacotes instalados (o Main já conferiu) e só então escolhe o idioma inicial, para que um
 * idioma de pacote escolhido antes seja respeitado. Sem pacotes (ou com erro), segue com os embutidos.
 */
export async function initLocale(): Promise<void> {
  try {
    for (const pack of await window.api.languages.installed()) addPack(pack)
  } catch {
    /* sem pacotes */
  }
  // O App aplica (applyLocale) ao montar: atributo lang e aviso ao Main.
  useLocale.getState().setLocale(initial())
}

/** Idiomas embutidos e pacotes instalados, em ordem alfabética pelo nome (menu e Preferências). */
export const sortedLocales = (): { code: UiLocale; name: string }[] => uiLocales().sort((a, b) => a.name.localeCompare(b.name))

/** Tradutor para usar fora de componentes (comandos, stores): lê o idioma atual no momento da chamada. */
export const t = (key: MessageKey, params?: Params): string => translate(useLocale.getState().locale, key, params)

/** Tradutor para componentes: a interface é redesenhada quando o idioma muda. */
export function useT(): (key: MessageKey, params?: Params) => string {
  const locale = useLocale((s) => s.locale)
  return (key, params) => translate(locale, key, params)
}

/** Aplica o idioma no estado, no atributo lang da página e avisa o processo principal (diálogos nativos). */
export function applyLocale(locale: UiLocale): void {
  useLocale.getState().setLocale(locale)
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    /* sem armazenamento local: vale o idioma do sistema na próxima abertura */
  }
  document.documentElement.lang = locale
  void window.api.setLocale(locale).catch(() => undefined)
}
