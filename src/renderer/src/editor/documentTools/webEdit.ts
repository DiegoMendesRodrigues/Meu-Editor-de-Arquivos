// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Editar → Inserção HTML: estruturas HTML prontas (link, imagem, tabela, lista, cabeçalho e outros elementos),
 * montadas com os valores do formulário sempre escapados (texto e atributos). Só para documentos HTML e de
 * modelos HTML (PHP, Handlebars, Twig, Razor, Liquid); o Markdown tem a própria barra de formatação.
 */

export const HTML_LANGUAGES = ['html', 'php', 'handlebars', 'twig', 'razor', 'liquid', 'xml'] as const
export const isHtmlLanguage = (language: string | undefined): boolean => (HTML_LANGUAGES as readonly string[]).includes(language ?? '')

export const escapeHtmlText = (text: string): string => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)
export const escapeHtmlAttribute = (text: string): string => text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** URL de link ou imagem: recusa javascript:, vbscript: e data: (exceto imagens data:image/ sem SVG). */
export function safeUrl(url: string, forImage = false): string | null {
  const trimmed = url.trim()
  if (!trimmed) return ''
  const compact = trimmed.replace(/[\s\u0000-\u001f]/g, '').toLowerCase()
  if (/^(javascript|vbscript):/.test(compact)) return null
  if (compact.startsWith('data:')) return forImage && /^data:image\/(png|jpe?g|gif|webp|bmp);/.test(compact) ? trimmed : null
  return trimmed
}

export type HtmlInsertKind = 'link' | 'image' | 'table' | 'unorderedList' | 'orderedList' | 'heading' | 'element'

export interface HtmlInsertValues {
  url?: string
  text?: string
  alt?: string
  rows?: number
  columns?: number
  header?: boolean
  items?: number
  level?: number
  /** Elemento escolhido em "Inserir elementos HTML". */
  element?: string
  /** Texto selecionado no editor, colocado dentro do elemento. */
  selection?: string
}

/** Elementos de "Inserir elementos HTML" e o modelo de cada um ($ = onde entra o texto). */
export const HTML_ELEMENTS: Record<string, string> = {
  paragraph: '<p>$</p>',
  div: '<div>$</div>',
  span: '<span>$</span>',
  section: '<section>\n  $\n</section>',
  article: '<article>\n  $\n</article>',
  header: '<header>\n  $\n</header>',
  footer: '<footer>\n  $\n</footer>',
  nav: '<nav>\n  $\n</nav>',
  main: '<main>\n  $\n</main>',
  strong: '<strong>$</strong>',
  em: '<em>$</em>',
  code: '<code>$</code>',
  pre: '<pre>$</pre>',
  blockquote: '<blockquote>$</blockquote>',
  br: '<br>',
  hr: '<hr>',
  form: '<form action="" method="post">\n  $\n  <button type="submit">Enviar</button>\n</form>',
  input: '<input type="text" name="" value="$">',
  button: '<button type="button">$</button>',
  comment: '<!-- $ -->',
  document: '<!doctype html>\n<html lang="">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>$</title>\n</head>\n<body>\n\n</body>\n</html>'
}

/** Monta o HTML: o texto do usuário vai escapado; a seleção do editor entra como está (já é HTML do documento). */
export function buildHtml(kind: HtmlInsertKind, v: HtmlInsertValues, indent = '  '): string {
  const text = (fallback: string): string => (v.selection !== undefined && v.selection !== '' ? v.selection : escapeHtmlText(v.text ?? fallback))
  switch (kind) {
    case 'link': {
      const url = safeUrl(v.url ?? '') ?? ''
      return `<a href="${escapeHtmlAttribute(url)}">${text(url)}</a>`
    }
    case 'image': {
      const url = safeUrl(v.url ?? '', true) ?? ''
      return `<img src="${escapeHtmlAttribute(url)}" alt="${escapeHtmlAttribute(v.alt ?? '')}">`
    }
    case 'table': {
      const rows = clamp(v.rows ?? 2, 1, 100)
      const cols = clamp(v.columns ?? 2, 1, 30)
      const lines = ['<table>']
      if (v.header !== false) {
        lines.push(`${indent}<thead>`, `${indent}${indent}<tr>`)
        for (let c = 1; c <= cols; c++) lines.push(`${indent}${indent}${indent}<th></th>`)
        lines.push(`${indent}${indent}</tr>`, `${indent}</thead>`)
      }
      lines.push(`${indent}<tbody>`)
      for (let r = 0; r < rows; r++) {
        lines.push(`${indent}${indent}<tr>`)
        for (let c = 0; c < cols; c++) lines.push(`${indent}${indent}${indent}<td></td>`)
        lines.push(`${indent}${indent}</tr>`)
      }
      lines.push(`${indent}</tbody>`, '</table>')
      return lines.join('\n')
    }
    case 'unorderedList':
    case 'orderedList': {
      const tag = kind === 'orderedList' ? 'ol' : 'ul'
      // A seleção (várias linhas) vira os itens da lista.
      const items = v.selection ? v.selection.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '') : Array.from({ length: clamp(v.items ?? 3, 1, 100) }, () => '')
      return [`<${tag}>`, ...items.map((item) => `${indent}<li>${item.trim()}</li>`), `</${tag}>`].join('\n')
    }
    case 'heading': {
      const level = clamp(v.level ?? 1, 1, 6)
      return `<h${level}>${text('')}</h${level}>`
    }
    case 'element': {
      const template = HTML_ELEMENTS[v.element ?? 'paragraph'] ?? HTML_ELEMENTS.paragraph!
      return template.replace('$', text(''))
    }
  }
}

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, Math.floor(Number.isFinite(n) ? n : min)))
