// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Pesquisar → Substituição múltipla: vários pares localizar/substituir aplicados em sequência, na ordem da
 * lista (cada regra vê o resultado da anterior). Roda na thread de ferramentas do Renderer, com tempo limite,
 * para uma expressão regular custosa não travar a janela. As regras ficam só na memória.
 */

export interface MultiReplaceRule {
  id: string
  search: string
  replace: string
  useRegex: boolean
  matchCase: boolean
  wholeWord: boolean
  enabled: boolean
}

export interface MultiReplaceOutcome {
  text: string
  counts: Record<string, number>
  total: number
}

export class RuleError extends Error {
  constructor(
    readonly ruleIndex: number,
    readonly detail: string
  ) {
    super(detail)
  }
}

/** Limite de substituições por regra (um padrão vazio por engano não gera milhões de trocas). */
export const MAX_REPLACEMENTS_PER_RULE = 1_000_000

export function ruleRegex(rule: MultiReplaceRule): RegExp {
  const source = rule.useRegex ? rule.search : rule.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const bounded = rule.wholeWord ? `(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_])` : source
  // A marca "u" só com palavra inteira (\p{L}): sem ela, escapes como \- continuam valendo na expressão.
  return new RegExp(bounded, `g${rule.matchCase ? '' : 'i'}${rule.wholeWord ? 'u' : ''}`)
}

/** Confere as regras ligadas antes de executar; a primeira inválida é apontada (índice na lista). */
export function validateRules(rules: MultiReplaceRule[]): RuleError | null {
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i]!
    if (!rule.enabled) continue
    if (rule.search === '') return new RuleError(i, 'empty')
    try {
      ruleRegex(rule)
    } catch (err) {
      return new RuleError(i, err instanceof Error ? err.message : String(err))
    }
  }
  return null
}

/** Aplica as regras ligadas, em ordem. Com `previewOnly`, conta sem mudar o texto devolvido. */
export function applyRules(text: string, rules: MultiReplaceRule[]): MultiReplaceOutcome {
  const invalid = validateRules(rules)
  if (invalid) throw invalid
  const counts: Record<string, number> = {}
  let current = text
  for (const rule of rules) {
    if (!rule.enabled) {
      counts[rule.id] = 0
      continue
    }
    const re = ruleRegex(rule)
    let count = 0
    current = current.replace(re, (...args: unknown[]) => {
      count++
      if (count > MAX_REPLACEMENTS_PER_RULE) return String(args[0])
      // Com expressão regular, $1, $2, $& e $<nome> funcionam como no JavaScript.
      if (!rule.useRegex) return rule.replace
      const match = String(args[0])
      const groups = (typeof args[args.length - 1] === 'object' ? args[args.length - 1] : undefined) as Record<string, string> | undefined
      const captures = args.slice(1, groups ? -3 : -2) as (string | undefined)[]
      return expandReplacement(rule.replace, match, captures, groups)
    })
    counts[rule.id] = Math.min(count, MAX_REPLACEMENTS_PER_RULE)
  }
  return { text: current, counts, total: Object.values(counts).reduce((s, n) => s + n, 0) }
}

/** $&, $1…$99, $<nome> e $$ (sem $` e $', que repetiriam o documento inteiro). */
function expandReplacement(template: string, match: string, captures: (string | undefined)[], groups?: Record<string, string>): string {
  return template.replace(/\$(\$|&|<([^>]+)>|(\d{1,2}))/g, (all, token: string, name?: string, num?: string) => {
    if (token === '$') return '$'
    if (token === '&') return match
    if (name !== undefined) return groups?.[name] ?? ''
    if (num !== undefined) {
      const idx = Number(num)
      return idx >= 1 && idx <= captures.length ? (captures[idx - 1] ?? '') : all
    }
    return all
  })
}

let seq = 0
export const newRule = (partial: Partial<MultiReplaceRule> = {}): MultiReplaceRule => ({
  id: `rule-${Date.now().toString(36)}-${++seq}`,
  search: '',
  replace: '',
  useRegex: false,
  matchCase: false,
  wholeWord: false,
  enabled: true,
  ...partial
})

/** Move a regra na lista (ordem de execução). */
export function moveRule(rules: MultiReplaceRule[], index: number, delta: -1 | 1): MultiReplaceRule[] {
  const target = index + delta
  if (target < 0 || target >= rules.length) return rules
  const next = [...rules]
  ;[next[index], next[target]] = [next[target]!, next[index]!]
  return next
}
