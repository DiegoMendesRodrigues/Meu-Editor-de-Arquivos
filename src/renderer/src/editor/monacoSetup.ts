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

// Tema claro do app: o "vs" com espaços e tabulações visíveis o bastante para serem notados.
monaco.editor.defineTheme('meu-claro', {
  base: 'vs',
  inherit: true,
  rules: [],
  colors: {
    // Coluna dos números de linha (e da dobra): fundo cinza bem claro e números em cinza médio.
    'editorGutter.background': '#f1f1f4',
    'editorLineNumber.foreground': '#71717a',
    'editorLineNumber.activeForeground': '#18181b',
    'editorWhitespace.foreground': '#7c8591',
    // Sublinhado do corretor ortográfico (marcadores "info"): vermelho, como nos processadores de texto.
    'editorInfo.foreground': '#d32f2f'
  }
})
// Tema escuro do app: o "vs-dark" com os mesmos ajustes do claro.
monaco.editor.defineTheme('meu-escuro', {
  base: 'vs-dark',
  inherit: true,
  rules: [],
  colors: {
    // Coluna dos números de linha: fundo cinza um pouco mais claro que o texto e números em cinza claro (contraste alto).
    'editorGutter.background': '#2d2d31',
    'editorLineNumber.foreground': '#d4d4d8',
    'editorLineNumber.activeForeground': '#ffffff',
    'editorWhitespace.foreground': '#6b7280',
    'editorInfo.foreground': '#f14c4c'
  }
})
loader.config({ monaco })

export { monaco }
