// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** IPC da associação de extensões (a lista é conferida contra a lista fechada antes de chegar ao serviço). */
import { assocSelectionSchema } from '@shared/fileAssociations'
import { FileAssocChannels as C } from '@shared/fileAssocChannels'
import { handle } from './secure'
import { apply, openDefaultApps, status } from '../fileAssoc/service'

export function registerFileAssocHandlers(): void {
  handle(C.status, () => status())
  handle(C.apply, (_e, raw: unknown) => apply(assocSelectionSchema.parse(raw)))
  handle(C.openDefaultApps, () => openDefaultApps())
}
