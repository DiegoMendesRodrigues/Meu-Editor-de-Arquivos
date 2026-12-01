// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Pedido da linha de comando (já conferido e autorizado pelo Main): abre a pasta no Explorador (-openFolder),
 * os arquivos, posiciona o cursor (-n, -c, -p) e, com -quickPrint, imprime e encerra o aplicativo.
 */
import { offsetToLineColumn, type LaunchRequest } from '@shared/cliArgs'
import { useDocuments } from '@/store/documents'
import { useWorkspace } from '@/store/workspace'
import { getActiveEditor } from '@/editor/editorRef'
import { openPath, printDocument, requestQuit } from '@/commands'

export async function handleLaunch(req: LaunchRequest): Promise<void> {
  if (req.folder) useWorkspace.getState().setFolder(req.folder)
  for (const path of req.paths) await openPath(path)
  const path = req.paths[req.paths.length - 1]
  // O Main pode devolver o caminho real (link, nome curto do Windows): sem o mesmo texto, vale a aba ativa,
  // que é a do último arquivo aberto.
  const state = useDocuments.getState()
  const doc = path ? (state.documents.find((d) => d.path === path) ?? state.documents.find((d) => d.id === state.activeId && !!d.path)) : undefined
  if (!doc) return
  useDocuments.getState().setActive(doc.id)
  if (req.line !== undefined || req.column !== undefined || req.position !== undefined) {
    // Linha/coluna têm preferência; só a posição: convertida pelo texto do documento.
    const fromOffset = req.line === undefined && req.position !== undefined && !doc.large ? offsetToLineColumn(doc.content, req.position) : null
    await revealWhenShown(doc.id, fromOffset?.line ?? req.line ?? 1, fromOffset?.column ?? req.column ?? 1)
  }
  if (req.quickPrint) {
    await printDocument()
    await requestQuit()
  }
}

/** Espera o Monaco exibir o documento (na abertura ele monta depois) e posiciona o cursor; desiste em 5 s. */
async function revealWhenShown(docId: string, lineNumber: number, column: number): Promise<void> {
  for (let i = 0; i < 100; i++) {
    const ed = getActiveEditor()
    if (ed && ed.getModel()?.uri.path.startsWith(`/${docId}/`)) {
      // Na montagem o editor ainda restaura o estado da vista e pode voltar o cursor ao início: reaplica até ficar.
      let stable = 0
      for (let k = 0; k < 40 && stable < 3; k++) {
        const pos = ed.getPosition()
        if (pos?.lineNumber === lineNumber && pos.column === column) stable++
        else {
          stable = 0
          ed.setPosition({ lineNumber, column })
          ed.revealPositionInCenter({ lineNumber, column })
          ed.focus()
        }
        await new Promise((r) => setTimeout(r, 100))
      }
      return
    }
    await new Promise((r) => setTimeout(r, 50))
  }
}
