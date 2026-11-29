// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Barra superior: faixa de opções (padrão) ou barra simples, conforme Exibir → Barra superior. */
import { usePrefs } from '@/store/prefs'
import { useBarContext } from './context'
import { Ribbon } from './Ribbon'
import { SimpleBar } from './SimpleBar'

export function TopBar() {
  const style = usePrefs((s) => s.prefs.topBarStyle)
  const ctx = useBarContext()
  return style === 'simple' ? <SimpleBar ctx={ctx} /> : <Ribbon ctx={ctx} />
}
