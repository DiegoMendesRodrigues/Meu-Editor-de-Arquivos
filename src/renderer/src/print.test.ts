// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/editor/monacoSetup', () => ({ monaco: { editor: {} } }))

import { numberedLines, printPage } from './print'

describe('página impressa', () => {
  it('leva uma CSP sem rede nem scripts e escapa o título', () => {
    const html = printPage('<a>&"b".md', '<p>x</p>')
    expect(html).toContain(`content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"`)
    expect(html).toContain('<title>&lt;a&gt;&amp;&quot;b&quot;.md</title>')
    expect(html).not.toContain('<a>&"b"')
    expect(html).not.toMatch(/<script/i)
  })

  it('numera as páginas no rodapé ("2 / 5")', () => {
    expect(printPage('a.txt', '')).toMatch(/@bottom-center \{ content: counter\(page\) " \/ " counter\(pages\)/)
  })

  it('numera as linhas e mantém as linhas vazias', () => {
    const html = numberedLines(['<span>um</span>', '', '<span>três</span>'])
    expect(html.match(/class="line"/g)).toHaveLength(3)
    expect(html).toContain('<span class="n">1</span><span class="c"><span>um</span></span>')
    expect(html).toContain('<span class="n">2</span><span class="c"> </span>')
    expect(html).toContain('<span class="n">3</span>')
  })
})
