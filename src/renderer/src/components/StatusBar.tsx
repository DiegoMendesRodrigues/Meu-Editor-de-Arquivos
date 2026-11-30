// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { useEffect, useMemo } from 'react'
import { Cloud, GitBranch, HardDrive, Server } from 'lucide-react'
import { useAccount } from '@/store/account'
import { formatStorage, useCloud, useStorageMode, usageLevel, type UsageLevel } from '@/store/cloud'
import { isApiLanguage, languageLabel } from '@/editor/languages'
import { useApiStore } from '@/store/api'
import { useT } from '@/i18n'
import { isLight, useActiveDocument, useDocuments } from '@/store/documents'
import { useLargeEntry } from '@/largeFile/store'
import { cancelLargeOp } from '@/largeFile/client'
import { useLibrary } from '@/store/library'
import { useNotice } from '@/store/notice'
import { useVersionControl } from '@/store/versionControl'
import { revealPanel } from '@/git/actions'
import { pathKey, useTransfer } from '@/store/transfer'
import { workCopyFor } from '@/transfer/hooks'
import { TRANSFER_DOC_COMMANDS } from '@/transfer/commands'

const formatSize = (bytes: number): string =>
  bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : bytes < 1024 ** 3
        ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
        : `${(bytes / 1024 ** 3).toFixed(2)} GB`

const encoder = new TextEncoder()

/** Cor do uso da nuvem: laranja a partir de 90% do limite do plano, vermelho a partir de 100%. */
const levelClass: Record<UsageLevel, string> = { ok: '', warn: 'font-semibold text-orange-600', full: 'font-semibold text-red-600' }

export function StatusBar() {
  const t = useT()
  const doc = useActiveDocument()
  const cursor = useDocuments((s) => s.cursor)
  const recording = useLibrary((s) => s.recording)
  const notice = useNotice((s) => s.message)
  // O tamanho só é recalculado quando o texto muda (não a cada movimento do cursor), importante em arquivos grandes.
  const content = doc?.content
  const mode = useStorageMode()
  const repo = useVersionControl((s) => s.repo)
  // Cópia de trabalho de um arquivo remoto: servidor e caminho, e "Publicar" quando há alterações não publicadas.
  const docPath = doc?.path ?? null
  const workCopy = useTransfer((s) => (docPath ? s.workCopies[pathKey(docPath)] : undefined))
  const unpublished = useTransfer((s) => (docPath ? !!s.unpublished[pathKey(docPath)] : false))
  useEffect(() => void workCopyFor(docPath), [docPath])
  const user = useAccount((s) => s.status.user)
  const size = useMemo(() => (content === undefined ? 0 : encoder.encode(content).length), [content])
  const storageBytes = useCloud((s) => s.storageBytes)
  const storedFiles = useCloud((s) => s.storedFiles)
  const plan = useCloud((s) => s.plan)
  const listedFiles = useCloud((s) => s.files.length)
  // Servidor anterior à 1.1.0 não informa a quantidade: usa a lista de arquivos já carregada.
  const fileCount = storedFiles ?? listedFiles
  const filesLevel = usageLevel(fileCount, plan?.maxFiles)
  const sizeLevel = usageLevel(storageBytes ?? 0, plan ? plan.maxSizeMb * 1024 * 1024 : null)
  const apiEnv = useApiStore((s) => s.envInfo)
  const apiEnvKey = useApiStore((s) => s.activeEnvironment)
  const large = useLargeEntry(doc?.large ? doc.id : undefined)?.status ?? null

  // Ao entrar (ou trocar de conta), busca o espaço usado na nuvem; ao sair, ele some do rodapé.
  useEffect(() => {
    void useCloud.getState().refreshStorage()
  }, [user?.id])

  return (
    <footer className="flex h-6 shrink-0 items-center gap-4 border-t border-border bg-chrome px-3 text-xs text-zinc-600">
      {recording && (
        <span role="status" className="font-medium text-red-700">
          {t('status.recording')}
        </span>
      )}
      {doc ? (
        <>
          <span>
            {t('status.lineCol', { line: cursor.line, col: cursor.column })}
          </span>
          {cursor.selectedChars > 0 && <span>{t('status.selected', { n: cursor.selectedChars })}</span>}
          {notice && (
            <span role="status" className="font-medium text-emerald-700">
              {notice}
            </span>
          )}
          {isApiLanguage(doc.language) && (
            <span
              data-testid="status-api-env"
              title={t('apiClient.env.select')}
              className={apiEnv?.production && apiEnv.key === apiEnvKey ? 'rounded bg-red-600 px-1.5 font-semibold text-white' : ''}
            >
              {apiEnv && apiEnv.key === apiEnvKey ? t('apiClient.env.status', { name: apiEnv.name }) : t('apiClient.env.statusNone')}
            </span>
          )}
          {doc.large && (
            <span data-testid="status-large" className="flex items-center gap-2 font-medium text-sky-700 dark:text-sky-300">
              {t('large.status.large')}
              {large && <span className="font-normal">{large.indexing ? t('large.status.indexing', { pct: Math.floor(large.indexed * 100) }) : t('large.status.lines', { n: large.lineCount })}</span>}
              {large?.op && (
                <span className="font-normal">
                  {t('large.status.op', { op: t(`large.op.${large.op.kind}`), pct: Math.floor(large.op.progress * 100) })}{' '}
                  <button type="button" className="rounded px-1 hover:bg-zinc-300" onClick={cancelLargeOp}>
                    {t('large.op.cancel')}
                  </button>
                </span>
              )}
            </span>
          )}
          {isLight(doc) && (
            <span data-testid="status-light" className="font-medium text-sky-700 dark:text-sky-300">
              {t('large.status.light')}
            </span>
          )}
          <span className="ml-auto">{formatSize(doc.large ? large?.size ?? doc.large.size : size)}</span>
          <span>{doc.encoding}</span>
          <span>{doc.eol}</span>
          <span>{languageLabel(doc.language)}</span>
        </>
      ) : (
        <span>{t('status.ready')}</span>
      )}
      {workCopy && (
        <span data-testid="status-transfer" data-unpublished={unpublished ? '' : undefined} className={`${doc ? '' : 'ml-auto '}flex items-center gap-1 border-l border-zinc-400 pl-3`} title={`${workCopy.connectionName}: ${workCopy.remotePath}`}>
          <Server size={13} />
          <span className="max-w-64 truncate">
            {workCopy.connectionName}: {workCopy.remotePath}
          </span>
          {unpublished && <span className="font-semibold text-amber-700">{t('transfer.remoteEdit.unpublished')}</span>}
          <button type="button" onClick={() => void TRANSFER_DOC_COMMANDS.publish()} className="rounded px-1 hover:bg-zinc-300">
            {t('transfer.doc.publishShort')}
          </button>
        </span>
      )}
      {/* Branch atual e quantidade de alterações; o clique mostra a área Controle de versão. */}
      {repo && (
        <button
          type="button"
          data-testid="status-git"
          onClick={revealPanel}
          title={t('git.status.hint')}
          className={`${doc ? '' : 'ml-auto '}flex items-center gap-1 rounded border-l border-zinc-400 px-1 pl-3 hover:bg-zinc-300`}
        >
          <GitBranch size={13} />
          <span>{repo.branch ?? (repo.detachedAt ? t('git.detached', { hash: repo.detachedAt }) : '—')}</span>
          {repo.changes.length > 0 && <span className="font-semibold text-amber-700">{t('git.status.changes', { n: repo.changes.length })}</span>}
          {(repo.ahead > 0 || repo.behind > 0) && (
            <span>
              ↑{repo.ahead} ↓{repo.behind}
            </span>
          )}
        </button>
      )}
      {user && storageBytes !== null && (
        <span className={`${doc || repo ? '' : 'ml-auto '}flex items-center gap-3 border-l border-zinc-400 pl-3`} data-testid="cloud-usage">
          <span
            data-testid="cloud-files"
            data-level={filesLevel}
            className={levelClass[filesLevel]}
            title={plan ? t('storage.filesLimit', { n: fileCount, max: plan.maxFiles, plan: plan.name }) : t('storage.files')}
          >
            {t('status.cloudFiles', { n: fileCount })}
          </span>
          <span
            data-testid="cloud-storage"
            data-level={sizeLevel}
            className={levelClass[sizeLevel]}
            title={
              plan ? t('storage.sizeLimit', { used: (storageBytes / (1024 * 1024)).toFixed(2), max: plan.maxSizeMb, plan: plan.name }) : t('storage.used')
            }
          >
            {t('status.cloudStorage', { size: formatStorage(storageBytes) })}
          </span>
        </span>
      )}
      {/* Local de armazenamento em uso; com a conta conectada, o clique alterna entre nuvem e disco. */}
      <button
        type="button"
        disabled={!user}
        onClick={() => useCloud.getState().setPreferCloud(mode !== 'cloud')}
        title={mode === 'cloud' ? t('storage.cloud') : t('storage.local')}
        aria-label={mode === 'cloud' ? t('storage.cloud') : t('storage.local')}
        data-storage={mode}
        className={`${doc || repo || (user && storageBytes !== null) ? '' : 'ml-auto '}flex items-center rounded px-1 hover:bg-zinc-300 disabled:hover:bg-transparent`}
      >
        {mode === 'cloud' ? <Cloud size={14} className="text-sky-600" /> : <HardDrive size={14} />}
      </button>
    </footer>
  )
}
