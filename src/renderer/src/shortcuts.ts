// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { MessageKey, Params } from '../../shared/i18n/index'

/** Atalhos padrão do aplicativo, agrupados, para o manual do usuário (a janela "Atalhos de teclado" usa os atuais, `keymap/`). */
interface ShortcutGroup {
  title: string
  items: { keys: string; action: string }[]
}

type Translate = (key: MessageKey, params?: Params) => string

export function shortcutGroups(t: Translate): ShortcutGroup[] {
  return [
    {
      title: t('menu.file'),
      items: [
        { keys: 'Ctrl+N', action: t('sc.newMd') },
        { keys: 'Ctrl+O', action: t('sc.openFiles') },
        { keys: 'Ctrl+Shift+K', action: t('sc.openFolder') },
        { keys: 'Ctrl+Shift+O', action: t('menu.prefs.cloudFiles').replace('...', '') },
        { keys: 'Ctrl+S', action: t('toolbar.save') },
        { keys: 'Ctrl+Alt+S', action: t('menu.file.saveAs').replace('...', '') },
        { keys: 'Ctrl+Shift+S', action: t('menu.file.saveAll') },
        { keys: 'Ctrl+P', action: t('menu.file.print').replace('...', '') },
        { keys: 'Ctrl+W', action: t('menu.file.closeTab') },
        { keys: 'Ctrl+Shift+T', action: t('menu.file.reopenClosed') },
        { keys: 'Ctrl+Tab', action: t('sc.nextTab') },
        { keys: 'Ctrl+Shift+Tab', action: t('sc.prevTab') },
        { keys: 'Alt+F4', action: t('menu.file.exit') }
      ]
    },
    {
      title: t('menu.edit'),
      items: [
        { keys: 'Ctrl+Z', action: t('menu.edit.undo') },
        { keys: 'Ctrl+Y', action: t('menu.edit.redo') },
        { keys: 'Ctrl+X / Ctrl+C / Ctrl+V', action: t('sc.cutCopyPaste') },
        { keys: 'Ctrl+A', action: t('menu.edit.selectAll') },
        { keys: 'Ctrl+D', action: t('sc.duplicate') },
        { keys: 'Ctrl+L', action: t('sc.deleteLine') },
        { keys: t('sc.altClickKeys'), action: t('sc.addCursor') },
        { keys: t('menu.edit.columnSelectionKeys'), action: t('menu.edit.columnSelection') },
        { keys: 'Ctrl+Shift+↑ / Ctrl+Shift+↓', action: t('sc.moveLine') },
        { keys: 'Ctrl+I', action: t('menu.edit.splitLines') },
        { keys: 'Ctrl+J', action: t('menu.edit.joinLines') },
        { keys: 'Ctrl+Alt+Enter', action: t('menu.edit.insertLineAbove') },
        { keys: 'Ctrl+Alt+Shift+Enter', action: t('menu.edit.insertLineBelow') },
        { keys: 'F9', action: t('menu.edit.sortAsc') },
        { keys: 'Shift+F9', action: t('menu.edit.sortDesc') },
        { keys: 'Alt+Shift+D', action: t('menu.edit.removeDuplicates') },
        { keys: 'Alt+Shift+L', action: t('menu.edit.removeEmpty') },
        { keys: 'Alt+Shift+T', action: t('menu.edit.trimBoth') },
        { keys: 'Alt+Shift+W', action: t('menu.edit.collapseSpaces') },
        { keys: 'Alt+Shift+↑ / Alt+Shift+↓', action: t('sc.copyLine') },
        { keys: 'Ctrl+Q', action: t('sc.comment') },
        { keys: 'Ctrl+U', action: t('menu.edit.caseLower') },
        { keys: 'Ctrl+Shift+U', action: t('menu.edit.caseUpper') },
        { keys: 'Alt+U', action: t('menu.edit.caseTitle') },
        { keys: 'Alt+Shift+U', action: t('menu.edit.caseTitleBlend') },
        { keys: 'Ctrl+Alt+U', action: t('menu.edit.caseSentence') },
        { keys: 'Ctrl+Alt+Shift+U', action: t('menu.edit.caseSentenceBlend') },
        { keys: 'Tab / Shift+Tab', action: t('sc.indent') },
        { keys: 'F1', action: t('menu.tools.commandPalette') },
        { keys: 'F7', action: t('menu.tools.spellCheck') },
        { keys: 'Ctrl+.', action: t('spell.suggestions') }
      ]
    },
    {
      title: t('menu.search'),
      items: [
        { keys: 'Ctrl+F', action: t('toolbar.find') },
        { keys: 'Ctrl+H', action: t('toolbar.replace') },
        { keys: 'Ctrl+Shift+F', action: t('sc.findInFiles') },
        { keys: 'Ctrl+G', action: t('sc.goToLine') },
        { keys: 'Ctrl+F2', action: t('menu.bookmarks.toggle') },
        { keys: 'F2', action: t('menu.bookmarks.next') },
        { keys: 'Shift+F2', action: t('menu.bookmarks.previous') }
      ]
    },
    {
      title: t('menu.view'),
      items: [
        { keys: 'Ctrl+Shift+B', action: t('sc.sidebar') },
        { keys: 'Ctrl+Shift+E', action: t('sc.togglePreview') },
        { keys: 'F11', action: t('sc.fullScreen') },
        { keys: 'Alt+Z', action: t('menu.view.wordWrap') },
        { keys: 'Alt+Shift+V', action: t('menu.view.invisibles') },
        { keys: 'Ctrl++', action: t('menu.view.fontIncrease') },
        { keys: 'Ctrl+-', action: t('menu.view.fontDecrease') },
        { keys: 'Ctrl+0', action: t('menu.view.fontReset') },
        { keys: t('sc.zoomWheelKeys'), action: t('sc.zoomWheel') }
      ]
    },
    {
      title: t('sc.group.mdjson'),
      items: [
        { keys: 'Ctrl+B', action: t('toolbar.bold') },
        { keys: 'Ctrl+I', action: t('toolbar.italic') },
        { keys: 'Ctrl+Shift+X', action: t('toolbar.strike') },
        { keys: 'Alt+Shift+F', action: t('menu.encoding.autoFormat') },
        { keys: 'Alt+Shift+E', action: t('menu.encoding.url') }
      ]
    },
    {
      title: t('sc.group.macros'),
      items: [
        { keys: 'Ctrl+Shift+R', action: t('sc.macroRecord') },
        { keys: 'Ctrl+Shift+M', action: t('menu.tools.macroRunLast') },
        { keys: 'Ctrl+Shift+I', action: t('menu.tools.ai') },
        { keys: 'Ctrl+Shift+Y', action: t('menu.tools.openTerminal') },
        { keys: 'Ctrl+Shift+J', action: t('menu.tools.sshConsole') }
      ]
    },
    {
      title: t('menu.tools.apiClient'),
      items: [
        { keys: 'Ctrl+Shift+A', action: t('sc.apiClient') },
        { keys: 'Ctrl+Enter', action: t('sc.apiSend') },
        { keys: 'Esc', action: t('sc.apiCancel') }
      ]
    }
  ]
}
