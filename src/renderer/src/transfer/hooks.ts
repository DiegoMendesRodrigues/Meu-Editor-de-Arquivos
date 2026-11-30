// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Ganchos leves da edição remota usados fora do módulo (salvar, documento ativo). Sem rede. */
import { translate } from '@shared/i18n'
import { useLocale } from '@/i18n'
import { useNotice } from '@/store/notice'
import { pathKey, useTransfer } from '@/store/transfer'

/** Cópia de trabalho conhecida para o caminho (consulta o Main uma vez, para documentos restaurados da sessão). */
export async function workCopyFor(localPath: string | null | undefined): Promise<import('@shared/transfer').TransferWorkCopy | null> {
  if (!localPath) return null
  const known = useTransfer.getState().workCopies[pathKey(localPath)]
  if (known) return known
  const res = await window.api.transfer.workCopyInfo(localPath)
  if (res.ok && res.data) {
    useTransfer.getState().rememberWorkCopy(res.data)
    return res.data
  }
  return null
}

/**
 * Depois de salvar: uma cópia de trabalho fica marcada como "não publicada". Se a conexão tiver "enviar ao salvar"
 * (as abertas pelo console SSH, por exemplo), o envio começa em seguida, com a mesma verificação de conflito.
 */
export function transferAfterSave(localPath: string | null): void {
  if (!localPath) return
  void workCopyFor(localPath).then(async (copy) => {
    if (!copy) return
    const store = useTransfer.getState()
    store.markUnpublished(localPath, true)
    if (!store.connections.length) await store.load().catch(() => {})
    const profile = useTransfer.getState().connections.find((c) => c.id === copy.connectionId)
    if (profile?.publishOnSave) {
      const { publishSaved } = await import('./actions')
      await publishSaved(localPath)
      return
    }
    useNotice.getState().show(translate(useLocale.getState().locale, 'transfer.remoteEdit.savedLocally'))
  })
}
