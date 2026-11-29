// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Percurso da pasta aberta, usado nas threads de busca e de análise da pasta (símbolos e problemas). */
import { open, readdir } from 'node:fs/promises'
import { join } from 'node:path'

/** Pastas que quase nunca interessam numa busca (dependências, controle de versão, builds). */
export const IGNORED_DIRS = new Set(['node_modules', '.git', '.svn', '.hg', 'out', 'dist', 'build', '.next', '.cache', '__pycache__'])

export const toPosix = (p: string): string => p.split('\\').join('/')

/** Arquivos com byte NUL no início são tratados como binários. */
export async function looksBinary(path: string): Promise<boolean> {
  const fh = await open(path, 'r')
  try {
    const buf = Buffer.alloc(8192)
    const { bytesRead } = await fh.read(buf, 0, buf.length, 0)
    return buf.subarray(0, bytesRead).includes(0)
  } finally {
    await fh.close()
  }
}

/** Percorre a pasta (sem seguir links simbólicos, para evitar laços e saídas da pasta). */
export async function* walk(root: string): AsyncGenerator<string> {
  const stack = [root]
  while (stack.length > 0) {
    const dir = stack.pop()!
    let dirents
    try {
      dirents = await readdir(dir, { withFileTypes: true })
    } catch {
      continue // sem permissão ou pasta removida durante a busca
    }
    dirents.sort((a, b) => a.name.localeCompare(b.name))
    const subdirs: string[] = []
    for (const d of dirents) {
      if (d.isDirectory()) {
        if (!IGNORED_DIRS.has(d.name)) subdirs.push(join(dir, d.name))
      } else if (d.isFile()) {
        yield join(dir, d.name)
      }
    }
    stack.push(...subdirs.reverse())
  }
}
