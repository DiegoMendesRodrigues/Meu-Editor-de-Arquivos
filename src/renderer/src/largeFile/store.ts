// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Estado dos arquivos grandes no Renderer: a sessão no Main de cada documento (id e situação), a janela carregada
 * no editor e a barra de localizar/substituir no arquivo inteiro. O texto não fica aqui (só no modelo do Monaco,
 * a janela atual).
 */
import { create } from 'zustand'
import type { LargeMatch, LargeStatus } from '@shared/largeFile'

export interface LargeWindowInfo {
  fromLine: number
  toLine: number
  truncated: boolean
  version: number
}

export interface LargeEntry {
  status: LargeStatus | null
  error: string | null
  window: LargeWindowInfo | null
}

export interface LargeFindState {
  open: boolean
  replace: boolean
  query: string
  replacement: string
  regex: boolean
  matchCase: boolean
  wholeWord: boolean
  message: string | null
  results: { docId: string; matches: LargeMatch[]; truncated: boolean } | null
}

interface LargeState {
  entries: Record<string, LargeEntry>
  find: LargeFindState
  gotoOpen: boolean
  setEntry(docId: string, patch: Partial<LargeEntry>): void
  removeEntry(docId: string): void
  setFind(patch: Partial<LargeFindState>): void
  setGotoOpen(open: boolean): void
}

const emptyEntry: LargeEntry = { status: null, error: null, window: null }

export const useLarge = create<LargeState>((set) => ({
  entries: {},
  find: { open: false, replace: false, query: '', replacement: '', regex: false, matchCase: false, wholeWord: false, message: null, results: null },
  gotoOpen: false,
  setEntry: (docId, patch) => set((s) => ({ entries: { ...s.entries, [docId]: { ...(s.entries[docId] ?? emptyEntry), ...patch } } })),
  removeEntry: (docId) =>
    set((s) => {
      const entries = { ...s.entries }
      delete entries[docId]
      return { entries }
    }),
  setFind: (patch) => set((s) => ({ find: { ...s.find, ...patch } })),
  setGotoOpen: (gotoOpen) => set({ gotoOpen })
}))

export const useLargeEntry = (docId: string | undefined): LargeEntry | undefined => useLarge((s) => (docId ? s.entries[docId] : undefined))
