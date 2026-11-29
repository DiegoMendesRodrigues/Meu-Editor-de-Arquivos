// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { X } from 'lucide-react'
import { useT } from '@/i18n'
import { gitErrorKey, type GitFailure } from '@/store/versionControl'

/** Erro do Git: a mensagem traduzida do código e, recolhido, o texto do próprio Git. */
export function GitErrorBox({ error, onClose }: { error: GitFailure; onClose?: () => void }) {
  const t = useT()
  return (
    <div role="alert" className="mx-3 rounded border border-red-200 bg-red-50 px-2 py-1 text-[12px] text-red-800" data-testid="git-error" data-code={error.code}>
      <div className="flex items-start gap-1">
        <span className="flex-1">{t(gitErrorKey(error.code))}</span>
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
