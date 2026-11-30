// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import * as ContextMenu from '@radix-ui/react-context-menu'
import { X } from 'lucide-react'
import { closeFile } from '@/commands'
import { useT } from '@/i18n'
import { isDirty, useDocuments } from '@/store/documents'
import { usePrefs } from '@/store/prefs'
import { readableOn } from '@/applyStyles'
import { contentClass, itemClass } from '@/components/SidebarMenus'
import { pathKey, useTransfer } from '@/store/transfer'
import { TRANSFER_DOC_COMMANDS } from '@/transfer/commands'

/** Menu do botão direito numa aba: fechar e enviar ao servidor (cópias de trabalho: publicar, atualizar e comparar). */
function TabMenu({ id, path, children }: { id: string; path: string | null; children: React.ReactNode }) {
  const t = useT()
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
            onAuxClick={(e) => e.button === 1 && void closeFile(d.id)}
            style={color ? { backgroundColor: color, color: readableOn(color) } : undefined}
            className={`group flex min-w-0 max-w-56 cursor-default items-center gap-2 border-r border-border px-3 ${
              active ? 'border-t-2 border-t-accent bg-surface' : 'border-t-2 border-t-transparent hover:bg-zinc-200'
            }`}
          >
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
