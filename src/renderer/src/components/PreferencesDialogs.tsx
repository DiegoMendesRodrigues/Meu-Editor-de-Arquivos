// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Janelas do menu Preferências: "Preferências" (idioma, barra de status, ícones, diretório padrão,
 * arquivos recentes e autocompletar) e "Configurações de estilos" (cores e fonte do editor, cores das abas).
 * Cada mudança vale na hora e fica gravada pelo Main (`userData/preferences.json`).
 */
import { useEffect, useId, useState } from 'react'
import { Check } from 'lucide-react'
import { applyLocale, sortedLocales, useLocale, useT } from '@/i18n'
import { useDialogs } from '@/store/dialogs'
import { usePrefs } from '@/store/prefs'
import { useView, DEFAULT_FONT_SIZE } from '@/store/view'
import { useWorkspace } from '@/store/workspace'
import { editorFontFamily, readableOn } from '@/applyStyles'
import type { MessageKey } from '@shared/i18n'
import {
  DEFAULT_PREFS,
  DIALOG_DIR_MODES,
  ICON_COLORS,
  ICON_COLOR_IDS,
  RECENT_MAX_LIMIT,
  STYLE_COLORS,
  STYLE_FONT_SIZE_MAX,
  STYLE_FONT_SIZE_MIN,
  type DialogDirMode,
  type IconColor
} from '@shared/prefs'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from './Modal'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded border border-border px-3 pb-3 pt-1">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</legend>
      {children}
    </fieldset>
  )
}

const ICON_COLOR_KEYS: Record<IconColor, MessageKey> = {
  default: 'prefs.iconColor.default',
  yellow: 'prefs.iconColor.yellow',
  blue: 'prefs.iconColor.blue',
  orange: 'prefs.iconColor.orange',
  purple: 'prefs.iconColor.purple',
  olive: 'prefs.iconColor.olive',
  green: 'prefs.iconColor.green',
  red: 'prefs.iconColor.red'
}

const DIR_KEYS: Record<DialogDirMode, MessageKey> = {
  document: 'prefs.dir.document',
  remember: 'prefs.dir.remember',
  custom: 'prefs.dir.custom'
}

export function PreferencesDialog() {
  const t = useT()
  const close = useDialogs((s) => s.close)
  const prefs = usePrefs((s) => s.prefs)
  const update = usePrefs((s) => s.update)
  const locale = useLocale((s) => s.locale)
  useLocale((s) => s.packs) // lista de idiomas com os pacotes instalados
  const ids = { locale: useId(), recent: useId(), debounce: useId() }

  const setRecentMax = async (recentMax: number): Promise<void> => {
    await update({ recentMax })
    await useWorkspace.getState().refreshRecent()
  }

  const pickDir = async (): Promise<void> => {
    const dir = await window.api.prefsPickDir()
    if (dir) await update({ dialogDir: 'custom', customDir: dir })
  }

  return (
    <Modal title={t('prefs.title')} onClose={close}>
      <div className="flex flex-col gap-3 text-sm">
        <Section title={t('prefs.language')}>
          <label htmlFor={ids.locale} className="mb-1 block">
            {t('prefs.language.label')}
          </label>
          <select id={ids.locale} value={locale} onChange={(e) => applyLocale(e.target.value)} className={`${fieldClass} max-w-xs`}>
            {sortedLocales().map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </Section>

        <Section title={t('prefs.statusBar')}>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.statusBarHidden} onChange={(e) => void update({ statusBarHidden: e.target.checked })} />
            {t('prefs.statusBar.hide')}
          </label>
        </Section>

        <Section title={t('bar.style')}>
          <div role="radiogroup" aria-label={t('bar.style')} className="flex flex-wrap gap-x-4 gap-y-1.5">
            {(['ribbon', 'simple'] as const).map((style) => (
              <label key={style} className="flex items-center gap-1.5">
                <input type="radio" name="top-bar-style" checked={prefs.topBarStyle === style} onChange={() => void update({ topBarStyle: style })} />
                {t(style === 'ribbon' ? 'menu.view.topBarRibbon' : 'menu.view.topBarSimple')}
              </label>
            ))}
          </div>
        </Section>

        <Section title={t('prefs.iconColor')}>
          <div role="radiogroup" aria-label={t('prefs.iconColor')} className="flex flex-wrap gap-x-4 gap-y-1.5">
            {ICON_COLOR_IDS.map((id) => (
              <label key={id} className="flex items-center gap-1.5">
                <input type="radio" name="icon-color" checked={prefs.iconColor === id} onChange={() => void update({ iconColor: id })} />
                <span className="inline-block h-3.5 w-3.5 rounded-sm border border-border" style={{ backgroundColor: ICON_COLORS[id] ?? '#3f3f46' }} />
                {t(ICON_COLOR_KEYS[id])}
              </label>
            ))}
          </div>
        </Section>

        <Section title={t('prefs.dir')}>
          <div role="radiogroup" aria-label={t('prefs.dir')} className="flex flex-col gap-1.5">
            {DIALOG_DIR_MODES.map((mode) => (
              <label key={mode} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="dialog-dir"
                  checked={prefs.dialogDir === mode}
                  onChange={() => (mode === 'custom' && !prefs.customDir ? void pickDir() : void update({ dialogDir: mode }))}
                />
                {t(DIR_KEYS[mode])}
              </label>
            ))}
            <div className="ml-6 flex items-center gap-2">
              <span className={`min-w-0 flex-1 truncate rounded border border-border bg-zinc-50 px-2 py-1 font-mono text-xs ${prefs.dialogDir === 'custom' ? '' : 'opacity-60'}`} title={prefs.customDir}>
                {prefs.customDir || t('prefs.dir.none')}
              </span>
              <button type="button" className={buttonClass} onClick={() => void pickDir()}>
                {t('prefs.dir.choose')}
              </button>
            </div>
          </div>
        </Section>

        <Section title={t('prefs.recent')}>
          <label htmlFor={ids.recent} className="flex items-center gap-2">
            {t('prefs.recent.max')}
            <select id={ids.recent} value={prefs.recentMax} onChange={(e) => void setRecentMax(Number(e.target.value))} className={`${fieldClass} w-20`}>
              {Array.from({ length: RECENT_MAX_LIMIT + 1 }, (_, n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </Section>

        <Section title={t('prefs.autocomplete')}>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.autocomplete} onChange={(e) => void update({ autocomplete: e.target.checked })} />
            {t('prefs.autocomplete.enable')}
          </label>
        </Section>

        <Section title={t('prefs.htmlPreview')}>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.htmlPreviewAuto} onChange={(e) => void update({ htmlPreviewAuto: e.target.checked })} />
            {t('prefs.htmlPreview.auto')}
          </label>
          <label htmlFor={ids.debounce} className="mt-1.5 flex items-center gap-2">
            {t('prefs.htmlPreview.debounce')}
            <select id={ids.debounce} value={prefs.htmlPreviewDebounceMs} onChange={(e) => void update({ htmlPreviewDebounceMs: Number(e.target.value) })} className={`${fieldClass} w-24`}>
              {[300, 500, 700, 1000, 1500, 2000].map((ms) => (
                <option key={ms} value={ms}>
                  {ms}
                </option>
              ))}
            </select>
          </label>
        </Section>

        <div className="flex justify-end">
          <button type="button" className={primaryButtonClass} onClick={close}>
            {t('common.close')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/** Paleta de 48 cores mais a opção "Padrão" (cor do tema). */
function Palette({ label, value, onChange }: { label: string; value: string | null; onChange: (color: string | null) => void }) {
  const t = useT()
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <span className="font-medium">{label}</span>
        <button
          type="button"
          aria-pressed={value === null}
          onClick={() => onChange(null)}
          className={`rounded border px-2 py-0.5 text-xs ${value === null ? 'border-accent bg-blue-50 text-accent' : 'border-border hover:bg-zinc-100'}`}
        >
          {t('styles.default')}
        </button>
      </div>
      <div role="radiogroup" aria-label={label} className="grid w-max grid-cols-12 gap-1">
        {STYLE_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={value === color}
            aria-label={color}
            title={color}
            onClick={() => onChange(color)}
            className={`flex h-5 w-5 items-center justify-center rounded-sm border ${value === color ? 'border-accent ring-2 ring-accent' : 'border-zinc-300'}`}
            style={{ backgroundColor: color }}
          >
            {value === color && <Check size={12} color={readableOn(color)} />}
          </button>
        ))}
      </div>
    </div>
  )
}

export function StylesDialog() {
  const t = useT()
  const close = useDialogs((s) => s.close)
  const prefs = usePrefs((s) => s.prefs)
  const update = usePrefs((s) => s.update)
  const fontSize = useView((s) => s.fontSize)
  const [fonts, setFonts] = useState<string[] | null>(null)
  const ids = { font: useId(), size: useId() }

  useEffect(() => {
    let current = true
    window.api
      .listFonts()
      .then((list) => current && setFonts(list))
      .catch(() => current && setFonts([]))
    return () => {
      current = false
    }
  }, [])

  const sizes = Array.from({ length: STYLE_FONT_SIZE_MAX - STYLE_FONT_SIZE_MIN + 1 }, (_, i) => STYLE_FONT_SIZE_MIN + i)
  if (!sizes.includes(fontSize)) sizes.push(fontSize)
  const fontList = fonts ?? []
  const showFont = prefs.editorFontFamily && !fontList.includes(prefs.editorFontFamily)

  const reset = (): void => {
    void update({
      editorForeground: DEFAULT_PREFS.editorForeground,
      editorBackground: DEFAULT_PREFS.editorBackground,
      editorFontFamily: DEFAULT_PREFS.editorFontFamily,
      tabColor: DEFAULT_PREFS.tabColor,
      tabActiveColor: DEFAULT_PREFS.tabActiveColor
    })
    useView.getState().setAll({ fontSize: DEFAULT_FONT_SIZE })
  }

  return (
    <Modal title={t('styles.title')} onClose={close}>
      <div className="flex flex-col gap-3 text-sm">
        <Section title={t('styles.editor')}>
          <div className="flex flex-wrap gap-6">
            <Palette label={t('styles.foreground')} value={prefs.editorForeground} onChange={(editorForeground) => void update({ editorForeground })} />
            <Palette label={t('styles.background')} value={prefs.editorBackground} onChange={(editorBackground) => void update({ editorBackground })} />
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-4">
            <label htmlFor={ids.font} className="flex flex-col gap-1">
              <span className="font-medium">{t('styles.font')}</span>
              <select
                id={ids.font}
                value={prefs.editorFontFamily ?? ''}
                disabled={fonts === null}
                onChange={(e) => void update({ editorFontFamily: e.target.value || null })}
                className={`${fieldClass} w-64`}
              >
                <option value="">{fonts === null ? t('styles.fontLoading') : t('styles.default')}</option>
                {showFont && <option value={prefs.editorFontFamily!}>{prefs.editorFontFamily}</option>}
                {fontList.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={ids.size} className="flex flex-col gap-1">
              <span className="font-medium">{t('styles.fontSize')}</span>
              <select id={ids.size} value={fontSize} onChange={(e) => useView.getState().setAll({ fontSize: Number(e.target.value) })} className={`${fieldClass} w-20`}>
                {sizes.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div
            aria-label={t('styles.sample')}
            className="mt-3 rounded border border-border px-3 py-2"
            style={{
              fontFamily: editorFontFamily(prefs.editorFontFamily),
              fontSize,
              color: prefs.editorForeground ?? undefined,
              backgroundColor: prefs.editorBackground ?? undefined
            }}
          >
            {t('styles.sample')}
          </div>
        </Section>

        <Section title={t('styles.tabs')}>
          <div className="flex flex-wrap gap-6">
            <Palette label={t('styles.tab')} value={prefs.tabColor} onChange={(tabColor) => void update({ tabColor })} />
            <Palette label={t('styles.tabActive')} value={prefs.tabActiveColor} onChange={(tabActiveColor) => void update({ tabActiveColor })} />
          </div>
        </Section>

        <div className="flex justify-between">
          <button type="button" className={buttonClass} onClick={reset}>
            {t('styles.reset')}
          </button>
          <button type="button" className={primaryButtonClass} onClick={close}>
            {t('common.close')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
