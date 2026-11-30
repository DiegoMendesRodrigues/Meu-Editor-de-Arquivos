// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { EventEmitter } from 'node:events'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { documentRelPath, documentUrl, mimeFor, previewCsp, resolveTarget } from './resolver'

vi.mock('electron', () => ({ protocol: {}, session: {} }))
vi.mock('electron-log/main', () => ({ default: { warn: () => {} } }))

import { authorizeFile, authorizeRoot } from '../ipc/access'
import { closeSession, handlePreviewRequest, isPreviewUrl, openSession, PreviewError, resetPreviewSessions, sessionIssues, updateSession } from './service'

const SID = '0f8fad5b-d9cb-469f-a165-70867728950e'

describe('resolvedor do protocolo do preview', () => {
  const root = join(tmpdir(), 'raiz-preview')

  it('o documento fica no caminho relativo à raiz (os relativos resolvem dentro dela)', () => {
    expect(documentRelPath(root, join(root, 'site', 'index.html'))).toBe('site/index.html')
    expect(documentRelPath(null, null)).toBe('index.html')
    expect(documentRelPath(join(root, 'outra'), join(root, 'pagina.html'))).toBe('pagina.html')
    expect(documentUrl(SID, 'site/a b.html', 3)).toBe(`mea-preview://${SID}/site/a%20b.html?r=3`)
  })

  it('aceita recursos da lista dentro da raiz', () => {
    const t = resolveTarget(`mea-preview://${SID}/css/estilo.css`, SID, 'index.html', root)
    expect(t).toEqual({ kind: 'file', path: join(root, 'css', 'estilo.css'), relPath: 'css/estilo.css' })
    expect(resolveTarget(`mea-preview://${SID}/index.html?r=9`, SID, 'index.html', root)).toEqual({ kind: 'document' })
  })

  it('recusa subir acima da raiz, nomes ocultos, fluxos alternativos e separadores codificados', () => {
    // O URL já normaliza ../ no topo; os codificados e os ocultos são recusados.
    expect(resolveTarget(`mea-preview://${SID}/../../etc/passwd.txt`, SID, 'index.html', root)).toMatchObject({ kind: 'file', relPath: 'etc/passwd.txt' })
    expect(resolveTarget(`mea-preview://${SID}/%2e%2e/x.css`, SID, 'index.html', root)).toMatchObject({ kind: 'file', relPath: 'x.css' })
    for (const bad of ['a%2f..%2f..%2fx.css', '.git/config', '.env', 'a/.ssh/id.txt', 'c:%5cwin.css', 'x.css%00.png', 'a%5c..%5cb.css', 'arq.txt:fluxo']) {
      expect(resolveTarget(`mea-preview://${SID}/${bad}`, SID, 'index.html', root).kind, bad).toBe('denied')
    }
  })

  it('recusa outra sessão, outro esquema, tipo desconhecido e recurso sem raiz', () => {
    expect(resolveTarget(`mea-preview://outra/x.css`, SID, 'index.html', root)).toMatchObject({ reason: 'unknownSession' })
    expect(resolveTarget(`file:///etc/passwd`, SID, 'index.html', root)).toMatchObject({ reason: 'badUrl' })
    expect(resolveTarget(`mea-preview://${SID}/programa.exe`, SID, 'index.html', root)).toMatchObject({ reason: 'type' })
    expect(resolveTarget(`mea-preview://${SID}/x.css`, SID, 'index.html', null)).toMatchObject({ reason: 'noRoot' })
    expect(mimeFor('a.SVG')).toBe('image/svg+xml')
    expect(mimeFor('a.bat')).toBeNull()
  })

  it('CSP: sem scripts no modo seguro, sem rede de dados nunca, remoto só quando permitido', () => {
    const safe = previewCsp('safe', false)
    expect(safe).toContain("script-src 'none'")
    expect(safe).toContain("connect-src 'none'")
    expect(safe).not.toContain('https:')
    const interactive = previewCsp('interactive', true)
    expect(interactive).toContain("script-src mea-preview: 'unsafe-inline'")
    expect(interactive).not.toContain('unsafe-eval')
    expect(interactive).toContain("connect-src 'none'")
    expect(interactive).toMatch(/img-src [^;]*https:/)
    expect(interactive).not.toMatch(/script-src [^;]*https:/)
  })
})

/** webContents falso: só o que a sessão usa. */
const owner = (): never => Object.assign(new EventEmitter(), {}) as never

describe('sessões e protocolo do preview', () => {
  let dir: string
  let doc: string
  beforeEach(() => {
    resetPreviewSessions()
    dir = mkdtempSync(join(tmpdir(), 'mea-preview-'))
    mkdirSync(join(dir, 'site', 'css'), { recursive: true })
    writeFileSync(join(dir, 'site', 'css', 'a.css'), 'body{color:red}')
    writeFileSync(join(dir, 'site', 'app.js'), 'document.title="x"')
    writeFileSync(join(dir, 'fora.css'), 'body{color:blue}')
    doc = join(dir, 'site', 'index.html')
    writeFileSync(doc, '<p>disco</p>')
  })

  it('arquivo solto: a raiz é a pasta do arquivo; recursos fora dela são recusados', async () => {
    authorizeFile(doc)
    const wc = owner()
    const s = await openSession(wc, doc)
    expect(s.rootLabel?.toLowerCase()).toBe(join(dir, 'site').toLowerCase())
    const up = updateSession(wc, { sessionId: s.sessionId, revision: 1, html: '<p>memória</p>', mode: 'safe', allowRemote: false })
    expect(up.applied).toBe(true)
    expect(isPreviewUrl(up.url)).toBe(true)

    const page = await handlePreviewRequest(new Request(up.url))
    expect(await page.text()).toBe('<p>memória</p>')
    expect(page.headers.get('content-security-policy')).toContain("script-src 'none'")
    expect(page.headers.get('x-content-type-options')).toBe('nosniff')

    const css = await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/css/a.css`))
    expect(css.status).toBe(200)
    expect(css.headers.get('content-type')).toContain('text/css')
    // Scripts só no modo interativo.
    expect((await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/app.js`))).status).toBe(403)
    expect((await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/nao-existe.png`))).status).toBe(404)
    expect(sessionIssues(wc, s.sessionId)).toEqual({ missing: ['nao-existe.png'], blocked: ['app.js'] })

    updateSession(wc, { sessionId: s.sessionId, revision: 2, html: '<p>2</p>', mode: 'interactive', allowRemote: false })
    expect((await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/app.js`))).status).toBe(200)
  })

  it('pasta aberta: a raiz é a pasta, e ../ a partir do documento continua dentro dela', async () => {
    authorizeRoot(dir)
    const wc = owner()
    const s = await openSession(wc, doc)
    const up = updateSession(wc, { sessionId: s.sessionId, revision: 1, html: 'x', mode: 'safe', allowRemote: false })
    expect(up.url).toContain('/site/index.html?r=1')
    const fora = await handlePreviewRequest(new Request(new URL('../fora.css', up.url).href))
    expect(fora.status).toBe(200)
  })

  it('link simbólico dentro da raiz apontando para fora é recusado', async () => {
    const outside = mkdtempSync(join(tmpdir(), 'mea-fora-'))
    writeFileSync(join(outside, 'segredo.txt'), 'segredo')
    try {
      symlinkSync(outside, join(dir, 'site', 'atalho'), 'junction')
    } catch {
      return // sem permissão para criar links neste sistema
    }
    authorizeFile(doc)
    const wc = owner()
    const s = await openSession(wc, doc)
    updateSession(wc, { sessionId: s.sessionId, revision: 1, html: 'x', mode: 'safe', allowRemote: false })
    expect((await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/atalho/segredo.txt`))).status).toBe(403)
  })

  it('arquivo não autorizado, revisão antiga, outra janela e sessão fechada', async () => {
    const wc = owner()
    await expect(openSession(wc, join(dir, 'fora.css'))).rejects.toBeInstanceOf(PreviewError)
    const s = await openSession(wc, null)
    expect(s.rootLabel).toBeNull()
    updateSession(wc, { sessionId: s.sessionId, revision: 5, html: 'novo', mode: 'safe', allowRemote: false })
    expect(updateSession(wc, { sessionId: s.sessionId, revision: 4, html: 'velho', mode: 'safe', allowRemote: false }).applied).toBe(false)
    expect(await (await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/index.html`))).text()).toBe('novo')
    // Sem caminho: nenhum recurso local.
    expect((await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/a.css`))).status).toBe(404)
    expect(() => updateSession(owner(), { sessionId: s.sessionId, revision: 9, html: 'x', mode: 'safe', allowRemote: false })).toThrow(PreviewError)
    closeSession(wc, s.sessionId)
    expect((await handlePreviewRequest(new Request(`mea-preview://${s.sessionId}/index.html`))).status).toBe(404)
    expect(isPreviewUrl(`mea-preview://${s.sessionId}/index.html`)).toBe(false)
  })

  it('a janela recarregada ou fechada encerra as sessões dela', async () => {
    const wc = owner() as unknown as EventEmitter
    const s = await openSession(wc as never, null)
    wc.emit('did-start-navigation', { isMainFrame: true, isSameDocument: false })
    expect(isPreviewUrl(`mea-preview://${s.sessionId}/`)).toBe(false)
  })
})
