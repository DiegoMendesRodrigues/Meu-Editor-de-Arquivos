// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Transferência de Arquivos (FTP, FTPS explícito/implícito e SFTP): contrato entre Renderer, Preload e Main.
 *
 * Toda a rede e todos os segredos ficam no Main. O Renderer recebe só perfis sem segredo (com a indicação de
 * quais segredos estão guardados, nunca os valores), listagens, tarefas e eventos. Os schemas Zod daqui são
 * usados só pelo Main (o preload importa apenas `transferChannels.ts`, que não carrega o zod).
 */
import { z } from 'zod'

export const TRANSFER_LIMITS = {
  profileName: 100,
  host: 253,
  username: 256,
  path: 4096,
  /** Arquivos de uma única ação de envio ou download (pastas são expandidas até esse limite). */
  tasksPerBatch: 1000,
  maxConcurrentGlobal: 4,
  maxConcurrentPerConnection: 2,
  timeoutMs: 10 * 60_000,
  /** Entradas devolvidas por listagem (diretórios enormes são cortados e marcados como `truncated`). */
  listEntries: 5000,
  password: 1024,
  privateKeyBytes: 64 * 1024,
  /** Texto remoto lido para "Comparar com versão remota". */
  compareBytes: 5 * 1024 * 1024,
  /** Tarefas concluídas mantidas na fila (as mais antigas saem primeiro). */
  keepFinished: 200,
  profiles: 500
} as const

export const TRANSFER_PROTOCOLS = ['ftp', 'ftps', 'sftp'] as const
export type TransferProtocol = (typeof TRANSFER_PROTOCOLS)[number]
export type TransferTlsMode = 'explicit' | 'implicit'
export type TransferAuthentication = 'password' | 'private-key'

export type TransferTaskStatus = 'queued' | 'connecting' | 'transferring' | 'completed' | 'failed' | 'cancelled'
export type TransferDirection = 'upload' | 'download'
export type TransferEntryType = 'file' | 'directory' | 'symlink' | 'unknown'

/** Porta padrão de cada protocolo (FTPS implícito usa 990). */
export function defaultPort(protocol: TransferProtocol, tlsMode?: TransferTlsMode): number {
  if (protocol === 'sftp') return 22
  if (protocol === 'ftps' && tlsMode === 'implicit') return 990
  return 21
}

/** Perfil de conexão como o Renderer o vê: sem senha, chave privada ou frase secreta. */
export interface TransferConnectionProfile {
  id: string
  name: string
  protocol: TransferProtocol
  host: string
  port: number
  username: string
  authentication: TransferAuthentication
  /** Pasta inicial no servidor ('' = a pasta inicial do usuário). */
  remoteDirectory: string
  /** Pasta inicial no computador (só usada se estiver autorizada; o Main confere). */
  localDirectory?: string
  timeoutMs: number
  maxConcurrentTransfers: number
  /** FTP/FTPS: a biblioteca só trabalha no modo passivo (PASV/EPSV). */
  passiveMode?: boolean
  /** FTPS: obrigatório. */
  tlsMode?: TransferTlsMode
  /** FTPS: certificado aceito explicitamente pelo usuário (SHA-256), quando o certificado não é válido. Só o Main grava. */
  tlsPinnedFingerprint?: string
  /** SFTP: chave do servidor aceita pelo usuário (formato OpenSSH, "SHA256:..."). Só o Main grava. */
  sshHostKeyFingerprint?: string
  /** Ctrl+S num arquivo aberto desta conexão também envia ao servidor (com a mesma verificação de conflito). */
  publishOnSave?: boolean
  createdAt: number
  updatedAt: number
  lastUsedAt?: number
  /** Quais segredos estão guardados (só indicações; os valores nunca saem do Main). */
  secrets: TransferSecretsInfo
}

export interface TransferSecretsInfo {
  password: boolean
  privateKey: boolean
  passphrase: boolean
  /** O segredo vale só até fechar o app (o usuário não pediu para lembrar, ou não há cofre do sistema). */
  sessionOnly: boolean
}

/** Credenciais: tipo interno do Main. Nunca integra respostas ou eventos para o Renderer. */
export interface TransferCredentials {
  password?: string
  privateKey?: string
  passphrase?: string
}

export interface TransferRemoteEntry {
  name: string
  path: string
  type: TransferEntryType
  size?: number
  modifiedAt?: number
  permissions?: string
  linkTarget?: string
}

export interface TransferDirectoryListing {
  path: string
  entries: TransferRemoteEntry[]
  /** A pasta tinha mais entradas do que o limite e só as primeiras vieram. */
  truncated: boolean
}

export interface TransferTask {
  id: string
  connectionId: string
  direction: TransferDirection
  /** Nome curto para a fila. */
  name: string
  localPath: string
  remotePath: string
  status: TransferTaskStatus
  transferredBytes: number
  totalBytes?: number
  bytesPerSecond?: number
  queuedAt: number
  startedAt?: number
  finishedAt?: number
  errorCode?: TransferErrorCode
  errorDetail?: string
  /** Publicação de uma cópia de trabalho (edição remota). */
  publish?: boolean
}

export type TransferConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface TransferConnectionStatus {
  connectionId: string
  state: TransferConnectionState
  connectedAt?: number
  /** Pasta remota inicial (resolvida no servidor ao conectar). */
  homeDirectory?: string
  messageCode?: TransferErrorCode
}

export const TRANSFER_ERROR_CODES = [
  'invalidInput',
  'notFound',
  'notConnected',
  'alreadyConnected',
  'authFailed',
  'credentialsMissing',
  'hostUnreachable',
  'timeout',
  'cancelled',
  'tlsCertificateInvalid',
  'tlsCertificateChanged',
  'sshHostKeyUnknown',
  'sshHostKeyChanged',
  'permissionDenied',
  'remotePathInvalid',
  'localPathNotAuthorized',
  'localNameInvalid',
  'alreadyExists',
  'remoteChanged',
  'notWorkCopy',
  'tooLarge',
  'tooManyFiles',
  'unsupportedOperation',
  'protocolFailure',
  'storageUnavailable',
  'failed'
] as const
export type TransferErrorCode = (typeof TRANSFER_ERROR_CODES)[number]

export type TransferResult<T> = { ok: true; data: T } | { ok: false; code: TransferErrorCode; detail?: string }

export type TransferEvent =
  | { type: 'task-progress'; task: TransferTask }
  | { type: 'task-status'; task: TransferTask }
  | { type: 'task-completed'; task: TransferTask }
  | { type: 'task-failed'; task: TransferTask }
  | { type: 'tasks-changed' }
  | { type: 'connection-status'; status: TransferConnectionStatus }
  | { type: 'connections-changed' }
  | { type: 'work-copy-changed'; workCopy: TransferWorkCopy }

/** Cópia de trabalho de um arquivo remoto aberta no editor. */
export interface TransferWorkCopy {
  localPath: string
  connectionId: string
  connectionName: string
  remotePath: string
  /** Metadados remotos no momento do download (ou da última publicação). */
  remoteSize?: number
  remoteModifiedAt?: number
  downloadedAt: number
  publishedAt?: number
}

export interface TransferSettings {
  /** Transferências simultâneas no total (todas as conexões). */
  maxConcurrentGlobal: number
  /** Tarefas concluídas, com falha ou canceladas mantidas na fila. */
  keepFinishedTasks: number
  /** Minutos sem uso até fechar a conexão de navegação (reabre sozinha na próxima operação). */
  idleDisconnectMinutes: number
}

export const DEFAULT_TRANSFER_SETTINGS: TransferSettings = { maxConcurrentGlobal: 2, keepFinishedTasks: 50, idleDisconnectMinutes: 5 }

export interface TransferInfo {
  /** O cofre do sistema guarda os segredos entre execuções (falso no Linux sem chaveiro). */
  secretsPersistent: boolean
  settings: TransferSettings
}

/** Dados do perfil enviados pelo Renderer (sem segredos e sem as identidades confiadas, que só o Main grava). */
export interface TransferProfileInput {
  id?: string
  name: string
  protocol: TransferProtocol
  host: string
  port: number
  username: string
  authentication: TransferAuthentication
  remoteDirectory: string
  localDirectory?: string
  timeoutMs: number
  maxConcurrentTransfers: number
  tlsMode?: TransferTlsMode
  publishOnSave?: boolean
}

export interface TransferCredentialsInput {
  connectionId: string
  password?: string
  passphrase?: string
  /** Guardar no cofre (true) ou só até fechar o app (false). */
  remember: boolean
}

export interface TransferUploadInput {
  connectionId: string
  /** Arquivos ou pastas locais (precisam estar autorizados). */
  localPaths: string[]
  remoteDirectory: string
}

export interface TransferDownloadInput {
  connectionId: string
  remote: { path: string; type: 'file' | 'directory' }[]
  localDirectory: string
}

export interface TransferRenameInput {
  connectionId: string
  sourcePath: string
  destinationPath: string
}

export interface TransferDeleteInput {
  connectionId: string
  path: string
  type: 'file' | 'directory'
}

export interface TransferCreateDirectoryInput {
  connectionId: string
  path: string
}

export interface TransferPublishResult {
  /** Falso quando o usuário cancelou na confirmação. */
  published: boolean
  taskId?: string
  /** A verificação de alteração remota foi limitada (o servidor não informou tamanho ou data). */
  limitedCheck?: boolean
}

export interface TransferRemoteText {
  name: string
  remotePath: string
  content: string
}

export interface TransferApi {
  info(): Promise<TransferInfo>
  getSettings(): Promise<TransferSettings>
  setSettings(settings: TransferSettings): Promise<TransferResult<TransferSettings>>
  listConnections(): Promise<TransferResult<TransferConnectionProfile[]>>
  saveConnection(input: TransferProfileInput): Promise<TransferResult<TransferConnectionProfile>>
  /** Pede confirmação nativa; `false` quando o usuário cancelou. */
  deleteConnection(id: string): Promise<TransferResult<boolean>>
  setCredentials(input: TransferCredentialsInput): Promise<TransferResult<TransferSecretsInfo>>
  /** Escolhe a chave privada num diálogo nativo; o conteúdo vai direto para o cofre (nunca ao Renderer). */
  pickPrivateKey(connectionId: string, remember: boolean): Promise<TransferResult<TransferSecretsInfo | null>>
  clearCredentials(connectionId: string): Promise<TransferResult<TransferSecretsInfo>>
  /** Esquece a chave SSH ou o certificado aceitos (com confirmação nativa). */
  forgetServerIdentity(connectionId: string): Promise<TransferResult<TransferConnectionProfile | null>>
  testConnection(id: string): Promise<TransferResult<void>>
  connect(id: string): Promise<TransferResult<TransferConnectionStatus>>
  disconnect(id: string): Promise<TransferResult<void>>
  connectionStatuses(): Promise<TransferResult<TransferConnectionStatus[]>>
  listDirectory(connectionId: string, path: string): Promise<TransferResult<TransferDirectoryListing>>
  createDirectory(input: TransferCreateDirectoryInput): Promise<TransferResult<void>>
  renameEntry(input: TransferRenameInput): Promise<TransferResult<void>>
  deleteEntry(input: TransferDeleteInput): Promise<TransferResult<boolean>>
  /** Enfileira e devolve os ids das tarefas (null: o usuário cancelou a confirmação de substituição). */
  upload(input: TransferUploadInput): Promise<TransferResult<string[] | null>>
  /** Escolhe arquivos num diálogo nativo e envia para a pasta remota. */
  pickAndUpload(connectionId: string, remoteDirectory: string): Promise<TransferResult<string[] | null>>
  download(input: TransferDownloadInput): Promise<TransferResult<string[] | null>>
  /** Escolhe a pasta de destino num diálogo nativo e baixa. */
  pickAndDownload(connectionId: string, remote: TransferDownloadInput['remote']): Promise<TransferResult<string[] | null>>
  /** Escolhe uma pasta local (fica autorizada) para o explorador local do gerenciador. */
  pickLocalFolder(): Promise<TransferResult<{ path: string; name: string } | null>>
  listTasks(): Promise<TransferResult<TransferTask[]>>
  cancelTask(taskId: string): Promise<TransferResult<void>>
  clearFinishedTasks(): Promise<TransferResult<void>>
  /** Baixa o arquivo remoto para uma cópia de trabalho e devolve o caminho local (autorizado para abrir). */
  openRemote(connectionId: string, remotePath: string): Promise<TransferResult<TransferWorkCopy>>
  workCopyInfo(localPath: string): Promise<TransferResult<TransferWorkCopy | null>>
  /** Publica a cópia de trabalho (confere antes se o arquivo remoto mudou). */
  publish(localPath: string, force: boolean): Promise<TransferResult<TransferPublishResult>>
  /** Baixa de novo a versão do servidor para a cópia de trabalho. */
  refreshWorkCopy(localPath: string): Promise<TransferResult<TransferWorkCopy | null>>
  /** Texto atual do arquivo remoto (para comparar), da cópia de trabalho ou de um caminho remoto. */
  readRemoteText(target: { localPath: string } | { connectionId: string; remotePath: string }): Promise<TransferResult<TransferRemoteText>>
  onEvent(listener: (event: TransferEvent) => void): () => void
}

// ---------------------------------------------------------------- validação (Main)

const CONTROL = /[\u0000-\u001f\u007f]/
const noControl = (value: string): boolean => !CONTROL.test(value)

export const connectionIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)
export const taskIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)

/** Caminho remoto: POSIX, sem caracteres de controle, com limite de tamanho. */
export const remotePathSchema = z
  .string()
  .min(1)
  .max(TRANSFER_LIMITS.path)
  .refine(noControl, 'caracteres de controle')
  .refine((p) => !p.includes('\\'), 'use / nos caminhos remotos')

/** Caminho local absoluto (a autorização é conferida à parte). */
export const localPathSchema = z.string().min(1).max(TRANSFER_LIMITS.path).refine(noControl)

/** Host: nome DNS, IPv4 ou IPv6 (sem esquema, credenciais, caminho ou espaços). */
export const hostSchema = z
  .string()
  .trim()
  .min(1)
  .max(TRANSFER_LIMITS.host)
  .refine(noControl)
  .refine((h) => /^[A-Za-z0-9._-]+$/.test(h) || /^\[?[0-9A-Fa-f:.]+\]?$/.test(h), 'host inválido')

export const profileInputSchema = z
  .object({
    id: connectionIdSchema.optional(),
    name: z.string().trim().min(1).max(TRANSFER_LIMITS.profileName).refine(noControl),
    protocol: z.enum(TRANSFER_PROTOCOLS),
    host: hostSchema,
    port: z.number().int().min(1).max(65535),
    username: z.string().min(1).max(TRANSFER_LIMITS.username).refine(noControl),
    authentication: z.enum(['password', 'private-key']),
    remoteDirectory: z.string().max(TRANSFER_LIMITS.path).refine(noControl).refine((p) => !p.includes('\\')),
    localDirectory: localPathSchema.optional(),
    timeoutMs: z.number().int().min(1000).max(TRANSFER_LIMITS.timeoutMs),
    maxConcurrentTransfers: z.number().int().min(1).max(TRANSFER_LIMITS.maxConcurrentPerConnection),
    tlsMode: z.enum(['explicit', 'implicit']).optional(),
    publishOnSave: z.boolean().optional()
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.protocol !== 'sftp' && p.authentication === 'private-key') ctx.addIssue({ code: 'custom', message: 'chave privada só no SFTP', path: ['authentication'] })
    if (p.protocol === 'ftps' && !p.tlsMode) ctx.addIssue({ code: 'custom', message: 'FTPS exige o modo TLS', path: ['tlsMode'] })
    if (p.protocol !== 'ftps' && p.tlsMode !== undefined) ctx.addIssue({ code: 'custom', message: 'modo TLS só no FTPS', path: ['tlsMode'] })
  })

export const settingsSchema = z
  .object({
    maxConcurrentGlobal: z.number().int().min(1).max(TRANSFER_LIMITS.maxConcurrentGlobal),
    keepFinishedTasks: z.number().int().min(0).max(TRANSFER_LIMITS.keepFinished),
    idleDisconnectMinutes: z.number().int().min(1).max(60)
  })
  .strict()

export const credentialsInputSchema = z
  .object({
    connectionId: connectionIdSchema,
    password: z.string().min(1).max(TRANSFER_LIMITS.password).optional(),
    passphrase: z.string().min(1).max(TRANSFER_LIMITS.password).optional(),
    remember: z.boolean()
  })
  .strict()

const pathList = <T extends z.ZodType>(item: T) => z.array(item).min(1).max(TRANSFER_LIMITS.tasksPerBatch)

export const uploadInputSchema = z
  .object({ connectionId: connectionIdSchema, localPaths: pathList(localPathSchema), remoteDirectory: remotePathSchema })
  .strict()

export const remoteItemsSchema = pathList(z.object({ path: remotePathSchema, type: z.enum(['file', 'directory']) }).strict())

export const downloadInputSchema = z
  .object({ connectionId: connectionIdSchema, remote: remoteItemsSchema, localDirectory: localPathSchema })
  .strict()

export const renameInputSchema = z.object({ connectionId: connectionIdSchema, sourcePath: remotePathSchema, destinationPath: remotePathSchema }).strict()
export const deleteInputSchema = z.object({ connectionId: connectionIdSchema, path: remotePathSchema, type: z.enum(['file', 'directory']) }).strict()
export const createDirectoryInputSchema = z.object({ connectionId: connectionIdSchema, path: remotePathSchema }).strict()
export const readRemoteTextSchema = z.union([
  z.object({ localPath: localPathSchema }).strict(),
  z.object({ connectionId: connectionIdSchema, remotePath: remotePathSchema }).strict()
])
