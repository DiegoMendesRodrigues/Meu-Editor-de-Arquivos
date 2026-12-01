// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it } from 'vitest'
import {
  ASSOC_EXTENSIONS,
  ASSOC_GROUPS,
  LINUX_DESKTOP_ID,
  WIN_PROGID,
  assocSelectionSchema,
  buildDesktopFile,
  buildMimePackage,
  buildRegFile,
  desktopExecArg,
  editorExtensions,
  mimeTypesFor,
  ownMimeType,
  parseSupportedTypes,
  stripMimeapps,
  winOpenCommand
} from './fileAssociations'

describe('lista e grupos', () => {
  it('os cinco grupos cobrem exatamente as extensões do editor, sem repetição', () => {
    expect(ASSOC_GROUPS.map((g) => g.id)).toEqual(['data', 'markup', 'programming', 'scripts', 'web'])
    expect(new Set(ASSOC_EXTENSIONS).size).toBe(ASSOC_EXTENSIONS.length)
    expect([...ASSOC_EXTENSIONS].sort()).toEqual(editorExtensions().sort())
    expect(ASSOC_GROUPS.find((g) => g.id === 'data')!.extensions).toContain('apireq')
    expect(ASSOC_GROUPS.find((g) => g.id === 'markup')!.extensions).toContain('md')
  })

  it('a seleção só aceita extensões da lista fechada e volta na ordem da lista', () => {
    expect(assocSelectionSchema.parse(['txt', 'md', 'md'])).toEqual(['md', 'txt'])
    expect(() => assocSelectionSchema.parse(['exe'])).toThrow()
    expect(() => assocSelectionSchema.parse(['..\\md'])).toThrow()
    expect(() => assocSelectionSchema.parse('md')).toThrow()
  })
})

describe('Windows', () => {
  const target = { exe: 'C:\\Program Files\\Meu Editor\\Meu Editor de Arquivos.exe', name: 'Meu Editor de Arquivos' }

  it('monta o comando de abrir com aspas e recusa caminhos com aspas', () => {
    expect(winOpenCommand(target)).toBe('"C:\\Program Files\\Meu Editor\\Meu Editor de Arquivos.exe" "%1"')
    expect(winOpenCommand({ ...target, args: ['E:\\app'] })).toBe('"C:\\Program Files\\Meu Editor\\Meu Editor de Arquivos.exe" "E:\\app" "%1"')
    expect(() => winOpenCommand({ ...target, exe: 'C:\\a"b.exe' })).toThrow()
  })

  it('o .reg grava ProgID, OpenWithProgids e SupportedTypes das marcadas e remove as demais', () => {
    const reg = buildRegFile(target, ['md', 'json'])
    expect(reg.startsWith('Windows Registry Editor Version 5.00\r\n')).toBe(true)
    expect(reg).toContain(
      `[HKEY_CURRENT_USER\\Software\\Classes\\${WIN_PROGID}\\shell\\open\\command]\r\n@="\\"C:\\\\Program Files\\\\Meu Editor\\\\Meu Editor de Arquivos.exe\\" \\"%1\\""`
    )
    expect(reg).toContain(`[HKEY_CURRENT_USER\\Software\\Classes\\.md\\OpenWithProgids]\r\n"${WIN_PROGID}"=hex(0):`)
    expect(reg).toContain(`[HKEY_CURRENT_USER\\Software\\Classes\\.txt\\OpenWithProgids]\r\n"${WIN_PROGID}"=-`)
    expect(reg).toContain('[HKEY_CURRENT_USER\\Software\\Classes\\Applications\\Meu Editor de Arquivos.exe\\SupportedTypes]')
    expect(reg).toContain('".json"=""')
    expect(reg).toContain('".txt"=-')
    // Nunca toca no UserChoice nem fora de HKCU\Software\Classes.
    expect(reg).not.toMatch(/UserChoice|HKEY_LOCAL_MACHINE/)
  })

  it('sem nenhuma marcada, apaga o ProgID e a chave Applications', () => {
    const reg = buildRegFile(target, [])
    expect(reg).toContain(`[-HKEY_CURRENT_USER\\Software\\Classes\\${WIN_PROGID}]`)
    expect(reg).toContain('[-HKEY_CURRENT_USER\\Software\\Classes\\Applications\\Meu Editor de Arquivos.exe]')
    expect(reg).not.toContain('hex(0):')
  })

  it('lê as extensões de SupportedTypes na saída do reg query', () => {
    const out = '\r\nHKEY_CURRENT_USER\\Software\\Classes\\Applications\\x.exe\\SupportedTypes\r\n    .json    REG_SZ    \r\n    .MD    REG_SZ    \r\n    .exe    REG_SZ    \r\n'
    expect(parseSupportedTypes(out)).toEqual(['md', 'json'])
  })
})

describe('Linux', () => {
  it('escapa o Exec do .desktop pela especificação', () => {
    expect(desktopExecArg('/opt/Meu Editor/meu-editor')).toBe('"/opt/Meu Editor/meu-editor"')
    expect(desktopExecArg('/a/$b"c%')).toBe('"/a/\\\\$b\\\\"c%%"')
    expect(() => desktopExecArg('/a\nb')).toThrow()
  })

  it('o .desktop declara os tipos MIME das marcadas e fica fora do menu', () => {
    const file = buildDesktopFile({ exe: '/opt/meu/editor', name: 'Meu Editor de Arquivos' }, ['md', 'apireq'])
    expect(file).toContain('Exec="/opt/meu/editor" %F')
    expect(file).toContain('NoDisplay=true')
    expect(file).toContain(`MimeType=text/markdown;text/x-markdown;${ownMimeType('apireq')};`)
  })

  it('tipos próprios só para as extensões sem tipo conhecido', () => {
    expect(buildMimePackage(['md', 'txt'])).toBeNull()
    const pkg = buildMimePackage(['md', 'apireq', 'hlsl'])!
    expect(pkg).toContain(`<mime-type type="${ownMimeType('apireq')}">`)
    expect(pkg).toContain('<glob pattern="*.hlsl"/>')
    expect(pkg).not.toContain('*.md')
    expect(mimeTypesFor(['yaml', 'yml'])).toEqual(['application/yaml', 'application/x-yaml'])
  })

  it('tira o aplicativo do mimeapps.list só nos tipos indicados', () => {
    const text = ['[Default Applications]', `text/markdown=${LINUX_DESKTOP_ID};`, `text/plain=gedit.desktop;${LINUX_DESKTOP_ID};`, `text/html=${LINUX_DESKTOP_ID};`, '[Other]', `text/markdown=${LINUX_DESKTOP_ID};`].join('\n')
    expect(stripMimeapps(text, LINUX_DESKTOP_ID, ['text/markdown', 'text/plain'])).toBe(
      ['[Default Applications]', 'text/plain=gedit.desktop;', `text/html=${LINUX_DESKTOP_ID};`, '[Other]', `text/markdown=${LINUX_DESKTOP_ID};`].join('\n')
    )
  })
})
