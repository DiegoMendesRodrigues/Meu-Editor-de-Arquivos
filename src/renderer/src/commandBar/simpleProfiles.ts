// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Barra simples: ícones padrão de cada tipo de documento (núcleo comum + perfil do tipo). O usuário pode trocar a
 * lista de um tipo em "Personalizar barra..." (`prefs.simpleBarCustom`, só o que difere do padrão).
 */
import { BAR_ACTIONS, SEPARATOR } from './catalog'
import { DOC_KINDS, type DocKind } from './docKind'

const S = SEPARATOR

/** Sempre à esquerda, em qualquer tipo. */
export const SIMPLE_CORE: readonly string[] = ['new', 'file.open', 'file.save', 'file.saveAll', S, 'edit.undo', 'edit.redo', S, 'search.find', 'search.replace']

export const SIMPLE_PROFILES: Record<DocKind, readonly string[]> = {
  none: ['file.openFolder', 'file.openCloud', 'recent', S, 'tools.apiClient', 'tools.terminal', 'tools.sshConsole', 'tools.ai', S, 'tools.compare'],
  markdown: [
    'md.heading', 'md.bulletList', 'md.numberedList', 'md.outdent', 'md.indent', S,
    'md.bold', 'md.italic', 'md.strike', 'md.link', 'md.table', 'md.clearFormat', S,
    'tools.spellCheck', 'export.pdf', 'file.print', S, 'tools.compare'
  ],
  text: ['edit.sortAsc', 'edit.removeDuplicates', 'case', 'edit.trimBoth', S, 'view.invisibles', 'view.wordWrap', S, 'hex.toggle', 'tools.compare', 'tools.spellCheck'],
  code: [
    'encoding.autoFormat', 'edit.comment', S, 'symbols.definition', 'symbols.find', 'symbols.references', S,
    'lint.document', 'align.equals', S, 'view.foldAll', 'view.unfoldAll', S, 'tools.compare'
  ],
  json: ['json.tree', 'json.format', 'json.minify', 'json.validate', 'json.sort', S, 'json.escape', 'json.unescape', S, 'tools.compare'],
  xml: ['xml.format', 'xml.minify', 'xml.validate', 'xml.structure', S, 'view.foldAll', 'view.unfoldAll', S, 'tools.compare'],
  html: ['view.htmlPreview', 'view.htmlRefresh', S, 'encoding.autoFormat', S, 'html.link', 'html.image', 'html.table', 'html.unorderedList', 'html.element', S, 'view.foldAll', 'view.unfoldAll', S, 'tools.compare'],
  csv: ['csv.validate', 'csv.delimiters', 'csv.headers', 'csv.query', S, 'edit.columnEditor', 'edit.sortAsc', S, 'tools.compare'],
  latex: ['edit.comment', 'tools.spellCheck', 'wrap', S, 'view.foldAll', 'view.unfoldAll', S, 'tools.compare'],
  config: ['encoding.autoFormat', 'edit.comment', 'lint.document', S, 'view.foldAll', 'view.unfoldAll', S, 'tools.compare'],
  sql: ['encoding.autoFormat', 'edit.comment', 'case', S, 'view.foldAll', 'view.unfoldAll', S, 'tools.compare'],
  api: ['api.send', 'api.cancel', 'api.code', S, 'tools.apiEnvironments', 'tools.apiImport', 'tools.apiHistory', 'tools.apiCookies', S, 'tools.apiMock', 'tools.apiMonitor', S, 'tools.ai'],
  hex: ['hex.toggle', 'search.goTo', S, 'tools.compare']
}

/** Lista padrão de um tipo: núcleo, separador e perfil. */
export const defaultSimpleBar = (kind: DocKind): string[] => [...SIMPLE_CORE, S, ...SIMPLE_PROFILES[kind]]

/** Limpa uma lista personalizada: só ids conhecidos, sem separadores repetidos ou nas pontas, sem repetir ids. */
export function cleanBarList(ids: readonly string[]): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const id of ids) {
    if (id === S) {
      if (out.length > 0 && out[out.length - 1] !== S) out.push(S)
    } else if (BAR_ACTIONS.has(id) && !seen.has(id)) {
      seen.add(id)
      out.push(id)
    }
  }
  while (out[out.length - 1] === S) out.pop()
  return out
}

/** Lista em uso para um tipo: a personalizada (limpa) ou a padrão. */
export function simpleBarFor(kind: DocKind, custom: Readonly<Record<string, readonly string[]>>): string[] {
  const own = custom[kind]
  return own ? cleanBarList(own) : defaultSimpleBar(kind)
}

/** Grava a lista de um tipo: igual à padrão → some da personalização. */
export function withCustomBar(custom: Readonly<Record<string, string[]>>, kind: DocKind, ids: readonly string[] | null): Record<string, string[]> {
  const next: Record<string, string[]> = {}
  for (const k of DOC_KINDS) if (custom[k] && k !== kind) next[k] = custom[k]
  if (ids) {
    const clean = cleanBarList(ids)
    if (clean.join(',') !== defaultSimpleBar(kind).join(',')) next[kind] = clean
  }
  return next
}
