// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Liga as sessões do Main às telas do console. A saída que chega antes de a tela existir fica guardada e é
 * entregue quando ela se conecta. Cada bloco só é confirmado ao Main (`ack`) depois que o xterm o desenhou:
 * assim o Main pausa o servidor quando a tela não acompanha (contrapressão).
 */
import { useRemote } from './store'

type Writer = (data: string, done: () => void) => void

const writers = new Map<string, Writer>()
const pending = new Map<string, { data: string; bytes: number }[]>()
let started = false

const ack = (sessionId: string, bytes: number): void => void window.api.remote.ack(sessionId, bytes).catch(() => {})

export function startRemoteBus(): void {
  if (started) return
  started = true
  window.api.remote.onEvent((event) => {
    if (event.type === 'state') {
      useRemote.getState().upsertSession(event.session)
      return
    }
    const write = writers.get(event.sessionId)
    if (write) write(event.data, () => ack(event.sessionId, event.bytes))
    else pending.set(event.sessionId, [...(pending.get(event.sessionId) ?? []), { data: event.data, bytes: event.bytes }])
  })
}

/** A tela passa a receber a saída; devolve a função que a desliga. */
export function connectView(sessionId: string, write: Writer): () => void {
  writers.set(sessionId, write)
  for (const chunk of pending.get(sessionId) ?? []) write(chunk.data, () => ack(sessionId, chunk.bytes))
  pending.delete(sessionId)
  return () => {
    if (writers.get(sessionId) === write) writers.delete(sessionId)
  }
}

export function forgetView(sessionId: string): void {
  writers.delete(sessionId)
  pending.delete(sessionId)
}
