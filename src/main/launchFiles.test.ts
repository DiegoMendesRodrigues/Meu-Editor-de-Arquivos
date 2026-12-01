// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ app: {}, ipcMain: { handle: vi.fn() } }))
vi.mock('electron-log/main', () => ({ default: { warn: vi.fn(), info: vi.fn() } }))
vi.mock('./i18n', () => ({ tm: (k: string) => k }))

const { argvCandidates } = await import('./launchFiles')

describe('argvCandidates', () => {
  it('pula o executável (e o script sem pacote) e as opções', () => {
    expect(argvCandidates(['C:\\app.exe', '--flag', 'C:\\docs\\a.md', '-x'], false)).toEqual(['C:\\docs\\a.md'])
    expect(argvCandidates(['electron', 'out/main/index.js', '--user-data-dir=x', 'b.txt'], true)).toEqual(['b.txt'])
    expect(argvCandidates(['app', 'a\0b', ''], false)).toEqual([])
  })
})
