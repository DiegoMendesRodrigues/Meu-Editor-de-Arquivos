// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { useApiSidebarVisible } from '@/api/ApiSidebar'
import { useAccount } from '@/store/account'
import { useApiStore } from '@/store/api'
import { useCloud, useStorageMode } from '@/store/cloud'
import { areaOf, isAreaAvailable, isSectionVisible, SIDEBAR_AREAS, useSidebarLayout, type SidebarAreaId, type SidebarContext, type SidebarSectionId } from '@/store/sidebarLayout'
import { useTransfer } from '@/store/transfer'
import { useView } from '@/store/view'
import type { MessageKey } from '@shared/i18n'

/** Nome de cada área no seletor do topo da barra lateral e no menu Exibir → Áreas da barra lateral. */
export const SIDEBAR_AREA_LABELS: Record<SidebarAreaId, MessageKey> = {
  files: 'sidebar.area.files',
  api: 'sidebar.area.api',
  git: 'sidebar.area.git',
  transfer: 'sidebar.area.transfer'
}

/** Contexto atual da barra lateral (API ligada? nuvem em uso?). */
export function useSidebarContext(): SidebarContext {
  const apiOn = useApiSidebarVisible()
  const cloudMode = useStorageMode() === 'cloud'
  const transferOn = useTransfer((s) => s.sidebarOn)
  return { apiOn, cloudMode, transferOn }
}

/** Diz se cada área está de fato na barra lateral agora; é a mesma regra do `Sidebar` e do menu Exibir. */
export function useSectionVisible(): (id: SidebarSectionId) => boolean {
  const ctx = useSidebarContext()
  const hidden = useSidebarLayout((s) => s.hidden)
  return (id) => isSectionVisible(id, ctx, hidden)
}

/** Áreas do seletor do topo da barra lateral disponíveis agora. */
export function useAvailableAreas(): SidebarAreaId[] {
  const ctx = useSidebarContext()
  return SIDEBAR_AREAS.filter((a) => isAreaAvailable(a.id, ctx)).map((a) => a.id)
}

/** Troca a área da barra lateral; a de API liga a parte do Cliente de API na barra. */
export function selectArea(area: SidebarAreaId): void {
  if (area === 'api') useApiStore.getState().setSidebarOn(true)
  useSidebarLayout.getState().setArea(area)
}

/** Mostra a barra lateral na área indicada (comandos do menu Ferramentas). */
export function revealArea(area: SidebarAreaId): void {
  selectArea(area)
  if (!useView.getState().sidebarVisible) useView.getState().toggle('sidebarVisible')
}

/** A nuvem só aparece com a conta conectada: sem ela não há o que ligar por aqui. */
export function useCanShowSection(): (id: SidebarSectionId) => boolean {
  const user = useAccount((s) => s.status.user)
  return (id) => id !== 'cloud' || user !== null
}

/** Faz a área aparecer de verdade: desoculta e liga o que ela precisar. */
export function showSection(id: SidebarSectionId): void {
  useSidebarLayout.getState().setHidden(id, false)
  if (!useView.getState().sidebarVisible) useView.getState().toggle('sidebarVisible')
  if (id === 'apiEnv' || id === 'apiCollections' || id === 'apiHistory') useApiStore.getState().setSidebarOn(true)
  if (id === 'transfer') useTransfer.getState().setSidebarOn(true)
  if (id === 'cloud') useCloud.getState().setPreferCloud(true)
  useSidebarLayout.getState().setArea(areaOf(id))
}

/** Alterna pelo menu Exibir: marcado oculta (como o X); desmarcado exibe de verdade. */
export function toggleSectionVisible(id: SidebarSectionId, visibleNow: boolean): void {
  if (visibleNow) useSidebarLayout.getState().setHidden(id, true)
  else showSection(id)
}
