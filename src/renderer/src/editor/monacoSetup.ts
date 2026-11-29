// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Carrega o Monaco a partir do pacote local (sem CDN), para o editor funcionar offline.
 */
import * as monaco from 'monaco-editor'
import { registerExtraLanguages } from './extraLanguages'
import { registerSnippetCompletion } from './snippets'
import { loader } from '@monaco-editor/react'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import JsonWorker from 'monaco-editor/language/json/json.worker?worker'
import CssWorker from 'monaco-editor/language/css/css.worker?worker'
import HtmlWorker from 'monaco-editor/language/html/html.worker?worker'
import TsWorker from 'monaco-editor/language/typescript/ts.worker?worker'

self.MonacoEnvironment = {
  getWorker(_workerId: string, label: string): Worker {
    switch (label) {
      case 'json':
        return new JsonWorker()
      case 'css':
      case 'scss':
      case 'less':
        return new CssWorker()
      case 'html':
      case 'handlebars':
      case 'razor':
        return new HtmlWorker()
      case 'typescript':
      case 'javascript':
        return new TsWorker()
      default:
        return new EditorWorker()
    }
  }
}

registerExtraLanguages(monaco)
registerSnippetCompletion(monaco)

// Dividir linhas (Editar → Operações com linhas); importado sob demanda para não criar ciclo de módulos.
monaco.editor.registerCommand('mea.splitLines', () => void import('@/textCommands').then((m) => m.splitLines()))

// Atalhos de edição do aplicativo (substituem os padrões do Monaco nas mesmas teclas).
{
  const { KeyMod, KeyCode } = monaco
  const ctrl = KeyMod.CtrlCmd
  const when = 'editorTextFocus && !editorReadonly'
  monaco.editor.addKeybindingRules([
    // Ctrl+D e Ctrl+L tinham outro uso no Monaco (próxima ocorrência e selecionar linha).
    { keybinding: ctrl | KeyCode.KeyD, command: '-editor.action.addSelectionToNextFindMatch' },
    { keybinding: ctrl | KeyCode.KeyL, command: '-expandLineSelection' },
    { keybinding: ctrl | KeyCode.KeyD, command: 'editor.action.duplicateSelection', when },
    { keybinding: ctrl | KeyCode.KeyL, command: 'editor.action.deleteLines', when },
    { keybinding: ctrl | KeyMod.Shift | KeyCode.UpArrow, command: 'editor.action.moveLinesUpAction', when },
    { keybinding: ctrl | KeyMod.Shift | KeyCode.DownArrow, command: 'editor.action.moveLinesDownAction', when },
    { keybinding: ctrl | KeyCode.KeyQ, command: 'editor.action.commentLine', when },
    // Ctrl+I divide as linhas; no Markdown, Ctrl+I continua sendo itálico.
    { keybinding: ctrl | KeyCode.KeyI, command: 'mea.splitLines', when: when + " && editorLangId != 'markdown'" },
    { keybinding: ctrl | KeyCode.KeyJ, command: 'editor.action.joinLines', when },
    { keybinding: ctrl | KeyMod.Alt | KeyCode.Enter, command: 'editor.action.insertLineBefore', when },
    { keybinding: ctrl | KeyMod.Alt | KeyMod.Shift | KeyCode.Enter, command: 'editor.action.insertLineAfter', when }
  ])
}

// Temas do app: "vs" e "vs-dark" com espaços e tabulações visíveis o bastante, a coluna dos números de linha
// em cinza e o sublinhado do corretor em vermelho. A cor da fonte e do fundo vêm das Configurações de estilos.
const THEME_BASES = {
  'meu-claro': {
    base: 'vs',
    colors: { 'editorGutter.background': '#f1f1f4', 'editorLineNumber.foreground': '#71717a', 'editorLineNumber.activeForeground': '#18181b', 'editorWhitespace.foreground': '#7c8591', 'editorInfo.foreground': '#d32f2f' }
  },
  'meu-escuro': {
    base: 'vs-dark',
    colors: { 'editorGutter.background': '#2d2d31', 'editorLineNumber.foreground': '#d4d4d8', 'editorLineNumber.activeForeground': '#ffffff', 'editorWhitespace.foreground': '#6b7280', 'editorInfo.foreground': '#f14c4c' }
  }
} as const

/** Redefine os temas com a cor da fonte e do fundo escolhidas (null = a do tema). */
export function defineEditorThemes(foreground: string | null, background: string | null): void {
  for (const [name, theme] of Object.entries(THEME_BASES)) {
    monaco.editor.defineTheme(name, {
      base: theme.base,
      inherit: true,
      // A cor da fonte vale para o texto sem realce (texto puro, Markdown); o realce das linguagens continua.
      rules: foreground ? [{ token: '', foreground: foreground.slice(1) }] : [],
      colors: {
        ...theme.colors,
        ...(foreground ? { 'editor.foreground': foreground } : {}),
        ...(background ? { 'editor.background': background, 'editorGutter.background': background } : {})
      }
    })
  }
}
defineEditorThemes(null, null)
// Impressão: sempre o tema claro padrão (uma fonte branca escolhida pelo usuário sumiria no papel).
monaco.editor.defineTheme('meu-impressao', { base: 'vs', inherit: true, rules: [], colors: {} })
loader.config({ monaco })

export { monaco }
