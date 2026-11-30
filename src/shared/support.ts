// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Endereços do site usados pelo aplicativo (Ajuda → Suporte Técnico), no idioma da interface. */
import { baseLocale, type Locale, type UiLocale } from './i18n'

export const SITE_URL = 'https://meueditordearquivos.aplicativoia.online'

/** Código de idioma que o site espera em ?lang= para cada idioma do aplicativo. */
export const SITE_LANG: Record<Locale, string> = {
  'pt-BR': 'pt-BR',
  'pt-PT': 'pt',
  en: 'en',
  es: 'es',
  fr: 'fr-FR',
  de: 'de'
}

/** ?lang= do site para o idioma da interface (pacote de idioma: o do idioma base dele). */
const siteLang = (locale: UiLocale): string => SITE_LANG[baseLocale(locale)]

export const supportUrl = (locale: UiLocale): string => `${SITE_URL}/suporte.php?lang=${siteLang(locale)}`

/** Página de gerenciamento da assinatura; o token de uso único (15 min) vem da API da conta. */
export const manageSubscriptionUrl = (locale: UiLocale, token: string): string => {
  const url = new URL('/assinatura.php', SITE_URL)
  url.searchParams.set('token', token)
  url.searchParams.set('lang', siteLang(locale))
  return url.href
}

/** Planos da nuvem no site, onde a conta é criada (o aplicativo não cria contas). */
export const cloudPlansUrl = (locale: UiLocale): string => `${SITE_URL}/nuvem.php?lang=${siteLang(locale)}`

/** Página inicial do site no idioma do aplicativo. */
export const siteUrl = (locale: UiLocale): string => `${SITE_URL}/?lang=${siteLang(locale)}`

/** Webservice da versão mais recente publicada, no idioma do aplicativo. */
export const versionUrl = (locale: UiLocale): string => `${SITE_URL}/version.php?lang=${siteLang(locale)}`

export const GITHUB_URL = 'https://github.com/DiegoMendesRodrigues/Meu-Editor-de-Arquivos'
