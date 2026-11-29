// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Área "Transferência de Arquivos" da barra lateral: conexão em uso (com estado), conectar/desconectar,
 * o navegador remoto compacto e as transferências em andamento.
 */
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useT } from '@/i18n'
import { isActiveTask, useTransfer } from '@/store/transfer'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { TransferRemoteExplorer } from './TransferRemoteExplorer'
import { TransferTaskRow } from './TransferQueue'
import { StatusDot, TransferErrorBox } from './common'
import { connect, disconnect, openManager } from './actions'

export function TransferPanel() {
  const t = useT()
  const connections = useTransfer((s) => s.connections)
  const activeId = useTransfer((s) => s.activeId)
  const state = useTransfer((s) => (activeId ? (s.statuses[activeId]?.state ?? 'disconnected') : 'disconnected'))
  const tasks = useTransfer((s) => s.tasks)
  const error = useTransfer((s) => s.error)
  const view = useTransfer((s) => s.view)
  const [selected, setSelected] = useState<string[]>([])
  const st = useTransfer.getState
  const active = tasks.filter(isActiveTask)

  if (connections.length === 0) {
    return (
      <div data-testid="transfer-panel" className="px-3">
        <p className="mb-1 text-[12px] text-zinc-400">{t('transfer.connections.empty')}</p>
        <button type="button" className={`${buttonClass} flex items-center gap-1 bg-surface`} onClick={() => st().show('form', { editingId: null })}>
          <Plus size={14} /> {t('transfer.connections.new')}
        </button>
      </div>
    )
  }

  return (
    <div data-testid="transfer-panel" className="flex flex-col gap-1 text-[13px]">
      <div className="flex items-center gap-1 px-3">
        <select
          aria-label={t('transfer.manager.connection')}
          className={`${fieldClass} min-w-0 flex-1 py-0.5 text-[12px]`}
          value={activeId ?? ''}
          onChange={(e) => {
            setSelected([])
            st().setActive(e.target.value)
          }}
        >
          {connections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {activeId && <StatusDot state={state} />}
      </div>
      {activeId && (
        <div className="flex gap-1 px-3">
          {state === 'connected' ? (
            <button type="button" className={`${buttonClass} bg-surface px-2 py-0.5 text-[12px]`} onClick={() => void disconnect(activeId)}>
              {t('transfer.action.disconnect')}
            </button>
          ) : (
            <button type="button" className={`${primaryButtonClass} px-2 py-0.5 text-[12px]`} disabled={state === 'connecting'} onClick={() => void connect(activeId)}>
              {state === 'connecting' ? t('transfer.state.connecting') : t('transfer.action.connect')}
            </button>
          )}
          <button type="button" className={`${buttonClass} bg-surface px-2 py-0.5 text-[12px]`} onClick={openManager}>
            {t('transfer.action.manager')}
          </button>
        </div>
      )}
      {error && !view && <TransferErrorBox className="mx-3" error={error} onClose={() => st().setError(null)} />}
      {activeId && state === 'connected' && <TransferRemoteExplorer connectionId={activeId} selected={selected} onSelect={setSelected} compact />}
      {active.length > 0 && (
        <ul aria-label={t('transfer.queue.title')} className="mt-1 border-t border-border">
          {active.map((task) => (
            <TransferTaskRow key={task.id} task={task} />
          ))}
        </ul>
      )}
    </div>
  )
}
