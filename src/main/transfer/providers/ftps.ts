// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * FTPS (explícito e implícito): opções de TLS e leitura do certificado do servidor.
 *
 * A validação de cadeia e de nome do servidor é a padrão do Node e nunca é desligada. Quando o certificado não
 * é válido (autoassinado, outro nome, autoridade desconhecida), a conexão falha; o usuário pode então aceitar
 * aquele certificado específico (confirmação nativa no Main), que fica fixado pela impressão digital SHA-256.
 * Um certificado diferente do fixado volta a ser recusado.
 */
import { connect as netConnect, type Socket } from 'node:net'
import { checkServerIdentity, connect as tlsConnect, rootCertificates, type ConnectionOptions, type PeerCertificate, type TLSSocket } from 'node:tls'
import type { TransferTlsMode } from '@shared/transfer'
import { TransferError } from '../errors'
import type { TransferTrust } from '../provider'

const toPem = (raw: Buffer): string => `-----BEGIN CERTIFICATE-----\n${raw.toString('base64').replace(/(.{64})/g, '$1\n').replace(/\n$/, '')}\n-----END CERTIFICATE-----\n`

/** Opções de TLS usadas na conexão de controle e (a biblioteca repete) nas conexões de dados. */
export function tlsOptionsFor(host: string, trust: TransferTrust): ConnectionOptions {
  const extra = [...(trust.extraCa ?? []), ...(trust.tlsPinnedChain ?? [])]
  const pinned = trust.tlsPinnedFingerprint?.toUpperCase()
  return {
    host,
    // Só servername para nomes DNS (SNI não aceita IP).
    ...(/^[\d.]+$|:/.test(host) ? {} : { servername: host }),
    rejectUnauthorized: true,
    minVersion: 'TLSv1.2',
    ...(extra.length ? { ca: [...rootCertificates, ...extra] } : {}),
    checkServerIdentity: (hostname: string, cert: PeerCertificate) => {
      // O certificado aceito explicitamente vale mesmo com outro nome; qualquer outro segue a regra normal.
      if (pinned && cert.fingerprint256?.toUpperCase() === pinned) return undefined
      return checkServerIdentity(hostname, cert)
    }
  }
}

export interface CertificateInfo {
  fingerprint256: string
  subject: string
  issuer: string
  validTo: string
  /** Código do problema de validação (ex.: DEPTH_ZERO_SELF_SIGNED_CERT, ERR_TLS_CERT_ALTNAME_INVALID). */
  reason: string
  chain: string[]
}

const name = (part: Record<string, string | string[]> | undefined): string => {
  if (!part) return ''
  const value = part['CN'] ?? part['O'] ?? ''
  return Array.isArray(value) ? value.join(', ') : value
}

/**
 * Lê o certificado do servidor sem validar e sem fazer login (nenhuma credencial é enviada).
 * Explícito: lê a saudação, pede AUTH TLS e faz o handshake. Implícito: TLS desde o início.
 */
export function probeCertificate(host: string, port: number, mode: TransferTlsMode, timeoutMs: number, trust: TransferTrust): Promise<CertificateInfo> {
  return new Promise((resolve, reject) => {
    let settled = false
    let tls: TLSSocket | null = null
    let raw: Socket | null = null
    const finish = (err: Error | null, info?: CertificateInfo): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      tls?.destroy()
      raw?.destroy()
      if (err) reject(err)
      else resolve(info!)
    }
    const timer = setTimeout(() => finish(new TransferError('timeout')), Math.min(timeoutMs, 30_000))
    const handshake = (socket?: Socket): void => {
      const options = tlsOptionsFor(host, trust)
      tls = tlsConnect({ ...options, ...(socket ? { socket } : { host, port }), rejectUnauthorized: false }, () => {
        const cert = tls!.getPeerCertificate(true)
        if (!cert || !cert.raw) return finish(new TransferError('tlsCertificateInvalid'))
        // Mesma regra da conexão real: cadeia (com as autoridades extras) e nome.
        let reason = tls!.authorized ? '' : String(tls!.authorizationError ?? '')
        if (!reason) reason = (checkServerIdentity(host, cert) as NodeJS.ErrnoException | undefined)?.code ?? ''
        const chain: string[] = []
        const seen = new Set<string>()
        let current: PeerCertificate | undefined = cert
        while (current?.raw && !seen.has(current.fingerprint256)) {
          seen.add(current.fingerprint256)
          chain.push(toPem(current.raw))
          current = (current as PeerCertificate & { issuerCertificate?: PeerCertificate }).issuerCertificate
        }
        finish(null, { fingerprint256: cert.fingerprint256, subject: name(cert.subject as never), issuer: name(cert.issuer as never), validTo: cert.valid_to, reason, chain: chain.slice(0, 5) })
      })
      tls.once('error', (err) => finish(err))
    }
    if (mode === 'implicit') {
      handshake()
      return
    }
    const socket = netConnect({ host, port })
    raw = socket
    let buffer = ''
    let sentAuth = false
    socket.on('error', (err) => finish(err))
    socket.on('data', (chunk: Buffer) => {
      buffer += chunk.toString('latin1')
      if (buffer.length > 16_384) return finish(new TransferError('protocolFailure'))
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const m = /^(\d{3}) /.exec(line)
        if (!m) continue
        const code = Number(m[1])
        if (!sentAuth) {
          if (code !== 220) return finish(new TransferError('protocolFailure', String(code)))
          sentAuth = true
          socket.write('AUTH TLS\r\n')
        } else {
          if (code !== 234) return finish(new TransferError('unsupportedOperation', String(code)))
          socket.removeAllListeners('data')
          handshake(socket)
          return
        }
      }
    })
  })
}
