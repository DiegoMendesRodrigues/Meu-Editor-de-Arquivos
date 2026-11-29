// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Página impressa do documento (Arquivo → Imprimir, Ctrl+P): Markdown na visualização formatada sai formatado;
 * os demais documentos (e o Markdown no modo texto) saem como texto, com realce de sintaxe e números de linha.
 * A página é HTML estático (sem scripts) e sempre no tema claro, com o número da página no rodapé ("2 / 5");
 * o Main a imprime numa janela oculta.
 */
import { generateHTML } from '@tiptap/react'
import { MarkdownManager } from '@tiptap/markdown'
import { monaco } from '@/editor/monacoSetup'
import type { EditorDocument } from '@/store/documents'
import { monacoLanguage } from '@/editor/languages'
import { markdownExtensions, MARKDOWN_INDENTATION } from '@/markdown/extensions'
import { splitFrontMatter } from '@/markdown/wysiwygText'

export const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const PAGE_CSS = `
@page {
  margin: 16mm 14mm 18mm;
  @bottom-center { content: counter(page) " / " counter(pages); font: 9pt "Segoe UI", system-ui, sans-serif; color: #71717a; }
}
* { box-sizing: border-box; }
body { margin: 0; color: #18181b; background: #fff; font: 11pt/1.5 "Segoe UI", system-ui, -apple-system, "Noto Sans", Ubuntu, sans-serif; }
.title { margin: 0 0 10pt; padding-bottom: 4pt; border-bottom: 1px solid #d4d4d8; font-size: 9pt; color: #52525b; }
.code { font: 9pt/1.45 Consolas, "Cascadia Mono", "DejaVu Sans Mono", "Liberation Mono", monospace; }
.line { display: flex; break-inside: avoid; }
.n { flex: none; min-width: 3.5em; padding-right: 1em; text-align: right; color: #a1a1aa; user-select: none; }
.c { flex: 1; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.md h1, .md h2, .md h3, .md h4 { margin: 1.2em 0 0.5em; line-height: 1.25; break-after: avoid; }
.md h1 { font-size: 20pt; } .md h2 { font-size: 16pt; } .md h3 { font-size: 13pt; } .md h4 { font-size: 11pt; }
.md p, .md ul, .md ol, .md blockquote, .md pre, .md table { margin: 0 0 0.8em; }
.md a { color: #1d4ed8; }
.md code { font: 9.5pt Consolas, "DejaVu Sans Mono", monospace; background: #f4f4f5; padding: 0 3px; border-radius: 3px; }
.md pre { background: #f4f4f5; padding: 8pt; border-radius: 4px; white-space: pre-wrap; overflow-wrap: anywhere; }
.md pre code { background: none; padding: 0; }
.md blockquote { border-left: 3px solid #d4d4d8; padding-left: 10pt; color: #52525b; }
.md table { border-collapse: collapse; }
.md th, .md td { border: 1px solid #d4d4d8; padding: 3pt 7pt; text-align: left; vertical-align: top; }
.md th { background: #f4f4f5; }
.md ul[data-type="taskList"] { list-style: none; padding-left: 0.4em; }
.md ul[data-type="taskList"] li { display: flex; gap: 0.5em; }
.md ul[data-type="taskList"] li > div { flex: 1; }
.md hr { border: 0; border-top: 1px solid #d4d4d8; }
.md .md-image { color: #52525b; font-style: italic; }
`

/** Página completa, com CSP sem rede: só estilos embutidos e imagens data:. */
export function printPage(title: string, body: string, extraCss = ''): string {
  return [
    '<!doctype html>',
    '<html><head><meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">`,
    `<title>${escapeHtml(title)}</title>`,
    `<style>${PAGE_CSS}${extraCss}</style>`,
    '</head><body>',
    `<p class="title">${escapeHtml(title)}</p>`,
    body,
    '</body></html>'
  ].join('')
}

/** Markdown formatado com o mesmo esquema da visualização editável (o front matter não é impresso). */
export function markdownHtml(markdown: string): string {
  const extensions = markdownExtensions()
  const manager = new MarkdownManager({ extensions, indentation: MARKDOWN_INDENTATION })
  return `<div class="md">${generateHTML(manager.parse(splitFrontMatter(markdown).body), extensions)}</div>`
}

/** Linhas já coloridas (HTML do Monaco) com o número de cada uma. */
export function numberedLines(lines: string[]): string {
  return `<div class="code">${lines.map((html, i) => `<div class="line"><span class="n">${i + 1}</span><span class="c">${html || ' '}</span></div>`).join('')}</div>`
}

/** Cores do realce no tema claro (classes .mtkN do Monaco) e as linhas coloridas do texto. */
export async function colorizeLight(text: string, language: string): Promise<{ css: string; lines: string[] }> {
  const current = document.documentElement.classList.contains('dark') ? 'meu-escuro' : 'meu-claro'
  monaco.editor.setTheme('meu-impressao')
  try {
    const html = await monaco.editor.colorize(text, monacoLanguage(language), { tabSize: 4 })
    const css = [...document.querySelectorAll('style.monaco-colors')].map((s) => s.textContent ?? '').join('\n')
    const lines = html.split('<br/>')
    if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
    return { css, lines }
  } finally {
    monaco.editor.setTheme(current)
  }
}

export async function documentPrintHtml(doc: EditorDocument): Promise<string> {
  if (doc.language === 'markdown' && doc.mode === 'preview') return printPage(doc.name, markdownHtml(doc.content))
  const { css, lines } = await colorizeLight(doc.content, doc.language)
  return printPage(doc.name, numberedLines(lines), css)
}
