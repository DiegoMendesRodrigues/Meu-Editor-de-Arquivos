// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Painel Problemas (painel inferior, aberto sob demanda): os resultados da análise de código e das validações
 * de JSON, XML e CSV, com severidade, arquivo, linha, coluna e regra. Cada execução tem um número: uma análise
 * antiga que termina depois de uma nova não sobrescreve os resultados.
 */
import { create } from 'zustand'
import type { ProblemSeverity, ToolProblem } from '@shared/documentTools/types'

export interface PanelProblem extends ToolProblem {
  /** Documento aberto (quando a análise foi do documento). */
  docId?: string
  /** Caminho no disco (análise da pasta, ou documento salvo). */
  path?: string
  /** Nome exibido do arquivo. */
  file: string
}

export type BottomTab = 'search' | 'problems'
export type RunStatus = 'idle' | 'running' | 'completed' | 'failed' | 'cancelled'

interface ProblemsState {
  problems: PanelProblem[]
  status: RunStatus
  /** Número da execução atual. */
  run: number
  /** Severidades exibidas. */
  filter: Record<ProblemSeverity, boolean>
  /** Texto da origem/arquivo para filtrar. */
  text: string
  bottomTab: BottomTab
  setBottomTab(tab: BottomTab): void
  /** Começa uma execução nova e devolve o número dela. */
  start(): number
  /** Resultado da execução `run` (ignorado se já houver uma mais nova). */
  finish(run: number, problems: PanelProblem[], status?: RunStatus): boolean
  /** Troca os problemas de um documento (validação de JSON, XML ou CSV) e mantém os dos outros. */
  replaceFor(docId: string, problems: PanelProblem[]): void
  clear(): void
  setFilter(severity: ProblemSeverity, on: boolean): void
  only(severity: ProblemSeverity | null): void
  setText(text: string): void
}

const ALL = { error: true, warning: true, info: true }

export const useProblems = create<ProblemsState>((set, get) => ({
  problems: [],
  status: 'idle',
  run: 0,
  filter: ALL,
  text: '',
  bottomTab: 'search',
  setBottomTab: (bottomTab) => set({ bottomTab }),
  start: () => {
    const run = get().run + 1
    set({ run, status: 'running' })
    return run
  },
  finish: (run, problems, status = 'completed') => {
    if (run !== get().run) return false
    set({ problems, status })
    return true
  },
  replaceFor: (docId, problems) => set((s) => ({ problems: [...s.problems.filter((p) => p.docId !== docId), ...problems], status: 'completed', run: s.run + 1 })),
  clear: () => set((s) => ({ problems: [], status: 'idle', run: s.run + 1 })),
  setFilter: (severity, on) => set((s) => ({ filter: { ...s.filter, [severity]: on } })),
  only: (severity) => set({ filter: severity ? { error: severity === 'error', warning: severity === 'warning', info: severity === 'info' } : ALL }),
  setText: (text) => set({ text })
}))

export const severityCounts = (problems: ToolProblem[]): Record<ProblemSeverity, number> => {
  const counts = { error: 0, warning: 0, info: 0 }
  for (const p of problems) counts[p.severity]++
  return counts
}
