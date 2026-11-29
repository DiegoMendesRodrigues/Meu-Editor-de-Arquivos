// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Provedor de hospedagem Git (GitHub hoje; outros depois). O Git Core não conhece provedores: ele só pede,
 * para cada remoto, as variáveis de ambiente efêmeras com a credencial (nunca argumentos nem .git/config).
 */
export interface RemoteProvider {
  id: string
  /** O remoto pertence a este provedor? */
  matches(remoteUrl: string): boolean
  /** Variáveis de ambiente para o Git autenticar neste remoto (ou null, para usar o gerenciador do sistema). */
  credentialEnv(remoteUrl: string): Promise<Record<string, string> | null>
}
