// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Lado local do gerenciador: a pasta escolhida (diálogo nativo, autorizada pelo Main) ou a pasta aberta no
 * explorador. Só navega dentro dela.
 */
import { useCallback, useEffect, useState } from 'react'
import { ArrowUp, Folder, FolderOpen, RefreshCw } from 'lucide-react'
import type { FolderEntry } from '@shared/ipc'
import { useT } from '@/i18n'
import { useTransfer } from '@/store/transfer'
import { useWorkspace } from '@/store/workspace'
import { FileIcon } from '@/components/SidebarMenus'
import { IconButton } from '@/components/SidebarSection'
import { buttonClass } from '@/components/Modal'

const parentOf = (p: string): string => p.slice(0, Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\')))
const inside = (root: string, p: string): boolean => {
  const n = (s: string) => s.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
  return n(p) === n(root) || n(p).startsWith(`${n(root)}/`)
}

export function TransferLocalExplorer({ selected, onSelect, onFolder }: { selected: string[]; onSelect: (paths: string[]) => void; onFolder: (path: string | null) => void }) {
  const t = useT()
  const picked = useTransfer((s) => s.localFolder)
  const workspace = useWorkspace((s) => s.folder)
  const root = picked ?? workspace
  const [dir, setDir] = useState<string | null>(root?.path ?? null)
  const [entries, setEntries] = useState<FolderEntry[]>([])
  const [error, setError] = useState(false)

  useEffect(() => setDir(root?.path ?? null), [root?.path])
  useEffect(() => onFolder(dir), [dir])

  const load = useCallback(() => {
    if (!dir) return setEntries([])
    window.api
      .listFolder(dir)
      .then((list) => {
        setEntries([...list].sort((a, b) => (a.isDirectory === b.isDirectory ? a.name.localeCompare(b.name) : a.isDirectory ? -1 : 1)))
        setError(false)
      })
      .catch(() => setError(true))
  }, [dir])
  useEffect(load, [load])
  // Downloads concluídos aparecem na pasta local sem consulta periódica: recarrega quando uma tarefa termina.
  const finished = useTransfer((s) => s.tasks.filter((x) => x.direction === 'download' && x.status === 'completed').length)
  useEffect(load, [finished])

  const pick = async (): Promise<void> => {
    const folder = await useTransfer.getState().run('pickLocal', () => window.api.transfer.pickLocalFolder())
    if (folder) useTransfer.getState().setLocalFolder(folder)
  }

  const click = (e: React.MouseEvent, path: string): void => {
    if (e.ctrlKey || e.metaKey) onSelect(selected.includes(path) ? selected.filter((p) => p !== path) : [...selected, path])
    else onSelect([path])
  }

  return (
    <div data-testid="transfer-local" className="flex min-h-0 flex-col text-[13px]">
      <div className="flex items-center gap-0.5 px-2 py-0.5">
        <span className="min-w-0 flex-1 truncate text-[12px] text-zinc-600" title={dir ?? ''} data-testid="transfer-local-path">
          {dir ?? t('transfer.local.none')}
        </span>
        {root && dir && dir !== root.path && <IconButton icon={ArrowUp} label={t('transfer.remote.up')} onClick={() => setDir(inside(root.path, parentOf(dir)) ? parentOf(dir) : root.path)} />}
        <IconButton icon={RefreshCw} label={t('sidebar.refresh')} onClick={load} />
        <IconButton icon={FolderOpen} label={t('transfer.local.pick')} onClick={() => void pick()} />
      </div>
      {!root && (
        <div className="px-3 py-2">
          <button type="button" className={buttonClass} onClick={() => void pick()}>
            {t('transfer.local.pick')}
          </button>
        </div>
      )}
      {error && <p className="px-3 text-red-600">{t('sidebar.cannotRead')}</p>}
      <ul role="listbox" aria-multiselectable aria-label={t('transfer.local.files')} className="min-h-0 flex-1 overflow-y-auto">
        {entries.map((entry) => (
          <li
            key={entry.path}
            role="option"
            aria-selected={selected.includes(entry.path)}
            title={entry.path}
            tabIndex={0}
            onClick={(e) => click(e, entry.path)}
            onDoubleClick={() => entry.isDirectory && (onSelect([]), setDir(entry.path))}
            className={`flex cursor-default items-center gap-1.5 px-3 py-0.5 outline-none hover:bg-zinc-200 ${selected.includes(entry.path) ? 'bg-zinc-200 font-medium' : ''}`}
          >
            {entry.isDirectory ? <Folder size={14} className="shrink-0 text-amber-500" /> : <FileIcon name={entry.name} />}
            <span className="truncate">{entry.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
