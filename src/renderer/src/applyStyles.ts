// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Aplica as Configurações de estilos e a coloração dos ícones (Preferências):
 * variáveis CSS na raiz do documento (barra de ferramentas, abas e editor formatado do Markdown)
 * e os temas do Monaco com a cor da fonte e do fundo escolhidas.
 */
import { useEffect } from 'react'
import { defineEditorThemes, monaco } from '@/editor/monacoSetup'
import { usePrefs } from '@/store/prefs'
import { ICON_COLORS } from '@shared/prefs'

/** Fonte do editor de código: a escolhida primeiro, depois as monoespaçadas de sempre. */
export const CODE_FONTS = "'Cascadia Code', 'Consolas', 'DejaVu Sans Mono', 'Ubuntu Mono', monospace"
export const editorFontFamily = (family: string | null): string => (family ? `'${family}', ${CODE_FONTS}` : CODE_FONTS)

/** Preto ou branco, o que ler melhor sobre a cor de fundo. */
export function readableOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#18181b' : '#ffffff'
}

const setVar = (root: HTMLElement, name: string, value: string | null): void => {
  if (value) {
    root.style.setProperty(`--mea-${name}`, value)
    root.dataset[name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = ''
  } else {
    root.style.removeProperty(`--mea-${name}`)
    delete root.dataset[name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())]
  }
}

export function useApplyStyles(): void {
  const prefs = usePrefs((s) => s.prefs)
  useEffect(() => {
    const root = document.documentElement
    setVar(root, 'icon-color', ICON_COLORS[prefs.iconColor])
    setVar(root, 'editor-fg', prefs.editorForeground)
    setVar(root, 'editor-bg', prefs.editorBackground)
    setVar(root, 'editor-font', prefs.editorFontFamily ? `'${prefs.editorFontFamily}', sans-serif` : null)
    defineEditorThemes(prefs.editorForeground, prefs.editorBackground)
    // defineTheme não redesenha o tema em uso: reaplica o atual.
    monaco.editor.setTheme(root.classList.contains('dark') ? 'meu-escuro' : 'meu-claro')
  }, [prefs.iconColor, prefs.editorForeground, prefs.editorBackground, prefs.editorFontFamily])
}
