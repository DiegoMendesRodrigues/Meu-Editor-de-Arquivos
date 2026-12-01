// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Argumentos da linha de comando: -n/-c posicionam o cursor no arquivo, -p converte a posição em linha e
 * coluna, -openFolder abre a pasta no Explorador e -alwaysOnTop deixa a janela sempre no topo.
 */
import { expect, test } from './fixtures'

test.describe('-n e -c', () => {
  test.use({ appArgs: ['-n2', '-c4', '-desconhecido', '-nabc', '{workspace}/notas.txt'] })
  test('abre o arquivo com o cursor na linha e coluna pedidas', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /notas\.txt/ })).toBeVisible()
    await expect(page.getByRole('contentinfo')).toContainText('Ln 2, Col 4')
  })
})

test.describe('-p', () => {
  test.use({ appArgs: ['-p20', '{workspace}/notas.txt'] })
  test('converte a posição em caracteres em linha e coluna', async ({ page }) => {
    // "primeira laranja\n" tem 17 caracteres: a posição 20 é a 4ª coluna da linha 2.
    await expect(page.getByRole('contentinfo')).toContainText('Ln 2, Col 4')
  })
})

test.describe('-openFolder', () => {
  test.use({ appArgs: ['-openFolder', '{workspace}/notas.txt'] })
  test('abre a pasta do arquivo no Explorador, sem abrir o arquivo', async ({ page, workspace }) => {
    const name = workspace.dir.split(/[\\/]/).pop()!
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible()
    await expect(page.getByText('leia-me.md').first()).toBeVisible()
    await expect(page.getByRole('tab', { name: /notas\.txt/ })).toHaveCount(0)
  })
})

test.describe('-alwaysOnTop', () => {
  test.use({ appArgs: ['-alwaysOnTop'] })
  test('a janela fica sempre no topo', async ({ app, page }) => {
    await expect(page.getByRole('tab').first()).toBeVisible()
    expect(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.isAlwaysOnTop())).toBe(true)
  })
})
