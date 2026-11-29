// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Chama a thread de ferramentas: uma thread nova por operação, encerrada ao responder ou no tempo limite.
 * Assim uma operação demorada (ou travada) nunca afeta a seguinte.
 */
import ToolsWorker from './toolsWorker?worker'
import type { ToolRequest, ToolResponse } from './toolsProtocol'

/** Tempo máximo padrão de uma operação. */
export const TOOL_TIMEOUT_MS = 30_000

export function runTool(req: ToolRequest, timeoutMs = TOOL_TIMEOUT_MS): Promise<ToolResponse> {
  return new Promise((resolve) => {
    const worker = new ToolsWorker()
    const finish = (res: ToolResponse): void => {
      clearTimeout(timer)
      worker.terminate()
      resolve(res)
    }
    const timer = setTimeout(() => finish({ ok: false, error: { kind: 'timeout' } }), timeoutMs)
    worker.onmessage = (e: MessageEvent<ToolResponse>) => finish(e.data)
    worker.onerror = (e: ErrorEvent) => {
      e.preventDefault()
      finish({ ok: false, error: { kind: 'failed', detail: e.message } })
    }
    worker.postMessage(req)
  })
}
