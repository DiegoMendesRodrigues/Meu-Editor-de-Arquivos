// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Navegador de uma pasta remota: subir, atualizar, nova pasta, enviar, e as entradas com seleção múltipla.
 * Duplo clique numa pasta entra nela; num arquivo, abre a cópia de trabalho no editor. O menu do botão
 * direito tem abrir, baixar, renomear e excluir (excluir e substituir pedem confirmação no Main).
 */
import { useEffect, useState } from 'react'
import * as ContextMenu from '@radix-ui/react-context-menu'
import { ArrowUp, FilePen, Folder, FolderPlus, Link2, RefreshCw, Upload } from 'lucide-react'
import type { TransferRemoteEntry } from '@shared/transfer'
import { useT } from '@/i18n'
import { useTransfer } from '@/store/transfer'
import { FileIcon, contentClass, itemClass } from '@/components/SidebarMenus'
import { IconButton } from '@/components/SidebarSection'
import { fieldClass } from '@/components/Modal'
import { downloadFiles, openRemoteFile, remoteDirOf } from './actions'
import { formatBytes, TransferErrorBox } from './common'

const parentOf = (path: string): string => {
  const parts = path.split('/').filter(Boolean)
  parts.pop()
  return `/${parts.join('/')}`
}
const join = (dir: string, name: string): string => (dir === '/' ? `/${name}` : `${dir}/${name}`)

export function TransferRemoteExplorer({
  connectionId,
  selected,
  onSelect,
  compact = false
}: {
  connectionId: string
  selected: string[]
  onSelect: (paths: string[]) => void
  compact?: boolean
}) {
  const t = useT()
  const browser = useTransfer((s) => s.browsers[connectionId])
  const [editing, setEditing] = useState<{ mode: 'mkdir' | 'rename'; entry?: TransferRemoteEntry; value: string } | null>(null)
  const st = useTransfer.getState
  const path = browser?.path ?? remoteDirOf(connectionId)

  useEffect(() => {
    if (!browser) void st().browse(connectionId, remoteDirOf(connectionId))
  }, [connectionId])

  const go = (target: string): void => {
    onSelect([])
    void st().browse(connectionId, target)
  }

  const selection = (): TransferRemoteEntry[] => (browser?.entries ?? []).filter((e) => selected.includes(e.path))

  const click = (e: React.MouseEvent, entry: TransferRemoteEntry): void => {
    if (e.ctrlKey || e.metaKey) onSelect(selected.includes(entry.path) ? selected.filter((p) => p !== entry.path) : [...selected, entry.path])
    else onSelect([entry.path])
  }

  const open = (entry: TransferRemoteEntry): void => {
    if (entry.type === 'directory') go(entry.path)
    else if (entry.type === 'file') void openRemoteFile(connectionId, entry)
  }

  const submitEdit = async (): Promise<void> => {
    if (!editing) return
    const name = editing.value.trim()
    if (!name || name.includes('/')) return
    const ok =
      editing.mode === 'mkdir'
        ? await st().run('mkdir', () => window.api.transfer.createDirectory({ connectionId, path: join(path, name) }))
        : await st().run('rename', () => window.api.transfer.renameEntry({ connectionId, sourcePath: editing.entry!.path, destinationPath: join(parentOf(editing.entry!.path), name) }))
    if (ok !== null) {
      setEditing(null)
      await st().refreshBrowser(connectionId)
    }
  }

  const remove = async (entry: TransferRemoteEntry): Promise<void> => {
    const done = await st().run('delete', () => window.api.transfer.deleteEntry({ connectionId, path: entry.path, type: entry.type === 'directory' ? 'directory' : 'file' }))
    if (done) await st().refreshBrowser(connectionId)
  }

  const upload = async (): Promise<void> => {
    const ids = await st().run('upload', () => window.api.transfer.pickAndUpload(connectionId, path), { connectionId })
    if (ids?.length) st().setLastUsed(connectionId)
  }

  const crumbs = path.split('/').filter(Boolean)

  return (
    <div data-testid="transfer-remote" className="flex min-h-0 flex-col text-[13px]">
      <div className="flex items-center gap-0.5 px-2 py-0.5">
        <nav aria-label={t('transfer.remote.path')} data-testid="transfer-remote-path" className="flex min-w-0 flex-1 flex-wrap items-center text-[12px] text-zinc-600" title={path}>
          <button type="button" className="rounded px-0.5 hover:bg-zinc-200" onClick={() => go('/')}>
            /
          </button>
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center">
              <button type="button" className="truncate rounded px-0.5 hover:bg-zinc-200" onClick={() => go(`/${crumbs.slice(0, i + 1).join('/')}`)}>
                {c}
              </button>
              {i < crumbs.length - 1 && <span className="text-zinc-400">/</span>}
            </span>
          ))}
        </nav>
        <IconButton icon={ArrowUp} label={t('transfer.remote.up')} onClick={() => go(parentOf(path))} />
        <IconButton icon={RefreshCw} label={t('sidebar.refresh')} onClick={() => void st().refreshBrowser(connectionId)} />
        <IconButton icon={FolderPlus} label={t('transfer.remote.newFolder')} onClick={() => setEditing({ mode: 'mkdir', value: '' })} />
        <IconButton icon={Upload} label={t('transfer.remote.upload')} onClick={() => void upload()} />
      </div>
      {editing && (
        <form
          className="flex gap-1 px-2 py-0.5"
          onSubmit={(e) => {
            e.preventDefault()
            void submitEdit()
          }}
        >
          <input
            autoFocus
            aria-label={editing.mode === 'mkdir' ? t('transfer.remote.newFolderName') : t('transfer.remote.newName')}
            className={fieldClass}
            value={editing.value}
            onChange={(e) => setEditing({ ...editing, value: e.target.value })}
            onKeyDown={(e) => e.key === 'Escape' && setEditing(null)}
          />
        </form>
      )}
      {browser?.error && <TransferErrorBox className="mx-2 my-1" error={browser.error} />}
      {browser?.loading && !browser.entries.length && <p className="px-3 text-zinc-400">{t('transfer.loading')}</p>}
      {browser && !browser.loading && !browser.error && browser.entries.length === 0 && <p className="px-3 text-zinc-400">{t('sidebar.emptyFolder')}</p>}
      <ul role="listbox" aria-multiselectable aria-label={t('transfer.remote.files')} className={`${compact ? 'max-h-72' : 'min-h-0 flex-1'} overflow-y-auto`}>
        {browser?.entries.map((entry) => (
          <ContextMenu.Root key={entry.path} onOpenChange={(o) => o && !selected.includes(entry.path) && onSelect([entry.path])}>
            <ContextMenu.Trigger asChild>
              <li
                role="option"
                aria-selected={selected.includes(entry.path)}
                title={entry.path}
                data-type={entry.type}
                onClick={(e) => click(e, entry)}
                onDoubleClick={() => open(entry)}
                onKeyDown={(e) => e.key === 'Enter' && open(entry)}
                tabIndex={0}
                className={`flex cursor-default items-center gap-1.5 px-3 py-0.5 outline-none hover:bg-zinc-200 focus-visible:bg-zinc-200 ${selected.includes(entry.path) ? 'bg-zinc-200 font-medium' : ''}`}
              >
                {entry.type === 'directory' ? <Folder size={14} className="shrink-0 text-amber-500" /> : entry.type === 'symlink' ? <Link2 size={14} className="shrink-0 text-zinc-400" /> : <FileIcon name={entry.name} />}
                <span className="flex-1 truncate">{entry.name}</span>
                {!compact && entry.permissions && <span className="font-mono text-[11px] text-zinc-400">{entry.permissions}</span>}
                {!compact && entry.modifiedAt !== undefined && <span className="w-32 text-right text-[11px] text-zinc-400">{new Date(entry.modifiedAt).toLocaleString()}</span>}
                {entry.size !== undefined && <span className="w-16 shrink-0 text-right text-[11px] text-zinc-400">{formatBytes(entry.size)}</span>}
              </li>
            </ContextMenu.Trigger>
            <ContextMenu.Portal>
              <ContextMenu.Content className={contentClass} aria-label={entry.name}>
                {entry.type === 'file' && (
                  <ContextMenu.Item className={itemClass} onSelect={() => void openRemoteFile(connectionId, entry)}>
                    <FilePen size={14} /> {t('transfer.remote.openEdit')}
                  </ContextMenu.Item>
                )}
                {entry.type === 'directory' && (
                  <ContextMenu.Item className={itemClass} onSelect={() => go(entry.path)}>
                    {t('transfer.remote.openFolder')}
                  </ContextMenu.Item>
                )}
                <ContextMenu.Item className={itemClass} disabled={entry.type !== 'file' && entry.type !== 'directory'} onSelect={() => void downloadFiles(selection().length ? selection() : [entry])}>
                  {t('transfer.remote.download')}
                </ContextMenu.Item>
                <ContextMenu.Separator className="my-1 h-px bg-zinc-200" />
                <ContextMenu.Item className={itemClass} onSelect={() => setEditing({ mode: 'rename', entry, value: entry.name })}>
                  {t('sidebar.rename')}
                </ContextMenu.Item>
                <ContextMenu.Item className={itemClass} onSelect={() => void remove(entry)}>
                  {t('transfer.remote.delete')}
                </ContextMenu.Item>
              </ContextMenu.Content>
            </ContextMenu.Portal>
          </ContextMenu.Root>
        ))}
      </ul>
      {browser?.truncated && <p className="px-3 text-[11px] text-amber-700">{t('transfer.remote.truncated')}</p>}
    </div>
  )
}
