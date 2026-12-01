// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import * as ContextMenu from '@radix-ui/react-context-menu'
import { ChevronRight, Pin, X } from 'lucide-react'
import { closeFile } from '@/commands'
import { useT } from '@/i18n'
import { isDirty, useDocuments, type EditorDocument } from '@/store/documents'
import { KEY_COMMAND_BY_ID } from '@/keymap/registry'
import { useShortcutText } from '@/keymap/dispatch'
import { useSidebarDialog } from '@/sidebarActions'
import { bringBack, canDetachDocument, detachTabs, isDetachedWindow } from '@/detach/detach'
import { parentFolder } from '@shared/detach'
import { usePrefs } from '@/store/prefs'
import { readableOn } from '@/applyStyles'
import { contentClass, itemClass } from '@/components/SidebarMenus'
import { pathKey, useTransfer } from '@/store/transfer'
import { TRANSFER_DOC_COMMANDS } from '@/transfer/commands'

/** Caminho do documento no disco ou, sem ele, na nuvem. */
const docPath = (d: EditorDocument): string | null => d.path ?? d.cloud?.path ?? null

const copy = (text: string): void => void window.api.copyText(text).catch(() => {})

/** Comando do registro de atalhos (o mesmo do menu principal), aplicado à aba clicada. */
const runCommand = (id: string): void => void KEY_COMMAND_BY_ID.get(id)?.run()

/**
 * Menu do botão direito numa aba: fechar, fixar, salvar, renomear, imprimir, copiar, destacar em outra janela
 * (ou trazer de volta) e enviar ao servidor (cópias de trabalho: publicar, atualizar e comparar).
 */
function TabMenu({ id, path, children }: { id: string; path: string | null; children: React.ReactNode }) {
  const t = useT()
  const keys = useShortcutText()
  const doc = useDocuments((s) => s.documents.find((d) => d.id === id))
  const detached = isDetachedWindow()
  const remote = useTransfer((s) => (path ? !!s.workCopies[pathKey(path)] : false))
  const hasLast = useTransfer((s) => !!s.lastUsedId && s.connections.some((c) => c.id === s.lastUsedId))
  const run = (fn: () => unknown) => () => {
    useDocuments.getState().setActive(id)
    void fn()
  }
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className={contentClass}>
          <ContextMenu.Item className={itemClass} onSelect={() => void closeFile(id)}>
            {t('tab.menu.close')}
          </ContextMenu.Item>
          <ContextMenu.Item className={itemClass} onSelect={() => useDocuments.getState().togglePinned(id)}>
            {t(doc?.pinned ? 'tab.menu.unpin' : 'tab.menu.pin')}
          </ContextMenu.Item>
          <ContextMenu.Separator className="my-1 h-px bg-zinc-200" />
          <MenuItem label={t('menu.file.save')} keys={keys('file.save')} onSelect={run(() => runCommand('file.save'))} />
          <MenuItem label={t('menu.file.saveAs')} keys={keys('file.saveAs')} onSelect={run(() => runCommand('file.saveAs'))} />
          <MenuItem
            label={t('tab.menu.rename')}
            disabled={!doc || !docPath(doc)}
            onSelect={() => {
              if (!doc) return
              if (doc.path) useSidebarDialog.getState().open('rename', { source: 'local', kind: 'file', path: doc.path, name: doc.name })
              else if (doc.cloud) useSidebarDialog.getState().open('rename', { source: 'cloud', kind: 'file', path: doc.cloud.path, name: doc.name, cloudId: doc.cloud.id })
            }}
          />
          <MenuItem label={t('menu.file.print')} keys={keys('file.print')} disabled={!!doc?.large} onSelect={run(() => runCommand('file.print'))} />
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className={`${itemClass} data-[state=open]:bg-zinc-200`}>
              <span className="flex-1">{t('tab.menu.copy')}</span>
              <ChevronRight size={14} className="ml-4" />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className={contentClass}>
                <MenuItem label={t('tab.menu.copyContent')} disabled={!doc || !!doc.large} onSelect={() => doc && copy(doc.content)} />
                <MenuItem label={t('tab.menu.copyPath')} disabled={!doc || !docPath(doc)} onSelect={() => doc && docPath(doc) && copy(docPath(doc)!)} />
                <MenuItem label={t('tab.menu.copyName')} disabled={!doc} onSelect={() => doc && copy(doc.name)} />
                <MenuItem label={t('tab.menu.copyFolder')} disabled={!doc || !docPath(doc)} onSelect={() => doc && docPath(doc) && copy(parentFolder(docPath(doc)!))} />
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>
          <ContextMenu.Separator className="my-1 h-px bg-zinc-200" />
          {detached ? (
            <MenuItem label={t('detach.bringBack')} disabled={!doc || !canDetachDocument(doc)} onSelect={() => void bringBack({ documents: [id] })} />
          ) : (
            <MenuItem label={t('detach.toWindow')} disabled={!doc || !canDetachDocument(doc)} onSelect={() => void detachTabs({ documents: [id] })} />
          )}
          <ContextMenu.Separator className="my-1 h-px bg-zinc-200" />
          {remote ? (
            <>
              <ContextMenu.Item className={itemClass} onSelect={run(TRANSFER_DOC_COMMANDS.publish)}>
                {t('transfer.doc.publish')}
              </ContextMenu.Item>
              <ContextMenu.Item className={itemClass} onSelect={run(TRANSFER_DOC_COMMANDS.refresh)}>
                {t('transfer.doc.refresh')}
              </ContextMenu.Item>
              <ContextMenu.Item className={itemClass} onSelect={run(TRANSFER_DOC_COMMANDS.compare)}>
                {t('transfer.doc.compare')}
              </ContextMenu.Item>
            </>
          ) : (
            <>
              <ContextMenu.Item className={itemClass} onSelect={run(TRANSFER_DOC_COMMANDS.uploadTo)}>
                {t('transfer.doc.uploadTo')}
              </ContextMenu.Item>
              <ContextMenu.Item className={itemClass} disabled={!hasLast} onSelect={run(TRANSFER_DOC_COMMANDS.uploadToLast)}>
                {t('transfer.doc.uploadToLast')}
              </ContextMenu.Item>
            </>
          )}
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}

function MenuItem({ label, keys, disabled, onSelect }: { label: string; keys?: string | undefined; disabled?: boolean; onSelect: () => void }) {
  return (
    <ContextMenu.Item className={itemClass} disabled={disabled} onSelect={onSelect}>
      <span className="flex-1">{label}</span>
      {keys && <span className="ml-6 text-xs opacity-60">{keys}</span>}
    </ContextMenu.Item>
  )
}

export function TabBar() {
  const t = useT()
  const documents = useDocuments((s) => s.documents)
  const activeId = useDocuments((s) => s.activeId)
  const setActive = useDocuments((s) => s.setActive)
  // Configurações de estilos → Cor das abas (o texto fica preto ou branco, o que ler melhor).
  const tabColor = usePrefs((s) => s.prefs.tabColor)
  const tabActiveColor = usePrefs((s) => s.prefs.tabActiveColor)

  return (
    <div role="tablist" className="flex h-[30px] shrink-0 overflow-x-auto border-b border-border bg-chrome">
      {documents.map((d) => {
        const active = d.id === activeId
        const dirty = isDirty(d)
        const color = active ? tabActiveColor : tabColor
        return (
          <TabMenu key={d.id} id={d.id} path={d.path}>
          <div
            role="tab"
            aria-selected={active}
            title={d.missingOnDisk ? t('tab.missingOnDisk', { path: d.path ?? d.name }) : d.path ?? d.name}
            onClick={() => setActive(d.id)}
            onAuxClick={(e) => e.button === 1 && !d.pinned && void closeFile(d.id)}
            data-pinned={d.pinned ? '' : undefined}
            style={color ? { backgroundColor: color, color: readableOn(color) } : undefined}
            className={`group flex min-w-0 max-w-56 cursor-default items-center gap-2 border-r border-border px-3 ${
              active ? 'border-t-2 border-t-accent bg-surface' : 'border-t-2 border-t-transparent hover:bg-zinc-200'
            }`}
          >
            {d.pinned && <Pin size={12} aria-label={t('tab.pinned')} className="shrink-0 -rotate-45 text-accent" />}
            <span className={`truncate ${d.missingOnDisk ? 'text-red-600 line-through' : ''}`}>{d.name}</span>
            <button
              type="button"
              aria-label={t('tab.close', { name: d.name })}
              onClick={(e) => {
                e.stopPropagation()
                void closeFile(d.id)
              }}
              className="grid size-5 shrink-0 place-items-center rounded hover:bg-zinc-300"
            >
              {dirty ? (
                <>
                  <span className="text-accent group-hover:hidden">●</span>
                  <X size={14} className="hidden group-hover:block" />
                </>
              ) : (
                <X size={14} className={active ? '' : 'opacity-0 group-hover:opacity-100'} />
              )}
            </button>
          </div>
          </TabMenu>
        )
      })}
    </div>
  )
}
