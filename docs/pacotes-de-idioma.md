# Pacotes de idioma

O aplicativo vem com seis idiomas embutidos: alemão, espanhol, francês, inglês, português do Brasil e português de Portugal. Outros idiomas são instalados por **pacotes de idioma**. Um pacote é um arquivo ZIP publicado no site, que o usuário instala em **Preferências → Idioma do Meu Editor de Arquivos → Instalar um novo idioma...**.

Este documento define o formato do pacote, a lista publicada no site e as regras que o aplicativo confere antes de instalar.

## Visão geral

```
https://meueditordearquivos.aplicativoia.online/languages/
├── index.json                              ← lista de pacotes disponíveis (lida pelo aplicativo)
├── meu-editor-idioma-it-IT-1.0.0.zip       ← um pacote
└── ...
```

1. A janela "Instalar um novo idioma" lê `languages/index.json`. O processo principal faz isso, só por HTTPS, sem seguir redirecionamentos.
2. O usuário clica em **Instalar** e o aplicativo baixa o ZIP indicado. Antes de extrair, ele confere o tamanho e o SHA-256 que o `index.json` informa.
3. O ZIP é validado (lista de arquivos, `manifest.json`, `messages.json`, manual) e extraído em `userData/languages/<código>/`.
4. O idioma entra no submenu de idiomas e pode ser escolhido na hora.
5. **Desinstalar** apaga a pasta. Se o idioma removido estava em uso, o aplicativo volta para o idioma do sistema operacional; se esse idioma não estiver disponível, volta para o inglês.

## O arquivo ZIP

Nome: `meu-editor-idioma-<código>-<versão>.zip` (ex.: `meu-editor-idioma-it-IT-1.0.0.zip`).

Conteúdo (na raiz do ZIP, sem pasta envolvendo):

```
manifest.json         obrigatório: identificação do pacote e integridade dos arquivos
messages.json         obrigatório: os textos da interface
manual/index.html     opcional: manual do usuário traduzido (Ajuda → Manual do usuário)
manual/img/*.png      opcional: telas do manual (também .jpg, .jpeg ou .webp)
```

Nenhum outro arquivo é aceito. Se o ZIP tiver pastas, links simbólicos, caminhos com `..`, `\`, `:` ou nomes começados por ponto, o pacote inteiro é recusado.

Limites do ZIP:

| Item | Limite |
|---|---|
| Tamanho do ZIP | 40 MB |
| Total descompactado | 80 MB |
| Número de arquivos | 400 |
| `messages.json` | 4 MB |
| `manual/index.html` | 4 MB |
| Cada imagem | 5 MB |
| Compressão | só *stored* (0) ou *deflate* (8); sem criptografia e sem ZIP64 |

### manifest.json

```json
{
  "format": 1,
  "code": "it-IT",
  "name": "Italiano",
  "englishName": "Italian",
  "version": "1.0.0",
  "appVersion": "1.2.0",
  "baseLocale": "en",
  "monaco": "it",
  "files": {
    "messages.json": "<sha256 em hexadecimal minúsculo>",
    "manual/index.html": "<sha256>",
    "manual/img/s01-main.png": "<sha256>"
  }
}
```

| Campo | Regra |
|---|---|
| `format` | Sempre `1` (versão deste formato). |
| `code` | Etiqueta BCP 47 com idioma e, opcionalmente, região: `^[a-z]{2,3}(-[A-Z]{2})?$`. Não pode ser um idioma embutido (`de`, `en`, `es`, `fr`, `pt-BR`, `pt-PT`). |
| `name` | Nome do idioma no próprio idioma, como aparece no menu (até 40 caracteres, sem `<`, `>` nem caracteres de controle). |
| `englishName` | Nome em inglês, usado para pedir ao Assistente de IA que responda nesse idioma (só letras, espaços, hífen e parênteses, até 40 caracteres). |
| `version` | Versão do pacote (`x.y.z`). Uma versão maior no `index.json` aparece como **Atualizar**. |
| `appVersion` | Versão do aplicativo da qual os textos foram tirados (`x.y.z`). O aplicativo recusa pacotes feitos para uma versão maior que a dele. |
| `baseLocale` | Idioma embutido usado para o que o pacote não traz: textos que faltam, páginas do site (suporte, planos) e corretor ortográfico. Normalmente `en`. |
| `monaco` | Opcional. Tradução interna do editor Monaco: `cs`, `de`, `es`, `fr`, `it`, `ja`, `ko`, `pl`, `pt-br`, `ru`, `tr`, `zh-cn` ou `zh-tw`. Sem ele, o Monaco fica no idioma de `baseLocale`. |
| `files` | SHA-256 de **todos** os outros arquivos do ZIP. Arquivo sem hash, hash diferente ou hash de arquivo inexistente recusa o pacote. |

### messages.json

Um objeto JSON plano: **chave da interface → texto traduzido**. As chaves são as mesmas dos dicionários em `src/shared/i18n/` (o português do Brasil é a referência).

```json
{
  "menu.file": "File",
  "menu.file.open": "Apri...",
  "doc.untitled": "Senza titolo {n}",
  "status.lines": "{n} righe",
  "status.lines.one": "{n} riga"
}
```

Regras:

- **Variáveis:** `{nome}` tem de aparecer exatamente com os mesmos nomes do texto em português. Um texto com variável a mais ou a menos é descartado, e no lugar dele vale o texto de `baseLocale`.
- **Plural:** a chave sem sufixo é o plural; `chave.one` é o singular, usado quando as regras de plural do idioma (`Intl.PluralRules`) pedem `one`.
- **Chaves desconhecidas** (de outra versão do aplicativo) são ignoradas. **Chaves que faltam** usam o texto de `baseLocale`; a janela de idiomas mostra a cobertura em %.
- **Conteúdo:** só texto; nada é interpretado como HTML. Cada texto tem no máximo 4.000 caracteres e não pode ter caracteres de controle além de quebra de linha e tabulação.
- **Termos que não se traduzem:** nomes de produtos e formatos (Git, GitHub, GitLab, JSON, CSV, SFTP, UTF-8, ANSI, Ollama...) e atalhos de teclado (`Ctrl+S`).

### manual/

- `manual/index.html`: o manual completo numa página, gerado pelo mesmo processo dos idiomas embutidos (`npm run langpack`), com as imagens em `manual/img/`.
- O aplicativo abre o manual numa janela própria, **sem JavaScript**, que só carrega arquivos da pasta do manual. Links `http(s)` abrem no navegador do sistema e qualquer outro recurso é bloqueado.
- Sem manual no pacote, **Ajuda → Manual do usuário** abre o manual de `baseLocale`.

## index.json (no site)

```json
{
  "format": 1,
  "packs": [
    {
      "code": "it-IT",
      "name": "Italiano",
      "englishName": "Italian",
      "version": "1.0.0",
      "appVersion": "1.2.0",
      "file": "meu-editor-idioma-it-IT-1.0.0.zip",
      "size": 3456789,
      "sha256": "<sha256 do ZIP>",
      "coverage": 100
    }
  ]
}
```

- `file` é só o nome do arquivo, na mesma pasta `languages/`. O aplicativo monta o endereço sozinho e não aceita URLs nem caminhos.
- `size` e `sha256` são do ZIP inteiro. O download para ao passar de `size` e o hash é conferido antes de abrir o ZIP.
- O `index.json` tem no máximo 256 KB e 200 pacotes.
- `coverage` (0–100) é informativo.

## Segurança

- **Origem fixa:** toda a rede fica no processo principal, só para `https://meueditordearquivos.aplicativoia.online/languages/`. Não há redirecionamentos (`redirect: 'error'`); há tempo limite e limite de tamanho no download.
- **Integridade:** o SHA-256 do ZIP vem do `index.json`, e o de cada arquivo vem do `manifest.json`.
- **Extração segura:** o leitor de ZIP é próprio, com os limites da tabela acima, e só aceita a lista fechada de nomes. A instalação acontece numa pasta temporária, que depois é renomeada.
- **Textos inertes:** o Renderer recebe os textos já validados e os mostra como texto (React). Variáveis divergentes são descartadas.
- **Revalidação:** a cada abertura o aplicativo confere de novo o `manifest.json` e os hashes. Um pacote alterado no disco não é carregado.
- **Manual isolado:** sandbox, sem JavaScript, só arquivos da pasta do manual.

## Como gerar um pacote (mantenedor)

1. Crie `langpacks/<código>/manifest.json` (sem `files`; eles são calculados) e `langpacks/<código>/messages.json` com todas as chaves de `src/shared/i18n` (o teste `languagePack.test.ts` mostra as que faltam e as variáveis erradas).
2. Escreva o manual em `docs/manual/src/<código>.md`, com a mesma estrutura de seções e imagens do `pt-BR.md`.
   Crie também `langpacks/<código>/demo.json` com os dados de exemplo das telas (documentos, nomes, CSV, mensagens do Git), no modelo de `langpacks/it-IT/demo.json`. Ele não entra no ZIP.
3. Rode `npm run langpack -- <código>`. Ele:
   - confere os textos;
   - compila o aplicativo;
   - captura as telas do manual com o pacote instalado;
   - gera `manual/index.html`;
   - cria `dist-langpacks/meu-editor-idioma-<código>-<versão>.zip` e atualiza `dist-langpacks/index.json`.
4. Envie o ZIP e o `index.json` para a pasta `languages/` do site.

Para só montar o ZIP com telas já capturadas: `npm run langpack -- <código> --no-capture`.

Para capturar as telas de vários pacotes de uma vez: `npx tsx scripts/capture-manual.mts <código> <código>...`, depois `npm run langpack -- <código> --no-capture` para cada um.

Pacotes disponíveis em `langpacks/`: italiano (`it-IT`), japonês (`ja-JP`), chinês simplificado (`zh-CN`), chinês tradicional (`zh-TW`), hindi (`hi-IN`), bengali (`bn-BD` e `bn`), indonésio (`id-ID` e `id`), urdu (`ur-PK`, manual da direita para a esquerda), vietnamita (`vi-VN`), russo (`ru-RU`), suaíli (`sw`) e neerlandês (`nl`).
