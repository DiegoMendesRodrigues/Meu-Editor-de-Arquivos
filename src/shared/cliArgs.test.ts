// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it } from 'vitest'
import { cliForwardSchema, offsetToLineColumn, parseCliArgs } from './cliArgs'

describe('parseCliArgs', () => {
  it('lê as opções e o caminho depois do executável', () => {
    const cli = parseCliArgs(['C:\\app.exe', '-multiInst', '-n12', '-c5', '-p40', '-alwaysOnTop', '-quickPrint', '-openFolder', '-help', 'C:\\docs\\a.md'], false)
    expect(cli).toEqual({ help: true, multiInst: true, alwaysOnTop: true, quickPrint: true, openFolder: true, line: 12, column: 5, position: 40, paths: ['C:\\docs\\a.md'] })
  })

  it('sem pacote, pula também o script; ignora as opções do Electron/Chromium', () => {
    const cli = parseCliArgs(['electron', 'out/main/index.js', '--user-data-dir=x', '--lang=pt-BR', '--', '-N3', 'b.txt'], true)
    expect(cli.paths).toEqual(['b.txt'])
    expect(cli.line).toBe(3)
  })

  it('ignora números inválidos e opções desconhecidas', () => {
    const cli = parseCliArgs(['app', '-n0', '-nabc', '-c-1', '-p1.5', '-n', '-x', '-zoom9', '-c99999999999', 'a.txt'], false)
    expect(cli).toEqual({ help: false, multiInst: false, alwaysOnTop: false, quickPrint: false, openFolder: false, paths: ['a.txt'] })
    expect(parseCliArgs(['app', '-p0'], false).position).toBe(0)
  })

  it('descarta argumentos vazios ou com NUL', () => {
    expect(parseCliArgs(['app', '', 'a\0b'], false).paths).toEqual([])
  })

  it('o que a segunda instância manda é conferido', () => {
    const cli = parseCliArgs(['app', '-n2', 'x.txt'], false)
    expect(cliForwardSchema.parse({ cwd: 'C:\\', cli })).toEqual({ cwd: 'C:\\', cli })
    expect(() => cliForwardSchema.parse({ cwd: 'C:\\', cli: { ...cli, line: -1 } })).toThrow()
  })
})

describe('offsetToLineColumn', () => {
  it('converte a posição (base 0) em linha e coluna (base 1)', () => {
    expect(offsetToLineColumn('abc\ndef', 0)).toEqual({ line: 1, column: 1 })
    expect(offsetToLineColumn('abc\ndef', 5)).toEqual({ line: 2, column: 2 })
    expect(offsetToLineColumn('abc\ndef', 999)).toEqual({ line: 2, column: 4 })
  })
})
