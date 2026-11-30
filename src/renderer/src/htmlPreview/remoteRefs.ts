// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Detecta recursos remotos (http/https ou `//host`) no HTML: atributos que carregam algo (src, href de <link>,
 * srcset, poster, data, background), `url(...)` e `@import` do CSS. Só para avisar o usuário: quem bloqueia é a CSP
 * do preview. Links comuns (<a href="https://...">) não contam, pois não carregam nada sozinhos.
 */
const ATTR = /<(?!a[\s>])[a-z][^>]*?\s(?:src|srcset|poster|data|background|href)\s*=\s*["']?\s*(?:https?:)?\/\//i
const CSS = /(?:url\(\s*["']?\s*(?:https?:)?\/\/|@import\s+(?:url\()?\s*["']\s*(?:https?:)?\/\/)/i

export function hasRemoteResources(html: string): boolean {
  return ATTR.test(html) || CSS.test(html)
}
