// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'
import { keyComboSchema, prefsSchema, DEFAULT_PREFS } from '@shared/prefs'
import { comboFromEvent, displayCombo, keyName, monacoParts, needsModifier } from './keys'

const noop = (): void => undefined
vi.mock('@/commands', () => ({ autoFormat: noop, checkUpdate: noop, clearBookmarks: noop, closeAll: noop, closeFile: noop, closeFolder: noop, collapseSpaces: noop, commandPalette: noop, convertCase: noop, convertEncoding: noop, convertEol: noop, copyBookmarkedLines: noop, cutBookmarkedLines: noop, deleteBookmarkedLines: noop, deleteUnbookmarkedLines: noop, editCommand: noop, find: noop, foldAll: noop, goToBookmark: noop, goToLine: noop, insertLineAbove: noop, insertLineBelow: noop, invertBookmarks: noop, joinLines: noop, manageSubscription: noop, moveLineDown: noop, moveLineUp: noop, newEnvironmentDocument: noop, newFile: noop, newGrpcDocument: noop, newWebSocketDocument: noop, openAbout: noop, openAccount: noop, openApiClient: noop, openApiCookies: noop, openApiImport: noop, openApiMock: noop, openApiMonitor: noop, openCloudFiles: noop, openCompare: noop, openFileAssoc: noop, openFile: noop, openFolder: noop, openHash: noop, openKeymap: noop, openLanguages: noop, openMacros: noop, openManual: noop, openPreferences: noop, openSearch: noop, openShortcuts: noop, openSnippets: noop, openStyles: noop, openSupport: noop, openTerminal: noop, pasteToBookmarkedLines: noop, playLastMacro: noop, printDocument: noop, redo: noop, removeDuplicateLines: noop, removeEmpty: noop, reopenClosed: noop, replace: noop, requestQuit: noop, save: noop, saveAll: noop, saveAs: noop, saveToCloudDialog: noop, selectAll: noop, showApiHistory: noop, sortLinesAsc: noop, sortLinesDesc: noop, splitLines: noop, switchTab: noop, toggleAssistant: noop, toggleBookmarkAtCursor: noop, toggleColumnSelection: noop, toggleFullScreen: noop, toggleMacroRecording: noop, togglePreview: noop, toggleTheme: noop, trimSpaces: noop, trimWhitespace: noop, undo: noop, unfoldAll: noop, urlEncodeDecode: noop, zoomIn: noop, zoomOut: noop, zoomReset: noop }))
vi.mock('@/markdown/editorFormatting', () => ({ autoFormat: noop, bold: noop, bulletList: noop, checkUpdate: noop, clearBookmarks: noop, clearFormat: noop, closeAll: noop, closeFile: noop, closeFolder: noop, collapseSpaces: noop, commandPalette: noop, convertCase: noop, convertEncoding: noop, convertEol: noop, copyBookmarkedLines: noop, cutBookmarkedLines: noop, deleteBookmarkedLines: noop, deleteUnbookmarkedLines: noop, editCommand: noop, find: noop, foldAll: noop, goToBookmark: noop, goToLine: noop, insertLineAbove: noop, insertLineBelow: noop, invertBookmarks: noop, italic: noop, joinLines: noop, link: noop, manageSubscription: noop, moveLineDown: noop, moveLineUp: noop, newEnvironmentDocument: noop, newFile: noop, newGrpcDocument: noop, newWebSocketDocument: noop, numberedList: noop, openAbout: noop, openAccount: noop, openApiClient: noop, openApiCookies: noop, openApiImport: noop, openApiMock: noop, openApiMonitor: noop, openCloudFiles: noop, openFile: noop, openFolder: noop, openHash: noop, openKeymap: noop, openMacros: noop, openManual: noop, openPreferences: noop, openSearch: noop, openShortcuts: noop, openSnippets: noop, openStyles: noop, openSupport: noop, openTerminal: noop, pasteToBookmarkedLines: noop, playLastMacro: noop, printDocument: noop, redo: noop, removeDuplicateLines: noop, removeEmpty: noop, removeFormatting: noop, reopenClosed: noop, replace: noop, requestQuit: noop, save: noop, saveAll: noop, saveAs: noop, saveToCloudDialog: noop, selectAll: noop, showApiHistory: noop, sortLinesAsc: noop, sortLinesDesc: noop, splitLines: noop, strike: noop, strikethrough: noop, switchTab: noop, table: noop, toggleAssistant: noop, toggleBookmarkAtCursor: noop, toggleColumnSelection: noop, toggleFullScreen: noop, toggleMacroRecording: noop, togglePreview: noop, toggleTheme: noop, trimSpaces: noop, trimWhitespace: noop, undo: noop, unfoldAll: noop, urlEncodeDecode: noop, zoomIn: noop, zoomOut: noop, zoomReset: noop }))
vi.mock('@/editor/editorRef', () => ({ getActiveEditor: () => null }))
vi.mock('@/store/view', () => ({ useView: { getState: () => ({}) } }))
vi.mock('@/store/spelling', () => ({ useSpelling: { getState: () => ({}) } }))

const { KEY_COMMANDS, KEY_COMMAND_BY_ID } = await import('./registry')
const { assignCombo, commandsUsing, withKeys } = await import('./edit')

const ev = (code: string, mods: Partial<Record<'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey', boolean>> = {}) => ({
  code,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  ...mods
})

describe('teclas', () => {
  it('monta o atalho na ordem Ctrl, Alt, Shift', () => {
    expect(comboFromEvent(ev('KeyK', { shiftKey: true, ctrlKey: true }))).toBe('Ctrl+Shift+K')
    expect(comboFromEvent(ev('ArrowUp', { altKey: true, shiftKey: true }))).toBe('Alt+Shift+↑')
    expect(comboFromEvent(ev('NumpadAdd', { ctrlKey: true }))).toBe('Ctrl+Num+')
    expect(comboFromEvent(ev('ShiftLeft', { shiftKey: true }))).toBeNull()
    expect(keyName('F12')).toBe('F12')
  })

  it('exige Ctrl ou Alt para teclas de digitação', () => {
    expect(needsModifier('A')).toBe(true)
    expect(needsModifier('Shift+A')).toBe(true)
    expect(needsModifier('Enter')).toBe(true)
    expect(needsModifier('Num+')).toBe(true)
    expect(needsModifier('Ctrl+A')).toBe(false)
    expect(needsModifier('F5')).toBe(false)
    expect(needsModifier('Shift+F5')).toBe(false)
  })

  it('mostra "=" como "+" e converte para o Monaco', () => {
    expect(displayCombo('Ctrl+=')).toBe('Ctrl++')
    expect(displayCombo('Ctrl+Num+')).toBe('Ctrl+Num+')
    expect(monacoParts('Ctrl+Alt+Shift+↓')).toEqual({ ctrl: true, alt: true, shift: true, keyCode: 'DownArrow' })
    expect(monacoParts('Ctrl+Num+')).toEqual({ ctrl: true, alt: false, shift: false, keyCode: 'NumpadAdd' })
  })
})

describe('registro de comandos', () => {
  it('tem ids únicos e atalhos padrão válidos, que o Monaco entende', () => {
    expect(KEY_COMMAND_BY_ID.size).toBe(KEY_COMMANDS.length)
    for (const command of KEY_COMMANDS) {
      for (const combo of command.keys ?? []) {
        expect(keyComboSchema.safeParse(combo).success, `${command.id}: ${combo}`).toBe(true)
        expect(monacoParts(combo), `${command.id}: ${combo}`).not.toBeNull()
      }
    }
  })

  it('não repete atalho entre comandos atendidos pelo app', () => {
    const seen = new Map<string, string>()
    for (const command of KEY_COMMANDS) {
      if (command.monaco) continue
      for (const combo of command.keys ?? []) {
        expect(seen.get(combo), `${combo}: ${command.id}`).toBeUndefined()
        seen.set(combo, command.id)
      }
    }
  })
})

describe('trocas do mapeador', () => {
  it('dá o atalho ao comando e tira de quem usava', () => {
    const next = assignCombo({}, 'file.newTxt', 'Ctrl+N')
    expect(next).toEqual({ 'file.newTxt': ['Ctrl+N'], 'file.new': [] })
    expect(commandsUsing('Ctrl+N', next).map((c) => c.id)).toEqual(['file.newTxt'])
  })

  it('volta ao padrão quando as teclas são as padrão', () => {
    expect(withKeys({ 'file.save': ['Ctrl+F12'] }, 'file.save', ['Ctrl+S'])).toEqual({})
    expect(withKeys({}, 'file.save', [])).toEqual({ 'file.save': [] })
  })

  it('as preferências aceitam os atalhos gravados', () => {
    const prefs = prefsSchema.parse({ ...DEFAULT_PREFS, keybindings: { 'view.fontIncrease': ['Ctrl+Num+'], 'file.new': [] } })
    expect(prefs.keybindings['view.fontIncrease']).toEqual(['Ctrl+Num+'])
    expect(prefsSchema.safeParse({ keybindings: { x: ['Ctrl+Shift'] } }).success).toBe(true)
    expect(prefsSchema.safeParse({ keybindings: { x: ['Ctrl+ +'] } }).success).toBe(false)
    expect(prefsSchema.safeParse({ recentMax: 21 }).success).toBe(false)
    expect(prefsSchema.safeParse({ editorForeground: 'red' }).success).toBe(false)
  })
})
