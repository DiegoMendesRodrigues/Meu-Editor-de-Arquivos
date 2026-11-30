// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Cliente Telnet mínimo (RFC 854/855), só para equipamentos legados. Negocia ECHO, SUPPRESS-GO-AHEAD, NAWS
 * (tamanho da janela, RFC 1073) e TERMINAL-TYPE (RFC 1091); qualquer outra opção é recusada. Não existe login
 * automático: o usuário digita usuário e senha no próprio terminal, e nada disso é guardado.
 * A parte de protocolo é pura (sem rede), para os testes.
 */
export const IAC = 255
export const DONT = 254
export const DO = 253
export const WONT = 252
export const WILL = 251
export const SB = 250
export const SE = 240

export const OPT_ECHO = 1
export const OPT_SGA = 3
export const OPT_TTYPE = 24
export const OPT_NAWS = 31

const TTYPE_IS = 0
const TTYPE_SEND = 1

/** Opções que o servidor pode ligar do lado dele (respondemos DO). */
const ACCEPT_REMOTE = new Set([OPT_ECHO, OPT_SGA])
/** Opções que aceitamos ligar do nosso lado (respondemos WILL). */
const ACCEPT_LOCAL = new Set([OPT_SGA, OPT_NAWS, OPT_TTYPE])

type ParseState = 'data' | 'iac' | 'option' | 'sb' | 'sbIac'

export class TelnetProtocol {
  private state: ParseState = 'data'
  private verb = 0
  private sb: number[] = []
  /** Estado já respondido por opção, para não entrar em laço de negociação. */
  private local = new Map<number, boolean>()
  private remote = new Map<number, boolean>()
  private size = { cols: 80, rows: 24 }

  constructor(private readonly termType: string) {}

  /** Separa os dados do terminal dos comandos Telnet e devolve as respostas a enviar ao servidor. */
  receive(chunk: Buffer): { data: Buffer; reply: Buffer } {
    const data: number[] = []
    const reply: number[] = []
    for (const byte of chunk) {
      switch (this.state) {
        case 'data':
          if (byte === IAC) this.state = 'iac'
          else data.push(byte)
          break
        case 'iac':
          if (byte === IAC) {
            data.push(IAC)
            this.state = 'data'
          } else if (byte === WILL || byte === WONT || byte === DO || byte === DONT) {
            this.verb = byte
            this.state = 'option'
          } else if (byte === SB) {
            this.sb = []
            this.state = 'sb'
          } else this.state = 'data' // NOP, GA, AYT... ignorados
          break
        case 'option':
          reply.push(...this.negotiate(this.verb, byte))
          this.state = 'data'
          break
        case 'sb':
          if (byte === IAC) this.state = 'sbIac'
          else if (this.sb.length < 1024) this.sb.push(byte)
          break
        case 'sbIac':
          if (byte === SE) {
            reply.push(...this.subnegotiation(this.sb))
            this.state = 'data'
          } else {
            if (byte === IAC && this.sb.length < 1024) this.sb.push(IAC)
            this.state = 'sb'
          }
          break
      }
    }
    return { data: Buffer.from(data), reply: Buffer.from(reply) }
  }

  private negotiate(verb: number, option: number): number[] {
    if (verb === WILL || verb === WONT) {
      const want = verb === WILL && ACCEPT_REMOTE.has(option)
      if (this.remote.get(option) === want) return []
      this.remote.set(option, want)
      return [IAC, want ? DO : DONT, option]
    }
    const want = verb === DO && ACCEPT_LOCAL.has(option)
    if (this.local.get(option) === want) return []
    this.local.set(option, want)
    const out = [IAC, want ? WILL : WONT, option]
    if (want && option === OPT_NAWS) out.push(...this.nawsBytes())
    return out
  }

  private subnegotiation(sb: number[]): number[] {
    if (sb[0] === OPT_TTYPE && sb[1] === TTYPE_SEND && this.local.get(OPT_TTYPE)) {
      return [IAC, SB, OPT_TTYPE, TTYPE_IS, ...Buffer.from(this.termType.toUpperCase(), 'ascii'), IAC, SE]
    }
    return []
  }

  private nawsBytes(): number[] {
    const out = [IAC, SB, OPT_NAWS]
    for (const v of [this.size.cols, this.size.rows]) {
      const hi = (v >> 8) & 0xff
      const lo = v & 0xff
      out.push(hi, ...(hi === IAC ? [IAC] : []), lo, ...(lo === IAC ? [IAC] : []))
    }
    out.push(IAC, SE)
    return out
  }

  /** Novo tamanho: avisa o servidor se o NAWS estiver combinado. */
  resize(cols: number, rows: number): Buffer | null {
    this.size = { cols, rows }
    return this.local.get(OPT_NAWS) ? Buffer.from(this.nawsBytes()) : null
  }

  /** O que foi digitado → bytes Telnet (IAC duplicado; Enter vira CR LF, como no PuTTY). */
  encodeInput(text: string): Buffer {
    const raw = Buffer.from(text.replace(/\r(?!\n)/g, '\r\n'), 'utf8')
    const out: number[] = []
    for (const b of raw) {
      out.push(b)
      if (b === IAC) out.push(IAC)
    }
    return Buffer.from(out)
  }
}
