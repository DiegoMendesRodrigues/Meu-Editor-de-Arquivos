// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Faixa de opções: abas → grupos → ações (ids do catálogo). Botões grandes ficam à esquerda do grupo; os pequenos,
 * em colunas de três. Abas contextuais só aparecem quando se aplicam ao documento ativo.
 */
import type { MessageKey } from '@shared/i18n'
import type { BarContext } from './context'

export interface RibbonGroup {
  id: string
  label: MessageKey
  large?: readonly string[]
  small?: readonly string[]
  /** Pequenos só com ícone (grade de formatação, como no Word). */
  iconsOnly?: boolean
  /** O grupo só aparece quando isto vale. */
  when?: (c: BarContext) => boolean
}

export interface RibbonTab {
  id: string
  label: MessageKey
  groups: readonly RibbonGroup[]
  /** Aba contextual: só aparece quando isto vale. */
  contextual?: (c: BarContext) => boolean
}

const isMd = (c: BarContext): boolean => c.kind === 'markdown'

const MD_FORMAT: RibbonGroup = {
  id: 'mdFormat',
  label: 'ribbon.group.mdFormat',
  large: ['md.heading'],
  small: ['md.bold', 'md.italic', 'md.strike', 'md.bulletList', 'md.numberedList', 'md.outdent', 'md.indent', 'md.link', 'md.table', 'md.clearFormat'],
  iconsOnly: true
}

export const RIBBON_TABS: readonly RibbonTab[] = [
  {
    id: 'home',
    label: 'ribbon.tab.home',
    groups: [
      { id: 'file', label: 'ribbon.group.file', large: ['new'], small: ['file.open', 'recent', 'file.save', 'file.saveAll', 'file.close', 'file.closeAll'] },
      { id: 'clipboard', label: 'ribbon.group.clipboard', large: ['edit.paste'], small: ['edit.cut', 'edit.copy', 'edit.selectAll'] },
      { id: 'history', label: 'ribbon.group.history', large: ['edit.undo', 'edit.redo'] },
      { ...MD_FORMAT, when: isMd },
      { id: 'editing', label: 'ribbon.group.editing', small: ['search.find', 'search.replace', 'search.multiReplace', 'search.goToLine', 'search.findInFiles'] },
      { id: 'font', label: 'ribbon.group.font', small: ['view.fontIncrease', 'view.fontDecrease', 'view.fontReset'] },
      { id: 'output', label: 'ribbon.group.output', large: ['file.print'], small: ['export', 'export.pdf', 'tools.compare'] }
    ]
  },
  {
    id: 'insert',
    label: 'ribbon.tab.insert',
    groups: [
      { id: 'mdInsert', label: 'ribbon.group.markdown', large: ['md.table', 'md.link'], small: ['md.heading', 'md.bulletList', 'md.numberedList'], when: isMd },
      { id: 'html', label: 'ribbon.group.html', small: ['html.link', 'html.image', 'html.table', 'html.unorderedList', 'html.orderedList', 'html.heading', 'html.element'] },
      { id: 'wrap', label: 'ribbon.group.delimiters', large: ['wrap'] },
      { id: 'snippets', label: 'ribbon.group.snippets', large: ['tools.snippets'] }
    ]
  },
  {
    id: 'edit',
    label: 'ribbon.tab.edit',
    groups: [
      { id: 'lines', label: 'ribbon.group.lines', small: ['edit.duplicate', 'edit.deleteLine', 'edit.moveLineUp', 'edit.moveLineDown', 'edit.joinLines', 'edit.splitLines'] },
      { id: 'sortClean', label: 'ribbon.group.sortClean', small: ['edit.sortAsc', 'edit.sortDesc', 'edit.removeDuplicates', 'edit.removeEmpty', 'edit.trimBoth', 'edit.trimWhitespace'] },
      { id: 'case', label: 'ribbon.group.case', large: ['case', 'edit.comment'] },
      { id: 'selection', label: 'ribbon.group.selection', small: ['edit.columnSelection', 'edit.columnEditor', 'edit.splitSelection', 'edit.cursorAbove', 'edit.cursorBelow', 'edit.selectOccurrences'] },
      { id: 'align', label: 'ribbon.group.align', small: ['align.equals', 'align.left', 'align.right', 'align.separator', 'align.delimiters', 'align.remove'] },
      { id: 'brackets', label: 'ribbon.group.delimiters', small: ['brackets.match', 'brackets.selectInside', 'brackets.remove'] },
      { id: 'eol', label: 'ribbon.group.eol', large: ['eol'] }
    ]
  },
  {
    id: 'search',
    label: 'ribbon.tab.search',
    groups: [
      { id: 'find', label: 'ribbon.group.find', large: ['search.find'], small: ['search.findNext', 'search.findPrevious', 'search.findInFiles'] },
      { id: 'replace', label: 'ribbon.group.replace', large: ['search.replace'], small: ['search.replaceNext', 'search.replaceAll', 'search.multiReplace'] },
      { id: 'goTo', label: 'ribbon.group.goTo', small: ['search.goToLine', 'search.goTo'] },
      { id: 'bookmarks', label: 'ribbon.group.bookmarks', small: ['bookmarks.toggle', 'bookmarks.next', 'bookmarks.previous', 'bookmarks.clear'] },
      { id: 'symbols', label: 'ribbon.group.symbols', small: ['symbols.find', 'symbols.document', 'symbols.definition', 'symbols.references', 'symbols.index'] }
    ]
  },
  {
    id: 'view',
    label: 'ribbon.tab.view',
    groups: [
      { id: 'show', label: 'ribbon.group.show', large: ['topBar'], small: ['view.sidebar', 'view.bottomPanel', 'view.statusBar', 'view.minimap'] },
      { id: 'document', label: 'ribbon.group.document', large: ['view.togglePreview'], small: ['view.wordWrap', 'view.invisibles', 'view.fullScreen'] },
      { id: 'htmlPreview', label: 'ribbon.group.htmlPreview', large: ['view.htmlPreview'], small: ['view.htmlRefresh', 'view.htmlSplit', 'view.htmlInteractive'], when: (c) => c.htmlPreviewable },
      { id: 'compare', label: 'ribbon.group.compare', large: ['tools.compare'], small: ['compare.withFile', 'compare.withSaved'] },
      { id: 'hex', label: 'ribbon.group.hex', large: ['hex.toggle'] },
      { id: 'fold', label: 'ribbon.group.fold', small: ['view.foldAll', 'view.unfoldAll'] },
      { id: 'theme', label: 'ribbon.group.theme', large: ['view.toggleTheme'] }
    ]
  },
  {
    id: 'data',
    label: 'ribbon.tab.data',
    groups: [
      { id: 'json', label: 'ribbon.group.json', large: ['json.tree'], small: ['json.format', 'json.minify', 'json.sort', 'json.validate', 'json.schema', 'json.escape', 'json.unescape'] },
      { id: 'xml', label: 'ribbon.group.xml', small: ['xml.format', 'xml.minify', 'xml.validate', 'xml.structure'] },
      { id: 'csvValidate', label: 'ribbon.group.csvValidate', large: ['csv.validate'], small: ['csv.delimiters', 'csv.headers', 'csv.inconsistencies'] },
      { id: 'csvQuery', label: 'ribbon.group.csvQuery', large: ['csv.query'] },
      { id: 'format', label: 'ribbon.group.format', large: ['encoding.autoFormat'] }
    ]
  },
  {
    id: 'code',
    label: 'ribbon.tab.code',
    groups: [
      { id: 'lint', label: 'ribbon.group.lint', large: ['lint.document'], small: ['lint.project', 'lint.panel', 'lint.next', 'lint.previous', 'lint.clear', 'lint.config'] },
      { id: 'format', label: 'ribbon.group.format', large: ['encoding.autoFormat'] },
      { id: 'language', label: 'ribbon.group.language', large: ['language', 'encoding'] },
      { id: 'macros', label: 'ribbon.group.macros', small: ['tools.macroRecord', 'tools.macroRunLast', 'tools.macros'] },
      { id: 'tools', label: 'ribbon.group.tools', large: ['hash', 'tools.commandPalette'] }
    ]
  },
  {
    id: 'integrations',
    label: 'ribbon.tab.integrations',
    groups: [
      { id: 'assist', label: 'ribbon.group.assist', large: ['tools.terminal', 'tools.ai'] },
      { id: 'sshConsole', label: 'ribbon.group.sshConsole', large: ['tools.sshConsole'], small: ['remote.connections', 'remote.reconnect', 'remote.toggleLog', 'remote.sftp', 'remote.settings'] },
      { id: 'api', label: 'ribbon.group.api', large: ['tools.apiClient'], small: ['tools.apiWebSocket', 'tools.apiGrpc', 'tools.apiImport', 'tools.apiEnvironments', 'tools.apiMock', 'tools.apiHistory'] },
      { id: 'git', label: 'ribbon.group.git', large: ['git.changes'], small: ['git.commit', 'git.pull', 'git.push', 'git.fetch', 'git.branches', 'git.history'] },
      { id: 'github', label: 'ribbon.group.github', small: ['github.connect', 'github.repositories', 'github.pullRequests', 'github.issues', 'github.actions'] },
      { id: 'gitlab', label: 'ribbon.group.gitlab', small: ['gitlab.connect', 'gitlab.projects', 'gitlab.mergeRequests', 'gitlab.issues', 'gitlab.pipelines'] },
      { id: 'transfer', label: 'ribbon.group.transfer', large: ['transfer.manager'], small: ['transfer.connect', 'transfer.disconnect', 'transfer.uploadCurrent', 'transfer.uploadFiles', 'transfer.downloadFiles', 'transfer.connections'] },
      { id: 'spelling', label: 'ribbon.group.spelling', large: ['tools.spellCheck', 'spellLanguage'] }
    ]
  },

  // Contextuais
  {
    id: 'ctxMarkdown',
    label: 'ribbon.tab.markdown',
    contextual: isMd,
    groups: [
      MD_FORMAT,
      { id: 'mdInsert', label: 'ribbon.group.insert', large: ['md.table', 'md.link'], small: ['md.bulletList', 'md.numberedList'] },
      { id: 'spelling', label: 'ribbon.group.spelling', large: ['tools.spellCheck'], small: ['spellLanguage'] },
      { id: 'mdOutput', label: 'ribbon.group.output', large: ['view.togglePreview'], small: ['export.pdf', 'export.html', 'file.print'] }
    ]
  },
  {
    id: 'ctxJson',
    label: 'ribbon.tab.json',
    contextual: (c) => c.kind === 'json',
    groups: [
      { id: 'jsonView', label: 'ribbon.group.json', large: ['json.tree', 'json.format'], small: ['json.minify', 'json.sort', 'json.schema'] },
      { id: 'jsonCheck', label: 'ribbon.group.validate', large: ['json.validate'], small: ['json.escape', 'json.unescape'] },
      { id: 'compare', label: 'ribbon.group.compare', large: ['tools.compare'] }
    ]
  },
  {
    id: 'ctxHtml',
    label: 'ribbon.tab.html',
    contextual: (c) => c.htmlPreviewable,
    groups: [
      { id: 'htmlPreview', label: 'ribbon.group.htmlPreview', large: ['view.htmlPreview'], small: ['view.htmlRefresh', 'view.htmlSplit', 'view.htmlInteractive'] },
      { id: 'html', label: 'ribbon.group.html', small: ['html.link', 'html.image', 'html.table', 'html.unorderedList', 'html.orderedList', 'html.heading', 'html.element'] },
      { id: 'format', label: 'ribbon.group.format', large: ['encoding.autoFormat'] },
      { id: 'compare', label: 'ribbon.group.compare', large: ['tools.compare'] }
    ]
  },
  {
    id: 'ctxCsv',
    label: 'ribbon.tab.csv',
    contextual: (c) => c.kind === 'csv',
    groups: [
      { id: 'csvValidate', label: 'ribbon.group.csvValidate', large: ['csv.validate'], small: ['csv.delimiters', 'csv.headers', 'csv.inconsistencies'] },
      { id: 'csvQuery', label: 'ribbon.group.csvQuery', large: ['csv.query'] },
      { id: 'columns', label: 'ribbon.group.columns', small: ['edit.columnEditor', 'edit.sortAsc', 'edit.removeDuplicates'] },
      { id: 'compare', label: 'ribbon.group.compare', large: ['tools.compare'] }
    ]
  },
  {
    id: 'ctxApi',
    label: 'ribbon.tab.api',
    contextual: (c) => c.kind === 'api',
    groups: [
      { id: 'apiRun', label: 'ribbon.group.request', large: ['api.send', 'api.cancel'], small: ['api.code'] },
      { id: 'apiSetup', label: 'ribbon.group.api', large: ['tools.apiEnvironments', 'tools.apiImport'], small: ['tools.apiHistory', 'tools.apiCookies'] },
      { id: 'apiServe', label: 'ribbon.group.apiTools', small: ['tools.apiMock', 'tools.apiMonitor'] },
      { id: 'apiAssist', label: 'ribbon.group.assist', large: ['tools.ai', 'view.togglePreview'] }
    ]
  },
  {
    id: 'ctxHex',
    label: 'ribbon.tab.hex',
    contextual: (c) => c.kind === 'hex',
    groups: [{ id: 'hexView', label: 'ribbon.group.hex', large: ['hex.toggle'], small: ['search.goTo', 'file.save'] }]
  },
  {
    id: 'ctxRemote',
    label: 'ribbon.tab.remote',
    contextual: (c) => c.remote,
    groups: [
      { id: 'remote', label: 'ribbon.group.server', large: ['remote.publish'], small: ['remote.refresh', 'remote.compare'] },
      { id: 'transfer', label: 'ribbon.group.transfer', large: ['transfer.manager'] }
    ]
  }
]

/** Abas visíveis para o contexto (fixas e as contextuais que se aplicam). */
export const visibleTabs = (c: BarContext): RibbonTab[] => RIBBON_TABS.filter((tab) => !tab.contextual || tab.contextual(c))

/** Grupos visíveis de uma aba. */
export const visibleGroups = (tab: RibbonTab, c: BarContext): RibbonGroup[] => tab.groups.filter((g) => !g.when || g.when(c))
