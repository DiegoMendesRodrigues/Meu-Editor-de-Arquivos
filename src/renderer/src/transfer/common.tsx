// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Peças comuns da Transferência de Arquivos: erro traduzido, tamanho em bytes e indicador de conexão. */
import { X } from 'lucide-react'
import type { TransferConnectionState } from '@shared/transfer'
import { useT } from '@/i18n'
import { transferErrorKey, type TransferFailure } from '@/store/transfer'

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

/** Erro: só a mensagem do código conhecido; o detalhe (gerado pelo app, sem segredos) fica recolhido. */
export function TransferErrorBox({ error, onClose, className = '' }: { error: TransferFailure; onClose?: () => void; className?: string }) {
  const t = useT()
  return (
    <div role="alert" className={`rounded border border-red-200 bg-red-50 px-2 py-1 text-[12px] text-red-800 ${className}`} data-testid="transfer-error" data-code={error.code}>
      <div className="flex items-start gap-1">
        <span className="flex-1">{t(transferErrorKey(error.code))}</span>
        {onClose && (
          <button type="button" aria-label={t('common.close')} onClick={onClose} className="rounded p-0.5 hover:bg-red-100">
            <X size={12} />
          </button>
        )}
      </div>
      {error.detail && (
        <details className="mt-0.5">
          <summary className="cursor-pointer text-red-700">{t('git.details')}</summary>
          <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-all font-mono text-[11px]">{error.detail}</pre>
        </details>
      )}
    </div>
  )
}

const DOT: Record<TransferConnectionState, string> = {
  connected: 'bg-emerald-500',
  connecting: 'bg-amber-400 animate-pulse',
  error: 'bg-red-500',
  disconnected: 'bg-zinc-300'
}

export function StatusDot({ state }: { state: TransferConnectionState }) {
  const t = useT()
  return <span role="img" aria-label={t(`transfer.state.${state}`)} title={t(`transfer.state.${state}`)} data-state={state} className={`inline-block size-2 shrink-0 rounded-full ${DOT[state]}`} />
}
