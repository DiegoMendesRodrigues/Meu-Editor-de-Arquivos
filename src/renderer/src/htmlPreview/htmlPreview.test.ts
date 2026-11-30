// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { beforeEach, describe, expect, it } from 'vitest'
import { isHtmlPreviewable } from './availability'
import { hasRemoteResources } from './remoteRefs'
import { refreshHtmlPreview, toggleHtmlInteractive, toggleHtmlPreview, toggleHtmlSplit, HTML_PREVIEW_COMMANDS } from './commands'
import { splitToggled, toggledView, useHtmlPreview } from './store'

describe('disponibilidade do Exibir HTML', () => {
  it('só HTML (pela linguagem; extensão como reserva) e nunca arquivo grande', () => {
    expect(isHtmlPreviewable({ language: 'html', name: 'a.html' })).toBe(true)
    expect(isHtmlPreviewable({ language: 'html', name: 'a.htm' })).toBe(true)
    expect(isHtmlPreviewable({ language: 'plaintext', name: 'pagina.HTM' })).toBe(true)
    expect(isHtmlPreviewable({ language: 'markdown', name: 'a.md' })).toBe(false)
    expect(isHtmlPreviewable({ language: 'razor', name: 'a.cshtml' })).toBe(false)
    expect(isHtmlPreviewable({ language: 'html', name: 'a.html', large: { size: 1, mtimeMs: 1 } })).toBe(false)
    expect(isHtmlPreviewable(null)).toBe(false)
  })
})

describe('comandos e estado do preview', () => {
  const st = useHtmlPreview.getState
  beforeEach(() => useHtmlPreview.setState({ activeHtmlDoc: null, docs: {}, status: {}, refreshTick: {} }))

  it('alternâncias puras', () => {
    expect(toggledView('off')).toBe('split')
    expect(toggledView('preview')).toBe('off')
    expect(splitToggled('split')).toBe('preview')
    expect(splitToggled('preview')).toBe('split')
    expect(splitToggled('off')).toBe('off')
  })

  it('sem HTML ativo os comandos não fazem nada e não capturam a tecla', () => {
    toggleHtmlPreview()
    expect(st().docs).toEqual({})
    expect(HTML_PREVIEW_COMMANDS.every((c) => !c.when || !c.when())).toBe(true)
  })

  it('abre dividido, atualiza, alterna modo e volta ao seguro ao fechar', () => {
    st().setActiveHtmlDoc('d1')
    toggleHtmlPreview()
    expect(st().docs.d1).toMatchObject({ view: 'split', mode: 'safe', allowRemote: false })
    refreshHtmlPreview()
    expect(st().refreshTick.d1).toBe(1)
    toggleHtmlSplit()
    expect(st().docs.d1!.view).toBe('preview')
    toggleHtmlInteractive()
    st().setAllowRemote('d1', true)
    expect(st().docs.d1).toMatchObject({ mode: 'interactive', allowRemote: true })
    toggleHtmlPreview()
    expect(st().docs.d1).toMatchObject({ view: 'off', mode: 'safe', allowRemote: false })
  })

  it('documentos fechados são esquecidos', () => {
    st().setView('a', 'split')
    st().setView('b', 'split')
    st().retain(new Set(['b']))
    expect(Object.keys(st().docs)).toEqual(['b'])
  })
})

describe('recursos remotos no HTML', () => {
  it('detecta o que carrega da internet, não links comuns', () => {
    expect(hasRemoteResources('<img src="https://x.com/a.png">')).toBe(true)
    expect(hasRemoteResources('<link rel="stylesheet" href="//cdn.x/a.css">')).toBe(true)
    expect(hasRemoteResources('<style>body{background:url(https://x/a.png)}</style>')).toBe(true)
    expect(hasRemoteResources('<style>@import "https://x/a.css";</style>')).toBe(true)
    expect(hasRemoteResources('<a href="https://x.com">site</a>')).toBe(false)
    expect(hasRemoteResources('<img src="img/a.png">')).toBe(false)
  })
})
