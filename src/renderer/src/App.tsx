// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { useEffect } from 'react'
import { ChevronRight, Minimize2 } from 'lucide-react'
import { Group, Panel, Separator } from 'react-resizable-panels'
import { MenuBar } from '@/components/MenuBar'
import { TopBar } from '@/commandBar/TopBar'
import { CustomizeBarDialog } from '@/commandBar/CustomizeBarDialog'
import { LanguagesDialog } from '@/languages/LanguagesDialog'
import { FileAssocDialog } from '@/fileAssoc/FileAssocDialog'
import { Sidebar } from '@/components/Sidebar'
import { TabBar } from '@/components/TabBar'
import { EditorPane } from '@/components/EditorPane'
import { BottomPanel } from '@/components/BottomPanel'
import { StatusBar } from '@/components/StatusBar'
import { useDocuments } from '@/store/documents'
import { useView } from '@/store/view'
import { useWorkspace } from '@/store/workspace'
import { startFileSync } from '@/fileSync'
import { restoreSession, startSessionAutosave } from '@/session'
import { startWorkspaceSync } from '@/workspaceSync'
import * as cmd from '@/commands'
import { handleLaunch } from '@/launch'
import { AboutDialog, ShortcutsDialog, UpdateDialog } from '@/components/AboutDialogs'
import { AccountDialog } from '@/components/AccountDialog'
import { AccountNoticesDialog, CloudLimitAlert, CloudOpenDialog, CloudSaveDialog } from '@/components/CloudDialogs'
import { SidebarDialogs } from '@/components/SidebarMenus'
import { MacrosDialog } from '@/components/MacrosDialog'
import { SnippetsDialog } from '@/components/SnippetsDialog'
import { HashDialog } from '@/components/HashDialog'
import { CompareDialog } from '@/components/CompareDialog'
import { DocToolDialogs } from '@/docTools/ToolDialogs'
import { KeymapDialog } from '@/keymap/KeymapDialog'
import { PreferencesDialog, StylesDialog } from '@/components/PreferencesDialogs'
import { useKeymap, useShortcutText } from '@/keymap/dispatch'
import { usePrefs } from '@/store/prefs'
import { useApplyStyles } from '@/applyStyles'
import { useDialogs } from '@/store/dialogs'
import { applyLocale, useLocale, useT } from '@/i18n'
import { useAccount } from '@/store/account'
import { useLibrary } from '@/store/library'
import { useApplyTheme } from '@/theme'
import { TerminalPanel } from '@/terminal/TerminalPanel'
import { RemoteConsolePanel } from '@/remote/RemoteConsolePanel'
import { RemoteDialogs } from '@/remote/RemoteDialogs'
import { useRemote } from '@/remote/store'
import { useTerminals } from '@/store/terminals'
import { ApiDialogs } from '@/api/ApiDialogs'
import { AssistantPanel } from '@/ai/AssistantPanel'
import { startAiBridge, useAi } from '@/ai/store'
import { GitDialogs } from '@/git/GitDialogs'
import { GitHubDialogs } from '@/github/GitHubDialogs'
import { GitLabDialogs } from '@/gitlab/GitLabDialogs'
import { useGitHub } from '@/store/github'
import { startVersionControl } from '@/git/actions'
import { TransferDialogs } from '@/transfer/TransferDialogs'
import { startTransferBridge } from '@/store/transfer'
import { isDetachedWindow, startDetachBridge } from '@/detach/detach'

/** Ctrl + roda do mouse: aumenta ou diminui o texto (como Ctrl++ e Ctrl+-). Os atalhos de teclado ficam em `keymap/`. */
function useWheelZoom(): void {
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey || e.deltaY === 0) return
      e.preventDefault()
      if (e.deltaY < 0) cmd.zoomIn()
      else cmd.zoomOut()
    }
    window.addEventListener('wheel', onWheel, { capture: true, passive: false })
    return () => window.removeEventListener('wheel', onWheel, { capture: true })
  }, [])
}

const separatorClass = 'bg-border transition-colors data-[separator]:hover:bg-accent'

export function App() {
  const t = useT()
  const sidebarVisible = useView((s) => s.sidebarVisible)
  const sidebarKeys = useShortcutText()('view.sidebar')
  const bottomPanelVisible = useView((s) => s.bottomPanelVisible)
  const fullScreen = useView((s) => s.fullScreen)
  const toolbarVisible = useView((s) => s.toolbarVisible)
  const hasTerminals = useTerminals((s) => s.tabs.length > 0)
  const remoteOpen = useRemote((s) => s.panelOpen)
  const assistantOpen = useAi((s) => s.open)
  const dialog = useDialogs((s) => s.open)
  const statusBarHidden = usePrefs((s) => s.prefs.statusBarHidden)
  useKeymap()
  useWheelZoom()
  useApplyTheme()
  useApplyStyles()

  // Preferências do usuário (guardadas pelo Main).
  useEffect(() => void usePrefs.getState().load(), [])

  // A janela também pode sair da tela inteira por fora do app; o estado acompanha.
  useEffect(() => window.api.onFullScreenChanged((on) => useView.getState().setFullScreen(on)), [])

  // Restaura a sessão anterior; sem nada para restaurar, começa com um documento em branco.
  useEffect(() => {
    // Avisa o processo principal do idioma inicial (o do sistema, ou inglês se não houver tradução).
    applyLocale(useLocale.getState().locale)
    let stopAutosave = () => {}
    let stopSync = () => {}
    let stopDetach = () => {}
    let cancelled = false
    // Janela destacada: só a aparência vem da sessão; as abas chegam da janela de origem, e a sessão e a área de
    // trabalho sincronizada continuam sendo da janela principal.
    if (isDetachedWindow()) {
      void restoreSession({ documents: false }).then(() => {
        if (!cancelled) stopDetach = startDetachBridge(cmd.openPath)
      })
      return () => {
        cancelled = true
        stopDetach()
      }
    }
    void restoreSession().then(async ({ restored }) => {
      if (cancelled) return
      // Pedidos da linha de comando (associação de extensões, "Abrir com", -n/-c/-p, -openFolder, -quickPrint).
      const launch = await window.api.takeLaunchFiles()
      if (cancelled) return
      if (!restored) useDocuments.getState().newDocument()
      // Instância extra (-multiInst): não grava a sessão nem a área de trabalho da principal.
      if (!launch.secondary) {
        stopAutosave = startSessionAutosave()
        // Com a conta conectada, as abas e os textos não salvos também ficam na nuvem.
        stopSync = startWorkspaceSync()
      }
      const stopBridge = startDetachBridge(cmd.openPath)
      const stopLaunch = window.api.onLaunchFiles((req) => void handleLaunch(req))
      stopDetach = () => {
        stopBridge()
        stopLaunch()
      }
      for (const req of launch.requests) await handleLaunch(req)
    })
    void useWorkspace.getState().refreshRecent()
    return () => {
      cancelled = true
      stopAutosave()
      stopSync()
      stopDetach()
    }
  }, [])

  // Monitoramento de alterações externas e confirmação ao fechar a janela.
  useEffect(() => (isDetachedWindow() ? undefined : startFileSync()), [])

  // Arquivos arrastados do explorador do sistema para qualquer ponto da janela são abertos.
  // Fase de captura: o editor não recebe o arquivo (nem insere o caminho como texto).
  useEffect(() => {
    const hasFiles = (e: DragEvent): boolean => !!e.dataTransfer?.types.includes('Files')
    const onDragOver = (e: DragEvent): void => {
      if (!hasFiles(e)) return
      e.preventDefault()
      e.stopPropagation()
      e.dataTransfer!.dropEffect = 'copy'
    }
    const onDrop = (e: DragEvent): void => {
      if (!hasFiles(e)) return
      e.preventDefault()
      e.stopPropagation()
      void cmd.openDroppedFiles(Array.from(e.dataTransfer!.files))
    }
    window.addEventListener('dragover', onDragOver, true)
    window.addEventListener('drop', onDrop, true)
    return () => {
      window.removeEventListener('dragover', onDragOver, true)
      window.removeEventListener('drop', onDrop, true)
    }
  }, [])
  useEffect(() => void useLibrary.getState().load(), [])
  useEffect(() => void useAccount.getState().load(), [])
  useEffect(() => window.api.onBeforeClose(() => void cmd.requestQuit()), [])
  // Os pedaços das respostas do assistente de IA chegam mesmo com o painel fechado.
  useEffect(() => startAiBridge(), [])
  // Controle de versão: detecta o Git uma vez e acompanha a pasta aberta (sem consultas periódicas).
  useEffect(() => startVersionControl(), [])
  // Conexão com o GitHub: só lê o estado guardado no Main (sem rede).
  useEffect(() => void useGitHub.getState().loadStatus(), [])
  // Transferência de Arquivos: eventos do Main (progresso e estado das conexões) e perfis guardados, sem rede.
  useEffect(() => startTransferBridge(), [])

  const dialogs = (
    <>
      {dialog === 'snippets' && <SnippetsDialog />}
      {dialog === 'macros' && <MacrosDialog />}
      {dialog === 'account' && <AccountDialog />}
      {dialog === 'cloudOpen' && <CloudOpenDialog />}
      {dialog === 'cloudSave' && <CloudSaveDialog />}
      <CloudLimitAlert />
      <AccountNoticesDialog />
      {/* Renomear e cor da pasta: abertas pelo botão direito na barra lateral ou na janela "Abrir da nuvem". */}
      <SidebarDialogs />
      {dialog === 'shortcuts' && <ShortcutsDialog />}
      {dialog === 'about' && <AboutDialog />}
      {dialog === 'update' && <UpdateDialog />}
      {dialog === 'hash' && <HashDialog />}
      {dialog === 'compare' && <CompareDialog />}
      <DocToolDialogs />
      {dialog === 'preferences' && <PreferencesDialog />}
      {dialog === 'styles' && <StylesDialog />}
      {dialog === 'keymap' && <KeymapDialog />}
      {dialog === 'customizeBar' && <CustomizeBarDialog />}
      {dialog === 'languages' && <LanguagesDialog />}
      {dialog === 'fileAssoc' && <FileAssocDialog />}
      <ApiDialogs />
      <GitDialogs />
      <GitHubDialogs />
      <GitLabDialogs />
      <TransferDialogs />
      <RemoteDialogs />
    </>
  )

  // Tela inteira: só o documento atual, sem menus, barras, abas e painéis. A árvore é a mesma
  // (os elementos só são omitidos) para o editor não ser recriado nem perder o desfazer.
  return (
    <div className="relative flex h-full flex-col" {...(fullScreen ? { 'data-fullscreen': '' } : {})}>
      {!fullScreen && <MenuBar />}
      {!fullScreen && toolbarVisible && <TopBar />}
      <div className="flex min-h-0 flex-1">
      {/* Barra lateral oculta: uma faixa estreita com o botão de reexibir (o mesmo comando de Ctrl+Shift+B). */}
      {!sidebarVisible && !fullScreen && (
        <div className="flex w-7 shrink-0 flex-col items-center border-r border-border bg-chrome pt-2.5">
          <button
            type="button"
            aria-label={t('sidebar.show')}
            title={sidebarKeys ? `${t('sidebar.show')} (${sidebarKeys})` : t('sidebar.show')}
            onClick={() => useView.getState().toggle('sidebarVisible')}
            className="rounded p-0.5 text-zinc-600 hover:bg-zinc-200"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
      <Group orientation="horizontal" className="min-h-0 min-w-0 flex-1">
        {sidebarVisible && !fullScreen && (
          <>
            <Panel id="sidebar" defaultSize={240} minSize={160} maxSize="50%">
              <Sidebar />
            </Panel>
            <Separator className={`w-px ${separatorClass}`} />
          </>
        )}
        <Panel id="main" minSize={300}>
          <Group orientation="vertical" className="h-full">
            <Panel id="editor" minSize={120}>
              <div className="flex h-full flex-col">
                {!fullScreen && <TabBar />}
                <div className="min-h-0 flex-1">
                  <EditorPane />
                </div>
              </div>
            </Panel>
            {/* Terminais (Ferramentas → Abrir o terminal), logo abaixo do documento. */}
            {hasTerminals && !fullScreen && (
              <>
                <Separator className={`h-px ${separatorClass}`} />
                <Panel id="terminal" defaultSize={240} minSize={100}>
                  <TerminalPanel />
                </Panel>
              </>
            )}
            {/* Console SSH/Telnet (Ferramentas → Abrir o console SSH/Telnet). */}
            {remoteOpen && !fullScreen && (
              <>
                <Separator className={`h-px ${separatorClass}`} />
                <Panel id="remote-console-pane" defaultSize={260} minSize={100}>
                  <RemoteConsolePanel />
                </Panel>
              </>
            )}
            {bottomPanelVisible && !fullScreen && (
              <>
                <Separator className={`h-px ${separatorClass}`} />
                <Panel id="bottom" defaultSize={180} minSize={80}>
                  <BottomPanel />
                </Panel>
              </>
            )}
          </Group>
        </Panel>
        {/* Assistente de IA local (Ferramentas → Assistente de IA, Ctrl+Shift+I), à direita do documento. */}
        {assistantOpen && !fullScreen && (
          <>
            <Separator className={`w-px ${separatorClass}`} />
            <Panel id="assistant" defaultSize={360} minSize={260} maxSize="60%">
              <AssistantPanel />
            </Panel>
          </>
        )}
      </Group>
      </div>
      {!fullScreen && !statusBarHidden && <StatusBar />}
      {fullScreen && (
        <button
          type="button"
          onClick={cmd.toggleFullScreen}
          title={t('fullScreen.exit')}
          aria-label={t('fullScreen.exit')}
          className="absolute right-5 top-2 z-40 rounded border border-border bg-surface/80 p-1 text-zinc-600 opacity-40 shadow-sm transition-opacity hover:opacity-100 focus-visible:opacity-100"
        >
          <Minimize2 size={16} />
        </button>
      )}
      {dialogs}
    </div>
  )
}
