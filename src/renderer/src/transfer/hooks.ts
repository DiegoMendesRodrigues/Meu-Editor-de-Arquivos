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

/** Depois de salvar: uma cópia de trabalho fica marcada como "não publicada" (o envio é sempre explícito). */
export function transferAfterSave(localPath: string | null): void {
  if (!localPath) return
  void workCopyFor(localPath).then((copy) => {
    if (!copy) return
    useTransfer.getState().markUnpublished(localPath, true)
    useNotice.getState().show(translate(useLocale.getState().locale, 'transfer.remoteEdit.savedLocally'))
  })
}
