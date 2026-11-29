// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Erros da Transferência de Arquivos. As mensagens das bibliotecas e dos servidores nunca vão para a interface:
 * viram um código conhecido (traduzido no Renderer). O `detail` só leva informação gerada pelo próprio app
 * (impressões digitais, código numérico do FTP, motivo do certificado), já sem segredos.
 */
import type { TransferErrorCode, TransferProtocol } from '@shared/transfer'

export class TransferError extends Error {
  constructor(
    readonly code: TransferErrorCode,
    readonly detail?: string
  ) {
    super(code)
    this.name = 'TransferError'
  }
}

/** Tira segredos, credenciais em URLs e caracteres de controle de um texto que pode ir para o log. */
export function sanitize(text: string, secrets: readonly (string | undefined)[] = []): string {
  let out = text
  for (const secret of secrets) if (secret && secret.length >= 3) out = out.split(secret).join('***')
  out = out.replace(/(\w+:\/\/)[^/\s:@]+(:[^/\s@]*)?@/g, '$1***@')
  out = out.replace(/(PASS|pass(word)?)\s*[=: ]\s*\S+/gi, '$1 ***')
  out = out.replace(/-----BEGIN [^-]+-----[\s\S]*?(-----END [^-]+-----|$)/g, '[chave]')
  // eslint-disable-next-line no-control-regex
  out = out.replace(/[\u0000-\u001f\u007f]+/g, ' ')
  return out.length > 300 ? `${out.slice(0, 300)}…` : out
}

const NETWORK_UNREACHABLE = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EHOSTUNREACH', 'ENETUNREACH', 'EAI_AGAIN', 'ECONNRESET', 'EPIPE', 'EADDRNOTAVAIL'])
const TLS_CODES = new Set([
  'DEPTH_ZERO_SELF_SIGNED_CERT',
  'SELF_SIGNED_CERT_IN_CHAIN',
  'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
  'UNABLE_TO_GET_ISSUER_CERT',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
  'CERT_HAS_EXPIRED',
  'CERT_NOT_YET_VALID',
  'CERT_UNTRUSTED',
  'CERT_REVOKED',
  'ERR_TLS_CERT_ALTNAME_INVALID',
  'HOSTNAME_MISMATCH',
  'CERT_SIGNATURE_FAILURE'
])

/** Código FTP numérico (basic-ftp: FTPError.code é número). */
const ftpCode = (err: unknown): number | undefined => {
  const code = (err as { code?: unknown })?.code
  return typeof code === 'number' ? code : undefined
}

/** Converte um erro de biblioteca/rede para um código conhecido. */
export function classifyError(err: unknown, protocol?: TransferProtocol): TransferError {
  if (err instanceof TransferError) return err
  const code = (err as { code?: unknown })?.code
  const message = err instanceof Error ? err.message : String(err)

  if (typeof code === 'string') {
    if (TLS_CODES.has(code)) return new TransferError('tlsCertificateInvalid', code)
    if (code === 'ETIMEDOUT' || code === 'ESOCKETTIMEDOUT') return new TransferError('timeout')
    if (NETWORK_UNREACHABLE.has(code)) return new TransferError('hostUnreachable', code)
    if (code === 'ENOENT') return new TransferError('notFound')
    if (code === 'EACCES' || code === 'EPERM') return new TransferError('permissionDenied')
    if (code === 'EEXIST') return new TransferError('alreadyExists')
    if (code === 'ENOSPC') return new TransferError('failed', code)
    // ssh2-sftp-client: códigos "ERR_GENERIC_CLIENT", "ERR_BAD_PATH" etc.
    if (code === 'ERR_BAD_PATH') return new TransferError('remotePathInvalid')
    // Falha de negociação TLS (versão ou cifras incompatíveis, alerta do servidor).
    if (code.startsWith('ERR_SSL_')) return new TransferError('protocolFailure', code.slice(0, 80))
  }

  const n = ftpCode(err)
  if (n !== undefined && protocol !== 'sftp') {
    const detail = String(n)
    if (n === 530 || n === 332) return new TransferError('authFailed', detail)
    if (n === 550 || n === 450) {
      if (/denied|permission|not allowed|forbidden|access/i.test(message)) return new TransferError('permissionDenied', detail)
      if (/exist/i.test(message) && !/not exist|doesn.t exist|does not exist|no such/i.test(message)) return new TransferError('alreadyExists', detail)
      return new TransferError('notFound', detail)
    }
    if (n === 553 || n === 552 || n === 532) return new TransferError('permissionDenied', detail)
    if (n === 500 || n === 501 || n === 502 || n === 504) return new TransferError('unsupportedOperation', detail)
    if (n === 421 || n === 425 || n === 426) return new TransferError('hostUnreachable', detail)
    if (n === 534 || n === 431) return new TransferError('tlsCertificateInvalid', detail)
    return new TransferError('protocolFailure', detail)
  }

  // SFTP (ssh2): códigos de status numéricos do protocolo e mensagens conhecidas da biblioteca.
  if (protocol === 'sftp' && typeof n === 'number') {
    if (n === 2) return new TransferError('notFound')
    if (n === 3) return new TransferError('permissionDenied')
    if (n === 8) return new TransferError('unsupportedOperation')
  }
  if (/authentication methods failed|auth(entication)? fail|permission denied \(publickey|login incorrect|incorrect password/i.test(message)) return new TransferError('authFailed')
  if (/host denied|verification failed/i.test(message)) return new TransferError('sshHostKeyUnknown')
  if (/timed? ?out/i.test(message)) return new TransferError('timeout')
  if (/no such file|not found|does not exist|no such path/i.test(message)) return new TransferError('notFound')
  if (/permission denied|access denied/i.test(message)) return new TransferError('permissionDenied')
  if (/already exists/i.test(message)) return new TransferError('alreadyExists')
  if (/self[- ]signed|certificate|unable to verify/i.test(message)) return new TransferError('tlsCertificateInvalid')
  if (/ECONNREFUSED|ENOTFOUND|EHOSTUNREACH|getaddrinfo|connect ECONN|socket hang up|not connected|connection closed|closed client/i.test(message)) {
    return new TransferError('hostUnreachable')
  }
  if (/encrypted private|passphrase|cannot parse privatekey|unsupported key/i.test(message)) return new TransferError('authFailed', 'key')
  return new TransferError('failed')
}
