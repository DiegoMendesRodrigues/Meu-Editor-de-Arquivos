// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** IPC dos pacotes de idioma: listar, instalar e desinstalar (a rede e o disco ficam em ../languages/service). */
import { app } from 'electron'
import { z } from 'zod'
import { detectLocale } from '@shared/i18n'
import { PACK_CODE } from '@shared/languagePack'
import { LanguageChannels as C } from '@shared/languageChannels'
import { handle } from './secure'
import { currentLocale, setMainLocale } from '../i18n'
import { refreshManual } from '../manual'
import { availablePacks, installedPacks, installPack, uninstallPack } from '../languages/service'

const codeSchema = z.string().regex(PACK_CODE)

export function registerLanguageHandlers(): void {
  handle(C.installed, () => installedPacks())
  handle(C.available, () => availablePacks())
  handle(C.install, (_e, raw: unknown) => installPack(codeSchema.parse(raw)))
  handle(C.uninstall, async (_e, raw: unknown) => {
    const code = codeSchema.parse(raw)
    await uninstallPack(code)
    // O idioma em uso saiu: volta para o do sistema (ou inglês). O Renderer faz o mesmo e confirma por setLocale.
    if (currentLocale() === code) {
      setMainLocale(detectLocale([app.getLocale()]))
      refreshManual()
    }
  })
}
