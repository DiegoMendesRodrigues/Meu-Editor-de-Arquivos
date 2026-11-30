// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências → Idioma do Meu Editor de Arquivos → "Instalar um novo idioma...": lista os pacotes instalados
 * (usar, desinstalar) e os publicados no site (instalar, atualizar). O Main baixa, confere e grava; aqui só
 * chegam os textos já validados. Desinstalar o idioma em uso volta para o do sistema (ou inglês).
 */
import { useCallback, useEffect, useState } from 'react'
import { detectLocale } from '@shared/i18n'
import { compareVersions, type AvailablePack } from '@shared/languagePack'
import { addPack, applyLocale, removePack, useLocale, useT } from '@/i18n'
import { useDialogs } from '@/store/dialogs'
import { useNotice } from '@/store/notice'
import { Modal, buttonClass, primaryButtonClass } from '@/components/Modal'

const ipcMessage = (err: unknown): string => (err instanceof Error ? err.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') : String(err))

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function LanguagesDialog() {
  const t = useT()
  const close = useDialogs((s) => s.close)
  const locale = useLocale((s) => s.locale)
  const installed = useLocale((s) => s.packs)
  const [available, setAvailable] = useState<AvailablePack[] | null>(null)
  const [listError, setListError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setAvailable(null)
    setListError(null)
    window.api.languages.available().then(setAvailable, (err: unknown) => setListError(ipcMessage(err)))
  }, [])

  useEffect(load, [load])

  const install = async (pack: AvailablePack): Promise<void> => {
    setBusy(pack.code)
    setError(null)
    try {
      const loaded = await window.api.languages.install(pack.code)
      addPack(loaded)
      applyLocale(loaded.code)
      useNotice.getState().show(t('languages.installedNotice', { name: loaded.name }))
      setAvailable((list) => list?.map((p) => (p.code === loaded.code ? { ...p, installedVersion: loaded.version } : p)) ?? list)
    } catch (err) {
      setError(ipcMessage(err))
    } finally {
      setBusy(null)
    }
  }

  const uninstall = async (code: string, name: string): Promise<void> => {
    if (!window.confirm(t('languages.confirmUninstall', { name }))) return
    setBusy(code)
    setError(null)
    try {
      await window.api.languages.uninstall(code)
      // O idioma em uso saiu: o do sistema operacional, se for um dos embutidos; senão, inglês.
      if (useLocale.getState().locale === code) applyLocale(detectLocale([navigator.language]))
      removePack(code)
      useNotice.getState().show(t('languages.uninstalledNotice', { name }))
      setAvailable((list) => list?.map((p) => (p.code === code ? { ...p, installedVersion: null } : p)) ?? list)
    } catch (err) {
      setError(ipcMessage(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Modal title={t('languages.title')} description={t('languages.description')} onClose={close}>
      <div className="flex flex-col gap-4 text-sm">
        {error ? (
          <p role="alert" className="rounded border border-red-300 bg-red-50 px-3 py-2 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </p>
        ) : null}

        <section aria-labelledby="languages-installed">
          <h3 id="languages-installed" className="mb-2 font-semibold">
            {t('languages.installed')}
          </h3>
          {installed.length === 0 ? (
            <p className="text-zinc-500">{t('languages.noneInstalled')}</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {installed.map((pack) => (
                <li key={pack.code} data-testid="language-installed" className="flex items-center gap-2 rounded border border-border px-3 py-2">
                  <span className="flex-1">
                    <span className="font-medium">{pack.name}</span> <span className="text-zinc-500">({pack.code})</span>
                  </span>
                  {locale === pack.code ? (
                    <span className="text-xs text-zinc-500">{t('languages.inUse')}</span>
                  ) : (
                    <button type="button" className={buttonClass} disabled={busy !== null} onClick={() => applyLocale(pack.code)}>
                      {t('languages.use')}
                    </button>
                  )}
                  <button type="button" className={buttonClass} disabled={busy !== null} onClick={() => void uninstall(pack.code, pack.name)}>
                    {t('languages.uninstall')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="languages-available" aria-busy={available === null && !listError}>
          <h3 id="languages-available" className="mb-2 font-semibold">
            {t('languages.available')}
          </h3>
          {listError ? (
            <div className="flex items-center gap-2">
              <p role="alert" className="flex-1 text-red-700 dark:text-red-300">
                {listError}
              </p>
              <button type="button" className={buttonClass} onClick={load}>
                {t('languages.retry')}
              </button>
            </div>
          ) : available === null ? (
            <p className="text-zinc-500">{t('languages.loading')}</p>
          ) : available.length === 0 ? (
            <p className="text-zinc-500">{t('languages.noneAvailable')}</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {available.map((pack) => {
                const current = pack.installedVersion
                const canUpdate = current !== null && compareVersions(pack.version, current) > 0
                return (
                  <li key={pack.code} data-testid="language-available" className="flex items-center gap-2 rounded border border-border px-3 py-2">
                    <span className="flex-1">
                      <span className="font-medium">{pack.name}</span> <span className="text-zinc-500">({pack.code})</span>
                      <span className="block text-xs text-zinc-500">
                        {pack.needsNewerApp
                          ? t('languages.needsNewerApp')
                          : t('languages.details', { version: pack.version, size: formatSize(pack.size), coverage: pack.coverage ?? 100 })}
                      </span>
                    </span>
                    {busy === pack.code ? (
                      <span className="text-xs text-zinc-500">{t('languages.installing')}</span>
                    ) : current !== null && !canUpdate ? (
                      <span className="text-xs text-zinc-500">{t('languages.isInstalled')}</span>
                    ) : (
                      <button type="button" className={primaryButtonClass} disabled={busy !== null || pack.needsNewerApp} onClick={() => void install(pack)}>
                        {canUpdate ? t('languages.update') : t('languages.install')}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </Modal>
  )
}
