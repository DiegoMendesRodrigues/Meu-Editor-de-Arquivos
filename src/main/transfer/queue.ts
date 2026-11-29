// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Fila de transferências: limite global e por conexão, ordem de chegada, cancelamento individual e histórico
 * curto das tarefas terminadas. Duas tarefas sobre o mesmo caminho remoto da mesma conexão nunca rodam juntas.
 * Não sabe nada de protocolos: cada tarefa traz a função que a executa (testável com funções falsas).
 */
import { randomBytes } from 'node:crypto'
import type { TransferEvent, TransferTask } from '@shared/transfer'
import { classifyError, TransferError } from './errors'
import { createProgressTracker } from './progress'
import type { TransferProgress } from './provider'

export interface JobContext {
  signal: AbortSignal
  /** A conexão está pronta e os bytes começaram a passar. */
  transferring(): void
  progress(progress: TransferProgress): void
}

export interface QueueJob {
  task: Pick<TransferTask, 'connectionId' | 'direction' | 'name' | 'localPath' | 'remotePath'> & Partial<Pick<TransferTask, 'totalBytes' | 'publish'>>
  run(ctx: JobContext): Promise<void>
}

export interface QueueOptions {
  maxGlobal(): number
  maxPerConnection(connectionId: string): number
  keepFinished(): number
  emit(event: TransferEvent): void
  /** Chamado quando uma conexão fica sem tarefas na fila nem rodando (para fechar as conexões de transferência). */
  onConnectionIdle?(connectionId: string): void
  /** Registro (sem segredos) do fim de cada tarefa. */
  log?(message: string): void
  now?(): number
  progressIntervalMs?: number
}

interface Entry {
  task: TransferTask
  job: QueueJob
  controller: AbortController
}

const FINISHED = new Set<TransferTask['status']>(['completed', 'failed', 'cancelled'])
export const isFinished = (task: TransferTask): boolean => FINISHED.has(task.status)

export const newTaskId = (): string => `t${Date.now().toString(36)}${randomBytes(5).toString('hex')}`

export class TransferQueue {
  private entries: Entry[] = []
  private running = new Set<Entry>()
  private readonly now: () => number

  constructor(private readonly options: QueueOptions) {
    this.now = options.now ?? Date.now
  }

  list(): TransferTask[] {
    return this.entries.map((e) => ({ ...e.task }))
  }

  get(taskId: string): TransferTask | undefined {
    const found = this.entries.find((e) => e.task.id === taskId)
    return found ? { ...found.task } : undefined
  }

  /** Enfileira e devolve os ids. A execução começa em seguida, respeitando os limites. */
  add(jobs: QueueJob[]): string[] {
    const ids: string[] = []
    for (const job of jobs) {
      const task: TransferTask = { ...job.task, id: newTaskId(), status: 'queued', transferredBytes: 0, queuedAt: this.now() }
      this.entries.push({ task, job, controller: new AbortController() })
      ids.push(task.id)
    }
    if (ids.length) this.options.emit({ type: 'tasks-changed' })
    this.pump()
    return ids
  }

  /** Cancela uma tarefa (na fila ou rodando); as outras continuam. */
  cancel(taskId: string): boolean {
    const entry = this.entries.find((e) => e.task.id === taskId)
    if (!entry || isFinished(entry.task)) return false
    if (this.running.has(entry)) {
      entry.controller.abort()
    } else {
      this.finish(entry, 'cancelled')
      this.pump()
    }
    return true
  }

  cancelConnection(connectionId: string): void {
    for (const e of [...this.entries]) if (e.task.connectionId === connectionId) this.cancel(e.task.id)
  }

  cancelAll(): void {
    for (const e of [...this.entries]) this.cancel(e.task.id)
  }

  hasActive(connectionId?: string): boolean {
    return this.entries.some((e) => !isFinished(e.task) && (connectionId === undefined || e.task.connectionId === connectionId))
  }

  /** Remove do histórico as tarefas terminadas. */
  clearFinished(): void {
    const before = this.entries.length
    this.entries = this.entries.filter((e) => !isFinished(e.task))
    if (this.entries.length !== before) this.options.emit({ type: 'tasks-changed' })
  }

  /** Espera as tarefas em execução terminarem (depois de cancelar tudo, no encerramento do app). */
  async drain(): Promise<void> {
    while (this.running.size > 0) await new Promise((r) => setTimeout(r, 20))
  }

  private conflictKey(task: TransferTask): string {
    return `${task.connectionId}\n${task.remotePath}`
  }

  private pump(): void {
    const maxGlobal = Math.max(1, this.options.maxGlobal())
    for (const entry of this.entries) {
      if (this.running.size >= maxGlobal) break
      if (entry.task.status !== 'queued') continue
      const perConnection = [...this.running].filter((r) => r.task.connectionId === entry.task.connectionId).length
      if (perConnection >= Math.max(1, this.options.maxPerConnection(entry.task.connectionId))) continue
      const key = this.conflictKey(entry.task)
      if ([...this.running].some((r) => this.conflictKey(r.task) === key)) continue
      void this.start(entry)
    }
  }

  private update(entry: Entry, patch: Partial<TransferTask>, type: 'task-progress' | 'task-status'): void {
    Object.assign(entry.task, patch)
    this.options.emit({ type, task: { ...entry.task } })
  }

  private async start(entry: Entry): Promise<void> {
    this.running.add(entry)
    const tracker = createProgressTracker(this.options.progressIntervalMs ?? 150, this.now)
    this.update(entry, { status: 'connecting', startedAt: this.now() }, 'task-status')
    let outcome: 'completed' | 'failed' | 'cancelled' = 'completed'
    let error: TransferError | undefined
    try {
      const { signal } = entry.controller
      if (signal.aborted) throw new TransferError('cancelled')
      await entry.job.run({
        signal,
        transferring: () => {
          if (entry.task.status !== 'transferring') this.update(entry, { status: 'transferring' }, 'task-status')
        },
        progress: (p) => {
          entry.task.transferredBytes = p.transferredBytes
          if (p.totalBytes !== undefined) entry.task.totalBytes = p.totalBytes
          if (tracker.update(p.transferredBytes)) {
            const speed = tracker.bytesPerSecond
            this.update(entry, { ...(speed !== undefined ? { bytesPerSecond: speed } : {}) }, 'task-progress')
          }
        }
      })
      if (signal.aborted) throw new TransferError('cancelled')
    } catch (err) {
      error = entry.controller.signal.aborted ? new TransferError('cancelled') : classifyError(err)
      outcome = error.code === 'cancelled' ? 'cancelled' : 'failed'
    } finally {
      this.running.delete(entry)
    }
    this.finish(entry, outcome, error)
    this.pump()
  }

  private finish(entry: Entry, status: 'completed' | 'failed' | 'cancelled', error?: TransferError): void {
    const patch: Partial<TransferTask> = { status, finishedAt: this.now() }
    if (status === 'completed' && entry.task.totalBytes !== undefined) patch.transferredBytes = entry.task.totalBytes
    if (error && status === 'failed') {
      patch.errorCode = error.code
      if (error.detail) patch.errorDetail = error.detail
    }
    Object.assign(entry.task, patch)
    const task = { ...entry.task }
    this.options.emit({ type: status === 'completed' ? 'task-completed' : status === 'failed' ? 'task-failed' : 'task-status', task })
    const duration = task.startedAt ? this.now() - task.startedAt : 0
    this.options.log?.(`tarefa ${task.id} (${task.direction}) ${status}${error ? ` [${error.code}]` : ''} em ${duration} ms`)
    this.trim()
    if (!this.hasActive(task.connectionId)) this.options.onConnectionIdle?.(task.connectionId)
  }

  private trim(): void {
    const keep = Math.max(0, this.options.keepFinished())
    const finished = this.entries.filter((e) => isFinished(e.task))
    if (finished.length <= keep) return
    const drop = new Set(finished.slice(0, finished.length - keep))
    this.entries = this.entries.filter((e) => !drop.has(e))
    this.options.emit({ type: 'tasks-changed' })
  }
}
