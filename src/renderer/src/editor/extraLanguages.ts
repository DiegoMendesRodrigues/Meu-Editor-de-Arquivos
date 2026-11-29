// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type * as Monaco from 'monaco-editor'

/** Linguagens que o Monaco não traz de fábrica: LaTeX e TOML (realce simples). */
export function registerExtraLanguages(monaco: typeof Monaco): void {
  monaco.languages.register({ id: 'latex', extensions: ['.tex'], aliases: ['LaTeX'] })
  monaco.languages.setLanguageConfiguration('latex', {
    comments: { lineComment: '%' },
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')']
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '$', close: '$' }
    ]
  })
  monaco.languages.setMonarchTokensProvider('latex', {
    tokenizer: {
      root: [
        [/%.*$/, 'comment'],
        [/\\(begin|end)\b/, 'keyword'],
        [/\\[a-zA-Z@]+\*?/, 'keyword'],
        [/\\./, 'string.escape'],
        [/\$\$/, { token: 'string', next: '@displayMath' }],
        [/\$/, { token: 'string', next: '@inlineMath' }],
        [/[{}[\]]/, 'delimiter.bracket']
      ],
      inlineMath: [
        [/[^$\\]+/, 'string'],
        [/\\./, 'string'],
        [/\$/, { token: 'string', next: '@pop' }]
      ],
      displayMath: [
        [/[^$\\]+/, 'string'],
        [/\\./, 'string'],
        [/\$\$/, { token: 'string', next: '@pop' }],
        [/\$/, 'string']
      ]
    }
  })

  monaco.languages.register({ id: 'toml', extensions: ['.toml'], aliases: ['TOML'] })
  monaco.languages.setLanguageConfiguration('toml', {
    comments: { lineComment: '#' },
    brackets: [
      ['[', ']'],
      ['{', '}']
    ],
    autoClosingPairs: [
      { open: '[', close: ']' },
      { open: '{', close: '}' },
      { open: '"', close: '"' }
    ]
  })
  monaco.languages.setMonarchTokensProvider('toml', {
    tokenizer: {
      root: [
        [/#.*$/, 'comment'],
        [/^\s*\[\[?[^\]]+\]\]?/, 'type'],
        [/^\s*[A-Za-z0-9_.\-"']+(?=\s*=)/, 'variable'],
        [/"""/, { token: 'string', next: '@multi' }],
        [/"([^"\\]|\\.)*"/, 'string'],
        [/'[^']*'/, 'string'],
        [/\b(true|false)\b/, 'keyword'],
        [/\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?/, 'number'],
        [/[+-]?(0x[0-9a-fA-F_]+|\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?)/, 'number'],
        [/[=,{}[\]]/, 'delimiter']
      ],
      multi: [
        [/[^"]+/, 'string'],
        [/"""/, { token: 'string', next: '@pop' }],
        [/"/, 'string']
      ]
    }
  })

  // HLSL (shaders do DirectX): o Monaco não traz essa linguagem.
  monaco.languages.register({ id: 'hlsl', extensions: ['.hlsl'], aliases: ['HLSL', 'Shader'] })
  monaco.languages.setLanguageConfiguration('hlsl', {
    comments: { lineComment: '//', blockComment: ['/*', '*/'] },
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')']
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"' }
    ]
  })
  monaco.languages.setMonarchTokensProvider('hlsl', {
    keywords: [
      'break', 'case', 'cbuffer', 'const', 'continue', 'default', 'discard', 'do', 'else', 'extern', 'for', 'groupshared',
      'if', 'in', 'inline', 'inout', 'nointerpolation', 'out', 'packoffset', 'register', 'return', 'row_major', 'column_major',
      'sampler', 'shared', 'static', 'struct', 'switch', 'tbuffer', 'technique', 'pass', 'typedef', 'uniform', 'volatile', 'while', 'true', 'false'
    ],
    types: [
      'void', 'bool', 'int', 'uint', 'dword', 'half', 'float', 'double', 'min16float', 'min16int', 'min16uint',
      'bool2', 'bool3', 'bool4', 'int2', 'int3', 'int4', 'uint2', 'uint3', 'uint4', 'half2', 'half3', 'half4',
      'float2', 'float3', 'float4', 'float2x2', 'float3x3', 'float4x4', 'float3x4', 'float4x3', 'double2', 'double3', 'double4',
      'matrix', 'vector', 'SamplerState', 'SamplerComparisonState', 'Texture1D', 'Texture2D', 'Texture3D', 'TextureCube',
      'Texture2DArray', 'RWTexture2D', 'Buffer', 'RWBuffer', 'StructuredBuffer', 'RWStructuredBuffer', 'ByteAddressBuffer', 'RWByteAddressBuffer'
    ],
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/\/\*/, { token: 'comment', next: '@comment' }],
        [/^\s*#\s*\w+/, 'keyword.directive'],
        [/\bSV_\w+\b|\b(POSITION|NORMAL|TEXCOORD|COLOR|TANGENT|BINORMAL)\d*\b/, 'annotation'],
        [/[A-Za-z_]\w*/, { cases: { '@keywords': 'keyword', '@types': 'type', '@default': 'identifier' } }],
        [/"([^"\\]|\\.)*"/, 'string'],
        [/(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)?[fFhHlLuU]?/, 'number'],
        [/0[xX][0-9a-fA-F]+[uUlL]?/, 'number'],
        [/[{}()[\]]/, '@brackets'],
        [/[;,.]/, 'delimiter']
      ],
      comment: [
        [/[^/*]+/, 'comment'],
        [/\*\//, { token: 'comment', next: '@pop' }],
        [/[/*]/, 'comment']
      ]
    }
  })
}
