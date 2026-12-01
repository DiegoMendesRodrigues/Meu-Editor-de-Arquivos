// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Tudo o que pode ter um atalho de teclado (Preferências → Mapeador de atalhos do teclado), com o atalho padrão.
 * - Sem `monaco`: o atalho é atendido por este app em qualquer lugar da janela (menos no terminal).
 * - Com `monaco`: é um comando do editor de código; o próprio Monaco atende, e um atalho trocado vira regra dele.
 */
import * as cmd from '@/commands'
import { ENCODING_ITEMS, itemLabel, runEncodingItem } from '@/encoding/menu'
import * as md from '@/markdown/editorFormatting'
import { getActiveEditor } from '@/editor/editorRef'
import { useView } from '@/store/view'
import { useSpelling } from '@/store/spelling'
import { HASH_ALGORITHMS } from '@shared/ipc'
import type { MessageKey, Params } from '@shared/i18n'
import { GIT_COMMANDS } from '@/git/commands'
import { GITHUB_COMMANDS } from '@/github/commands'
import { GITLAB_COMMANDS } from '@/gitlab/commands'
import { TRANSFER_COMMANDS } from '@/transfer/commands'
import { TOOL_COMMANDS } from '@/docTools/commands'
import { HTML_PREVIEW_COMMANDS } from '@/htmlPreview/commands'
import { REMOTE_COMMANDS } from '@/remote/commands'
import { runRequestAction } from '@/api/requestActions'

type Translate = (key: MessageKey, params?: Params) => string

export interface KeyCommand {
  id: string
  /** Título do grupo (o menu em que o comando aparece). */
  group: MessageKey
  label: (t: Translate) => string
  /** Atalhos padrão (o primeiro é o exibido nos menus). */
  keys?: string[]
  run: () => unknown
  /** Comando do Monaco que atende o atalho dentro do editor de código. */
  monaco?: string
  /** Condição do Monaco para o atalho (padrão: editor com foco e editável). */
  monacoWhen?: string
  /** Só atende quando a condição vale (senão a tecla segue para quem estiver com o foco). */
  when?: () => boolean
  /** Também vale com o foco no terminal (F11). */
  inTerminal?: boolean
  /** Atalho tratado pelo sistema (Alt+F4): só exibido; um atalho novo funciona normalmente. */
  system?: boolean
}

const label = (key: MessageKey, params?: Params) => (t: Translate) => t(key, params)
const plain = (key: MessageKey) => (t: Translate) => t(key).replace(/\.\.\.$/, '').replace(/…$/, '')
const editorOpen = (): boolean => getActiveEditor() !== null
const EDITABLE = 'editorTextFocus && !editorReadonly'

export const KEY_COMMANDS: KeyCommand[] = [
  // Arquivo
  { id: 'file.new', group: 'menu.file', label: label('menu.file.newMd'), keys: ['Ctrl+N'], run: () => cmd.newFile() },
  { id: 'file.newTxt', group: 'menu.file', label: label('menu.file.newTxt'), run: () => cmd.newFile('txt') },
  { id: 'file.open', group: 'menu.file', label: plain('menu.file.open'), keys: ['Ctrl+O'], run: cmd.openFile },
  { id: 'file.openFolder', group: 'menu.file', label: plain('menu.file.openFolder'), keys: ['Ctrl+Shift+K'], run: cmd.openFolder },
  { id: 'file.closeFolder', group: 'menu.file', label: plain('menu.file.closeFolder'), run: cmd.closeFolder },
  { id: 'file.save', group: 'menu.file', label: plain('menu.file.save'), keys: ['Ctrl+S'], run: cmd.save },
  { id: 'file.saveAs', group: 'menu.file', label: plain('menu.file.saveAs'), keys: ['Ctrl+Alt+S'], run: cmd.saveAs },
  { id: 'file.saveAll', group: 'menu.file', label: plain('menu.file.saveAll'), keys: ['Ctrl+Shift+S'], run: cmd.saveAll },
  { id: 'file.openCloud', group: 'menu.file', label: plain('menu.file.openCloud'), keys: ['Ctrl+Shift+O'], run: cmd.openCloudFiles },
  { id: 'file.saveCloud', group: 'menu.file', label: plain('menu.file.saveCloud'), run: cmd.saveToCloudDialog },
  { id: 'file.print', group: 'menu.file', label: plain('menu.file.print'), keys: ['Ctrl+P'], run: cmd.printDocument },
  { id: 'file.close', group: 'menu.file', label: plain('menu.file.closeTab'), keys: ['Ctrl+W'], run: () => cmd.closeFile() },
  { id: 'file.closeAll', group: 'menu.file', label: plain('menu.file.closeAllTabs'), run: cmd.closeAll },
  { id: 'file.reopenClosed', group: 'menu.file', label: plain('menu.file.reopenClosed'), keys: ['Ctrl+Shift+T'], run: cmd.reopenClosed },
  { id: 'file.nextTab', group: 'menu.file', label: label('sc.nextTab'), keys: ['Ctrl+Tab'], run: () => cmd.switchTab(1) },
  { id: 'file.prevTab', group: 'menu.file', label: label('sc.prevTab'), keys: ['Ctrl+Shift+Tab'], run: () => cmd.switchTab(-1) },
  { id: 'file.exit', group: 'menu.file', label: plain('menu.file.exit'), keys: ['Alt+F4'], run: cmd.requestQuit, system: true },

  // Editar
  { id: 'edit.undo', group: 'menu.edit', label: label('menu.edit.undo'), keys: ['Ctrl+Z'], run: cmd.undo, monaco: 'undo', monacoWhen: 'textInputFocus' },
  { id: 'edit.redo', group: 'menu.edit', label: label('menu.edit.redo'), keys: ['Ctrl+Y'], run: cmd.redo, monaco: 'redo', monacoWhen: 'textInputFocus' },
  { id: 'edit.cut', group: 'menu.edit', label: label('toolbar.cut'), keys: ['Ctrl+X'], run: () => cmd.editCommand('cut'), monaco: 'editor.action.clipboardCutAction', monacoWhen: 'textInputFocus' },
  { id: 'edit.copy', group: 'menu.edit', label: label('toolbar.copy'), keys: ['Ctrl+C'], run: () => cmd.editCommand('copy'), monaco: 'editor.action.clipboardCopyAction', monacoWhen: 'textInputFocus' },
  { id: 'edit.paste', group: 'menu.edit', label: label('toolbar.paste'), keys: ['Ctrl+V'], run: () => cmd.editCommand('paste'), monaco: 'editor.action.clipboardPasteAction', monacoWhen: 'textInputFocus' },
  { id: 'edit.selectAll', group: 'menu.edit', label: label('menu.edit.selectAll'), keys: ['Ctrl+A'], run: cmd.selectAll, monaco: 'editor.action.selectAll', monacoWhen: 'textInputFocus' },
  { id: 'edit.columnSelection', group: 'menu.edit', label: label('menu.edit.columnSelection'), keys: ['Alt+Shift+C'], run: cmd.toggleColumnSelection },
  { id: 'edit.duplicate', group: 'menu.edit', label: label('sc.duplicate'), keys: ['Ctrl+D'], run: () => getActiveEditor()?.trigger('keymap', 'editor.action.duplicateSelection', null), monaco: 'editor.action.duplicateSelection' },
  { id: 'edit.deleteLine', group: 'menu.edit', label: label('sc.deleteLine'), keys: ['Ctrl+L'], run: () => getActiveEditor()?.trigger('keymap', 'editor.action.deleteLines', null), monaco: 'editor.action.deleteLines' },
  { id: 'edit.comment', group: 'menu.edit', label: label('sc.comment'), keys: ['Ctrl+Q'], run: () => getActiveEditor()?.trigger('keymap', 'editor.action.commentLine', null), monaco: 'editor.action.commentLine' },
  { id: 'edit.copyLineUp', group: 'menu.edit', label: label('sc.copyLineUp'), keys: ['Alt+Shift+↑'], run: () => getActiveEditor()?.trigger('keymap', 'editor.action.copyLinesUpAction', null), monaco: 'editor.action.copyLinesUpAction' },
  { id: 'edit.copyLineDown', group: 'menu.edit', label: label('sc.copyLineDown'), keys: ['Alt+Shift+↓'], run: () => getActiveEditor()?.trigger('keymap', 'editor.action.copyLinesDownAction', null), monaco: 'editor.action.copyLinesDownAction' },
  { id: 'edit.eolWindows', group: 'menu.edit', label: label('menu.edit.eolWindows'), run: () => cmd.convertEol('CRLF') },
  { id: 'edit.eolUnix', group: 'menu.edit', label: label('menu.edit.eolUnix'), run: () => cmd.convertEol('LF') },
  { id: 'edit.eolMac', group: 'menu.edit', label: label('menu.edit.eolMac'), run: () => cmd.convertEol('CR') },
  { id: 'edit.caseUpper', group: 'menu.edit', label: label('menu.edit.caseUpper'), keys: ['Ctrl+Shift+U'], run: () => cmd.convertCase('upper') },
  { id: 'edit.caseLower', group: 'menu.edit', label: label('menu.edit.caseLower'), keys: ['Ctrl+U'], run: () => cmd.convertCase('lower') },
  { id: 'edit.caseTitle', group: 'menu.edit', label: label('menu.edit.caseTitle'), keys: ['Alt+U'], run: () => cmd.convertCase('title') },
  { id: 'edit.caseTitleBlend', group: 'menu.edit', label: label('menu.edit.caseTitleBlend'), keys: ['Alt+Shift+U'], run: () => cmd.convertCase('titleBlend') },
  { id: 'edit.caseSentence', group: 'menu.edit', label: label('menu.edit.caseSentence'), keys: ['Ctrl+Alt+U'], run: () => cmd.convertCase('sentence') },
  { id: 'edit.caseSentenceBlend', group: 'menu.edit', label: label('menu.edit.caseSentenceBlend'), keys: ['Ctrl+Alt+Shift+U'], run: () => cmd.convertCase('sentenceBlend') },
  { id: 'edit.trimRight', group: 'menu.edit', label: label('menu.edit.trimRight'), run: () => cmd.trimSpaces('right') },
  { id: 'edit.trimLeft', group: 'menu.edit', label: label('menu.edit.trimLeft'), run: () => cmd.trimSpaces('left') },
  { id: 'edit.trimBoth', group: 'menu.edit', label: label('menu.edit.trimBoth'), keys: ['Alt+Shift+T'], run: () => cmd.trimSpaces('both') },
  { id: 'edit.collapseSpaces', group: 'menu.edit', label: label('menu.edit.collapseSpaces'), keys: ['Alt+Shift+W'], run: cmd.collapseSpaces },
  { id: 'edit.splitLines', group: 'menu.edit', label: label('menu.edit.splitLines'), keys: ['Ctrl+I'], run: cmd.splitLines, monaco: 'mea.splitLines', monacoWhen: `${EDITABLE} && editorLangId != 'markdown'` },
  { id: 'edit.joinLines', group: 'menu.edit', label: label('menu.edit.joinLines'), keys: ['Ctrl+J'], run: cmd.joinLines, monaco: 'editor.action.joinLines' },
  { id: 'edit.moveLineUp', group: 'menu.edit', label: label('menu.edit.moveLineUp'), keys: ['Ctrl+Shift+↑'], run: cmd.moveLineUp, monaco: 'editor.action.moveLinesUpAction' },
  { id: 'edit.moveLineDown', group: 'menu.edit', label: label('menu.edit.moveLineDown'), keys: ['Ctrl+Shift+↓'], run: cmd.moveLineDown, monaco: 'editor.action.moveLinesDownAction' },
  { id: 'edit.insertLineAbove', group: 'menu.edit', label: label('menu.edit.insertLineAbove'), keys: ['Ctrl+Alt+Enter'], run: cmd.insertLineAbove, monaco: 'editor.action.insertLineBefore' },
  { id: 'edit.insertLineBelow', group: 'menu.edit', label: label('menu.edit.insertLineBelow'), keys: ['Ctrl+Alt+Shift+Enter'], run: cmd.insertLineBelow, monaco: 'editor.action.insertLineAfter' },
  { id: 'edit.sortAsc', group: 'menu.edit', label: label('menu.edit.sortAsc'), keys: ['F9'], run: cmd.sortLinesAsc },
  { id: 'edit.sortDesc', group: 'menu.edit', label: label('menu.edit.sortDesc'), keys: ['Shift+F9'], run: cmd.sortLinesDesc },
  { id: 'edit.removeDuplicates', group: 'menu.edit', label: label('menu.edit.removeDuplicates'), keys: ['Alt+Shift+D'], run: cmd.removeDuplicateLines },
  { id: 'edit.removeEmpty', group: 'menu.edit', label: label('menu.edit.removeEmpty'), keys: ['Alt+Shift+L'], run: () => cmd.removeEmpty(false) },
  { id: 'edit.removeEmptyBlank', group: 'menu.edit', label: label('menu.edit.removeEmptyBlank'), run: () => cmd.removeEmpty(true) },
  { id: 'edit.trimWhitespace', group: 'menu.edit', label: label('menu.edit.trimWhitespace'), run: cmd.trimWhitespace },
  { id: 'edit.indentSpaces', group: 'menu.edit', label: label('menu.edit.indentSpaces'), run: () => useView.getState().toggle('insertSpaces') },
  ...[2, 4, 8].map((n) => ({ id: `edit.tabSize${n}`, group: 'menu.edit' as const, label: label('menu.edit.tabSize', { n }), run: () => useView.getState().setTabSize(n) })),

  // Pesquisar
  { id: 'search.find', group: 'menu.search', label: plain('menu.search.find'), keys: ['Ctrl+F'], run: cmd.find, monaco: 'actions.find', monacoWhen: 'editorFocus || editorIsOpen' },
  { id: 'search.replace', group: 'menu.search', label: plain('menu.search.replace'), keys: ['Ctrl+H'], run: cmd.replace, monaco: 'editor.action.startFindReplaceAction', monacoWhen: 'editorFocus || editorIsOpen' },
  { id: 'search.findInFiles', group: 'menu.search', label: plain('menu.search.findInFiles'), keys: ['Ctrl+Shift+F'], run: () => cmd.openSearch() },
  { id: 'search.goToLine', group: 'menu.search', label: plain('menu.search.goToLine'), keys: ['Ctrl+G'], run: cmd.goToLine, monaco: 'editor.action.gotoLine', monacoWhen: 'editorFocus' },
  { id: 'bookmarks.toggle', group: 'menu.search', label: label('menu.bookmarks.toggle'), keys: ['Ctrl+F2'], run: cmd.toggleBookmarkAtCursor, when: editorOpen },
  { id: 'bookmarks.next', group: 'menu.search', label: label('menu.bookmarks.next'), keys: ['F2'], run: () => cmd.goToBookmark(true), when: editorOpen },
  { id: 'bookmarks.previous', group: 'menu.search', label: label('menu.bookmarks.previous'), keys: ['Shift+F2'], run: () => cmd.goToBookmark(false), when: editorOpen },
  { id: 'bookmarks.clear', group: 'menu.search', label: label('menu.bookmarks.clear'), run: cmd.clearBookmarks },
  { id: 'bookmarks.cut', group: 'menu.search', label: label('menu.bookmarks.cut'), run: cmd.cutBookmarkedLines },
  { id: 'bookmarks.copy', group: 'menu.search', label: label('menu.bookmarks.copy'), run: cmd.copyBookmarkedLines },
  { id: 'bookmarks.paste', group: 'menu.search', label: label('menu.bookmarks.paste'), run: cmd.pasteToBookmarkedLines },
  { id: 'bookmarks.delete', group: 'menu.search', label: label('menu.bookmarks.delete'), run: cmd.deleteBookmarkedLines },
  { id: 'bookmarks.deleteOthers', group: 'menu.search', label: label('menu.bookmarks.deleteOthers'), run: cmd.deleteUnbookmarkedLines },
  { id: 'bookmarks.invert', group: 'menu.search', label: label('menu.bookmarks.invert'), run: cmd.invertBookmarks },

  // Exibir
  { id: 'view.togglePreview', group: 'menu.view', label: label('menu.view.togglePreview'), keys: ['Ctrl+Shift+E'], run: cmd.togglePreview },
  ...HTML_PREVIEW_COMMANDS.map((c) => ({ ...c, group: 'menu.view' as MessageKey, label: plain(c.label) })),
  { id: 'view.toolbar', group: 'menu.view', label: label('menu.view.toolbar'), run: () => useView.getState().toggle('toolbarVisible') },
  { id: 'view.sidebar', group: 'menu.view', label: label('menu.view.sidebar'), keys: ['Ctrl+Shift+B'], run: () => useView.getState().toggle('sidebarVisible') },
  { id: 'view.bottomPanel', group: 'menu.view', label: label('menu.view.bottomPanel'), run: () => useView.getState().toggle('bottomPanelVisible') },
  { id: 'view.statusBar', group: 'menu.view', label: label('menu.view.statusBar'), run: () => cmd.toggleStatusBar() },
  { id: 'view.fullScreen', group: 'menu.view', label: label('menu.view.fullScreen'), keys: ['F11'], run: cmd.toggleFullScreen, inTerminal: true },
  { id: 'view.wordWrap', group: 'menu.view', label: label('menu.view.wordWrap'), keys: ['Alt+Z'], run: () => useView.getState().toggle('wordWrap') },
  { id: 'view.invisibles', group: 'menu.view', label: label('menu.view.invisibles'), keys: ['Alt+Shift+V'], run: () => useView.getState().toggle('showInvisibles') },
  { id: 'view.minimap', group: 'menu.view', label: label('menu.view.minimap'), run: () => useView.getState().toggle('minimap') },
  { id: 'view.topBarRibbon', group: 'menu.view', label: label('menu.view.topBarRibbon'), run: () => cmd.setTopBarStyle('ribbon') },
  { id: 'view.topBarSimple', group: 'menu.view', label: label('menu.view.topBarSimple'), run: () => cmd.setTopBarStyle('simple') },
  { id: 'view.ribbonCollapse', group: 'menu.view', label: label('menu.view.ribbonCollapse'), keys: ['Ctrl+F1'], run: () => cmd.toggleRibbonCollapsed() },
  { id: 'view.customizeBar', group: 'menu.view', label: label('menu.view.customizeBar'), run: () => cmd.openCustomizeBar() },
  { id: 'view.fontIncrease', group: 'menu.view', label: label('menu.view.fontIncrease'), keys: ['Ctrl+=', 'Ctrl+Num+'], run: cmd.zoomIn },
  { id: 'view.fontDecrease', group: 'menu.view', label: label('menu.view.fontDecrease'), keys: ['Ctrl+-', 'Ctrl+Num-'], run: cmd.zoomOut },
  { id: 'view.fontReset', group: 'menu.view', label: label('menu.view.fontReset'), keys: ['Ctrl+0', 'Ctrl+Num0'], run: cmd.zoomReset },
  { id: 'view.foldAll', group: 'menu.view', label: label('menu.view.foldAll'), run: cmd.foldAll },
  { id: 'view.unfoldAll', group: 'menu.view', label: label('menu.view.unfoldAll'), run: cmd.unfoldAll },

  // Codificação
  ...ENCODING_ITEMS.map((item) => ({
    id: item.id,
    group: 'menu.encoding' as const,
    label: (t: (key: MessageKey) => string) => itemLabel(item, t),
    run: () => runEncodingItem(item)
  })),
  { id: 'encoding.autoFormat', group: 'menu.encoding', label: label('menu.encoding.autoFormat'), keys: ['Alt+Shift+F'], run: cmd.autoFormat },
  { id: 'encoding.url', group: 'menu.encoding', label: label('menu.encoding.url'), keys: ['Alt+Shift+E'], run: cmd.urlEncodeDecode },

  // Ferramentas
  { id: 'tools.commandPalette', group: 'menu.tools', label: label('menu.tools.commandPalette'), keys: ['F1'], run: cmd.commandPalette, monaco: 'editor.action.quickCommand', monacoWhen: 'editorFocus' },
  { id: 'tools.snippets', group: 'menu.tools', label: plain('menu.tools.snippets'), run: cmd.openSnippets },
  { id: 'tools.macroRecord', group: 'menu.tools', label: label('sc.macroRecord'), keys: ['Ctrl+Shift+R'], run: cmd.toggleMacroRecording },
  { id: 'tools.macroRunLast', group: 'menu.tools', label: label('menu.tools.macroRunLast'), keys: ['Ctrl+Shift+M'], run: cmd.playLastMacro },
  { id: 'tools.macros', group: 'menu.tools', label: plain('menu.tools.macros'), run: cmd.openMacros },
  { id: 'tools.terminal', group: 'menu.tools', label: label('menu.tools.openTerminal'), keys: ['Ctrl+Shift+Y'], run: cmd.openTerminal },
  ...REMOTE_COMMANDS.map((c) => ({ id: c.id, group: (c.id === 'tools.sshConsole' ? 'menu.tools' : 'menu.tools.sshConsole') as MessageKey, label: plain(c.label), keys: c.keys, run: c.run })),
  { id: 'tools.ai', group: 'menu.tools', label: label('menu.tools.ai'), keys: ['Ctrl+Shift+I'], run: cmd.toggleAssistant },
  { id: 'api.send', group: 'menu.tools', label: label('apiRun.send'), run: () => runRequestAction('send') },
  { id: 'api.cancel', group: 'menu.tools', label: label('apiRun.cancel'), run: () => runRequestAction('cancel') },
  { id: 'api.code', group: 'menu.tools', label: label('apiRun.code'), run: () => runRequestAction('code') },
  { id: 'tools.apiClient', group: 'menu.tools', label: label('menu.tools.apiClient'), keys: ['Ctrl+Shift+A'], run: cmd.openApiClient },
  { id: 'tools.apiWebSocket', group: 'menu.tools', label: label('menu.tools.apiWebSocket'), run: cmd.newWebSocketDocument },
  { id: 'tools.apiGrpc', group: 'menu.tools', label: label('menu.tools.apiGrpc'), run: cmd.newGrpcDocument },
  { id: 'tools.apiImport', group: 'menu.tools', label: plain('menu.tools.apiImport'), run: cmd.openApiImport },
  { id: 'tools.apiEnvironments', group: 'menu.tools', label: label('menu.tools.apiEnvironments'), run: cmd.newEnvironmentDocument },
  { id: 'tools.apiCookies', group: 'menu.tools', label: plain('menu.tools.apiCookies'), run: cmd.openApiCookies },
  { id: 'tools.apiMock', group: 'menu.tools', label: plain('menu.tools.apiMock'), run: cmd.openApiMock },
  { id: 'tools.apiMonitor', group: 'menu.tools', label: plain('menu.tools.apiMonitor'), run: cmd.openApiMonitor },
  { id: 'tools.apiHistory', group: 'menu.tools', label: label('menu.tools.apiHistory'), run: cmd.showApiHistory },
  ...GIT_COMMANDS.map((c) => ({ id: c.id, group: 'menu.tools.git' as MessageKey, label: plain(c.label), run: c.run })),
  ...GITHUB_COMMANDS.map((c) => ({ id: c.id, group: 'menu.tools.github' as MessageKey, label: plain(c.label), run: c.run })),
  ...GITLAB_COMMANDS.map((c) => ({ id: c.id, group: 'menu.tools.gitlab' as MessageKey, label: plain(c.label), run: c.run })),
  ...TRANSFER_COMMANDS.map((c) => ({ id: c.id, group: 'menu.tools.transfer' as MessageKey, label: plain(c.label), run: c.run })),
  { id: 'tools.compare', group: 'menu.view', label: plain('menu.tools.compare'), keys: ['Ctrl+Alt+C'], run: cmd.openCompare },
  ...TOOL_COMMANDS.map(({ label: key, ...c }) => ({ ...c, label: plain(key) })),
  { id: 'tools.spellCheck', group: 'menu.tools', label: label('menu.tools.spellCheck'), keys: ['F7'], run: () => useSpelling.getState().toggle() },
  ...HASH_ALGORITHMS.map((algorithm) => ({
    id: `tools.hash${algorithm.replace(/[^A-Za-z0-9]/g, '')}`,
    group: 'menu.tools' as const,
    label: (t: Translate) => `${algorithm}: ${t('menu.tools.hashGenerate').replace(/\.\.\.$/, '')}`,
    run: () => cmd.openHash(algorithm)
  })),

  // Markdown
  { id: 'md.bold', group: 'sc.group.markdown', label: label('toolbar.bold'), keys: ['Ctrl+B'], run: md.bold, monaco: 'md.bold' },
  { id: 'md.italic', group: 'sc.group.markdown', label: label('toolbar.italic'), keys: ['Ctrl+I'], run: md.italic, monaco: 'md.italic' },
  { id: 'md.strike', group: 'sc.group.markdown', label: label('toolbar.strike'), keys: ['Ctrl+Shift+X'], run: md.strikethrough, monaco: 'md.strike' },
  { id: 'md.bulletList', group: 'sc.group.markdown', label: label('toolbar.bulletList'), run: md.bulletList },
  { id: 'md.numberedList', group: 'sc.group.markdown', label: label('toolbar.numberedList'), run: md.numberedList },
  { id: 'md.link', group: 'sc.group.markdown', label: label('toolbar.link'), run: md.link },
  { id: 'md.table', group: 'sc.group.markdown', label: label('toolbar.table'), run: md.table },
  { id: 'md.clearFormat', group: 'sc.group.markdown', label: label('toolbar.clearFormat'), run: md.removeFormatting },

  // Preferências e Ajuda
  { id: 'prefs.preferences', group: 'menu.preferences', label: plain('menu.prefs.preferences'), run: cmd.openPreferences },
  { id: 'prefs.styles', group: 'menu.preferences', label: plain('menu.prefs.styles'), run: cmd.openStyles },
  { id: 'prefs.fileAssoc', group: 'menu.preferences', label: plain('menu.prefs.fileAssoc'), run: cmd.openFileAssoc },
  // Fica em Preferências (logo abaixo de Configurações de estilos); o id continua o mesmo para guardar as trocas do usuário.
  { id: 'view.toggleTheme', group: 'menu.preferences', label: label('menu.view.toggleTheme'), run: cmd.toggleTheme },
  { id: 'prefs.keymap', group: 'menu.preferences', label: plain('menu.prefs.keymap'), run: cmd.openKeymap },
  { id: 'prefs.installLanguage', group: 'menu.preferences', label: plain('menu.prefs.installLanguage'), run: cmd.openLanguages },
  { id: 'prefs.account', group: 'menu.preferences', label: plain('menu.prefs.signIn'), run: cmd.openAccount },
  { id: 'prefs.manageSubscription', group: 'menu.preferences', label: plain('menu.account.manage'), run: cmd.manageSubscription },
  { id: 'help.manual', group: 'menu.help', label: label('menu.help.manual'), run: cmd.openManual },
  { id: 'help.shortcuts', group: 'menu.help', label: label('menu.help.shortcuts'), run: cmd.openShortcuts },
  { id: 'help.about', group: 'menu.help', label: label('menu.help.about'), run: cmd.openAbout },
  { id: 'help.support', group: 'menu.help', label: label('menu.help.support'), run: cmd.openSupport },
  { id: 'help.checkUpdate', group: 'menu.help', label: label('menu.help.checkUpdate'), run: cmd.checkUpdate }
]

export const KEY_COMMAND_BY_ID = new Map(KEY_COMMANDS.map((c) => [c.id, c]))

/** Atalhos em uso de um comando: os do usuário (se trocou) ou os padrão. */
export const effectiveKeys = (command: KeyCommand, overrides: Record<string, string[]>): string[] => overrides[command.id] ?? command.keys ?? []
