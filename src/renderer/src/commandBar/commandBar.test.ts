// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_PREFS, prefsSchema } from '@shared/prefs'
import { ptBR } from '@shared/i18n/pt-BR'
import { docKind, DOC_KINDS } from './docKind'

// Só os dados do catálogo interessam aqui: comandos e estados do app viram funções vazias.
const { stub } = vi.hoisted(() => {
  const noop = (): void => undefined
  return { stub: (): object => new Proxy({}, { get: (_t, key) => (key === 'then' || key === '__esModule' ? undefined : noop), has: () => true }) }
})
vi.mock('@/commands', () => stub())
vi.mock('@/markdown/editorFormatting', () => stub())
vi.mock('@/editor/editorRef', () => ({ getActiveEditor: () => null }))
vi.mock('@/store/view', () => ({ useView: { getState: () => ({}) } }))
vi.mock('@/store/spelling', () => ({ useSpelling: { getState: () => ({}) } }))
vi.mock('@/components/MenuBar', () => ({ recentMenu: () => [] }))

describe('tipo de documento da barra superior', () => {
  const kind = (language: string, name = 'a') => docKind({ language, name })
  it('classifica pela linguagem', () => {
    expect(docKind(null)).toBe('none')
    expect(kind('markdown')).toBe('markdown')
    expect(kind('plaintext')).toBe('text')
    expect(kind('json')).toBe('json')
    expect(kind('jsonc')).toBe('json')
    expect(kind('xml')).toBe('xml')
    expect(kind('html')).toBe('html')
    expect(kind('razor')).toBe('html')
    expect(kind('latex')).toBe('latex')
    expect(kind('sql')).toBe('sql')
    expect(kind('yaml')).toBe('config')
    expect(kind('toml')).toBe('config')
    expect(kind('typescript')).toBe('code')
    expect(kind('python')).toBe('code')
    expect(kind('apireq')).toBe('api')
    expect(kind('apigrpc')).toBe('api')
  })
  it('CSV e TSV pela extensão; hexadecimal tem prioridade', () => {
    expect(kind('plaintext', 'dados.csv')).toBe('csv')
    expect(kind('plaintext', 'dados.TSV')).toBe('csv')
    expect(docKind({ language: 'markdown', name: 'a.md' }, true)).toBe('hex')
  })
})

describe('preferências da barra superior', () => {
  it('padrão: faixa de opções expandida, sem personalização', () => {
    expect(DEFAULT_PREFS.topBarStyle).toBe('ribbon')
    expect(DEFAULT_PREFS.ribbonCollapsed).toBe(false)
    expect(DEFAULT_PREFS.simpleBarCustom).toEqual({})
  })
  it('arquivo antigo sem os campos continua válido', () => {
    const parsed = prefsSchema.parse({ statusBarHidden: true, recentMax: 5 })
    expect(parsed.statusBarHidden).toBe(true)
    expect(parsed.topBarStyle).toBe('ribbon')
  })
  it('valores inválidos voltam ao padrão sem perder o resto', () => {
    const parsed = prefsSchema.parse({ statusBarHidden: true, topBarStyle: 'outra', ribbonCollapsed: 'sim', simpleBarCustom: { csv: [1, 2] } })
    expect(parsed.statusBarHidden).toBe(true)
    expect(parsed.topBarStyle).toBe('ribbon')
    expect(parsed.ribbonCollapsed).toBe(false)
    expect(parsed.simpleBarCustom).toEqual({})
  })
})

describe('catálogo, perfis e abas', async () => {
  const { BAR_ACTIONS, SEPARATOR } = await import('./catalog')
  const { SIMPLE_CORE, SIMPLE_PROFILES, cleanBarList, defaultSimpleBar, simpleBarFor, withCustomBar } = await import('./simpleProfiles')
  const { RIBBON_TABS } = await import('./ribbonTabs')
  const { fitCount } = await import('./simpleLayout')

  it('toda ação citada nos perfis e nas abas existe no catálogo', () => {
    const used = [...SIMPLE_CORE, ...Object.values(SIMPLE_PROFILES).flat(), ...RIBBON_TABS.flatMap((tab) => tab.groups.flatMap((g) => [...(g.large ?? []), ...(g.small ?? [])]))]
    const missing = used.filter((id) => id !== SEPARATOR && !BAR_ACTIONS.has(id))
    expect(missing).toEqual([])
  })
  it('ações bloqueadas para arquivos grandes existem e ficam desligadas', async () => {
    const { LARGE_BLOCKED, isEnabled } = await import('./catalog')
    expect([...LARGE_BLOCKED].filter((id) => !BAR_ACTIONS.has(id))).toEqual([])
    const ctx = { doc: { large: { size: 1, mtimeMs: 1 } }, kind: 'text' } as never
    expect(isEnabled(BAR_ACTIONS.get('file.print')!, ctx)).toBe(false)
    expect(isEnabled(BAR_ACTIONS.get('search.find')!, ctx)).toBe(true)
  })
  it('há perfil para todo tipo de documento', () => {
    for (const kind of DOC_KINDS) expect(SIMPLE_PROFILES[kind].length).toBeGreaterThan(0)
  })
  it('textos das abas, grupos e tipos existem (pt-BR é a referência)', () => {
    const keys = new Set(Object.keys(ptBR))
    const labels = [...RIBBON_TABS.map((t) => t.label), ...RIBBON_TABS.flatMap((t) => t.groups.map((g) => g.label)), ...DOC_KINDS.map((k) => `bar.kind.${k}`)]
    expect(labels.filter((k) => !keys.has(k))).toEqual([])
  })
  it('o texto de toda ação existe', () => {
    const t = (key: string): string => {
      if (!(key in ptBR)) throw new Error(`sem texto: ${key}`)
      return (ptBR as Record<string, string>)[key]!
    }
    for (const action of BAR_ACTIONS.values()) expect(action.label(t as never).length).toBeGreaterThan(0)
  })
  it('lista personalizada: ids desconhecidos, repetidos e separadores sobrando saem', () => {
    expect(cleanBarList([SEPARATOR, 'file.open', 'nao.existe', SEPARATOR, SEPARATOR, 'file.open', 'file.save', SEPARATOR])).toEqual(['file.open', SEPARATOR, 'file.save'])
    expect(simpleBarFor('csv', { csv: ['file.open', 'x.y'] })).toEqual(['file.open'])
    expect(simpleBarFor('csv', {})).toEqual(defaultSimpleBar('csv'))
  })
  it('gravar a lista igual à padrão tira o tipo da personalização', () => {
    const custom = withCustomBar({}, 'csv', ['file.open'])
    expect(custom).toEqual({ csv: ['file.open'] })
    expect(withCustomBar(custom, 'csv', defaultSimpleBar('csv'))).toEqual({})
    expect(withCustomBar(custom, 'csv', null)).toEqual({})
  })
  it('calcula o que cabe na barra simples e não termina num separador', () => {
    const ids = ['file.open', 'file.save', SEPARATOR, 'edit.undo', 'edit.redo']
    expect(fitCount(ids, 10_000)).toBe(ids.length)
    expect(fitCount(ids, 27 + 2 + 27 + 2 + 9 + 2 + 27)).toBe(2)
    expect(fitCount(ids, 0)).toBe(0)
  })
})
