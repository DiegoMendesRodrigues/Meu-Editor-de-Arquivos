// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { create } from 'zustand'
import type { HashAlgorithm } from '@shared/ipc'
import type { CompareSource } from '@/components/CompareDialog'

export type DialogName = 'snippets' | 'macros' | 'account' | 'cloudOpen' | 'cloudSave' | 'shortcuts' | 'about' | 'update' | 'hash' | 'preferences' | 'styles' | 'keymap' | 'compare' | 'customizeBar' | 'languages' | 'fileAssoc'

interface DialogsState {
  open: DialogName | null
  /** Algoritmo da janela "Gerar MD5/SHA". */
  hashAlgorithm: HashAlgorithm
  /** Lados já escolhidos ao abrir "Comparar arquivos" (ex.: Comparar com versão remota). */
  comparePreset: { left: CompareSource; right: CompareSource } | null
  show(name: DialogName): void
  showCompare(preset: { left: CompareSource; right: CompareSource }): void
  showHash(algorithm: HashAlgorithm): void
  close(): void
}

export const useDialogs = create<DialogsState>((set) => ({
  open: null,
  hashAlgorithm: 'MD5',
  comparePreset: null,
  show: (name) => set({ open: name, comparePreset: null }),
  showCompare: (preset) => set({ open: 'compare', comparePreset: preset }),
  showHash: (algorithm) => set({ open: 'hash', hashAlgorithm: algorithm }),
  close: () => set({ open: null, comparePreset: null })
}))
