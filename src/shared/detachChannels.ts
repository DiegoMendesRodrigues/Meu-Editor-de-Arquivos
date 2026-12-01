// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Canais IPC das janelas destacadas, sem dependências em tempo de execução (o preload roda em sandbox). */
export const DetachChannels = {
  open: 'detach:open',
  take: 'detach:take',
  giveBack: 'detach:give-back',
  recallAll: 'detach:recall-all',
  reportPaths: 'detach:report-paths',
  focusPath: 'detach:focus-path'
} as const

export const DetachEventChannels = {
  incoming: 'detach:incoming',
  recall: 'detach:recall',
  foreignPaths: 'detach:foreign-paths'
} as const

/** Parâmetro da URL que marca a janela destacada. */
export const DETACH_QUERY = 'detached'
