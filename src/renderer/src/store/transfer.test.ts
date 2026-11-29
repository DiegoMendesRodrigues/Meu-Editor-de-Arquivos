// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TransferResult, TransferTask } from '@shared/transfer'
import { isActiveTask, pathKey, transferErrorKey, useTransfer } from './transfer'
import { isSectionVisible } from './sidebarLayout'

const task = (id: string, status: TransferTask['status']): TransferTask => ({
  id,
  connectionId: 'c1',
  direction: 'upload',
  name: `${id}.txt`,
  localPath: `C:\\x\\${id}.txt`,
  remotePath: `/${id}.txt`,
  status,
  transferredBytes: 0,
  queuedAt: 0
})

const listDirectory = vi.fn()

beforeEach(() => {
  listDirectory.mockReset()
  vi.stubGlobal('window', { api: { transfer: { listDirectory } } })
  useTransfer.setState({ tasks: [], browsers: {}, statuses: {}, workCopies: {}, unpublished: {}, error: null, view: null, credentialsFor: null, credentialsRetry: null })
})

describe('estado da Transferência de Arquivos', () => {
  it('eventos de progresso atualizam a tarefa no lugar, sem duplicar', () => {
    const s = useTransfer.getState()
    s.applyEvent({ type: 'task-status', task: task('a', 'queued') })
    s.applyEvent({ type: 'task-progress', task: { ...task('a', 'transferring'), transferredBytes: 10 } })
    s.applyEvent({ type: 'task-completed', task: task('a', 'completed') })
    expect(useTransfer.getState().tasks.map((t) => t.status)).toEqual(['completed'])
    expect(isActiveTask(task('x', 'connecting'))).toBe(true)
    expect(isActiveTask(task('x', 'failed'))).toBe(false)
  })

  it('credenciais faltando abrem a janela da senha e repetem a operação ao confirmar', async () => {
    let calls = 0
    const op = async (): Promise<TransferResult<string>> => (++calls === 1 ? { ok: false, code: 'credentialsMissing' } : { ok: true, data: 'pronto' })
    expect(await useTransfer.getState().run('connect', op, { connectionId: 'c1' })).toBeNull()
    const state = useTransfer.getState()
    expect(state.view).toBe('credentials')
    expect(state.credentialsFor).toBe('c1')
    expect(await state.credentialsRetry!()).toBe('pronto')
  })

  it('erros viram só códigos conhecidos (cancelado não mostra erro)', async () => {
    await useTransfer.getState().run('x', async () => ({ ok: false, code: 'authFailed', detail: '530' }) as TransferResult<void>)
    expect(useTransfer.getState().error).toEqual({ code: 'authFailed', detail: '530' })
    useTransfer.getState().setError(null)
    await useTransfer.getState().run('x', async () => ({ ok: false, code: 'cancelled' }) as TransferResult<void>)
    expect(useTransfer.getState().error).toBeNull()
    expect(transferErrorKey('timeout')).toBe('transfer.err.timeout')
  })

  it('navegar: guarda a listagem e ignora a resposta de uma pasta que já não é a atual', async () => {
    let release!: () => void
    listDirectory.mockImplementationOnce(() => new Promise((r) => (release = () => r({ ok: true, data: { path: '/a', entries: [], truncated: false } }))))
    listDirectory.mockResolvedValueOnce({ ok: true, data: { path: '/b', entries: [{ name: 'x', path: '/b/x', type: 'file' }], truncated: false } })
    const first = useTransfer.getState().browse('c1', '/a')
    await useTransfer.getState().browse('c1', '/b')
    release()
    await first
    expect(useTransfer.getState().browsers['c1']).toMatchObject({ path: '/b', loading: false })
    expect(useTransfer.getState().browsers['c1']!.entries).toHaveLength(1)
  })

  it('cópias de trabalho não publicadas seguem o caminho sem diferenciar maiúsculas', () => {
    useTransfer.getState().markUnpublished('C:\\Work\\A.txt', true)
    expect(useTransfer.getState().unpublished[pathKey('c:/work/a.txt')]).toBe(true)
    useTransfer.getState().markUnpublished('c:/work/a.txt', false)
    expect(useTransfer.getState().unpublished).toEqual({})
  })

  it('a área da barra lateral só aparece depois de ligada e pode ser ocultada', () => {
    expect(isSectionVisible('transfer', { apiOn: false, cloudMode: false }, [])).toBe(false)
    expect(isSectionVisible('transfer', { apiOn: false, cloudMode: false, transferOn: true }, [])).toBe(true)
    expect(isSectionVisible('transfer', { apiOn: false, cloudMode: true, transferOn: true }, ['transfer'])).toBe(false)
  })
})
