// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'
import { renameWithRetry } from './fsRetry'

const fail = (code: string): Error => Object.assign(new Error(code), { code })
const noSleep = async (): Promise<void> => {}

describe('renameWithRetry', () => {
  it('no Windows, tenta de novo enquanto o arquivo está ocupado', async () => {
    const rename = vi.fn<(a: string, b: string) => Promise<void>>().mockRejectedValueOnce(fail('EPERM')).mockRejectedValueOnce(fail('EBUSY')).mockResolvedValue(undefined)
    await renameWithRetry('a.tmp', 'a', { platform: 'win32', rename, sleep: noSleep })
    expect(rename).toHaveBeenCalledTimes(3)
  })

  it('desiste depois das tentativas e devolve o erro', async () => {
    const rename = vi.fn<(a: string, b: string) => Promise<void>>().mockRejectedValue(fail('EACCES'))
    await expect(renameWithRetry('a.tmp', 'a', { platform: 'win32', rename, sleep: noSleep })).rejects.toThrow('EACCES')
    expect(rename).toHaveBeenCalledTimes(9)
  })

  it('outros erros, e qualquer erro fora do Windows, voltam na hora', async () => {
    const enoent = vi.fn<(a: string, b: string) => Promise<void>>().mockRejectedValue(fail('ENOENT'))
    await expect(renameWithRetry('a.tmp', 'a', { platform: 'win32', rename: enoent, sleep: noSleep })).rejects.toThrow('ENOENT')
    expect(enoent).toHaveBeenCalledTimes(1)
    const linux = vi.fn<(a: string, b: string) => Promise<void>>().mockRejectedValue(fail('EPERM'))
    await expect(renameWithRetry('a.tmp', 'a', { platform: 'linux', rename: linux, sleep: noSleep })).rejects.toThrow('EPERM')
    expect(linux).toHaveBeenCalledTimes(1)
  })
})
