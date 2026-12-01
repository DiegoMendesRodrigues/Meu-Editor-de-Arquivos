// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Menu do botão direito nas abas do terminal e do console SSH/Telnet: fechar e destacar em outra janela (ou trazer de volta). */
import * as ContextMenu from '@radix-ui/react-context-menu'
import { useT } from '@/i18n'
import { contentClass, itemClass } from '@/components/SidebarMenus'
import { bringBack, detachTabs, isDetachedWindow } from './detach'

type Selection = Parameters<typeof detachTabs>[0]

export function DetachTabMenu({ selection, onClose, children }: { selection: Selection; onClose: () => void; children: React.ReactNode }) {
  const t = useT()
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className={contentClass}>
          <ContextMenu.Item className={itemClass} onSelect={onClose}>
            {t('tab.menu.close')}
          </ContextMenu.Item>
          <ContextMenu.Separator className="my-1 h-px bg-zinc-200" />
          {isDetachedWindow() ? (
            <ContextMenu.Item className={itemClass} onSelect={() => void bringBack(selection)}>
              {t('detach.bringBack')}
            </ContextMenu.Item>
          ) : (
            <ContextMenu.Item className={itemClass} onSelect={() => void detachTabs(selection)}>
              {t('detach.toWindow')}
            </ContextMenu.Item>
          )}
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}
