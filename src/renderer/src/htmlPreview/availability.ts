// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir HTML: quando o documento pode ser visualizado. Vale a linguagem já reconhecida pelo app (`html`, que o
 * mapa de extensões dá a .html e .htm); a extensão só entra como reserva para texto sem linguagem. Arquivos grandes
 * (editados por janelas) ficam de fora: o preview precisa do texto inteiro.
 */
export function isHtmlPreviewable(doc: { language: string; name: string; large?: unknown } | null | undefined): boolean {
  if (!doc || doc.large) return false
  if (doc.language === 'html') return true
  return (doc.language === 'plaintext' || doc.language === '') && /\.html?$/i.test(doc.name)
}
