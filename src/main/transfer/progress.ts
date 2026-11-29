// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Progresso com frequência limitada e estimativa de velocidade (média móvel). */

export interface ProgressTracker {
  /** Registra bytes transferidos; devolve true quando já pode emitir um evento. */
  update(transferredBytes: number, now?: number): boolean
  readonly bytesPerSecond: number | undefined
}

/** `intervalMs` 150 ≈ 6–7 atualizações por segundo por tarefa. */
export function createProgressTracker(intervalMs = 150, now: () => number = Date.now): ProgressTracker {
  let lastEmit = 0
  let lastSampleAt = now()
  let lastSampleBytes = 0
  let speed: number | undefined
  return {
    update(bytes, at = now()) {
      const elapsed = at - lastSampleAt
      if (elapsed >= 250) {
        const instant = ((bytes - lastSampleBytes) * 1000) / elapsed
        speed = speed === undefined ? instant : speed * 0.7 + instant * 0.3
        lastSampleAt = at
        lastSampleBytes = bytes
      }
      if (at - lastEmit < intervalMs) return false
      lastEmit = at
      return true
    },
    get bytesPerSecond() {
      return speed === undefined ? undefined : Math.max(0, Math.round(speed))
    }
  }
}
