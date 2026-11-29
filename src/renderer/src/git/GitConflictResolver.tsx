// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Conflitos de merge/rebase: para cada arquivo, abrir no editor (marcadores <<<<<<< ======= >>>>>>>),
 * ficar com a minha versão ou a do outro lado, ou marcar como resolvido depois de editar. Também cancela o merge.
 */
import { useT } from '@/i18n'
import { useVersionControl } from '@/store/versionControl'

export function GitConflictResolver({ files, onOpen }: { files: string[]; onOpen: (file: string) => void }) {
  const t = useT()
  const run = useVersionControl((s) => s.run)
  const busy = useVersionControl((s) => s.busy)
  const resolve = (file: string, side: 'ours' | 'theirs' | 'mark') => void run('resolve', (path) => window.api.git.resolveConflict({ path, files: [file], side }))
  const link = 'rounded px-1 text-[11px] text-accent hover:bg-zinc-200 disabled:opacity-40'

  return (
    <div className="mx-3 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[12px]" data-testid="git-conflicts">
      <div className="mb-1 flex items-center gap-1">
        <span className="flex-1 font-semibold text-amber-900">{t('git.conflicts.title', { n: files.length })}</span>
        <button type="button" disabled={!!busy} onClick={() => void run('abort', (path) => window.api.git.abortMerge(path))} className={link}>
          {t('git.conflicts.abort')}
        </button>
      </div>
      <p className="mb-1 text-amber-900">{t('git.conflicts.help')}</p>
      <ul className="flex flex-col gap-1">
        {files.map((file) => (
          <li key={file} data-git-conflict={file}>
            <button type="button" onClick={() => onOpen(file)} className="block w-full truncate text-left font-medium hover:underline" title={file}>
              {file}
            </button>
            <div className="flex flex-wrap gap-1">
              <button type="button" disabled={!!busy} className={link} onClick={() => resolve(file, 'ours')}>
                {t('git.conflicts.ours')}
              </button>
              <button type="button" disabled={!!busy} className={link} onClick={() => resolve(file, 'theirs')}>
                {t('git.conflicts.theirs')}
              </button>
              <button type="button" disabled={!!busy} className={link} onClick={() => resolve(file, 'mark')}>
                {t('git.conflicts.mark')}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
