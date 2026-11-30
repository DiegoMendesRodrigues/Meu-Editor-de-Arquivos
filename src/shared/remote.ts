// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Console SSH/Telnet (Ferramentas → Abrir o console SSH/Telnet): tipos, limites, códigos de erro e esquemas de
 * entrada (Zod, usados só no Main). O preload importa só os tipos (roda em sandbox, sem o zod).
 * Segredos (senhas, chave privada, frase secreta, senha do proxy) nunca voltam ao Renderer: ele só fica sabendo
 * se existem.
 */
import { z } from 'zod'

export const REMOTE_LIMITS = {
  profileName: 80,
  host: 253,
  username: 128,
  notes: 2000,
  /** Sessões abertas ao mesmo tempo, por janela. */
  sessions: 10,
  /** Bloco máximo de saída enviado ao Renderer por evento. */
  chunkBytes: 64 * 1024,
  /** Saída ainda não confirmada pelo Renderer acima da qual o fluxo do servidor é pausado. */
  pendingBytes: 1024 * 1024,
  /** Maior texto aceito numa escrita (colar). */
  writeChars: 1024 * 1024,
  timeoutMs: 120_000,
  privateKeyBytes: 64 * 1024,
  secret: 4096,
  logRetentionDays: 3650,
  logMaxMb: 2048
} as const

export const REMOTE_PROTOCOLS = ['ssh', 'telnet'] as const
export type RemoteProtocol = (typeof REMOTE_PROTOCOLS)[number]
export const REMOTE_AUTHS = ['password', 'private-key', 'agent'] as const
export type RemoteAuth = (typeof REMOTE_AUTHS)[number]
export const REMOTE_PROXY_TYPES = ['none', 'http', 'socks4', 'socks5'] as const
export type RemoteProxyType = (typeof REMOTE_PROXY_TYPES)[number]
export const REMOTE_TERMS = ['xterm-256color', 'xterm', 'vt100', 'linux'] as const
export type RemoteTerm = (typeof REMOTE_TERMS)[number]
export const REMOTE_LOG_MODES = ['off', 'output'] as const
export type RemoteLogMode = (typeof REMOTE_LOG_MODES)[number]

export interface RemoteProxy {
  type: RemoteProxyType
  host: string
  port: number
  username: string
}

export interface RemoteSecretsInfo {
  password: boolean
  privateKey: boolean
  passphrase: boolean
  proxyPassword: boolean
  /** Algum segredo vale só até fechar o app (não lembrar, ou sistema sem cofre). */
  sessionOnly: boolean
}

export interface RemoteProfile {
  id: string
  name: string
  protocol: RemoteProtocol
  host: string
  port: number
  /** Vazio no Telnet (o login é digitado no próprio terminal). */
  username: string
  authentication: RemoteAuth
  proxy: RemoteProxy
  term: RemoteTerm
  timeoutMs: number
  /** Intervalo do keepalive SSH em segundos (0 = desligado). */
  keepaliveSec: number
  log: RemoteLogMode
  notes: string
  createdAt: number
  updatedAt: number
  lastUsedAt?: number
  /** Conexão das Transferências criada por "Abrir SFTP" a partir deste perfil. */
  sftpConnectionId?: string
  secrets: RemoteSecretsInfo
}

export interface RemoteProfileInput {
  id?: string
  name: string
  protocol: RemoteProtocol
  host: string
  port: number
  username: string
  authentication: RemoteAuth
  proxy: RemoteProxy
  term: RemoteTerm
  timeoutMs: number
  keepaliveSec: number
  log: RemoteLogMode
  notes: string
}

export interface RemoteSecretsInput {
  profileId: string
  password?: string
  passphrase?: string
  proxyPassword?: string
  remember: boolean
}

export interface RemoteKnownHost {
  /** "host:porta". */
  hostPort: string
  algorithm: string
  /** "SHA256:..." no formato do OpenSSH. */
  fingerprint: string
  firstSeen: number
  lastSeen: number
}

export interface RemoteSettings {
  /** Telnet transmite tudo sem criptografia: fica desligado até o usuário ligar (com aviso). */
  telnetEnabled: boolean
  logRetentionDays: number
  logMaxMb: number
}

export const DEFAULT_REMOTE_SETTINGS: RemoteSettings = { telnetEnabled: false, logRetentionDays: 30, logMaxMb: 50 }

export type RemoteSessionState = 'connecting' | 'connected' | 'closed' | 'error'

export interface RemoteSessionInfo {
  sessionId: string
  profileId: string
  name: string
  protocol: RemoteProtocol
  host: string
  port: number
  state: RemoteSessionState
  logging: boolean
  /** Código do erro que encerrou a sessão. */
  error?: RemoteErrorCode
}

export const REMOTE_ERROR_CODES = [
  'invalidInput',
  'notFound',
  'cancelled',
  'timeout',
  'dns',
  'refused',
  'unreachable',
  'proxy',
  'proxyAuth',
  'hostKeyUnknown',
  'hostKeyChanged',
  'auth',
  'algorithm',
  'closed',
  'telnetDisabled',
  'tooMany',
  'passwordMissing',
  'passphraseMissing',
  'keyMissing',
  'keyInvalid',
  'agentUnavailable',
  'sftpUnsupported',
  'failed'
] as const
export type RemoteErrorCode = (typeof REMOTE_ERROR_CODES)[number]

export type RemoteResult<T> = { ok: true; data: T } | { ok: false; code: RemoteErrorCode; detail?: string }

export type RemoteEvent =
  | { type: 'data'; sessionId: string; data: string; bytes: number }
  | { type: 'state'; session: RemoteSessionInfo }

export interface RemoteOpenInput {
  profileId: string
  cols: number
  rows: number
  /** Senha digitada agora (não guardada se `remember` for falso). */
  password?: string
  passphrase?: string
  remember?: boolean
}

export interface RemoteInfo {
  /** O cofre do sistema está disponível (sem ele, segredos ficam só na memória). */
  persistentSecrets: boolean
  logsDirectory: string
}

export interface RemoteApi {
  info(): Promise<RemoteResult<RemoteInfo>>
  listProfiles(): Promise<RemoteResult<RemoteProfile[]>>
  saveProfile(input: RemoteProfileInput): Promise<RemoteResult<RemoteProfile>>
  deleteProfile(id: string): Promise<RemoteResult<boolean>>
  setSecrets(input: RemoteSecretsInput): Promise<RemoteResult<RemoteSecretsInfo>>
  /** Diálogo nativo do Main: o conteúdo da chave vai direto para o cofre. */
  pickPrivateKey(profileId: string, remember: boolean): Promise<RemoteResult<RemoteSecretsInfo | null>>
  clearSecrets(profileId: string): Promise<RemoteResult<RemoteSecretsInfo>>
  listKnownHosts(): Promise<RemoteResult<RemoteKnownHost[]>>
  /** Esquecer a identidade de um servidor (confirmação nativa). */
  forgetKnownHost(hostPort: string): Promise<RemoteResult<boolean>>
  getSettings(): Promise<RemoteResult<RemoteSettings>>
  /** Ligar o Telnet pede confirmação nativa. */
  setSettings(settings: RemoteSettings): Promise<RemoteResult<RemoteSettings>>
  open(input: RemoteOpenInput): Promise<RemoteResult<RemoteSessionInfo>>
  reconnect(sessionId: string, input: Omit<RemoteOpenInput, 'profileId'>): Promise<RemoteResult<RemoteSessionInfo>>
  write(sessionId: string, data: string): Promise<RemoteResult<boolean>>
  resize(sessionId: string, size: { cols: number; rows: number }): Promise<RemoteResult<boolean>>
  /** Confirma que o Renderer já mostrou `bytes` de saída (contrapressão). */
  ack(sessionId: string, bytes: number): Promise<RemoteResult<boolean>>
  close(sessionId: string): Promise<RemoteResult<boolean>>
  /** Liga ou desliga o registro local da sessão (a primeira vez mostra um aviso nativo). */
  setLogging(sessionId: string, on: boolean): Promise<RemoteResult<RemoteSessionInfo>>
  openLogsFolder(): Promise<RemoteResult<boolean>>
  /** Cria (ou atualiza) a conexão SFTP das Transferências para o perfil e devolve o id dela. */
  openSftp(profileId: string): Promise<RemoteResult<{ connectionId: string }>>
  onEvent(listener: (event: RemoteEvent) => void): () => void
}

// ---------- Esquemas (só no Main) ----------

const noControl = (v: string): boolean => !/[\u0000-\u001f\u007f]/.test(v)

export const remoteIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)

/** Nome DNS, IPv4 ou IPv6 (sem esquema, credenciais, caminho, porta ou espaços). */
export const remoteHostSchema = z
  .string()
  .trim()
  .min(1)
  .max(REMOTE_LIMITS.host)
  .refine((v) => /^[A-Za-z0-9.-]+$/.test(v) || /^\[?[0-9A-Fa-f:.]+\]?$/.test(v), 'host')
  .transform((v) => v.replace(/^\[(.*)\]$/, '$1'))

const portSchema = z.number().int().min(1).max(65535)

export const remoteProxySchema = z
  .object({
    type: z.enum(REMOTE_PROXY_TYPES),
    host: z.string().max(REMOTE_LIMITS.host),
    port: z.number().int().min(0).max(65535),
    username: z.string().max(REMOTE_LIMITS.username).refine(noControl)
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.type === 'none') return
    if (!remoteHostSchema.safeParse(p.host).success) ctx.addIssue({ code: 'custom', path: ['host'], message: 'host' })
    if (!portSchema.safeParse(p.port).success) ctx.addIssue({ code: 'custom', path: ['port'], message: 'port' })
  })

export const remoteProfileInputSchema = z
  .object({
    id: remoteIdSchema.optional(),
    name: z.string().trim().min(1).max(REMOTE_LIMITS.profileName).refine(noControl),
    protocol: z.enum(REMOTE_PROTOCOLS),
    host: remoteHostSchema,
    port: portSchema,
    username: z.string().trim().max(REMOTE_LIMITS.username).refine(noControl),
    authentication: z.enum(REMOTE_AUTHS),
    proxy: remoteProxySchema,
    term: z.enum(REMOTE_TERMS),
    timeoutMs: z.number().int().min(1000).max(REMOTE_LIMITS.timeoutMs),
    keepaliveSec: z.number().int().min(0).max(3600),
    log: z.enum(REMOTE_LOG_MODES),
    notes: z.string().max(REMOTE_LIMITS.notes)
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.protocol === 'ssh' && !p.username) ctx.addIssue({ code: 'custom', path: ['username'], message: 'username' })
  })

const secretSchema = z.string().max(REMOTE_LIMITS.secret)

export const remoteSecretsInputSchema = z
  .object({ profileId: remoteIdSchema, password: secretSchema.optional(), passphrase: secretSchema.optional(), proxyPassword: secretSchema.optional(), remember: z.boolean() })
  .strict()

export const remoteSizeSchema = z.object({ cols: z.number().int().min(2).max(1000), rows: z.number().int().min(1).max(500) }).strict()

export const remoteOpenInputSchema = z
  .object({
    profileId: remoteIdSchema,
    cols: z.number().int().min(2).max(1000),
    rows: z.number().int().min(1).max(500),
    password: secretSchema.optional(),
    passphrase: secretSchema.optional(),
    remember: z.boolean().optional()
  })
  .strict()

export const remoteReconnectInputSchema = remoteOpenInputSchema.omit({ profileId: true })

export const remoteSettingsSchema = z
  .object({
    telnetEnabled: z.boolean(),
    logRetentionDays: z.number().int().min(1).max(REMOTE_LIMITS.logRetentionDays),
    logMaxMb: z.number().int().min(1).max(REMOTE_LIMITS.logMaxMb)
  })
  .strict()

export const remoteSessionIdSchema = z.string().regex(/^s[0-9a-f]{16}$/)
export const remoteHostPortSchema = z.string().min(3).max(REMOTE_LIMITS.host + 8).refine(noControl)
