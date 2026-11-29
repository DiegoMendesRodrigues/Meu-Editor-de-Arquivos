// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Fila de transferências: estado, progresso (ou indeterminado, quando o total não é conhecido), velocidade e cancelar. */
import { ArrowDown, ArrowUp, Trash2, X } from 'lucide-react'
import type { TransferTask } from '@shared/transfer'
import { useT } from '@/i18n'
import { isActiveTask, transferErrorKey, useTransfer } from '@/store/transfer'
import { formatBytes } from './common'

export function TransferTaskRow({ task }: { task: TransferTask }) {
  const t = useT()
  const active = isActiveTask(task)
  const percent = task.totalBytes ? Math.min(100, Math.round((task.transferredBytes / task.totalBytes) * 100)) : null
  const connection = useTransfer((s) => s.connections.find((c) => c.id === task.connectionId)?.name)
  return (
    <li data-testid="transfer-task" data-status={task.status} data-direction={task.direction} className="flex items-center gap-2 border-b border-border px-2 py-1 text-[12px]">
      {task.direction === 'upload' ? <ArrowUp size={13} className="shrink-0 text-sky-600" aria-label={t('transfer.queue.upload')} /> : <ArrowDown size={13} className="shrink-0 text-emerald-600" aria-label={t('transfer.queue.download')} />}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium" title={`${task.localPath}\n${connection ?? ''}: ${task.remotePath}`}>
            {task.name}
          </span>
          <span className="truncate text-zinc-400">{task.remotePath}</span>
        </div>
        {active && (
          <div
            role="progressbar"
            aria-label={task.name}
            {...(percent !== null ? { 'aria-valuenow': percent, 'aria-valuemin': 0, 'aria-valuemax': 100 } : {})}
            className="mt-0.5 h-1.5 overflow-hidden rounded bg-zinc-200"
          >
            <div className={`h-full bg-accent ${percent === null ? 'w-1/3 animate-pulse' : ''}`} style={percent !== null ? { width: `${percent}%` } : undefined} />
          </div>
        )}
      </div>
      <span className="w-40 shrink-0 text-right text-zinc-500">
        {formatBytes(task.transferredBytes)}
        {task.totalBytes !== undefined ? ` / ${formatBytes(task.totalBytes)}` : ''}
        {active && task.bytesPerSecond ? ` · ${formatBytes(task.bytesPerSecond)}/s` : ''}
      </span>
      <span data-testid="transfer-task-status" className={`w-28 shrink-0 text-right ${task.status === 'failed' ? 'text-red-700' : task.status === 'completed' ? 'text-emerald-700' : 'text-zinc-600'}`} title={task.errorCode ? t(transferErrorKey(task.errorCode)) : undefined}>
        {t(`transfer.status.${task.status}`)}
      </span>
      {active ? (
        <button type="button" aria-label={t('transfer.queue.cancel', { name: task.name })} title={t('transfer.queue.cancel', { name: task.name })} onClick={() => void window.api.transfer.cancelTask(task.id)} className="rounded p-0.5 hover:bg-zinc-200">
          <X size={13} />
        </button>
      ) : (
        <span className="w-[17px]" />
      )}
    </li>
  )
}

export function TransferQueue({ className = '' }: { className?: string }) {
  const t = useT()
  const tasks = useTransfer((s) => s.tasks)
  const active = tasks.filter(isActiveTask).length
  return (
    <section aria-label={t('transfer.queue.title')} data-testid="transfer-queue" className={`flex min-h-0 flex-col ${className}`}>
      <div className="flex items-center gap-2 border-b border-border px-2 py-1 text-[12px] font-semibold uppercase tracking-wide text-zinc-500">
        <span className="flex-1">
          {t('transfer.queue.title')} {active > 0 && <span className="normal-case">({t('transfer.queue.active', { n: active })})</span>}
        </span>
        <button type="button" disabled={tasks.length === active} onClick={() => void window.api.transfer.clearFinishedTasks()} className="flex items-center gap-1 rounded px-1 font-normal normal-case hover:bg-zinc-200 disabled:opacity-40">
          <Trash2 size={12} /> {t('transfer.queue.clear')}
        </button>
      </div>
      {tasks.length === 0 ? <p className="px-3 py-2 text-[12px] text-zinc-400">{t('transfer.queue.empty')}</p> : null}
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {[...tasks].reverse().map((task) => (
          <TransferTaskRow key={task.id} task={task} />
        ))}
      </ul>
    </section>
  )
}
