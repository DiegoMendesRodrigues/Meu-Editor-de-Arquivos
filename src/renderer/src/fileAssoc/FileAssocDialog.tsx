// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências → "Associar com as seguintes extensões": uma caixa por extensão (marcada com o estado atual),
 * em grupos; "Aplicar" pede ao Main para configurar o sistema operacional (lista conferida lá).
 */
import { useEffect, useState } from 'react'
import { ASSOC_GROUPS, ASSOC_EXTENSIONS, type FileAssocStatus } from '@shared/fileAssociations'
import { useT } from '@/i18n'
import { useDialogs } from '@/store/dialogs'
import { useNotice } from '@/store/notice'
import { Modal, buttonClass, primaryButtonClass } from '@/components/Modal'

const ipcMessage = (err: unknown): string => (err instanceof Error ? err.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') : String(err))

export function FileAssocDialog() {
  const t = useT()
  const close = useDialogs((s) => s.close)
  const [status, setStatus] = useState<FileAssocStatus | null>(null)
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.api.fileAssoc.status().then(
      (s) => {
        setStatus(s)
        setChecked(new Set(s.associated))
      },
      (err: unknown) => setError(ipcMessage(err))
    )
  }, [])

  const editable = status?.mode === 'registry' || status?.mode === 'xdg'

  const toggle = (ext: string, on: boolean): void =>
    setChecked((prev) => {
      const next = new Set(prev)
      if (on) next.add(ext)
      else next.delete(ext)
      return next
    })

  const apply = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const result = await window.api.fileAssoc.apply(ASSOC_EXTENSIONS.filter((ext) => checked.has(ext)))
      setStatus(result)
      useNotice.getState().show(t('fileAssoc.applied'))
      close()
    } catch (err) {
      setError(ipcMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const note =
    status?.mode === 'registry' ? t('fileAssoc.windowsNote') : status?.mode === 'store' ? t('fileAssoc.storeNote') : status?.mode === 'xdg' ? t('fileAssoc.linuxNote') : status ? t('fileAssoc.err.unsupported') : null

  return (
    <Modal title={t('fileAssoc.title')} description={t('fileAssoc.description')} onClose={close}>
      <div className="flex flex-col gap-3 text-sm" data-testid="file-assoc">
        {error ? (
          <p role="alert" className="rounded border border-red-300 bg-red-50 px-3 py-2 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </p>
        ) : null}
        {status === null && !error ? <p className="text-zinc-500">{t('fileAssoc.loading')}</p> : null}
        {status ? (
          <>
            {ASSOC_GROUPS.map((group) => (
              <fieldset key={group.id} className="rounded border border-border px-3 pb-2 pt-1">
                <legend className="px-1 text-xs font-semibold">{t(`fileAssoc.group.${group.id}`)}</legend>
                <div className="grid grid-cols-4 gap-x-3 gap-y-1 sm:grid-cols-6">
                  {group.extensions.map((ext) => (
                    <label key={ext} className="flex items-center gap-1.5 font-mono text-xs">
                      <input type="checkbox" checked={checked.has(ext)} disabled={!editable || busy} onChange={(e) => toggle(ext, e.target.checked)} />
                      .{ext}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            {note ? <p className="text-xs text-zinc-500">{note}</p> : null}
          </>
        ) : null}
        <div className="flex items-center justify-end gap-2 pt-1">
          {status?.mode === 'registry' || status?.mode === 'store' ? (
            <button type="button" className={`${buttonClass} mr-auto`} onClick={() => void window.api.fileAssoc.openDefaultApps()}>
              {t('fileAssoc.openDefaultApps')}
            </button>
          ) : null}
          <button type="button" className={buttonClass} onClick={close}>
            {t('common.cancel')}
          </button>
          <button type="button" className={primaryButtonClass} disabled={!editable || busy} onClick={() => void apply()}>
            {t('fileAssoc.apply')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
