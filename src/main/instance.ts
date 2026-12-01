// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Instância aberta com -multiInst: usa os mesmos dados de usuário da principal, então não lê nem grava a sessão
 * (nem a área de trabalho sincronizada) para não sobrescrever a da primeira.
 */
let secondary = false

export const setSecondaryInstance = (on: boolean): void => {
  secondary = on
}

export const isSecondaryInstance = (): boolean => secondary
