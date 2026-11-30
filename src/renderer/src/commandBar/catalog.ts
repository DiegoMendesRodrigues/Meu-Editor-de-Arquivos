// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Catálogo das ações da barra superior (simples e faixa de opções). Cada ação aponta para um comando do registro
 * único (`keymap/registry.ts`) pelo id, sem repetir a lógica: aqui ficam só o ícone, o texto curto, quando fica
 * habilitada ou marcada e, para os botões com lista, os itens da lista.
 */
import {
  AlignCenter,
  AlignHorizontalJustifyStart,
  AlignLeft,
  AlignRight,
  ArrowDownAZ,
  ArrowDownToLine,
  ArrowDownZA,
  ArrowLeftRight,
  ArrowRightLeft,
  ArrowUpFromLine,
  Binary,
  Bold,
  Bookmark,
  BookmarkMinus,
  BookmarkPlus,
  BookmarkX,
  Bot,
  Braces,
  Brackets,
  Brush,
  CaseSensitive,
  ChevronsDownUp,
  ChevronsUpDown,
  CircleDot,
  ClipboardPaste,
  Cloud,
  CloudDownload,
  CloudUpload,
  Code,
  Columns2,
  Columns3,
  Copy,
  CopyPlus,
  CopyX,
  Download,
  Eraser,
  Eye,
  FileCheck2,
  FileCode,
  FileDiff,
  FileDown,
  FileJson,
  FileOutput,
  FilePlus,
  FileSearch,
  Cable,
  FileText,
  FileType,
  Fingerprint,
  FolderOpen,
  FolderSearch,
  FolderTree,
  GitBranch,
  GitCommitHorizontal,
  GitCompareArrows,
  GitPullRequest,
  GitFork,
  Globe,
  Hash,
  Heading,
  History,
  Image,
  Import,
  Indent,
  Italic,
  Languages,
  LayoutPanelLeft,
  Link,
  List,
  ListChecks,
  ListCollapse,
  ListMinus,
  ListOrdered,
  ListTree,
  LogIn,
  LogOut,
  Map as MapIcon,
  Maximize,
  Minimize2,
  MonitorPlay,
  Moon,
  MousePointerClick,
  MoveDown,
  MoveUp,
  Network,
  Outdent,
  PanelBottom,
  PanelTop,
  Pilcrow,
  Play,
  Plug,
  Printer,
  Radio,
  Redo2,
  RefreshCw,
  RemoveFormatting,
  Replace,
  ReplaceAll,
  Rows3,
  Save,
  SaveAll,
  Scissors,
  ScrollText,
  Search,
  SearchCode,
  Send,
  Server,
  RotateCw,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sigma,
  SpellCheck,
  SquareDashedMousePointer,
  SquareTerminal,
  Strikethrough,
  Table,
  TableProperties,
  Tag,
  TextCursorInput,
  TextQuote,
  TextSelect,
  TextWrap,
  TriangleAlert,
  Type,
  Undo2,
  Upload,
  WholeWord,
  Workflow,
  WrapText,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
  AArrowUp,
  AArrowDown,
  ALargeSmall,
  CircleStop,
  FolderGit2,
  GitMerge
} from 'lucide-react'
import * as cmd from '@/commands'
import { CONVERT_ITEMS, ENCODE_IN_ITEMS, itemChecked, itemEnabled, itemLabel, runEncodingItem } from '@/encoding/menu'
import * as md from '@/markdown/editorFormatting'
import { KEY_COMMAND_BY_ID } from '@/keymap/registry'
import { NEW_TYPES, NEW_TYPE_GROUPS, newTypeLabel } from '@/newTypes'
import { languageLabel, languageMenu } from '@/editor/languages'
import { useWorkspace } from '@/store/workspace'
import { useSpelling } from '@/store/spelling'
import { usePrefs } from '@/store/prefs'
import { TRANSFER_DOC_COMMANDS } from '@/transfer/commands'
import { HASH_ALGORITHMS } from '@shared/ipc'
import { hasSymbolSupport } from '@shared/documentTools/symbols'
import { LOCALES, type MessageKey, type Params } from '@shared/i18n'
import { recentMenu, type Entry } from '@/components/MenuBar'
import type { BarContext } from './context'
import type { DocKind } from './docKind'

export type Translate = (key: MessageKey, params?: Params) => string

export interface BarAction {
  id: string
  icon: LucideIcon
  /** Texto completo (dica e menu ⋯ Mais). */
  label: (t: Translate) => string
  /** Texto curto mostrado na faixa de opções (padrão: o completo). */
  short?: (t: Translate) => string
  /** Comando cujo atalho aparece na dica (padrão: o próprio id). */
  shortcutId?: string
  /** Clique no botão. Com `menu` também, o botão é dividido (clique + seta com a lista). */
  run?: () => unknown
  /** Itens da lista do botão (montados ao abrir). */
  menu?: (t: Translate, c: BarContext) => Entry[]
  /** Texto acessível da seta de um botão dividido. */
  menuLabel?: (t: Translate) => string
  enabled?: (c: BarContext) => boolean
  checked?: (c: BarContext) => boolean
  /** Só aparece para estes tipos na janela Personalizar barra (padrão: todos). */
  kinds?: readonly DocKind[]
}

const fromKey = (key: MessageKey, params?: Params) => (t: Translate) => t(key, params)

/** Ação de um comando do registro: texto, execução e atalho vêm de lá. */
function reg(id: string, icon: LucideIcon, extra: Partial<BarAction> = {}): BarAction {
  const command = KEY_COMMAND_BY_ID.get(id)
  if (!command) throw new Error(`Comando desconhecido na barra superior: ${id}`)
  return { id, icon, label: command.label, run: command.run, ...extra }
}

// Condições comuns.
const hasDoc = (c: BarContext): boolean => !!c.doc
/** Texto no Monaco (não na visualização nem no hexadecimal). */
const inText = (c: BarContext): boolean => !!c.doc && !c.previewing && !c.hexOn
const isMarkdown = (c: BarContext): boolean => c.kind === 'markdown'
const onDisk = (c: BarContext): boolean => !!c.doc?.path
const isHtml = (c: BarContext): boolean => c.kind === 'html' && inText(c)
const htmlOpen = (c: BarContext): boolean => c.htmlPreviewable && c.htmlPreview.view !== 'off'
// Também em texto (.txt, sem extensão) cujo conteúdo parece JSON/XML.
const isJson = (c: BarContext): boolean => c.kind === 'json' || (c.kind === 'text' && c.looksJson)
const isXml = (c: BarContext): boolean => c.kind === 'xml' || (c.kind === 'text' && c.looksXml)
/** Marcadores: só "Alternar marcador" fica liberado enquanto o documento não tem nenhum. */
const hasBookmarks = (c: BarContext): boolean => inText(c) && c.bookmarkCount > 0
/** Linguagem com indexador de símbolos (funções, classes...). */
const hasSymbols = (c: BarContext): boolean => !!c.doc && hasSymbolSupport(c.doc.language)
/** Alinhamento: texto, código, configuração, SQL, CSV, LaTeX e Markdown no texto (não JSON, XML, HTML nem API). */
const ALIGN_KINDS: DocKind[] = ['text', 'code', 'config', 'sql', 'csv', 'latex', 'markdown']
const canAlign = (c: BarContext): boolean => inText(c) && ALIGN_KINDS.includes(c.kind)

const TEXT_KINDS: DocKind[] = ['markdown', 'text', 'code', 'json', 'xml', 'html', 'csv', 'latex', 'config', 'sql']
const CODE_KINDS: DocKind[] = ['code', 'json', 'xml', 'html', 'config', 'sql', 'latex']

const HEADING_LEVELS = [1, 2, 3, 4, 5, 6, 0]

const ACTIONS: BarAction[] = [
  // Arquivo
  {
    id: 'new',
    icon: FilePlus,
    label: fromKey('toolbar.new'),
    shortcutId: 'file.new',
    run: () => cmd.newFile(),
    menuLabel: fromKey('toolbar.newTypeChoose'),
    menu: (t) => [
      ...NEW_TYPES.map((type) => ({ label: newTypeLabel(type, t), action: () => cmd.newFile(type.ext) })),
      'separator',
      ...NEW_TYPE_GROUPS.map((group) => ({
        label: t(group.titleKey),
        items: group.types.map((type) => ({ label: newTypeLabel(type, t), action: () => cmd.newFile(type.ext) }))
      }))
    ]
  },
  reg('file.open', FolderOpen, { label: fromKey('toolbar.open') }),
  { id: 'recent', icon: History, label: fromKey('menu.file.recent'), menu: (t) => recentMenu(useWorkspace.getState().recentFiles, t) },
  reg('file.openFolder', FolderTree),
  reg('file.openCloud', Cloud),
  reg('file.save', Save, { label: fromKey('toolbar.save') }),
  reg('file.saveAs', FileDown, { enabled: hasDoc }),
  reg('file.saveAll', SaveAll, { label: fromKey('toolbar.saveAll'), enabled: hasDoc }),
  reg('file.saveCloud', CloudUpload, { enabled: hasDoc }),
  reg('file.close', X, { label: fromKey('toolbar.close'), enabled: hasDoc }),
  reg('file.closeAll', CopyX, { label: fromKey('toolbar.closeAll'), enabled: hasDoc }),
  reg('file.print', Printer, { label: fromKey('toolbar.print'), enabled: hasDoc }),
  {
    id: 'export',
    icon: FileOutput,
    label: fromKey('menu.file.export'),
    enabled: hasDoc,
    menu: (t) => [
      ...['export.html', 'export.rtf', 'export.pdf', 'export.txt'].map((id) => ({ label: KEY_COMMAND_BY_ID.get(id)!.label(t), action: () => void KEY_COMMAND_BY_ID.get(id)!.run() })),
      'separator',
      { label: KEY_COMMAND_BY_ID.get('export.copyHtml')!.label(t), action: () => void KEY_COMMAND_BY_ID.get('export.copyHtml')!.run() }
    ]
  },
  reg('export.pdf', FileType, { enabled: hasDoc }),
  reg('export.html', FileCode, { enabled: hasDoc }),

  // Área de transferência e desfazer
  reg('edit.undo', Undo2, { label: fromKey('toolbar.undo'), enabled: (c) => !(c.previewing && c.kind !== 'markdown') }),
  reg('edit.redo', Redo2, { label: fromKey('toolbar.redo'), enabled: (c) => !(c.previewing && c.kind !== 'markdown') }),
  reg('edit.cut', Scissors, { label: fromKey('toolbar.cut') }),
  reg('edit.copy', Copy, { label: fromKey('toolbar.copy') }),
  reg('edit.paste', ClipboardPaste, { label: fromKey('toolbar.paste') }),
  reg('edit.selectAll', TextSelect, { enabled: hasDoc }),

  // Linhas e texto
  reg('edit.columnSelection', SquareDashedMousePointer, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.duplicate', CopyPlus, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.deleteLine', ListMinus, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.comment', Code, { short: fromKey('bar.short.comment'), enabled: inText, kinds: CODE_KINDS }),
  reg('edit.moveLineUp', MoveUp, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.moveLineDown', MoveDown, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.joinLines', ArrowUpFromLine, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.splitLines', ArrowDownToLine, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.sortAsc', ArrowDownAZ, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.sortDesc', ArrowDownZA, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.removeDuplicates', ListCollapse, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.removeEmpty', Rows3, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.trimBoth', Eraser, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.trimWhitespace', WholeWord, { enabled: inText, kinds: TEXT_KINDS }),
  {
    id: 'case',
    icon: CaseSensitive,
    label: fromKey('menu.edit.case'),
    enabled: inText,
    kinds: TEXT_KINDS,
    menu: (t) =>
      ['edit.caseUpper', 'edit.caseLower', 'edit.caseTitle', 'edit.caseTitleBlend', 'edit.caseSentence', 'edit.caseSentenceBlend'].map((id) => ({
        label: KEY_COMMAND_BY_ID.get(id)!.label(t),
        action: () => void KEY_COMMAND_BY_ID.get(id)!.run()
      }))
  },
  {
    id: 'eol',
    icon: Pilcrow,
    label: fromKey('menu.edit.eol'),
    short: fromKey('ribbon.group.eol'),
    enabled: hasDoc,
    menu: (t, c) => [
      { label: t('menu.edit.eolWindows'), checked: c.doc?.eol === 'CRLF', action: () => cmd.convertEol('CRLF') },
      { label: t('menu.edit.eolUnix'), checked: c.doc?.eol === 'LF', action: () => cmd.convertEol('LF') },
      { label: t('menu.edit.eolMac'), checked: c.doc?.eol === 'CR', action: () => cmd.convertEol('CR') }
    ]
  },

  // Seleção e colunas, alinhamento, delimitadores
  reg('edit.columnEditor', Columns3, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.splitSelection', TextCursorInput, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.cursorAbove', MoveUp, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.cursorBelow', MoveDown, { enabled: inText, kinds: TEXT_KINDS }),
  reg('edit.selectOccurrences', MousePointerClick, { enabled: inText, kinds: TEXT_KINDS }),
  reg('align.equals', AlignCenter, { enabled: canAlign, kinds: ALIGN_KINDS }),
  reg('align.left', AlignLeft, { enabled: canAlign, kinds: ALIGN_KINDS }),
  reg('align.right', AlignRight, { enabled: canAlign, kinds: ALIGN_KINDS }),
  reg('align.separator', AlignHorizontalJustifyStart, { enabled: canAlign, kinds: ALIGN_KINDS }),
  reg('align.delimiters', Brackets, { enabled: canAlign, kinds: ALIGN_KINDS }),
  reg('align.remove', RemoveFormatting, { enabled: canAlign, kinds: ALIGN_KINDS }),
  reg('brackets.match', Braces, { enabled: inText, kinds: TEXT_KINDS }),
  reg('brackets.selectInside', TextQuote, { enabled: inText, kinds: TEXT_KINDS }),
  reg('brackets.remove', Eraser, { enabled: inText, kinds: TEXT_KINDS }),
  {
    id: 'wrap',
    icon: Brackets,
    label: fromKey('bar.wrap'),
    enabled: inText,
    kinds: TEXT_KINDS,
    menu: (t) =>
      ['brackets.wrapParentheses', 'brackets.wrapSquare', 'brackets.wrapCurly', 'brackets.wrapDoubleQuote', 'brackets.wrapSingleQuote', 'brackets.wrapBacktick'].map((id) => ({
        label: KEY_COMMAND_BY_ID.get(id)!.label(t),
        action: () => void KEY_COMMAND_BY_ID.get(id)!.run()
      }))
  },
  reg('html.link', Link, { enabled: isHtml, kinds: ['html'] }),
  reg('html.image', Image, { enabled: isHtml, kinds: ['html'] }),
  reg('html.table', Table, { enabled: isHtml, kinds: ['html'] }),
  reg('html.unorderedList', List, { enabled: isHtml, kinds: ['html'] }),
  reg('html.orderedList', ListOrdered, { enabled: isHtml, kinds: ['html'] }),
  reg('html.heading', Heading, { enabled: isHtml, kinds: ['html'] }),
  reg('html.element', FileCode, { enabled: isHtml, kinds: ['html'] }),
  reg('tools.snippets', ScrollText),

  // Markdown
  {
    id: 'md.heading',
    icon: Heading,
    label: fromKey('toolbar.headings'),
    enabled: isMarkdown,
    kinds: ['markdown'],
    menu: (t) => HEADING_LEVELS.map((level) => ({ label: level === 0 ? t('toolbar.normalText') : t('toolbar.heading', { n: level }), action: () => md.heading(level) }))
  },
  reg('md.bulletList', List, { label: fromKey('toolbar.bulletList'), enabled: isMarkdown, kinds: ['markdown'] }),
  reg('md.numberedList', ListOrdered, { label: fromKey('toolbar.numberedList'), enabled: isMarkdown, kinds: ['markdown'] }),
  { id: 'md.outdent', icon: Outdent, label: (t) => `${t('toolbar.outdent')} (Shift+Tab)`, run: md.outdent, enabled: isMarkdown, kinds: ['markdown'] },
  { id: 'md.indent', icon: Indent, label: (t) => `${t('toolbar.indent')} (Tab)`, run: md.indent, enabled: isMarkdown, kinds: ['markdown'] },
  reg('md.bold', Bold, { label: fromKey('toolbar.bold'), enabled: isMarkdown, kinds: ['markdown'] }),
  reg('md.italic', Italic, { label: fromKey('toolbar.italic'), enabled: isMarkdown, kinds: ['markdown'] }),
  reg('md.strike', Strikethrough, { label: fromKey('toolbar.strike'), enabled: isMarkdown, kinds: ['markdown'] }),
  reg('md.link', Link, { label: fromKey('toolbar.link'), enabled: isMarkdown, kinds: ['markdown'] }),
  reg('md.table', Table, { label: fromKey('toolbar.table'), enabled: isMarkdown, kinds: ['markdown'] }),
  reg('md.clearFormat', RemoveFormatting, { label: fromKey('toolbar.clearFormat'), enabled: isMarkdown, kinds: ['markdown'] }),

  // Pesquisar
  reg('search.find', Search, { label: fromKey('toolbar.find'), enabled: (c) => !c.previewing }),
  reg('search.replace', Replace, { label: fromKey('toolbar.replace'), enabled: (c) => !c.previewing }),
  reg('search.findNext', ArrowDownToLine, { enabled: inText }),
  reg('search.findPrevious', ArrowUpFromLine, { enabled: inText }),
  reg('search.findInFiles', FolderSearch),
  reg('search.replaceNext', Replace, { enabled: inText }),
  reg('search.replaceAll', ReplaceAll, { enabled: inText }),
  reg('search.multiReplace', ListChecks, { enabled: inText }),
  reg('search.goToLine', TextCursorInput, { enabled: inText }),
  reg('search.goTo', CircleDot, { enabled: inText }),
  reg('bookmarks.toggle', Bookmark, { enabled: inText, kinds: TEXT_KINDS }),
  reg('bookmarks.next', BookmarkPlus, { enabled: hasBookmarks, kinds: TEXT_KINDS }),
  reg('bookmarks.previous', BookmarkMinus, { enabled: hasBookmarks, kinds: TEXT_KINDS }),
  reg('bookmarks.clear', BookmarkX, { enabled: hasBookmarks, kinds: TEXT_KINDS }),
  reg('symbols.find', SearchCode, { enabled: hasSymbols, kinds: CODE_KINDS }),
  reg('symbols.document', ListTree, { enabled: (c) => inText(c) && hasSymbols(c), kinds: CODE_KINDS }),
  reg('symbols.definition', FileSearch, { enabled: (c) => inText(c) && hasSymbols(c), kinds: CODE_KINDS }),
  reg('symbols.references', Network, { enabled: (c) => inText(c) && hasSymbols(c), kinds: CODE_KINDS }),
  reg('symbols.index', FolderTree, { enabled: (c) => c.folderOpen && hasSymbols(c), kinds: CODE_KINDS }),

  // Exibir
  reg('view.togglePreview', Eye, { label: fromKey('toolbar.togglePreview'), enabled: (c) => c.hasPreview, checked: (c) => c.previewing }),
  reg('view.sidebar', LayoutPanelLeft, { checked: (c) => c.sidebarVisible }),
  reg('view.bottomPanel', PanelBottom, { checked: (c) => c.bottomPanelVisible }),
  reg('view.statusBar', PanelTop, { checked: (c) => !c.statusBarHidden }),
  reg('view.minimap', MapIcon, { checked: (c) => c.minimap, kinds: TEXT_KINDS }),
  reg('view.wordWrap', WrapText, { checked: (c) => c.wordWrap, kinds: TEXT_KINDS }),
  reg('view.invisibles', Pilcrow, { checked: (c) => c.showInvisibles, kinds: TEXT_KINDS }),
  reg('view.fullScreen', Maximize, { checked: (c) => c.fullScreen }),
  reg('view.fontIncrease', AArrowUp, { label: fromKey('toolbar.fontIncrease') }),
  reg('view.fontDecrease', AArrowDown, { label: fromKey('toolbar.fontDecrease') }),
  reg('view.fontReset', ALargeSmall, { label: fromKey('toolbar.fontReset') }),
  reg('view.foldAll', ChevronsDownUp, { enabled: inText, kinds: TEXT_KINDS }),
  reg('view.unfoldAll', ChevronsUpDown, { enabled: inText, kinds: TEXT_KINDS }),
  reg('view.toggleTheme', Moon, { short: fromKey('ribbon.group.theme') }),
  // Exibir HTML: só com um HTML ativo; atualizar, dividir e modo interativo só com o preview aberto.
  reg('view.htmlPreview', MonitorPlay, { short: fromKey('bar.htmlPreview'), enabled: (c) => c.htmlPreviewable, checked: (c) => c.htmlPreviewable && c.htmlPreview.view !== 'off', kinds: ['html'] }),
  reg('view.htmlRefresh', RefreshCw, { enabled: htmlOpen, kinds: ['html'] }),
  reg('view.htmlSplit', Columns2, { enabled: htmlOpen, checked: (c) => htmlOpen(c) && c.htmlPreview.view === 'split', kinds: ['html'] }),
  reg('view.htmlInteractive', ShieldAlert, { enabled: htmlOpen, checked: (c) => htmlOpen(c) && c.htmlPreview.mode === 'interactive', kinds: ['html'] }),
  {
    id: 'topBar',
    icon: PanelTop,
    label: fromKey('menu.view.topBar'),
    menu: (t) => {
      const style = usePrefs.getState().prefs.topBarStyle
      return [
        { label: t('menu.view.topBarRibbon'), checked: style === 'ribbon', action: () => cmd.setTopBarStyle('ribbon') },
        { label: t('menu.view.topBarSimple'), checked: style === 'simple', action: () => cmd.setTopBarStyle('simple') },
        'separator',
        { label: t('menu.view.customizeBar'), action: cmd.openCustomizeBar }
      ]
    }
  },
  reg('tools.compare', GitCompareArrows, { label: fromKey('toolbar.compare') }),
  reg('compare.withFile', FileDiff, { enabled: hasDoc }),
  reg('compare.withSaved', History, { enabled: onDisk }),
  reg('hex.toggle', Binary, { enabled: (c) => onDisk(c) || c.hexOn, checked: (c) => c.hexOn, kinds: [...TEXT_KINDS, 'hex'] }),

  // Dados
  reg('json.tree', ListTree, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('json.format', FileJson, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('json.minify', Minimize2, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('json.sort', ArrowDownAZ, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('json.validate', ShieldCheck, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('json.schema', FileCheck2, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('json.escape', Type, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('json.unescape', TextWrap, { enabled: isJson, kinds: ['json', 'text'] }),
  reg('xml.format', FileCode, { enabled: isXml, kinds: ['xml', 'text'] }),
  reg('xml.minify', Minimize2, { enabled: isXml, kinds: ['xml', 'text'] }),
  reg('xml.validate', ShieldCheck, { enabled: isXml, kinds: ['xml', 'text'] }),
  reg('xml.structure', ListTree, { enabled: isXml, kinds: ['xml', 'text'] }),
  reg('csv.validate', FileCheck2, { label: fromKey('toolbar.csvValidate'), enabled: hasDoc, kinds: ['csv', 'text'] }),
  reg('csv.delimiters', Sigma, { enabled: hasDoc, kinds: ['csv'] }),
  reg('csv.headers', Rows3, { enabled: hasDoc, kinds: ['csv'] }),
  reg('csv.inconsistencies', TriangleAlert, { enabled: hasDoc, kinds: ['csv'] }),
  reg('csv.query', TableProperties, { label: fromKey('toolbar.csvQuery'), enabled: hasDoc, kinds: ['csv', 'text'] }),
  reg('encoding.autoFormat', Brush, { enabled: inText, kinds: [...CODE_KINDS, 'markdown', 'csv'] }),

  // Código
  reg('lint.document', ShieldCheck, { enabled: inText, kinds: CODE_KINDS }),
  reg('lint.project', FolderSearch, { enabled: (c) => c.folderOpen, kinds: CODE_KINDS }),
  reg('lint.panel', TriangleAlert, { label: fromKey('toolbar.problems') }),
  reg('lint.next', ArrowDownToLine, { enabled: (c) => c.problemCount > 0 }),
  reg('lint.previous', ArrowUpFromLine, { enabled: (c) => c.problemCount > 0 }),
  reg('lint.clear', Eraser, { enabled: (c) => c.problemCount > 0 }),
  reg('lint.config', Settings2),
  {
    id: 'language',
    icon: Languages,
    label: fromKey('menu.language'),
    enabled: (c) => !!c.doc && c.kind !== 'api' && c.kind !== 'hex',
    menu: (t, c) => languageMenu(t).map((id) => ({ label: languageLabel(id), checked: c.doc?.language === id, action: () => cmd.setLanguage(id) }))
  },
  {
    id: 'encoding',
    icon: FileText,
    label: fromKey('menu.encoding'),
    enabled: hasDoc,
    menu: (t, c) => [
      ...ENCODE_IN_ITEMS.map((item) => ({ label: itemLabel(item, t), checked: itemChecked(item, c.doc), action: itemEnabled(item, c.doc) ? () => runEncodingItem(item) : undefined })),
      'separator',
      ...CONVERT_ITEMS.map((item) => ({ label: itemLabel(item, t), action: itemEnabled(item, c.doc) ? () => runEncodingItem(item) : undefined })),
      'separator',
      { label: t('menu.encoding.url'), action: cmd.urlEncodeDecode }
    ]
  },
  reg('tools.macroRecord', CircleStop, { label: (t) => t('menu.tools.macroRecord'), checked: (c) => c.recording }),
  reg('tools.macroRunLast', Play, { enabled: (c) => c.hasMacro && !c.recording }),
  reg('tools.macros', Workflow),
  {
    id: 'hash',
    icon: Fingerprint,
    label: fromKey('menu.tools.hashSubmenu'),
    menu: (t, c) =>
      HASH_ALGORITHMS.map((algorithm) => ({
        label: algorithm,
        items: [
          { label: t('menu.tools.hashGenerate'), action: () => cmd.openHash(algorithm) },
          { label: t('menu.tools.hashSelection'), action: c.doc ? () => void cmd.hashSelection(algorithm) : undefined }
        ]
      }))
  },
  reg('tools.commandPalette', Hash),

  // Integrações
  reg('tools.terminal', SquareTerminal),
  reg('tools.sshConsole', Cable, { short: fromKey('bar.sshConsole') }),
  reg('remote.connections', Server),
  reg('remote.reconnect', RotateCw, { enabled: (c) => c.sshConsole.active }),
  reg('remote.toggleLog', FileText, { enabled: (c) => c.sshConsole.connected, checked: (c) => c.sshConsole.logging }),
  reg('remote.sftp', FolderTree, { enabled: (c) => c.sshConsole.ssh }),
  reg('remote.settings', Settings2),
  reg('tools.ai', Bot),
  // Tela do documento de API (.apireq, .apiws, .apigrpc): cada uma diz o que pode agora.
  reg('api.send', Send, { label: (t) => `${t('apiRun.send')} (Ctrl+Enter)`, short: fromKey('apiClient.send'), enabled: (c) => !!c.request?.canSend, kinds: ['api'] }),
  reg('api.cancel', CircleStop, { label: (t) => `${t('apiRun.cancel')} (Esc)`, short: fromKey('apiClient.cancel'), enabled: (c) => !!c.request?.canCancel, kinds: ['api'] }),
  reg('api.code', Code, { enabled: (c) => !!c.request?.canCode, kinds: ['api'] }),
  reg('tools.apiClient', Send),
  reg('tools.apiWebSocket', Radio),
  reg('tools.apiGrpc', Network),
  reg('tools.apiImport', Import),
  reg('tools.apiEnvironments', Globe),
  reg('tools.apiCookies', Tag),
  reg('tools.apiMock', Server),
  reg('tools.apiMonitor', Eye),
  reg('tools.apiHistory', History),
  reg('git.changes', GitBranch),
  reg('git.commit', GitCommitHorizontal),
  reg('git.pull', Download),
  reg('git.push', Upload),
  reg('git.fetch', RefreshCw),
  reg('git.branches', GitBranch),
  reg('git.history', History),
  reg('git.clone', CopyPlus),
  reg('github.connect', LogIn),
  reg('github.repositories', GitFork),
  reg('github.pullRequests', GitPullRequest),
  reg('github.issues', TriangleAlert),
  reg('github.actions', Workflow),
  reg('gitlab.connect', LogIn),
  reg('gitlab.projects', FolderGit2),
  reg('gitlab.mergeRequests', GitMerge),
  reg('gitlab.issues', TriangleAlert),
  reg('gitlab.releases', Tag),
  reg('gitlab.pipelines', Workflow),
  reg('transfer.connect', Plug),
  reg('transfer.disconnect', LogOut),
  reg('transfer.connections', Server),
  reg('transfer.uploadCurrent', CloudUpload, { enabled: onDisk }),
  reg('transfer.uploadFiles', Upload),
  reg('transfer.downloadFiles', CloudDownload),
  reg('transfer.manager', ArrowLeftRight, { short: fromKey('ribbon.group.transfer') }),
  { id: 'remote.publish', icon: CloudUpload, label: fromKey('transfer.doc.publish'), run: TRANSFER_DOC_COMMANDS.publish, enabled: (c) => c.remote },
  { id: 'remote.refresh', icon: RefreshCw, label: fromKey('transfer.doc.refresh'), run: TRANSFER_DOC_COMMANDS.refresh, enabled: (c) => c.remote },
  { id: 'remote.compare', icon: ArrowRightLeft, label: fromKey('transfer.doc.compare'), run: TRANSFER_DOC_COMMANDS.compare, enabled: (c) => c.remote },
  reg('tools.spellCheck', SpellCheck, { checked: (c) => c.spellOn, kinds: ['markdown', 'text', 'latex'] }),
  {
    id: 'spellLanguage',
    icon: Languages,
    label: fromKey('menu.tools.spellSubmenu'),
    kinds: ['markdown', 'text', 'latex'],
    menu: (t) => {
      const spelling = useSpelling.getState()
      return [
        { label: t('menu.tools.spellAuto'), checked: spelling.locale === null, action: () => spelling.setLocale(null) },
        ...LOCALES.map((l) => ({ label: t('menu.tools.spellLanguage', { name: l.name }), checked: spelling.locale === l.code, action: () => spelling.setLocale(l.code) }))
      ]
    }
  },
  reg('prefs.preferences', Settings2),
  reg('help.manual', FileText)
]

export const BAR_ACTIONS: ReadonlyMap<string, BarAction> = new Map(ACTIONS.map((a) => [a.id, a]))

/** Separador entre grupos de ícones (barra simples e Personalizar). */
export const SEPARATOR = '|'

/**
 * Ações que precisam do texto inteiro na memória (ou de enviá-lo a outro lugar) e por isso não valem para arquivos
 * grandes (editados por janelas). Localizar, substituir tudo, ir para linha, quebra de linha, codificação, hash e
 * salvar continuam, pelo Main.
 */
export const LARGE_BLOCKED = new Set([
  'file.saveCloud', 'file.print', 'export', 'export.pdf', 'export.html', 'view.togglePreview', 'view.htmlPreview', 'view.minimap',
  'tools.compare', 'compare.withFile', 'compare.withSaved', 'json.tree', 'json.format', 'json.minify', 'json.sort',
  'json.validate', 'json.schema', 'json.escape', 'json.unescape', 'xml.format', 'xml.minify', 'xml.validate',
  'xml.structure', 'csv.validate', 'csv.delimiters', 'csv.headers', 'csv.inconsistencies', 'csv.query',
  'encoding.autoFormat', 'lint.document', 'search.multiReplace', 'tools.spellCheck', 'spellLanguage',
  'transfer.uploadCurrent', 'bookmarks.toggle', 'bookmarks.next', 'bookmarks.previous', 'bookmarks.clear',
  'view.foldAll', 'view.unfoldAll'
])

export const isEnabled = (action: BarAction, c: BarContext): boolean =>
  c.doc?.large && LARGE_BLOCKED.has(action.id) ? false : action.enabled ? action.enabled(c) : true
export const isChecked = (action: BarAction, c: BarContext): boolean => (action.checked ? action.checked(c) : false)
/** A ação serve para o tipo de documento (lista "Disponíveis" de Personalizar barra). */
export const offeredFor = (action: BarAction, kind: DocKind): boolean => !action.kinds || action.kinds.includes(kind)
