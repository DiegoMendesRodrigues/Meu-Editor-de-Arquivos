// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Regra do controle de versão: nada de consulta periódica nem de processo Git residente. O estado do
 * repositório só é atualizado depois das operações, ao trocar de pasta, ao salvar ou pelo botão.
 * (As janelas do GitHub Actions e de instaladores usam setTimeout só enquanto estão abertas e há execução
 * em andamento; o Device Flow, só enquanto o código está na tela.)
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '..', '..', '..')
const DIRS = ['renderer/src/git', 'renderer/src/github', 'main/git', 'main/providers', 'main/providers/github']
const EXTRA = ['renderer/src/store/versionControl.ts', 'renderer/src/store/github.ts', 'main/ipc/git.ts', 'main/ipc/github.ts']

const sources = (): { file: string; text: string }[] => {
  const files = DIRS.flatMap((d) =>
    readdirSync(join(ROOT, d))
      .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'))
      .map((f) => `${d}/${f}`)
  )
  return [...files, ...EXTRA].map((file) => ({ file, text: readFileSync(join(ROOT, file), 'utf8') }))
}

describe('controle de versão sem consulta periódica', () => {
  it('nenhum setInterval nem processo Git em segundo plano', () => {
    for (const { file, text } of sources()) {
      expect(text, file).not.toMatch(/\bsetInterval\s*\(/)
      expect(text, file).not.toMatch(/\bspawn\s*\(/) // o Git roda com execFile, que termina sozinho
      expect(text, file).not.toMatch(/\bfs\.watch|chokidar/)
    }
  })

  it('o Git nunca roda por um shell', () => {
    const run = readFileSync(join(ROOT, 'main/git/run.ts'), 'utf8')
    expect(run).toMatch(/execFile\(/)
    expect(run).not.toMatch(/shell:\s*true/)
    expect(run).not.toMatch(/\bexec\(/)
  })
})
