// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Pesquisar → Navegação de símbolos: um indexador local por expressões regulares, linha a linha (no estilo do
 * ctags), para as linguagens do editor. Sem servidor de linguagem (LSP): nada é executado e funciona offline.
 * Comentários de linha e textos entre aspas simples da própria linha são ignorados antes de procurar.
 */
import type { SymbolInfo } from './types'

interface Rule {
  re: RegExp
  kind: string
  /** Grupo do nome (padrão 1). */
  group?: number
}

const C_LIKE_TYPES = '(?:public|private|protected|internal|static|final|abstract|sealed|partial|async|virtual|override|export|default|readonly|extern|inline|const|unsafe|open|data)'

const RULES: Record<string, Rule[]> = {
  javascript: [
    { re: /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/, kind: 'function' },
    { re: /^\s*(?:export\s+)?(?:default\s+)?(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)/, kind: 'class' },
    { re: /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/, kind: 'function' },
    { re: /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)/, kind: 'variable' },
    { re: /^\s+(?:static\s+)?(?:async\s+)?(?:get\s+|set\s+)?(?!if\b|for\b|while\b|switch\b|catch\b|return\b|function\b)([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/, kind: 'method' }
  ],
  typescript: [
    { re: /^\s*(?:export\s+)?(?:declare\s+)?interface\s+([A-Za-z_$][\w$]*)/, kind: 'interface' },
    { re: /^\s*(?:export\s+)?(?:declare\s+)?type\s+([A-Za-z_$][\w$]*)\s*(?:<[^=]*>)?\s*=/, kind: 'type' },
    { re: /^\s*(?:export\s+)?(?:declare\s+)?(?:const\s+)?enum\s+([A-Za-z_$][\w$]*)/, kind: 'enum' },
    { re: /^\s*(?:export\s+)?(?:declare\s+)?(?:namespace|module)\s+([A-Za-z_$][\w$.]*)/, kind: 'module' },
    { re: /^\s+(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:readonly\s+)?(?:async\s+)?(?!if\b|for\b|while\b|switch\b|catch\b|return\b|function\b|constructor\b)([A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\s*\([^)]*\)\s*(?::\s*[^={]+)?\{/, kind: 'method' }
  ],
  python: [
    { re: /^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)/, kind: 'function' },
    { re: /^\s*class\s+([A-Za-z_]\w*)/, kind: 'class' },
    { re: /^([A-Z_][A-Z0-9_]*)\s*(?::[^=]+)?=(?!=)/, kind: 'constant' }
  ],
  java: [
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)*(?:class|record)\\s+([A-Za-z_]\\w*)`), kind: 'class' },
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)*interface\\s+([A-Za-z_]\\w*)`), kind: 'interface' },
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)*enum\\s+([A-Za-z_]\\w*)`), kind: 'enum' },
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)+[\\w<>\\[\\],.? ]+\\s+([A-Za-z_]\\w*)\\s*\\([^;]*$`), kind: 'method' }
  ],
  csharp: [
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)*(?:class|record|struct)\\s+([A-Za-z_]\\w*)`), kind: 'class' },
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)*interface\\s+([A-Za-z_]\\w*)`), kind: 'interface' },
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)*enum\\s+([A-Za-z_]\\w*)`), kind: 'enum' },
    { re: /^\s*namespace\s+([A-Za-z_][\w.]*)/, kind: 'module' },
    { re: new RegExp(`^\\s*(?:${C_LIKE_TYPES}\\s+)+[\\w<>\\[\\],.? ]+\\s+([A-Za-z_]\\w*)\\s*\\([^;]*$`), kind: 'method' }
  ],
  c: [
    { re: /^\s*(?:typedef\s+)?struct\s+([A-Za-z_]\w*)\s*\{?/, kind: 'struct' },
    { re: /^\s*(?:typedef\s+)?enum\s+([A-Za-z_]\w*)/, kind: 'enum' },
    { re: /^\s*#\s*define\s+([A-Za-z_]\w*)/, kind: 'constant' },
    { re: /^(?!\s*(?:if|for|while|switch|return|else)\b)[A-Za-z_][\w\s*&:<>,]*?\b([A-Za-z_]\w*)\s*\([^;]*\)\s*(?:const\s*)?\{?\s*$/, kind: 'function' }
  ],
  cpp: [
    { re: /^\s*(?:template\s*<[^>]*>\s*)?(?:class|struct)\s+([A-Za-z_]\w*)/, kind: 'class' },
    { re: /^\s*namespace\s+([A-Za-z_]\w*)/, kind: 'module' }
  ],
  go: [
    { re: /^func\s+(?:\([^)]*\)\s*)?([A-Za-z_]\w*)/, kind: 'function' },
    { re: /^type\s+([A-Za-z_]\w*)\s+struct/, kind: 'struct' },
    { re: /^type\s+([A-Za-z_]\w*)\s+interface/, kind: 'interface' },
    { re: /^type\s+([A-Za-z_]\w*)/, kind: 'type' },
    { re: /^(?:const|var)\s+([A-Za-z_]\w*)/, kind: 'variable' }
  ],
  rust: [
    { re: /^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?(?:unsafe\s+)?(?:const\s+)?fn\s+([A-Za-z_]\w*)/, kind: 'function' },
    { re: /^\s*(?:pub(?:\([^)]*\))?\s+)?struct\s+([A-Za-z_]\w*)/, kind: 'struct' },
    { re: /^\s*(?:pub(?:\([^)]*\))?\s+)?enum\s+([A-Za-z_]\w*)/, kind: 'enum' },
    { re: /^\s*(?:pub(?:\([^)]*\))?\s+)?trait\s+([A-Za-z_]\w*)/, kind: 'interface' },
    { re: /^\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+([A-Za-z_]\w*)/, kind: 'module' },
    { re: /^\s*impl(?:<[^>]*>)?\s+(?:[\w:]+\s+for\s+)?([A-Za-z_]\w*)/, kind: 'class' },
    { re: /^\s*(?:pub\s+)?(?:const|static)\s+([A-Z_][A-Z0-9_]*)/, kind: 'constant' }
  ],
  php: [
    { re: /^\s*(?:(?:public|private|protected|static|final|abstract)\s+)*function\s+&?\s*([A-Za-z_]\w*)/, kind: 'function' },
    { re: /^\s*(?:(?:final|abstract|readonly)\s+)*(?:class|trait|enum)\s+([A-Za-z_]\w*)/, kind: 'class' },
    { re: /^\s*interface\s+([A-Za-z_]\w*)/, kind: 'interface' },
    { re: /^\s*(?:const|define\s*\(\s*['"])\s*([A-Z_][A-Z0-9_]*)/, kind: 'constant' }
  ],
  ruby: [
    { re: /^\s*def\s+(?:self\.)?([A-Za-z_]\w*[?!=]?)/, kind: 'method' },
    { re: /^\s*class\s+([A-Z]\w*)/, kind: 'class' },
    { re: /^\s*module\s+([A-Z]\w*)/, kind: 'module' }
  ],
  kotlin: [
    { re: /^\s*(?:(?:public|private|internal|protected|open|override|suspend|inline|abstract)\s+)*fun\s+(?:<[^>]*>\s*)?(?:[\w.]+\.)?([A-Za-z_]\w*)/, kind: 'function' },
    { re: /^\s*(?:(?:public|private|internal|open|abstract|sealed|data|enum|inner)\s+)*(?:class|object|interface)\s+([A-Za-z_]\w*)/, kind: 'class' }
  ],
  swift: [
    { re: /^\s*(?:(?:public|private|internal|fileprivate|open|static|override|mutating|@\w+)\s+)*func\s+([A-Za-z_]\w*)/, kind: 'function' },
    { re: /^\s*(?:(?:public|private|internal|final|open)\s+)*(?:class|struct|enum|protocol|extension)\s+([A-Za-z_]\w*)/, kind: 'class' }
  ],
  scala: [
    { re: /^\s*(?:(?:override|private|protected|final)\s+)*def\s+([A-Za-z_]\w*)/, kind: 'function' },
    { re: /^\s*(?:(?:case|abstract|sealed|final)\s+)*(?:class|object|trait)\s+([A-Za-z_]\w*)/, kind: 'class' }
  ],
  dart: [
    { re: /^\s*(?:abstract\s+)?class\s+([A-Za-z_]\w*)/, kind: 'class' },
    { re: /^\s*(?:[\w<>?]+\s+)+([A-Za-z_]\w*)\s*\([^;]*\)\s*(?:async\s*)?\{/, kind: 'function' }
  ],
  lua: [
    { re: /^\s*(?:local\s+)?function\s+([A-Za-z_][\w.:]*)/, kind: 'function' },
    { re: /^\s*(?:local\s+)?([A-Za-z_][\w.]*)\s*=\s*function\b/, kind: 'function' }
  ],
  shell: [
    { re: /^\s*(?:function\s+)?([A-Za-z_][\w-]*)\s*\(\s*\)\s*\{?/, kind: 'function' },
    { re: /^\s*function\s+([A-Za-z_][\w-]*)/, kind: 'function' }
  ],
  powershell: [
    { re: /^\s*function\s+([A-Za-z_][\w-]*)/i, kind: 'function' },
    { re: /^\s*class\s+([A-Za-z_]\w*)/i, kind: 'class' }
  ],
  bat: [{ re: /^:([A-Za-z_][\w-]*)/, kind: 'function' }],
  perl: [{ re: /^\s*sub\s+([A-Za-z_]\w*)/, kind: 'function' }, { re: /^\s*package\s+([\w:]+)/, kind: 'module' }],
  r: [{ re: /^\s*([A-Za-z_.][\w.]*)\s*(?:<-|=)\s*function\b/, kind: 'function' }],
  julia: [{ re: /^\s*function\s+([A-Za-z_][\w!]*)/, kind: 'function' }, { re: /^\s*(?:mutable\s+)?struct\s+([A-Za-z_]\w*)/, kind: 'struct' }],
  elixir: [{ re: /^\s*defp?\s+([a-z_]\w*[?!]?)/, kind: 'function' }, { re: /^\s*defmodule\s+([\w.]+)/, kind: 'module' }],
  clojure: [{ re: /^\s*\(defn-?\s+([^\s()]+)/, kind: 'function' }, { re: /^\s*\(def\s+([^\s()]+)/, kind: 'variable' }, { re: /^\s*\(ns\s+([^\s()]+)/, kind: 'module' }],
  fsharp: [{ re: /^\s*let\s+(?:rec\s+|inline\s+|private\s+)*([A-Za-z_]\w*)/, kind: 'function' }, { re: /^\s*type\s+([A-Za-z_]\w*)/, kind: 'type' }, { re: /^\s*module\s+([\w.]+)/, kind: 'module' }],
  vb: [{ re: /^\s*(?:(?:Public|Private|Friend|Protected|Shared|Overrides)\s+)*(?:Function|Sub)\s+([A-Za-z_]\w*)/i, kind: 'function' }, { re: /^\s*(?:(?:Public|Private|Friend)\s+)*(?:Class|Module|Structure|Interface)\s+([A-Za-z_]\w*)/i, kind: 'class' }],
  pascal: [{ re: /^\s*(?:procedure|function|constructor|destructor)\s+([A-Za-z_][\w.]*)/i, kind: 'function' }, { re: /^\s*([A-Za-z_]\w*)\s*=\s*(?:class|record|interface)\b/i, kind: 'class' }],
  sol: [{ re: /^\s*function\s+([A-Za-z_]\w*)/, kind: 'function' }, { re: /^\s*(?:abstract\s+)?(?:contract|library|interface)\s+([A-Za-z_]\w*)/, kind: 'class' }, { re: /^\s*(?:struct|enum|event|modifier)\s+([A-Za-z_]\w*)/, kind: 'struct' }],
  sql: [{ re: /^\s*create\s+(?:or\s+replace\s+)?(?:temporary\s+)?(table|view|function|procedure|index|trigger)\s+(?:if\s+not\s+exists\s+)?([\w."`[\]]+)/i, kind: 'table', group: 2 }],
  graphql: [{ re: /^\s*(?:type|interface|input|enum|union|scalar)\s+([A-Za-z_]\w*)/, kind: 'type' }, { re: /^\s*(?:query|mutation|subscription|fragment)\s+([A-Za-z_]\w*)/, kind: 'function' }],
  proto: [{ re: /^\s*(?:message|enum|service)\s+([A-Za-z_]\w*)/, kind: 'struct' }, { re: /^\s*rpc\s+([A-Za-z_]\w*)/, kind: 'method' }],
  hcl: [{ re: /^\s*(resource|data|module|variable|output|provider)\s+"([^"]+)"(?:\s+"([^"]+)")?/, kind: 'module', group: 2 }],
  yaml: [{ re: /^([A-Za-z_][\w.-]*)\s*:(?:\s|$)/, kind: 'key' }],
  ini: [{ re: /^\s*\[([^\]]+)\]/, kind: 'module' }],
  toml: [{ re: /^\s*\[\[?([^\]]+)\]\]?/, kind: 'module' }],
  css: [{ re: /^\s*([.#]?[A-Za-z_-][\w-]*(?:[\s>+~.:#[\]="'-]*[\w-]*)*)\s*\{/, kind: 'selector' }],
  markdown: [{ re: /^(#{1,6})\s+(.+?)\s*#*\s*$/, kind: 'heading', group: 2 }],
  latex: [{ re: /\\(?:part|chapter|section|subsection|subsubsection)\*?\{([^}]+)\}/, kind: 'heading' }, { re: /\\label\{([^}]+)\}/, kind: 'key' }],
  html: [{ re: /\sid\s*=\s*["']([^"']+)["']/, kind: 'element' }],
  xml: [{ re: /\sid\s*=\s*["']([^"']+)["']/, kind: 'element' }]
}
// Linguagens que herdam as regras de outra.
RULES.typescript = [...RULES.typescript!, ...RULES.javascript!]
RULES.cpp = [...RULES.cpp!, ...RULES.c!]
RULES['objective-c'] = [{ re: /^\s*@(?:interface|implementation|protocol)\s+([A-Za-z_]\w*)/, kind: 'class' }, { re: /^\s*[-+]\s*\([^)]*\)\s*([A-Za-z_]\w*)/, kind: 'method' }, ...RULES.c!]
RULES.hlsl = RULES.c!
RULES.scss = RULES.css!
RULES.less = RULES.css!
RULES.php = [...RULES.php!]

/** Linguagens com indexador. */
export const SYMBOL_LANGUAGES = new Set(Object.keys(RULES))
export const hasSymbolSupport = (language: string): boolean => SYMBOL_LANGUAGES.has(language)

/** Tira comentário de linha e textos da linha (mantendo as posições) para evitar falsos símbolos. */
function maskLine(line: string, language: string): string {
  const hashComment = ['python', 'ruby', 'shell', 'powershell', 'perl', 'r', 'julia', 'elixir', 'yaml', 'toml', 'ini'].includes(language)
  let out = ''
  let quote: string | null = null
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!
    if (quote) {
      out += c === quote && line[i - 1] !== '\\' ? ((quote = null), c) : ' '
      continue
    }
    if (!hashComment && c === '/' && line[i + 1] === '/' && !['markdown', 'latex', 'yaml', 'ini', 'toml', 'html', 'xml', 'css', 'scss', 'less'].includes(language)) break
    if (hashComment && c === '#' && language !== 'markdown') break
    if ((c === '"' || c === "'" || c === '`') && !['markdown', 'latex', 'html', 'xml', 'hcl', 'sql', 'php', 'css', 'scss', 'less'].includes(language)) {
      quote = c
      out += c
      continue
    }
    out += c
  }
  return out
}

/** Símbolos do texto (em ordem de linha), no máximo `limit`. */
export function extractSymbols(text: string, language: string, limit = 5000): SymbolInfo[] {
  const rules = RULES[language]
  if (!rules) return []
  const symbols: SymbolInfo[] = []
  const lines = text.split(/\r\n|\n|\r/)
  let inBlockComment = false
  const cBlock = !['python', 'ruby', 'shell', 'powershell', 'markdown', 'yaml', 'ini', 'toml', 'bat', 'latex', 'html', 'xml', 'lua', 'elixir', 'clojure', 'perl', 'r', 'julia', 'vb'].includes(language)
  let inFence = false
  for (let n = 0; n < lines.length && symbols.length < limit; n++) {
    let line = lines[n]!
    if (line.length > 2000) continue
    if (language === 'markdown') {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
      if (inFence) continue
    }
    if (cBlock) {
      if (inBlockComment) {
        const end = line.indexOf('*/')
        if (end < 0) continue
        line = ' '.repeat(end + 2) + line.slice(end + 2)
        inBlockComment = false
      }
      const start = line.indexOf('/*')
      if (start >= 0) {
        const end = line.indexOf('*/', start + 2)
        if (end < 0) {
          inBlockComment = true
          line = line.slice(0, start)
        } else line = line.slice(0, start) + ' '.repeat(end + 2 - start) + line.slice(end + 2)
      }
    }
    const masked = maskLine(line, language)
    for (const rule of rules) {
      const m = rule.re.exec(masked)
      if (!m) continue
      const group = rule.group ?? 1
      const raw = m[group]
      if (!raw) continue
      // O nome vem da linha original (o texto mascarado só serve para achar a posição).
      const at = masked.indexOf(raw, m.index)
      const name = (at >= 0 ? line.slice(at, at + raw.length) : raw).trim()
      if (!name || /^(if|for|while|switch|return|else|new|catch|do|try)$/.test(name)) continue
      symbols.push({ name, kind: language === 'sql' && rule.group === 2 ? m[1]!.toLowerCase() : rule.kind, line: n + 1, column: (at >= 0 ? at : m.index) + 1 })
      break
    }
  }
  return symbols
}

/** Palavra (identificador) na coluna dada da linha (coluna a partir de 1). */
export function wordAt(line: string, column: number): string | null {
  const re = /[\p{L}\p{N}_$][\p{L}\p{N}_$-]*/gu
  for (const m of line.matchAll(re)) {
    const start = m.index! + 1
    if (column >= start && column <= start + m[0].length) return m[0].replace(/-+$/, '')
  }
  return null
}

/** Ocorrências da palavra inteira no texto (referências), no máximo `limit`. */
export function findWordOccurrences(text: string, word: string, limit = 2000): { line: number; column: number; preview: string }[] {
  if (!word) return []
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(?<![\\p{L}\\p{N}_$])${escaped}(?![\\p{L}\\p{N}_$])`, 'gu')
  const out: { line: number; column: number; preview: string }[] = []
  const lines = text.split(/\r\n|\n|\r/)
  for (let n = 0; n < lines.length && out.length < limit; n++) {
    for (const m of lines[n]!.matchAll(re)) {
      out.push({ line: n + 1, column: m.index! + 1, preview: lines[n]!.trim().slice(0, 200) })
      if (out.length >= limit) break
    }
  }
  return out
}
