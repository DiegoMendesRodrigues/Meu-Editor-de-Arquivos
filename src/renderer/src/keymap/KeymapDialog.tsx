// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências → Mapeador de atalhos do teclado: todos os comandos que podem ter atalho, com o atual.
 * Clicar no atalho grava as próximas teclas; se já forem de outro comando, o usuário decide se substitui.
 */
import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, X } from 'lucide-react'
import { useT } from '@/i18n'
import { useDialogs } from '@/store/dialogs'
import { usePrefs } from '@/store/prefs'
import { Modal, buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { suspendShortcuts } from './dispatch'
import { assignCombo, commandsUsing, withKeys, type Overrides } from './edit'
import { comboFromEvent, displayCombo, needsModifier } from './keys'
import { effectiveKeys, KEY_COMMANDS, type KeyCommand } from './registry'

interface Pending {
  id: string
  combo: string
  conflicts: KeyCommand[]
}

export function KeymapDialog() {
  const t = useT()
  const close = useDialogs((s) => s.close)
  const overrides = usePrefs((s) => s.prefs.keybindings)
  const update = usePrefs((s) => s.update)
  const [query, setQuery] = useState('')
  const [recording, setRecording] = useState<string | null>(null)
  const [pending, setPending] = useState<Pending | null>(null)
  const [warning, setWarning] = useState<string | null>(null)

  const save = (keybindings: Overrides): void => void update({ keybindings })

  // Enquanto grava, as teclas não disparam comandos (nem fecham a janela).
  useEffect(() => {
    if (!recording) return
    suspendShortcuts(true)
    const onKeyDown = (e: KeyboardEvent): void => {
      e.preventDefault()
      e.stopPropagation()
      const combo = comboFromEvent(e)
      if (!combo) return
      if (combo === 'Esc') return setRecording(null)
      if (needsModifier(combo)) return setWarning(t('keymap.needsModifier', { keys: displayCombo(combo) }))
      setRecording(null)
      setWarning(null)
      const conflicts = commandsUsing(combo, overrides).filter((c) => c.id !== recording)
      if (conflicts.length > 0) setPending({ id: recording, combo, conflicts })
      else save(assignCombo(overrides, recording, combo))
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      suspendShortcuts(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording, overrides])

  const groups = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const result: { title: string; commands: { command: KeyCommand; label: string; keys: string[] }[] }[] = []
    for (const command of KEY_COMMANDS) {
      const label = command.label(t)
      const keys = effectiveKeys(command, overrides).map(displayCombo)
      if (q && !label.toLocaleLowerCase().includes(q) && !keys.some((k) => k.toLocaleLowerCase().includes(q))) continue
      const title = t(command.group)
      let group = result.find((g) => g.title === title)
      if (!group) result.push((group = { title, commands: [] }))
      group.commands.push({ command, label, keys })
    }
    return result
  }, [query, overrides, t])

  const startRecording = (id: string): void => {
    setPending(null)
    setWarning(null)
    setRecording(id)
  }

  return (
    <Modal title={t('keymap.title')} description={t('keymap.description')} onClose={recording ? () => setRecording(null) : close}>
      <div className="flex min-h-0 flex-col gap-3 text-sm">
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('keymap.search')}
          aria-label={t('keymap.search')}
          className={fieldClass}
        />

        {warning && (
          <p role="alert" className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
            {warning}
          </p>
        )}
        {pending && (
          <div role="alert" className="flex flex-wrap items-center gap-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
            <span className="flex-1">
              {t('keymap.conflict', { keys: displayCombo(pending.combo), commands: pending.conflicts.map((c) => c.label(t)).join(', ') })}
            </span>
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => {
                save(assignCombo(overrides, pending.id, pending.combo))
                setPending(null)
              }}
            >
              {t('keymap.replace')}
            </button>
            <button type="button" className={buttonClass} onClick={() => setPending(null)}>
              {t('common.cancel')}
            </button>
          </div>
        )}

        <div className="max-h-[50vh] overflow-auto rounded border border-border">
          {groups.length === 0 && <p className="px-3 py-4 text-center text-zinc-500">{t('keymap.empty')}</p>}
          {groups.map((group) => (
            <section key={group.title}>
              <h3 className="sticky top-0 border-b border-border bg-zinc-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-zinc-600">{group.title}</h3>
              <ul>
                {group.commands.map(({ command, label, keys }) => {
                  const changed = command.id in overrides
                  const isRecording = recording === command.id
                  return (
                    <li key={command.id} data-command={command.id} className="flex items-center gap-2 border-b border-border px-3 py-1 last:border-b-0 hover:bg-zinc-50">
                      <span className="min-w-0 flex-1 truncate" title={label}>
                        {label}
                        {changed && <span className="ml-2 text-xs text-accent">{t('keymap.changed')}</span>}
                      </span>
                      <button
                        type="button"
                        onClick={() => startRecording(command.id)}
                        aria-label={`${label}: ${isRecording ? t('keymap.recording') : keys.join(', ') || t('keymap.none')}`}
                        className={`w-56 shrink-0 rounded border px-2 py-0.5 text-left text-xs ${
                          isRecording ? 'border-accent bg-blue-50 text-accent' : keys.length ? 'border-border font-mono hover:border-accent' : 'border-dashed border-zinc-300 text-zinc-400 hover:border-accent hover:text-accent'
                        }`}
                      >
                        {isRecording ? t('keymap.recording') : keys.join(', ') || t('keymap.none')}
                      </button>
                      <button
                        type="button"
                        title={t('keymap.clear')}
                        aria-label={`${t('keymap.clear')}: ${label}`}
                        disabled={keys.length === 0}
                        onClick={() => save(withKeys(overrides, command.id, []))}
                        className="rounded p-0.5 text-zinc-500 hover:bg-zinc-200 disabled:invisible"
                      >
                        <X size={14} />
                      </button>
                      <button
                        type="button"
                        title={t('keymap.reset')}
                        aria-label={`${t('keymap.reset')}: ${label}`}
                        disabled={!changed}
                        onClick={() => {
                          const next = { ...overrides }
                          delete next[command.id]
                          save(next)
                        }}
                        className="rounded p-0.5 text-zinc-500 hover:bg-zinc-200 disabled:invisible"
                      >
                        <RotateCcw size={14} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>

        <div className="flex justify-between">
          <button type="button" className={buttonClass} disabled={Object.keys(overrides).length === 0} onClick={() => save({})}>
            {t('keymap.resetAll')}
          </button>
          <button type="button" className={primaryButtonClass} onClick={close}>
            {t('common.close')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
