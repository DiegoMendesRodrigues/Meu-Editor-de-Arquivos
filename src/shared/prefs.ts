// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências do usuário (Preferências → Preferências, Configurações de estilos e Mapeador de atalhos do teclado).
 * O Main guarda em `userData/preferences.json` e confere com este esquema ao ler e ao gravar.
 */
import { z } from 'zod'

/** Cores dos ícones da barra de ferramentas (Preferências → Coloração dos ícones). */
export const ICON_COLORS = {
  default: null,
  yellow: '#ca8a04',
  blue: '#2563eb',
  orange: '#ea580c',
  purple: '#7c3aed',
  olive: '#6b7f1a',
  green: '#16a34a',
  red: '#dc2626'
} as const
export type IconColor = keyof typeof ICON_COLORS
export const ICON_COLOR_IDS = Object.keys(ICON_COLORS) as IconColor[]

/** Pasta que os diálogos de abrir e salvar mostram primeiro. */
export const DIALOG_DIR_MODES = ['document', 'remember', 'custom'] as const
export type DialogDirMode = (typeof DIALOG_DIR_MODES)[number]

export const RECENT_MAX_LIMIT = 20
export const STYLE_FONT_SIZE_MIN = 8
export const STYLE_FONT_SIZE_MAX = 28

/** As 48 cores mais usadas (8 colunas × 6 linhas), com preto e branco na primeira linha. */
export const STYLE_COLORS: readonly string[] = [
  '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#d9d9d9', '#efefef', '#ffffff',
  '#980000', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#4a86e8', '#9900ff',
  '#e6b8af', '#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#c9daf8', '#d9d2e9',
  '#dd7e6b', '#ea9999', '#f9cb9c', '#ffe599', '#b6d7a8', '#a2c4c9', '#a4c2f4', '#b4a7d6',
  '#a61c00', '#cc0000', '#e69138', '#f1c232', '#6aa84f', '#45818e', '#3c78d8', '#674ea7',
  '#5b0f00', '#660000', '#783f04', '#7f6000', '#274e13', '#0c343d', '#1c4587', '#20124d'
]

const color = z.string().regex(/^#[0-9a-f]{6}$/i).nullable()

/** Nome de fonte do sistema: só letras, números, espaço e - _ . & (vai para o CSS entre aspas). */
export const fontFamilySchema = z.string().trim().min(1).max(120).regex(/^[\p{L}\p{N} ._&-]+$/u)

/** Atalho normalizado, como "Ctrl+Shift+K" ou "F2". */
export const keyComboSchema = z.string().min(1).max(64).regex(/^(Ctrl\+)?(Alt\+)?(Shift\+)?([^+\s]{1,24}|Num\+)$/)

export const TOP_BAR_STYLES = ['ribbon', 'simple'] as const
export type TopBarStyle = (typeof TOP_BAR_STYLES)[number]

export const prefsSchema = z.object({
  statusBarHidden: z.boolean().default(false),
  iconColor: z.enum(ICON_COLOR_IDS as [IconColor, ...IconColor[]]).default('default'),
  dialogDir: z.enum(DIALOG_DIR_MODES).default('document'),
  /** Pasta escolhida em "Definido pelo usuário" (só serve de ponto de partida dos diálogos). */
  customDir: z.string().max(4096).default(''),
  recentMax: z.number().int().min(0).max(RECENT_MAX_LIMIT).default(15),
  autocomplete: z.boolean().default(true),
  editorForeground: color.default(null),
  editorBackground: color.default(null),
  editorFontFamily: fontFamilySchema.nullable().default(null),
  tabColor: color.default(null),
  tabActiveColor: color.default(null),
  /** Atalhos alterados pelo usuário: id do comando → teclas (lista vazia = sem atalho). */
  keybindings: z
    .record(z.string().regex(/^[a-zA-Z0-9.]{1,64}$/), z.array(keyComboSchema).max(4))
    .refine((r) => Object.keys(r).length <= 500)
    .default({}),
  /** Barra superior: faixa de opções (padrão) ou barra simples de ícones. */
  topBarStyle: z.enum(TOP_BAR_STYLES).default('ribbon').catch('ribbon'),
  /** Faixa de opções recolhida (só a linha de abas; Ctrl+F1 ou duplo clique na aba). */
  ribbonCollapsed: z.boolean().default(false).catch(false),
  /** Exibir HTML: atualizar a visualização sozinha depois de uma pausa na digitação. */
  htmlPreviewAuto: z.boolean().default(true).catch(true),
  /** Exibir HTML: pausa (ms) antes da atualização automática. */
  htmlPreviewDebounceMs: z.number().int().min(300).max(2000).default(500).catch(500),
  /** Barra simples personalizada: tipo de documento → ids das ações ('|' = separador). Só o que difere do padrão. */
  simpleBarCustom: z
    .record(z.string().regex(/^[a-z]{1,16}$/), z.array(z.string().regex(/^[a-zA-Z0-9.|]{1,64}$/)).max(80))
    .refine((r) => Object.keys(r).length <= 32)
    .default({})
    .catch({})
})

export type Prefs = z.infer<typeof prefsSchema>
export const DEFAULT_PREFS: Prefs = prefsSchema.parse({})
