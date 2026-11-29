// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/i18n', () => ({ t: (k: string) => k }))

import { languageFromName, languageLabel } from './languages'
import { NEW_TYPE_GROUPS } from '../newTypes'

describe('linguagens', () => {
  it('reconhece as novas linguagens pela extensão e o Gemfile pelo nome', () => {
    const files = ['a.kt', 'b.kts', 'c.swift', 'd.rb', 'Gemfile', 'e.dart', 'f.R', 'g.r', 'h.pl', 'i.scala', 'j.vb', 'k.vbs', 'l.fs', 'm.m']
    expect(files.map(languageFromName)).toEqual(['kotlin', 'kotlin', 'swift', 'ruby', 'ruby', 'dart', 'r', 'r', 'perl', 'scala', 'vb', 'vb', 'fsharp', 'objective-c'])
    expect(languageFromName('C:\\projeto\\Gemfile')).toBe('ruby')
    expect(['vb', 'fsharp', 'objective-c'].map(languageLabel)).toEqual(['Visual Basic', 'F#', 'Objective-C'])
  })

  it('reconhece Julia, Elixir, Clojure, Pascal/Delphi, Solidity, HLSL, Cypher e os formatos de dados', () => {
    const files = ['a.jl', 'b.ex', 'c.clj', 'd.cljc', 'e.pas', 'f.dpr', 'g.dfm', 'h.dproj', 'i.sol', 'j.hlsl', 'k.cypher', 'l.cql',
      'm.tf', 'n.hcl', 'o.bicep', 'p.graphql', 'q.gql', 'r.proto', 's.handlebars', 't.hbs', 'u.twig', 'v.pug', 'w.cshtml', 'x.liquid']
    expect(files.map(languageFromName)).toEqual(['julia', 'elixir', 'clojure', 'clojure', 'pascal', 'pascal', 'pascal', 'xml', 'sol', 'hlsl',
      'cypher', 'cypher', 'hcl', 'hcl', 'bicep', 'graphql', 'graphql', 'proto', 'handlebars', 'handlebars', 'twig', 'pug', 'razor', 'liquid'])
  })

  it('Novo: Programação, Scripts e Dados em ordem pela extensão, com realce', () => {
    for (const key of ['newGroup.code', 'newGroup.scripts', 'newGroup.data']) {
      const exts = NEW_TYPE_GROUPS.find((g) => g.titleKey === key)!.types.map((t) => t.ext)
      expect(exts).toEqual([...exts].sort())
      for (const ext of exts) if (ext !== 'csv') expect(languageFromName('x.' + ext), ext).not.toBe('plaintext')
    }
  })
})
