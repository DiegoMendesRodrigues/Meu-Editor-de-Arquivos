// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { areaOf, isAreaAvailable, isSectionVisible, moveSection, normalizeOrder, SIDEBAR_AREAS, SIDEBAR_SECTIONS, useSidebarLayout, type SidebarSectionId } from './sidebarLayout'

describe('ordem das áreas da barra lateral', () => {
  it('completa a ordem guardada com as áreas novas e descarta ids desconhecidos e repetidos', () => {
    expect(normalizeOrder(['git', 'x', 'git', 'openDocs'])).toEqual(['git', 'openDocs', ...SIDEBAR_SECTIONS.filter((id) => id !== 'git' && id !== 'openDocs')])
    // "recent" saiu da barra lateral (agora é Arquivo → Arquivos recentes): a ordem guardada antiga é limpa.
    expect(normalizeOrder(['recent', 'openDocs'])).not.toContain('recent')
    expect(normalizeOrder('lixo')).toEqual([...SIDEBAR_SECTIONS])
  })

  it('move para antes ou depois do alvo', () => {
    const order = normalizeOrder([])
    expect(moveSection(order, 'transfer', 'openDocs', false)[0]).toBe('transfer')
    const after = moveSection(order, 'openDocs', 'transfer', true)
    expect(after.at(-1)).toBe('openDocs')
    expect(moveSection(order, 'explorer', 'explorer', true)).toBe(order)
  })
})

describe('áreas ocultas da barra lateral', () => {
  beforeEach(() => useSidebarLayout.setState({ hidden: [], order: normalizeOrder([]) }))

  it('oculta e exibe sem mexer na ordem', () => {
    const order = useSidebarLayout.getState().order
    useSidebarLayout.getState().setHidden('cloud', true)
    useSidebarLayout.getState().setHidden('cloud', true)
    expect(useSidebarLayout.getState().hidden).toEqual(['cloud'])
    useSidebarLayout.getState().toggleHidden('cloud')
    expect(useSidebarLayout.getState().hidden).toEqual([])
    expect(useSidebarLayout.getState().order).toEqual(order)
  })

  it('alterna pelo toggleHidden', () => {
    useSidebarLayout.getState().toggleHidden('openDocs')
    expect(useSidebarLayout.getState().hidden).toContain('openDocs')
  })
})

describe('visibilidade de cada área da barra lateral', () => {
  const visibles = (ctx: { apiOn: boolean; cloudMode: boolean }, hidden: SidebarSectionId[] = []) => SIDEBAR_SECTIONS.filter((id) => isSectionVisible(id, ctx, hidden))

  it('sem a parte de API ligada, as áreas de API não estão visíveis', () => {
    expect(visibles({ apiOn: false, cloudMode: false })).toEqual(['openDocs', 'explorer', 'git'])
  })

  it('com a API ligada, as três áreas de API aparecem', () => {
    expect(visibles({ apiOn: true, cloudMode: false })).toEqual(['openDocs', 'apiEnv', 'apiCollections', 'apiHistory', 'explorer', 'git'])
  })

  it('no modo nuvem entra a Nuvem e saem o explorador e o controle de versão', () => {
    expect(visibles({ apiOn: false, cloudMode: true })).toEqual(['openDocs', 'cloud'])
  })

  it('uma área oculta pelo usuário nunca está visível', () => {
    expect(visibles({ apiOn: true, cloudMode: false }, ['apiEnv', 'openDocs'])).not.toContain('apiEnv')
    expect(isSectionVisible('openDocs', { apiOn: false, cloudMode: false }, ['openDocs'])).toBe(false)
  })
})

describe('áreas do app na barra lateral', () => {
  const storage = new Map<string, string>()
  beforeEach(() => {
    storage.clear()
    // Os testes rodam no Node, sem localStorage: um substituto em memória basta.
    vi.stubGlobal('localStorage', { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => void storage.set(k, v) })
    useSidebarLayout.setState({ area: 'files' })
  })

  it('cada seção pertence a uma única área', () => {
    const all = SIDEBAR_AREAS.flatMap((a) => [...a.sections])
    expect([...all].sort()).toEqual([...SIDEBAR_SECTIONS].sort())
    expect(areaOf('explorer')).toBe('files')
    expect(areaOf('apiHistory')).toBe('api')
    expect(areaOf('git')).toBe('git')
    expect(areaOf('transfer')).toBe('transfer')
  })

  it('Transferências só depois do primeiro uso; Controle de versão some no modo nuvem; API sempre', () => {
    const local = { apiOn: false, cloudMode: false, transferOn: false }
    expect(isAreaAvailable('files', local)).toBe(true)
    expect(isAreaAvailable('api', local)).toBe(true)
    expect(isAreaAvailable('git', local)).toBe(true)
    expect(isAreaAvailable('transfer', local)).toBe(false)
    expect(isAreaAvailable('transfer', { ...local, transferOn: true })).toBe(true)
    expect(isAreaAvailable('git', { ...local, cloudMode: true })).toBe(false)
  })

  it('guarda a área escolhida no localStorage', () => {
    useSidebarLayout.getState().setArea('git')
    expect(useSidebarLayout.getState().area).toBe('git')
    expect(storage.get('sidebar.area')).toBe('git')
  })
})
