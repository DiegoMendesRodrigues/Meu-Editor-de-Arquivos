// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { create } from 'zustand'

/** Áreas da barra lateral. A ordem aqui é a padrão; áreas novas entram no fim da ordem guardada. */
export const SIDEBAR_SECTIONS = ['openDocs', 'apiEnv', 'apiCollections', 'apiHistory', 'cloud', 'explorer', 'git', 'transfer'] as const
export type SidebarSectionId = (typeof SIDEBAR_SECTIONS)[number]

/**
 * Áreas do app na barra lateral (o seletor do topo e Exibir → Áreas da barra lateral).
 * Cada seção pertence a uma única área; a barra mostra só as seções da área escolhida.
 */
export const SIDEBAR_AREAS = [
  { id: 'files', sections: ['openDocs', 'explorer', 'cloud'] },
  { id: 'api', sections: ['apiEnv', 'apiCollections', 'apiHistory'] },
  { id: 'git', sections: ['git'] },
  { id: 'transfer', sections: ['transfer'] }
] as const satisfies readonly { id: string; sections: readonly SidebarSectionId[] }[]
export type SidebarAreaId = (typeof SIDEBAR_AREAS)[number]['id']

const STORAGE_KEY = 'sidebar.layout'
const AREA_KEY = 'sidebar.area'

interface StoredLayout {
  order: SidebarSectionId[]
  collapsed: SidebarSectionId[]
  /** Áreas que o usuário escolheu não exibir (Exibir → Áreas da barra lateral, ou o X da área). */
  hidden: SidebarSectionId[]
}

/** Áreas que podem ser ocultadas pelo usuário. */
export const HIDEABLE_SECTIONS = ['openDocs', 'cloud', 'apiEnv', 'apiCollections', 'apiHistory', 'git', 'transfer'] as const satisfies readonly SidebarSectionId[]

const isSection = (v: unknown): v is SidebarSectionId => typeof v === 'string' && (SIDEBAR_SECTIONS as readonly string[]).includes(v)

/** Completa e limpa a ordem guardada: sem repetidos, sem ids desconhecidos e com as áreas que faltarem no fim. */
export function normalizeOrder(order: unknown): SidebarSectionId[] {
  const list = Array.isArray(order) ? order.filter(isSection) : []
  const unique = [...new Set(list)]
  return [...unique, ...SIDEBAR_SECTIONS.filter((id) => !unique.includes(id))]
}

/** Move `id` para antes (ou depois) de `target`. Mover para si mesmo não muda nada. */
export function moveSection(order: SidebarSectionId[], id: SidebarSectionId, target: SidebarSectionId, after: boolean): SidebarSectionId[] {
  if (id === target) return order
  const rest = order.filter((x) => x !== id)
  const at = rest.indexOf(target)
  if (at < 0) return order
  rest.splice(after ? at + 1 : at, 0, id)
  return rest
}

/** O que decide quais áreas existem agora (fora o X do usuário). */
export interface SidebarContext {
  /** Parte do Cliente de API ligada na barra lateral. */
  apiOn: boolean
  /** Armazenamento em nuvem em uso (conta conectada e nuvem preferida). */
  cloudMode: boolean
  /** Área "Transferência de Arquivos" ligada (pelo primeiro uso do submenu Ferramentas). */
  transferOn?: boolean
}

/**
 * Regra única de visibilidade: a área existe no contexto atual e o usuário não a ocultou.
 * Usada pela barra lateral (para renderizar) e pelo menu Exibir (para marcar).
 */
export function isSectionVisible(id: SidebarSectionId, ctx: SidebarContext, hidden: readonly SidebarSectionId[]): boolean {
  if (hidden.includes(id)) return false
  switch (id) {
    case 'openDocs':
      return true
    case 'apiEnv':
    case 'apiCollections':
    case 'apiHistory':
      return ctx.apiOn
    case 'cloud':
      return ctx.cloudMode
    case 'transfer':
      return ctx.transferOn === true
    case 'explorer':
    case 'git':
      // O controle de versão trabalha na pasta do disco, como o explorador.
      return !ctx.cloudMode
  }
}

/** Área a que a seção pertence. */
export function areaOf(id: SidebarSectionId): SidebarAreaId {
  return SIDEBAR_AREAS.find((a) => (a.sections as readonly SidebarSectionId[]).includes(id))?.id ?? 'files'
}

export const isArea = (v: unknown): v is SidebarAreaId => SIDEBAR_AREAS.some((a) => a.id === v)

/**
 * A área entra no seletor quando alguma seção dela pode existir agora (sem contar as que o usuário ocultou).
 * A de API está sempre disponível (escolher liga a parte do Cliente de API); a de Transferências só
 * depois do primeiro uso; o Controle de versão não existe com a nuvem em uso.
 */
export function isAreaAvailable(area: SidebarAreaId, ctx: SidebarContext): boolean {
  const def = SIDEBAR_AREAS.find((a) => a.id === area)
  if (!def) return false
  return def.sections.some((id) => isSectionVisible(id, { ...ctx, apiOn: true }, []))
}

function loadArea(): SidebarAreaId {
  try {
    const raw = localStorage.getItem(AREA_KEY)
    return isArea(raw) ? raw : 'files'
  } catch {
    return 'files'
  }
}

function load(): StoredLayout {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const data = raw ? (JSON.parse(raw) as Partial<StoredLayout>) : {}
    return {
      order: normalizeOrder(data.order),
      collapsed: Array.isArray(data.collapsed) ? data.collapsed.filter(isSection) : [],
      hidden: Array.isArray(data.hidden) ? [...new Set(data.hidden.filter(isSection))] : []
    }
  } catch {
    return { order: [...SIDEBAR_SECTIONS], collapsed: [], hidden: [] }
  }
}

function save(layout: StoredLayout): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layout))
  } catch {
    // Sem armazenamento (janela privada, cota): a ordem vale só até fechar o app.
  }
}

interface SidebarLayoutState extends StoredLayout {
  /** Área escolhida no seletor do topo da barra lateral (guardada neste computador). */
  area: SidebarAreaId
  setArea: (area: SidebarAreaId) => void
  toggle: (id: SidebarSectionId) => void
  setHidden: (id: SidebarSectionId, hidden: boolean) => void
  toggleHidden: (id: SidebarSectionId) => void
  move: (id: SidebarSectionId, target: SidebarSectionId, after: boolean) => void
  /** Sobe (-1) ou desce (+1) uma posição entre as áreas visíveis agora. */
  step: (id: SidebarSectionId, delta: -1 | 1, visible: SidebarSectionId[]) => void
}

/** Ordem e áreas recolhidas da barra lateral, guardadas neste computador. */
export const useSidebarLayout = create<SidebarLayoutState>((set, get) => {
  const commit = (patch: Partial<StoredLayout>): void => {
    set(patch)
    const { order, collapsed, hidden } = get()
    save({ order, collapsed, hidden })
  }
  return {
    ...load(),
    area: loadArea(),
    setArea: (area) => {
      if (get().area === area) return
      set({ area })
      try {
        localStorage.setItem(AREA_KEY, area)
      } catch {
        // Sem armazenamento: a escolha vale só até fechar o app.
      }
    },
    toggle: (id) => {
      const { collapsed } = get()
      commit({ collapsed: collapsed.includes(id) ? collapsed.filter((x) => x !== id) : [...collapsed, id] })
    },
    // Ocultar não mexe na ordem: ao exibir de novo, a área volta onde estava.
    setHidden: (id, hide) => {
      const { hidden } = get()
      if (hidden.includes(id) !== hide) commit({ hidden: hide ? [...hidden, id] : hidden.filter((x) => x !== id) })
    },
    toggleHidden: (id) => get().setHidden(id, !get().hidden.includes(id)),
    move: (id, target, after) => commit({ order: moveSection(get().order, id, target, after) }),
    step: (id, delta, visible) => {
      const shown = get().order.filter((x) => visible.includes(x))
      const target = shown[shown.indexOf(id) + delta]
      if (target) commit({ order: moveSection(get().order, id, target, delta > 0) })
    }
  }
})
