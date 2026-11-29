// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Interface comum dos protocolos. Cada provider é uma conexão: o gerenciador usa uma para navegar e outras,
 * próprias, para as transferências (assim cancelar uma transferência não derruba a navegação).
 * Os providers não conhecem React, Zustand nem IPC.
 */
import type { TransferCredentials, TransferProtocol, TransferRemoteEntry, TransferTlsMode } from '@shared/transfer'

export interface TransferProgress {
  transferredBytes: number
  totalBytes?: number
}

/** Identidade do servidor aceita pelo usuário (FTPS: certificado; SFTP: chave do servidor). */
export interface TransferTrust {
  /** SFTP: impressão digital confiada ("SHA256:..."); sem ela, a conexão é recusada com sshHostKeyUnknown. */
  sshHostKeyFingerprint?: string
  /** FTPS: certificado inválido aceito pelo usuário (SHA-256 em hexadecimal com ":"). */
  tlsPinnedFingerprint?: string
  /** Cadeia apresentada pelo servidor no momento da aceitação (PEM), para validar o certificado fixado. */
  tlsPinnedChain?: string[]
  /** Autoridades extras (somente fora do pacote, para testes com servidores locais). */
  extraCa?: string[]
}

export interface TransferConnectOptions {
  protocol: TransferProtocol
  host: string
  port: number
  username: string
  timeoutMs: number
  tlsMode?: TransferTlsMode
  credentials: TransferCredentials
  trust: TransferTrust
}

export interface TransferOperationOptions {
  signal: AbortSignal
  onProgress: (progress: TransferProgress) => void
}

export interface TransferProvider {
  readonly protocol: TransferProtocol
  /** A conexão continua aberta (pode ter caído por inatividade ou erro de rede). */
  readonly connected: boolean
  connect(options: TransferConnectOptions): Promise<void>
  /** Pasta em que o servidor deixou o usuário ao entrar. */
  home(): Promise<string>
  listDirectory(remotePath: string): Promise<TransferRemoteEntry[]>
  createDirectory(remotePath: string): Promise<void>
  rename(sourcePath: string, destinationPath: string): Promise<void>
  deleteFile(remotePath: string): Promise<void>
  /** Remove a pasta e tudo dentro dela (sem seguir links simbólicos). */
  deleteDirectory(remotePath: string): Promise<void>
  /** Metadados da entrada, ou null se não existe. */
  stat(remotePath: string): Promise<TransferRemoteEntry | null>
  /** Envia o arquivo local para o caminho remoto (substitui se existir: a confirmação é feita antes). */
  upload(localPath: string, remotePath: string, options: TransferOperationOptions): Promise<void>
  /** Baixa o arquivo remoto para o caminho local exato (o gerenciador grava num arquivo parcial e renomeia). */
  download(remotePath: string, localPath: string, options: TransferOperationOptions): Promise<void>
  /** Renomeia por cima de um destino existente, quando o servidor permite fazer isso de uma vez (SFTP posix-rename). */
  replaceByRename?(sourcePath: string, destinationPath: string): Promise<boolean>
  close(): Promise<void>
}

export type TransferProviderFactory = (protocol: TransferProtocol) => TransferProvider
