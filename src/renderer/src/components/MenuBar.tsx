// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronRight } from 'lucide-react'
import * as cmd from '@/commands'
import { CONVERT_ITEMS, ENCODE_IN_ITEMS, itemChecked, itemEnabled, itemLabel, runEncodingItem, type EncodingItem } from '@/encoding/menu'
import { languageLabel, languageMenu } from '@/editor/languages'
import { applyLocale, sortedLocales, useLocale, useT } from '@/i18n'
import { useActiveDocument } from '@/store/documents'
import { API_NEW_TYPES, NEW_TYPE_GROUPS, newTypeLabel } from '@/newTypes'
import { useAccount } from '@/store/account'
import { useLibrary } from '@/store/library'
import { useView } from '@/store/view'
import { usePrefs } from '@/store/prefs'
import { BAR_ACTIONS, isChecked, isEnabled } from '@/commandBar/catalog'
import { useBarContext, type BarContext } from '@/commandBar/context'
import { useSpelling } from '@/store/spelling'
import { HIDEABLE_SECTIONS, SIDEBAR_AREAS, type SidebarSectionId } from '@/store/sidebarLayout'
import { SIDEBAR_AREA_LABELS, toggleSectionVisible, useCanShowSection, useSectionVisible } from '@/sidebarVisibility'
import { LOCALES } from '@shared/i18n'
import { HASH_ALGORITHMS } from '@shared/ipc'
import { useWorkspace } from '@/store/workspace'
import { useShortcutText } from '@/keymap/dispatch'
import { useGitHub } from '@/store/github'
import { GIT_COMMANDS } from '@/git/commands'
import { GITHUB_COMMANDS } from '@/github/commands'
import { GITLAB_COMMANDS } from '@/gitlab/commands'
import { TRANSFER_COMMANDS } from '@/transfer/commands'
import { REMOTE_CONSOLE_COMMAND } from '@/remote/commands'
import { HTML_PREVIEW_COMMANDS } from '@/htmlPreview/commands'
import { useTransfer } from '@/store/transfer'
import { runToolCommand, TOOL_COMMAND_BY_ID } from '@/docTools/commands'
import { useDocTools } from '@/docTools/store'
import { useLargeEntry } from '@/largeFile/store'
import { largeRedoAll, largeUndoAll } from '@/largeFile/client'

export interface Item {
  /** Comando do registro: a disponibilidade e a marca vêm do catálogo da barra superior (as mesmas regras). */
  id?: string
  label: string
  shortcut?: string
  /** Texto auxiliar à direita, mais claro (ex.: a pasta de um arquivo recente). */
  detail?: string
  /** Dica ao passar o mouse (ex.: o caminho completo). */
  title?: string
  action?: () => void
  checked?: boolean
}
/** Item que abre um submenu. */
export interface SubMenu {
  label: string
  items: Entry[]
}
export type Entry = Item | SubMenu | 'separator'

/** Texto do item de cada área no menu Exibir → Áreas da barra lateral. */
const SECTION_MENU_KEYS = {
  openDocs: 'menu.view.showOpenDocs',
  cloud: 'menu.view.showCloud',
  apiEnv: 'menu.view.showApiEnv',
  apiCollections: 'menu.view.showApiCollections',
  apiHistory: 'menu.view.showApiHistory',
  git: 'menu.view.showGit',
  transfer: 'menu.view.showTransfer'
} as const satisfies Partial<Record<SidebarSectionId, string>>

const fileName = (path: string): string => path.split(/[\\/]/).pop() ?? path
const parentDir = (path: string): string => path.split(/[\\/]/).slice(0, -1).join('/')

/** Idiomas do app em ordem alfabética crescente pelo nome (Preferências → Idioma do Meu Editor de Arquivos). */

/** Arquivo → Arquivos recentes: um item por arquivo; sem recentes, um item desabilitado. */
export function recentMenu(recentFiles: string[], t: ReturnType<typeof useT>): Entry[] {
  if (recentFiles.length === 0) return [{ label: t('sidebar.noRecent') }]
  return [
    ...recentFiles.map((path) => ({ label: fileName(path), detail: parentDir(path), title: path, action: () => void cmd.openPath(path) })),
    'separator',
    { label: t('sidebar.clearList'), action: () => void useWorkspace.getState().clearRecent() }
  ]
}

export const contentClass = 'z-50 max-h-[75vh] min-w-60 overflow-y-auto rounded-md border border-border bg-surface py-1 text-[13px] shadow-lg'
export const itemClass =
  'flex cursor-default items-center gap-2 px-3 py-1.5 outline-none data-[disabled]:text-zinc-400 data-[highlighted]:bg-accent data-[highlighted]:text-white'

export function Entries({ items }: { items: Entry[] }) {
  return (
    <>
      {items.map((item, i) =>
        item === 'separator' ? (
          <DropdownMenu.Separator key={`sep-${i}`} className="my-1 h-px bg-zinc-200" />
        ) : 'items' in item ? (
          <DropdownMenu.Sub key={`${i}-${item.label}`}>
            <DropdownMenu.SubTrigger className={`${itemClass} data-[state=open]:bg-zinc-200 data-[state=open]:data-[highlighted]:bg-accent`}>
              <span className="w-4" />
              <span className="flex-1">{item.label}</span>
              <ChevronRight size={14} className="opacity-60" />
            </DropdownMenu.SubTrigger>
            <DropdownMenu.Portal>
              <DropdownMenu.SubContent sideOffset={2} alignOffset={-4} className={contentClass}>
                <Entries items={item.items} />
              </DropdownMenu.SubContent>
            </DropdownMenu.Portal>
          </DropdownMenu.Sub>
        ) : (
          <DropdownMenu.Item key={`${i}-${item.label}`} title={item.title} disabled={!item.action} onSelect={() => item.action?.()} className={itemClass}>
            <span className="w-4">{item.checked && <Check size={14} />}</span>
            <span className="flex-1">{item.label}</span>
            {item.detail && <span className="max-w-72 truncate text-xs opacity-60">{item.detail}</span>}
            {item.shortcut && <span className="text-xs opacity-60">{item.shortcut}</span>}
          </DropdownMenu.Item>
        )
      )}
    </>
  )
}

function Menu({ title, items }: { title: string; items: Entry[] }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className="rounded px-2.5 py-1 outline-none hover:bg-zinc-200 data-[state=open]:bg-zinc-200">
        {title}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" sideOffset={2} className={contentClass}>
          <Entries items={items} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/** Itens sem "action" aparecem desabilitados: estão previstos no roadmap. */
/**
 * Aplica aos itens com id as regras do catálogo da barra superior: o que a barra desabilita o menu também
 * desabilita (e marca o que a barra marca), para os dois nunca discordarem.
 */
export function withBarRules(items: Entry[], ctx: BarContext): Entry[] {
  return items.map((item) => {
    if (item === 'separator') return item
    if ('items' in item) return { ...item, items: withBarRules(item.items, ctx) }
    const action = item.id ? BAR_ACTIONS.get(item.id) : undefined
    if (!action) return item
    return {
      ...item,
      action: isEnabled(action, ctx) ? item.action : undefined,
      checked: item.checked ?? (action.checked ? isChecked(action, ctx) : undefined)
    }
  })
}

export function MenuBar() {
  const t = useT()
  const view = useView()
  const statusBarHidden = usePrefs((s) => s.prefs.statusBarHidden)
  const topBarStyle = usePrefs((s) => s.prefs.topBarStyle)
  const ribbonCollapsed = usePrefs((s) => s.prefs.ribbonCollapsed)
  const spelling = useSpelling()
  const sectionVisible = useSectionVisible()
  const canShowSection = useCanShowSection()
  const folderOpen = useWorkspace((s) => s.folder !== null)
  const doc = useActiveDocument()
  const recording = useLibrary((s) => s.recording)
  const account = useAccount((s) => s.status.user)
  const hasRecording = useLibrary((s) => s.steps.length > 0)
  const withDoc = (fn: () => void): (() => void) | undefined => (doc ? fn : undefined)
  const encodingEntry = (item: EncodingItem): Entry => ({
    label: itemLabel(item, t),
    id: item.id,
    shortcut: k(item.id),
    checked: itemChecked(item, doc),
    action: itemEnabled(item, doc) ? () => runEncodingItem(item) : undefined
  })
  // Atalho atual de cada comando (Preferências → Mapeador de atalhos do teclado).
  const k = useShortcutText()
  const githubAccount = useGitHub((s) => !!s.status?.account)
  const transferConnected = useTransfer((s) => Object.values(s.statuses).some((x) => x.state === 'connected'))
  const recentFiles = useWorkspace((s) => s.recentFiles)
  const locale = useLocale((s) => s.locale)
  useLocale((s) => s.packs) // redesenha o submenu de idiomas ao instalar/desinstalar
  const hexOn = useDocTools((s) => !!doc && s.hexDocs.includes(doc.id))
  const largeStatus = useLargeEntry(doc?.large ? doc.id : undefined)?.status
  /** Item de um comando das ferramentas de documento (precisa de um documento aberto). */
  const tool = (id: string, extra: Partial<Item> = {}): Item => ({
    id,
    label: t(TOOL_COMMAND_BY_ID.get(id)!.label),
    shortcut: k(id),
    action: withDoc(() => runToolCommand(id)),
    ...extra
  })
  /** Comando que não depende de um documento aberto. */
  const toolAny = (id: string): Item => ({ id, label: t(TOOL_COMMAND_BY_ID.get(id)!.label), shortcut: k(id), action: () => runToolCommand(id) })

  const ctx = useBarContext()
  const menus: { title: string; items: Entry[] }[] = [
    {
      title: t('menu.file'),
      items: [
        { label: t('menu.file.newMd'), id: 'file.new', shortcut: k('file.new'), action: () => cmd.newFile() },
        { label: t('menu.file.newTxt'), id: 'file.newTxt', shortcut: k('file.newTxt'), action: () => cmd.newFile('txt') },
        // Os mesmos submenus do botão "Novo" da barra de ferramentas, mais o Cliente de API.
        ...[...NEW_TYPE_GROUPS, { titleKey: 'newGroup.api' as const, types: API_NEW_TYPES }].map((group) => ({
          label: t('menu.file.newGroup', { group: t(group.titleKey) }),
          items: group.types.map((type) => ({ label: newTypeLabel(type, t), action: () => cmd.newFile(type.ext) }))
        })),
        'separator',
        { label: t('menu.file.open'), id: 'file.open', shortcut: k('file.open'), action: () => void cmd.openFile() },
        // Abre pelo mesmo caminho dos recentes (autorizado no Main); a quantidade vem de Preferências.
        { label: t('menu.file.recent'), items: recentMenu(recentFiles, t) },
        { label: t('menu.file.openFolder'), id: 'file.openFolder', shortcut: k('file.openFolder'), action: () => void cmd.openFolder() },
        { label: t('menu.file.closeFolder'), id: 'file.closeFolder', shortcut: k('file.closeFolder'), action: folderOpen ? cmd.closeFolder : undefined },
        'separator',
        { label: t('menu.file.save'), id: 'file.save', shortcut: k('file.save'), action: () => void cmd.save() },
        { label: t('menu.file.saveAs'), id: 'file.saveAs', shortcut: k('file.saveAs'), action: () => void cmd.saveAs() },
        { label: t('menu.file.saveAll'), id: 'file.saveAll', shortcut: k('file.saveAll'), action: () => void cmd.saveAll() },
        'separator',
        { label: t('menu.file.openCloud'), id: 'file.openCloud', shortcut: k('file.openCloud'), action: cmd.openCloudFiles },
        { label: t('menu.file.saveCloud'), id: 'file.saveCloud', shortcut: k('file.saveCloud'), action: withDoc(cmd.saveToCloudDialog) },
        'separator',
        { label: t('menu.file.print'), id: 'file.print', shortcut: k('file.print'), action: withDoc(() => void cmd.printDocument()) },
        { label: t('menu.file.export'), items: [tool('export.html'), tool('export.rtf'), tool('export.pdf'), tool('export.txt'), 'separator', tool('export.copyHtml')] },
        'separator',
        { label: t('menu.file.closeTab'), id: 'file.close', shortcut: k('file.close'), action: () => void cmd.closeFile() },
        { label: t('menu.file.closeAllTabs'), id: 'file.closeAll', shortcut: k('file.closeAll'), action: () => void cmd.closeAll() },
        { label: t('menu.file.reopenClosed'), id: 'file.reopenClosed', shortcut: k('file.reopenClosed'), action: () => void cmd.reopenClosed() },
        'separator',
        { label: t('menu.file.exit'), id: 'file.exit', shortcut: k('file.exit'), action: () => void cmd.requestQuit() }
      ]
    },
    {
      title: t('menu.edit'),
      items: [
        { label: t('menu.edit.undo'), id: 'edit.undo', shortcut: k('edit.undo'), action: cmd.undo },
        { label: t('menu.edit.redo'), id: 'edit.redo', shortcut: k('edit.redo'), action: cmd.redo },
        // Arquivo grande: desfazer/refazer as alterações já enviadas ao arquivo inteiro (substituir tudo, quebra de linha...).
        ...(doc?.large
          ? [
              { label: t('large.undoAll'), action: largeStatus?.canUndo ? () => void largeUndoAll() : undefined },
              { label: t('large.redoAll'), action: largeStatus?.canRedo ? () => void largeRedoAll() : undefined }
            ]
          : []),
        'separator',
        { label: t('menu.edit.selectAll'), id: 'edit.selectAll', shortcut: k('edit.selectAll'), action: cmd.selectAll },
        { label: t('menu.edit.columnSelection'), id: 'edit.columnSelection', shortcut: k('edit.columnSelection') ?? t('menu.edit.columnSelectionKeys'), action: cmd.toggleColumnSelection },
        {
          label: t('menu.edit.selectionColumns'),
          items: [tool('edit.columnEditor'), tool('edit.splitSelection'), 'separator', tool('edit.cursorAbove'), tool('edit.cursorBelow'), tool('edit.selectOccurrences'), tool('edit.nextOccurrence')]
        },
        'separator',
        {
          label: t('menu.edit.eol'),
          items: [
            { label: t('menu.edit.eolWindows'), id: 'edit.eolWindows', shortcut: k('edit.eolWindows'), checked: doc?.eol === 'CRLF', action: withDoc(() => cmd.convertEol('CRLF')) },
            { label: t('menu.edit.eolUnix'), id: 'edit.eolUnix', shortcut: k('edit.eolUnix'), checked: doc?.eol === 'LF', action: withDoc(() => cmd.convertEol('LF')) },
            { label: t('menu.edit.eolMac'), id: 'edit.eolMac', shortcut: k('edit.eolMac'), checked: doc?.eol === 'CR', action: withDoc(() => cmd.convertEol('CR')) }
          ]
        },
        {
          label: t('menu.edit.case'),
          items: [
            { label: t('menu.edit.caseUpper'), id: 'edit.caseUpper', shortcut: k('edit.caseUpper'), action: withDoc(() => cmd.convertCase('upper')) },
            { label: t('menu.edit.caseLower'), id: 'edit.caseLower', shortcut: k('edit.caseLower'), action: withDoc(() => cmd.convertCase('lower')) },
            { label: t('menu.edit.caseTitle'), id: 'edit.caseTitle', shortcut: k('edit.caseTitle'), action: withDoc(() => cmd.convertCase('title')) },
            { label: t('menu.edit.caseTitleBlend'), id: 'edit.caseTitleBlend', shortcut: k('edit.caseTitleBlend'), action: withDoc(() => cmd.convertCase('titleBlend')) },
            { label: t('menu.edit.caseSentence'), id: 'edit.caseSentence', shortcut: k('edit.caseSentence'), action: withDoc(() => cmd.convertCase('sentence')) },
            { label: t('menu.edit.caseSentenceBlend'), id: 'edit.caseSentenceBlend', shortcut: k('edit.caseSentenceBlend'), action: withDoc(() => cmd.convertCase('sentenceBlend')) }
          ]
        },
        {
          label: t('menu.edit.spaces'),
          items: [
            { label: t('menu.edit.trimRight'), id: 'edit.trimRight', shortcut: k('edit.trimRight'), action: withDoc(() => cmd.trimSpaces('right')) },
            { label: t('menu.edit.trimLeft'), id: 'edit.trimLeft', shortcut: k('edit.trimLeft'), action: withDoc(() => cmd.trimSpaces('left')) },
            { label: t('menu.edit.trimBoth'), id: 'edit.trimBoth', shortcut: k('edit.trimBoth'), action: withDoc(() => cmd.trimSpaces('both')) },
            { label: t('menu.edit.collapseSpaces'), id: 'edit.collapseSpaces', shortcut: k('edit.collapseSpaces'), action: withDoc(cmd.collapseSpaces) }
          ]
        },
        {
          label: t('menu.edit.lines'),
          items: [
            { label: t('menu.edit.splitLines'), id: 'edit.splitLines', shortcut: k('edit.splitLines'), action: withDoc(cmd.splitLines) },
            { label: t('menu.edit.joinLines'), id: 'edit.joinLines', shortcut: k('edit.joinLines'), action: withDoc(cmd.joinLines) },
            { label: t('menu.edit.moveLineUp'), id: 'edit.moveLineUp', shortcut: k('edit.moveLineUp'), action: withDoc(cmd.moveLineUp) },
            { label: t('menu.edit.moveLineDown'), id: 'edit.moveLineDown', shortcut: k('edit.moveLineDown'), action: withDoc(cmd.moveLineDown) },
            { label: t('menu.edit.insertLineAbove'), id: 'edit.insertLineAbove', shortcut: k('edit.insertLineAbove'), action: withDoc(cmd.insertLineAbove) },
            { label: t('menu.edit.insertLineBelow'), id: 'edit.insertLineBelow', shortcut: k('edit.insertLineBelow'), action: withDoc(cmd.insertLineBelow) },
            'separator',
            { label: t('menu.edit.sortAsc'), id: 'edit.sortAsc', shortcut: k('edit.sortAsc'), action: cmd.sortLinesAsc },
            { label: t('menu.edit.sortDesc'), id: 'edit.sortDesc', shortcut: k('edit.sortDesc'), action: cmd.sortLinesDesc },
            'separator',
            { label: t('menu.edit.removeDuplicates'), id: 'edit.removeDuplicates', shortcut: k('edit.removeDuplicates'), action: cmd.removeDuplicateLines },
            { label: t('menu.edit.removeEmpty'), id: 'edit.removeEmpty', shortcut: k('edit.removeEmpty'), action: withDoc(() => cmd.removeEmpty(false)) },
            { label: t('menu.edit.removeEmptyBlank'), id: 'edit.removeEmptyBlank', shortcut: k('edit.removeEmptyBlank'), action: withDoc(() => cmd.removeEmpty(true)) },
            { label: t('menu.edit.trimWhitespace'), id: 'edit.trimWhitespace', shortcut: k('edit.trimWhitespace'), action: cmd.trimWhitespace }
          ]
        },
        'separator',
        {
          label: t('menu.edit.indentation'),
          items: [
            { label: t('menu.edit.indentSpaces'), id: 'edit.indentSpaces', shortcut: k('edit.indentSpaces'), checked: view.insertSpaces, action: () => view.toggle('insertSpaces') },
            ...[2, 4, 8].map((n) => ({ label: t('menu.edit.tabSize', { n }), shortcut: k(`edit.tabSize${n}`), checked: view.tabSize === n, action: () => view.setTabSize(n) }))
          ]
        },
        {
          label: t('menu.edit.alignment'),
          items: [tool('align.left'), tool('align.right'), 'separator', tool('align.equals'), tool('align.separator'), tool('align.delimiters'), 'separator', tool('align.remove')]
        },
        {
          label: t('menu.edit.brackets'),
          items: [
            tool('brackets.match'),
            tool('brackets.selectInside'),
            tool('brackets.remove'),
            'separator',
            tool('brackets.wrapParentheses'),
            tool('brackets.wrapSquare'),
            tool('brackets.wrapCurly'),
            tool('brackets.wrapDoubleQuote'),
            tool('brackets.wrapSingleQuote'),
            tool('brackets.wrapBacktick')
          ]
        },
        {
          label: t('menu.edit.html'),
          items: [tool('html.link'), tool('html.image'), tool('html.table'), tool('html.unorderedList'), tool('html.orderedList'), tool('html.heading'), 'separator', tool('html.element')]
        }
      ]
    },
    {
      title: t('menu.search'),
      items: [
        { label: t('menu.search.find'), id: 'search.find', shortcut: k('search.find'), action: cmd.find },
        { label: t('menu.search.replace'), id: 'search.replace', shortcut: k('search.replace'), action: cmd.replace },
        tool('search.findNext'),
        tool('search.findPrevious'),
        tool('search.replaceNext'),
        tool('search.replaceAll'),
        tool('search.multiReplace'),
        { label: t('menu.search.findInFiles'), id: 'search.findInFiles', shortcut: k('search.findInFiles'), action: () => cmd.openSearch() },
        'separator',
        { label: t('menu.search.goToLine'), id: 'search.goToLine', shortcut: k('search.goToLine'), action: cmd.goToLine },
        'separator',
        {
          label: t('menu.search.bookmarks'),
          items: [
            { label: t('menu.bookmarks.toggle'), id: 'bookmarks.toggle', shortcut: k('bookmarks.toggle'), action: cmd.toggleBookmarkAtCursor },
            { label: t('menu.bookmarks.next'), id: 'bookmarks.next', shortcut: k('bookmarks.next'), action: () => cmd.goToBookmark(true) },
            { label: t('menu.bookmarks.previous'), id: 'bookmarks.previous', shortcut: k('bookmarks.previous'), action: () => cmd.goToBookmark(false) },
            { label: t('menu.bookmarks.clear'), id: 'bookmarks.clear', shortcut: k('bookmarks.clear'), action: cmd.clearBookmarks },
            'separator',
            { label: t('menu.bookmarks.cut'), id: 'bookmarks.cut', shortcut: k('bookmarks.cut'), action: () => void cmd.cutBookmarkedLines() },
            { label: t('menu.bookmarks.copy'), id: 'bookmarks.copy', shortcut: k('bookmarks.copy'), action: () => void cmd.copyBookmarkedLines() },
            { label: t('menu.bookmarks.paste'), id: 'bookmarks.paste', shortcut: k('bookmarks.paste'), action: () => void cmd.pasteToBookmarkedLines() },
            { label: t('menu.bookmarks.delete'), id: 'bookmarks.delete', shortcut: k('bookmarks.delete'), action: cmd.deleteBookmarkedLines },
            { label: t('menu.bookmarks.deleteOthers'), id: 'bookmarks.deleteOthers', shortcut: k('bookmarks.deleteOthers'), action: cmd.deleteUnbookmarkedLines },
            'separator',
            { label: t('menu.bookmarks.invert'), id: 'bookmarks.invert', shortcut: k('bookmarks.invert'), action: cmd.invertBookmarks }
          ]
        },
        'separator',
        tool('search.goTo'),
        {
          label: t('menu.search.symbols'),
          items: [
            toolAny('symbols.find'),
            tool('symbols.document'),
            'separator',
            tool('symbols.definition'),
            tool('symbols.references'),
            'separator',
            { ...toolAny('symbols.index'), action: folderOpen ? () => runToolCommand('symbols.index') : undefined }
          ]
        }
      ]
    },
    {
      title: t('menu.view'),
      items: [
        { label: t('menu.view.togglePreview'), id: 'view.togglePreview', shortcut: k('view.togglePreview'), action: cmd.togglePreview },
        // Exibir HTML: habilitado/marcado pelas regras do catálogo (só com um HTML ativo e o preview aberto).
        ...HTML_PREVIEW_COMMANDS.map((c) => ({ label: t(c.label), id: c.id, shortcut: k(c.id), action: c.run })),
        'separator',
        { label: t('menu.view.toolbar'), id: 'view.toolbar', shortcut: k('view.toolbar'), checked: view.toolbarVisible, action: () => view.toggle('toolbarVisible') },
        {
          label: t('menu.view.topBar'),
          items: [
            { label: t('menu.view.topBarRibbon'), id: 'view.topBarRibbon', shortcut: k('view.topBarRibbon'), checked: topBarStyle === 'ribbon', action: () => cmd.setTopBarStyle('ribbon') },
            { label: t('menu.view.topBarSimple'), id: 'view.topBarSimple', shortcut: k('view.topBarSimple'), checked: topBarStyle === 'simple', action: () => cmd.setTopBarStyle('simple') },
            'separator',
            { label: t('menu.view.ribbonCollapse'), id: 'view.ribbonCollapse', shortcut: k('view.ribbonCollapse'), checked: topBarStyle === 'ribbon' && ribbonCollapsed, action: cmd.toggleRibbonCollapsed },
            { label: t('menu.view.customizeBar'), id: 'view.customizeBar', shortcut: k('view.customizeBar'), action: cmd.openCustomizeBar }
          ]
        },
        { label: t('menu.view.sidebar'), id: 'view.sidebar', shortcut: k('view.sidebar'), checked: view.sidebarVisible, action: () => view.toggle('sidebarVisible') },
        {
          label: t('menu.view.sidebarAreas'),
          // Um submenu por área (os mesmos grupos do seletor no topo da barra lateral).
          items: SIDEBAR_AREAS.map((area) => ({
            label: t(SIDEBAR_AREA_LABELS[area.id]),
            items: HIDEABLE_SECTIONS.filter((id) => (area.sections as readonly SidebarSectionId[]).includes(id)).map((id) => ({
              label: t(SECTION_MENU_KEYS[id]),
              checked: sectionVisible(id),
              // Sem conta conectada a Nuvem não tem como aparecer: o item fica desabilitado.
              action: sectionVisible(id) || canShowSection(id) ? () => toggleSectionVisible(id, sectionVisible(id)) : undefined
            }))
          }))
        },
        { label: t('menu.view.bottomPanel'), id: 'view.bottomPanel', shortcut: k('view.bottomPanel'), checked: view.bottomPanelVisible, action: () => view.toggle('bottomPanelVisible') },
        { label: t('menu.view.statusBar'), id: 'view.statusBar', shortcut: k('view.statusBar'), checked: !statusBarHidden, action: cmd.toggleStatusBar },
        { label: t('menu.view.fullScreen'), id: 'view.fullScreen', shortcut: k('view.fullScreen'), checked: view.fullScreen, action: cmd.toggleFullScreen },
        'separator',
        {
          label: t('menu.view.compare'),
          items: [
            { label: t('menu.tools.compare'), id: 'tools.compare', shortcut: k('tools.compare'), action: cmd.openCompare },
            tool('compare.withFile'),
            tool('compare.withSaved', { action: doc?.path ? () => runToolCommand('compare.withSaved') : undefined })
          ]
        },
        tool('hex.toggle', { checked: hexOn, action: doc?.path || hexOn ? () => runToolCommand('hex.toggle') : undefined }),
        'separator',
        { label: t('menu.view.wordWrap'), id: 'view.wordWrap', shortcut: k('view.wordWrap'), checked: view.wordWrap, action: () => view.toggle('wordWrap') },
        { label: t('menu.view.invisibles'), id: 'view.invisibles', shortcut: k('view.invisibles'), checked: view.showInvisibles, action: () => view.toggle('showInvisibles') },
        { label: t('menu.view.minimap'), id: 'view.minimap', shortcut: k('view.minimap'), checked: view.minimap, action: () => view.toggle('minimap') },
        'separator',
        { label: t('menu.view.fontIncrease'), id: 'view.fontIncrease', shortcut: k('view.fontIncrease'), action: cmd.zoomIn },
        { label: t('menu.view.fontDecrease'), id: 'view.fontDecrease', shortcut: k('view.fontDecrease'), action: cmd.zoomOut },
        { label: t('menu.view.fontReset'), id: 'view.fontReset', shortcut: k('view.fontReset'), action: cmd.zoomReset },
        'separator',
        { label: t('menu.view.foldAll'), id: 'view.foldAll', shortcut: k('view.foldAll'), action: cmd.foldAll },
        { label: t('menu.view.unfoldAll'), id: 'view.unfoldAll', shortcut: k('view.unfoldAll'), action: cmd.unfoldAll }
      ]
    },
    {
      title: t('menu.encoding'),
      items: [
        // "Codificar em" (marcado na codificação atual) e, depois do separador, "Converter para".
        ...ENCODE_IN_ITEMS.map(encodingEntry),
        'separator',
        ...CONVERT_ITEMS.map(encodingEntry),
        'separator',
        { label: t('menu.encoding.crlf'), checked: doc?.eol === 'CRLF', action: withDoc(() => cmd.convertEol('CRLF')) },
        { label: t('menu.encoding.lf'), checked: doc?.eol === 'LF', action: withDoc(() => cmd.convertEol('LF')) },
        { label: t('menu.encoding.cr'), checked: doc?.eol === 'CR', action: withDoc(() => cmd.convertEol('CR')) },
        'separator',
        { label: t('menu.encoding.autoFormat'), id: 'encoding.autoFormat', shortcut: k('encoding.autoFormat'), action: withDoc(() => void cmd.autoFormat()) },
        { label: t('menu.encoding.url'), id: 'encoding.url', shortcut: k('encoding.url'), action: withDoc(cmd.urlEncodeDecode) }
      ]
    },
    {
      title: t('menu.language'),
      items: languageMenu(t).map((id) => ({
        label: languageLabel(id),
        checked: doc?.language === id,
        action: withDoc(() => cmd.setLanguage(id))
      }))
    },
    {
      title: t('menu.tools'),
      items: [
        { label: t('menu.tools.commandPalette'), id: 'tools.commandPalette', shortcut: k('tools.commandPalette'), action: cmd.commandPalette },
        'separator',
        { label: t('menu.tools.snippets'), id: 'tools.snippets', shortcut: k('tools.snippets'), action: cmd.openSnippets },
        {
          label: t('menu.tools.macroSubmenu'),
          items: [
            { label: recording ? t('menu.tools.macroStop') : t('menu.tools.macroRecord'), id: 'tools.macroRecord', shortcut: k('tools.macroRecord'), action: cmd.toggleMacroRecording },
            { label: t('menu.tools.macroRunLast'), id: 'tools.macroRunLast', shortcut: k('tools.macroRunLast'), action: hasRecording && !recording ? cmd.playLastMacro : undefined },
            { label: t('menu.tools.macros'), id: 'tools.macros', shortcut: k('tools.macros'), action: cmd.openMacros }
          ]
        },
        { label: t('menu.tools.openTerminal'), id: 'tools.terminal', shortcut: k('tools.terminal'), action: cmd.openTerminal },
        { label: t(REMOTE_CONSOLE_COMMAND.label), id: REMOTE_CONSOLE_COMMAND.id, shortcut: k(REMOTE_CONSOLE_COMMAND.id), action: () => void REMOTE_CONSOLE_COMMAND.run() },
        { label: t('menu.tools.ai'), id: 'tools.ai', shortcut: k('tools.ai'), action: cmd.toggleAssistant },
        'separator',
        {
          label: t('menu.tools.apiSubmenu'),
          items: [
            { label: t('menu.tools.apiClient'), id: 'tools.apiClient', shortcut: k('tools.apiClient'), action: cmd.openApiClient },
            { label: t('menu.tools.apiWebSocket'), id: 'tools.apiWebSocket', shortcut: k('tools.apiWebSocket'), action: cmd.newWebSocketDocument },
            { label: t('menu.tools.apiGrpc'), id: 'tools.apiGrpc', shortcut: k('tools.apiGrpc'), action: cmd.newGrpcDocument },
            { label: t('menu.tools.apiImport'), id: 'tools.apiImport', shortcut: k('tools.apiImport'), action: cmd.openApiImport },
            { label: t('menu.tools.apiEnvironments'), id: 'tools.apiEnvironments', shortcut: k('tools.apiEnvironments'), action: cmd.newEnvironmentDocument },
            { label: t('menu.tools.apiCookies'), id: 'tools.apiCookies', shortcut: k('tools.apiCookies'), action: cmd.openApiCookies },
            { label: t('menu.tools.apiMock'), id: 'tools.apiMock', shortcut: k('tools.apiMock'), action: cmd.openApiMock },
            { label: t('menu.tools.apiMonitor'), id: 'tools.apiMonitor', shortcut: k('tools.apiMonitor'), action: cmd.openApiMonitor },
            { label: t('menu.tools.apiHistory'), id: 'tools.apiHistory', shortcut: k('tools.apiHistory'), action: cmd.showApiHistory }
          ]
        },
        'separator',
        { label: t('menu.tools.git'), items: GIT_COMMANDS.map((c) => ({ label: t(c.label), shortcut: k(c.id), action: () => void c.run() })) },
        {
          label: t('menu.tools.github'),
          items: GITHUB_COMMANDS.flatMap((c): Entry[] => [
            ...(c.separatorBefore ? (['separator'] as const) : []),
            { label: t(c.label), shortcut: k(c.id), action: c.id === 'github.disconnect' && !githubAccount ? undefined : () => void c.run() }
          ])
        },
        {
          label: t('menu.tools.gitlab'),
          items: GITLAB_COMMANDS.flatMap((c): Entry[] => [
            ...(c.separatorBefore ? (['separator'] as const) : []),
            { label: t(c.label), shortcut: k(c.id), action: () => void c.run() }
          ])
        },
        {
          label: t('menu.tools.transfer'),
          items: TRANSFER_COMMANDS.flatMap((c): Entry[] => [
            ...(c.separatorBefore ? (['separator'] as const) : []),
            { label: t(c.label), shortcut: k(c.id), action: c.id === 'transfer.disconnect' && !transferConnected ? undefined : () => void c.run() }
          ])
        },
        'separator',
        { label: t('menu.tools.spellCheck'), id: 'tools.spellCheck', shortcut: k('tools.spellCheck'), checked: spelling.enabled, action: spelling.toggle },
        {
          label: t('menu.tools.spellSubmenu'),
          items: [
            { label: t('menu.tools.spellAuto'), checked: spelling.locale === null, action: () => spelling.setLocale(null) },
            ...LOCALES.map((l) => ({ label: t('menu.tools.spellLanguage', { name: l.name }), checked: spelling.locale === l.code, action: () => spelling.setLocale(l.code) }))
          ]
        },
        'separator',
        {
          label: t('menu.tools.structured'),
          items: [
            {
              label: 'JSON',
              items: [tool('json.format'), tool('json.minify'), tool('json.sort'), 'separator', tool('json.validate'), tool('json.schema'), 'separator', tool('json.escape'), tool('json.unescape'), 'separator', tool('json.tree')]
            },
            { label: 'XML', items: [tool('xml.format'), tool('xml.minify'), 'separator', tool('xml.validate'), tool('xml.structure')] }
          ]
        },
        {
          label: t('menu.tools.tabular'),
          items: [tool('csv.validate'), tool('csv.delimiters'), tool('csv.headers'), tool('csv.inconsistencies'), 'separator', tool('csv.query')]
        },
        {
          label: t('menu.tools.codeAnalysis'),
          items: [
            tool('lint.document'),
            { ...toolAny('lint.project'), action: folderOpen ? () => runToolCommand('lint.project') : undefined },
            'separator',
            toolAny('lint.next'),
            toolAny('lint.previous'),
            toolAny('lint.panel'),
            toolAny('lint.clear'),
            'separator',
            toolAny('lint.config')
          ]
        },
        'separator',
        {
          label: t('menu.tools.hashSubmenu'),
          items: HASH_ALGORITHMS.map((algorithm) => ({
            label: algorithm,
            items: [
              { label: t('menu.tools.hashGenerate'), shortcut: k(`tools.hash${algorithm.replace(/[^A-Za-z0-9]/g, '')}`), action: () => cmd.openHash(algorithm) },
              { label: t('menu.tools.hashSelection'), action: withDoc(() => void cmd.hashSelection(algorithm)) },
              // Arquivo grande: o hash do arquivo inteiro, calculado no Main.
              ...(doc?.large ? [{ label: t('large.hashFile'), action: () => void cmd.hashLargeFile(algorithm) }] : [])
            ]
          }))
        }
      ]
    },
    {
      title: t('menu.preferences'),
      items: [
        { label: t('menu.prefs.preferences'), id: 'prefs.preferences', shortcut: k('prefs.preferences'), action: cmd.openPreferences },
        { label: t('menu.prefs.styles'), id: 'prefs.styles', shortcut: k('prefs.styles'), action: cmd.openStyles },
        { label: t('menu.prefs.fileAssoc'), id: 'prefs.fileAssoc', shortcut: k('prefs.fileAssoc'), action: cmd.openFileAssoc },
        { label: t('menu.view.toggleTheme'), id: 'view.toggleTheme', shortcut: k('view.toggleTheme'), action: cmd.toggleTheme },
        {
          label: t('menu.prefs.language'),
          items: [
            ...sortedLocales().map((l) => ({ label: l.name, checked: locale === l.code, action: () => applyLocale(l.code) })),
            'separator',
            { label: t('menu.prefs.installLanguage'), id: 'prefs.installLanguage', shortcut: k('prefs.installLanguage'), action: cmd.openLanguages }
          ]
        },
        { label: t('menu.prefs.keymap'), id: 'prefs.keymap', shortcut: k('prefs.keymap'), action: cmd.openKeymap },
        'separator',
        account
          ? { label: t('menu.account.profile', { name: account.name }), id: 'prefs.account', shortcut: k('prefs.account'), action: cmd.openAccount }
          : { label: t('menu.prefs.signIn'), id: 'prefs.account', shortcut: k('prefs.account'), action: cmd.openAccount },
        { label: t('menu.prefs.cloudFiles'), id: 'file.openCloud', shortcut: k('file.openCloud'), action: cmd.openCloudFiles },
        { label: t('menu.account.manage'), id: 'prefs.manageSubscription', shortcut: k('prefs.manageSubscription'), action: account ? cmd.manageSubscription : undefined }
      ]
    },
    {
      title: t('menu.help'),
      items: [
        { label: t('menu.help.manual'), id: 'help.manual', shortcut: k('help.manual'), action: cmd.openManual },
        { label: t('menu.help.shortcuts'), id: 'help.shortcuts', shortcut: k('help.shortcuts'), action: cmd.openShortcuts },
        'separator',
        { label: t('menu.help.about'), id: 'help.about', shortcut: k('help.about'), action: cmd.openAbout },
        { label: t('menu.help.support'), id: 'help.support', shortcut: k('help.support'), action: cmd.openSupport },
        { label: t('menu.help.checkUpdate'), id: 'help.checkUpdate', shortcut: k('help.checkUpdate'), action: cmd.checkUpdate }
      ]
    }
  ]

  return (
    <nav className="flex h-8 shrink-0 items-center gap-0.5 border-b border-border bg-chrome px-1">
      {menus.map((m) => ({ ...m, items: withBarRules(m.items, ctx) })).map((m) => (
        <Menu key={m.title} title={m.title} items={m.items} />
      ))}
    </nav>
  )
}
