// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Registro dos provedores: liga as credenciais de cada um ao Git Core. */
import { setRemoteCredentials } from '../git/service'
import type { RemoteProvider } from './provider-interface'

const providers: RemoteProvider[] = []

export function registerProvider(provider: RemoteProvider): void {
  if (!providers.some((p) => p.id === provider.id)) providers.push(provider)
  setRemoteCredentials(credentialsFor)
}

/** Credencial do primeiro provedor que reconhece o remoto; nenhum provedor = gerenciador do sistema. */
export async function credentialsFor(remoteUrl: string): Promise<Record<string, string> | null> {
  const provider = providers.find((p) => p.matches(remoteUrl))
  return provider ? provider.credentialEnv(remoteUrl) : null
}

export const providerFor = (remoteUrl: string): RemoteProvider | undefined => providers.find((p) => p.matches(remoteUrl))

/** Só para testes. */
export function clearProviders(): void {
  providers.length = 0
  setRemoteCredentials(null)
}
