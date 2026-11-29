// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Arquivo → Exportar: o conteúdo do arquivo exportado (o Main só mostra o diálogo e grava).
 * - HTML e PDF: a mesma página da impressão (Markdown formatado na visualização; os demais com realce de sintaxe,
 *   no tema claro), estática, sem scripts e com CSP sem rede.
 * - RTF: o texto em fonte monoespaçada, com as cores do realce de sintaxe (um subconjunto do RTF: cor, negrito,
 *   itálico e quebras de linha; sem tabelas nem imagens).
 * - Texto: o texto do documento, com a quebra de linha do documento.
 */
import type { EditorDocument } from '@/store/documents'
import { colorizeLight, escapeHtml, markdownHtml, numberedLines, printPage } from '@/print'
import { buildRtf, plainRtfLines, type RtfSpan } from './rtf'
import { applyEol } from '@shared/eol'

export interface ExportOptions {
  lineNumbers: boolean
  /** Realce de sintaxe (HTML, PDF e RTF). */
  syntax: boolean
}

/** O Markdown aberto na visualização formatada sai formatado. */
const formattedMarkdown = (doc: EditorDocument): boolean => doc.language === 'markdown' && doc.mode === 'preview'

/** Linhas sem realce, já escapadas para HTML. */
const plainHtmlLines = (text: string): string[] => text.split(/\r\n|\n|\r/).map(escapeHtml)

const linesHtml = (lines: string[], numbers: boolean): string =>
  numbers ? numberedLines(lines) : `<div class="code">${lines.map((l) => `<div class="line"><span class="c">${l || ' '}</span></div>`).join('')}</div>`

/** Página HTML completa do documento (também usada no PDF). */
export async function exportHtml(doc: EditorDocument, text: string, options: ExportOptions): Promise<string> {
  if (formattedMarkdown(doc)) return printPage(doc.name, markdownHtml(text))
  if (!options.syntax) return printPage(doc.name, linesHtml(plainHtmlLines(text), options.lineNumbers))
  const { css, lines } = await colorizeLight(text, doc.language)
  return printPage(doc.name, linesHtml(lines, options.lineNumbers), css)
}

/** Cores das classes .mtkN do realce (a folha de estilos que o Monaco gera para o tema). */
function tokenColors(css: string): Map<string, string> {
  const colors = new Map<string, string>()
  for (const m of css.matchAll(/\.(mtk\d+)\s*\{\s*color:\s*(#[0-9a-fA-F]{6})/g)) colors.set(m[1]!, m[2]!)
  return colors
}

/** Linhas coloridas (HTML do Monaco) → trechos do RTF. */
export function rtfSpansFromHtml(lines: string[], css: string): RtfSpan[][] {
  const colors = tokenColors(css)
  const parser = new DOMParser()
  return lines.map((html) => {
    const body = parser.parseFromString(`<div>${html}</div>`, 'text/html').body
    const spans: RtfSpan[] = []
    const walk = (node: Node, inherited: RtfSpan): void => {
      if (node.nodeType === Node.TEXT_NODE) {
        // O Monaco usa espaço não separável nas linhas coloridas.
        const text = (node.textContent ?? '').replace(/ /g, ' ')
        if (text) spans.push({ ...inherited, text })
        return
      }
      if (!(node instanceof Element)) return
      const next = { ...inherited }
      for (const cls of node.classList) {
        if (colors.has(cls)) next.color = colors.get(cls)
        if (cls === 'mtkb') next.bold = true
        if (cls === 'mtki') next.italic = true
      }
      node.childNodes.forEach((child) => walk(child, next))
    }
    body.childNodes.forEach((child) => walk(child, { text: '' }))
    return spans
  })
}

export async function exportRtf(doc: EditorDocument, text: string, options: ExportOptions): Promise<string> {
  if (!options.syntax) return buildRtf(plainRtfLines(text), { lineNumbers: options.lineNumbers, title: doc.name })
  const { css, lines } = await colorizeLight(text, doc.language)
  return buildRtf(rtfSpansFromHtml(lines, css), { lineNumbers: options.lineNumbers, title: doc.name })
}

export const exportText = (doc: EditorDocument, text: string): string => applyEol(text, doc.eol)
