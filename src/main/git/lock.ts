// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Uma operação por vez em cada repositório (o Git também usa .git/index.lock; aqui evitamos a corrida). */
const queues = new Map<string, Promise<unknown>>()

const key = (repo: string): string => (process.platform === 'win32' ? repo.toLowerCase() : repo)

export function withRepoLock<T>(repo: string, task: () => Promise<T>): Promise<T> {
  const k = key(repo)
  const previous = queues.get(k) ?? Promise.resolve()
  const next = previous.then(task, task)
  const settled = next.then(
    () => undefined,
    () => undefined
  )
  queues.set(k, settled)
  void settled.then(() => {
    if (queues.get(k) === settled) queues.delete(k)
  })
  return next
}

/** Operações longas (clone, fetch, pull, push) que o Renderer pode cancelar, por id. */
const running = new Map<string, AbortController>()

export function startOperation(id: string | undefined): AbortSignal | undefined {
  if (!id) return undefined
  const controller = new AbortController()
  running.get(id)?.abort()
  running.set(id, controller)
  return controller.signal
}

export function endOperation(id: string | undefined): void {
  if (id) running.delete(id)
}

export function cancelOperation(id: string): boolean {
  const controller = running.get(id)
  if (!controller) return false
  controller.abort()
  running.delete(id)
  return true
}
