# Publicação na Microsoft Store

Material para publicar a versão **1.2.0** do Meu Editor de Arquivos na Microsoft Store, nos **20 idiomas** do aplicativo. O idioma principal é o **português do Brasil**.

| Pasta | Idioma | Mercado na Store | Observação |
|---|---|---|---|
| `pt-BR/` | Português (Brasil) | `pt-BR` | padrão |
| `pt-PT/` | Português (Portugal) | `pt-PT` | |
| `en/` | Inglês | `en-US` | |
| `es/` | Espanhol | `es-ES` | |
| `fr/` | Francês | `fr-FR` | |
| `de/` | Alemão | `de-DE` | |
| `it-IT/` | Italiano | `it-IT` | pacote de idioma |
| `ja-JP/` | Japonês | `ja-JP` | pacote de idioma |
| `zh-CN/` | Chinês simplificado | `zh-CN` | pacote de idioma |
| `zh-TW/` | Chinês tradicional | `zh-TW` | pacote de idioma |
| `hi-IN/` | Hindi | `hi-IN` | pacote de idioma |
| `bn-BD/` | Bengali (Bangladesh) | `bn-BD` | pacote de idioma |
| `bn/` | Bengali | `bn-IN` | a Store não tem "bn" sozinho: o pacote genérico vai como bengali da Índia |
| `id-ID/` | Indonésio | `id-ID` | pacote de idioma |
| `id/` | Indonésio | — | igual ao `id-ID` (a Store só tem `id-ID`); não é enviado à parte |
| `ur-PK/` | Urdu | `ur-PK` | pacote de idioma (texto da direita para a esquerda) |
| `vi-VN/` | Vietnamita | `vi-VN` | pacote de idioma |
| `ru-RU/` | Russo | `ru-RU` | pacote de idioma |
| `sw/` | Suaíli | `sw-KE` | a Store não tem "sw" sozinho |
| `nl/` | Neerlandês | `nl-NL` | a Store não tem "nl" sozinho |
| `images/` | Todos | — | logotipos da página da loja (300x300 e 1080x1080) |

São 19 páginas na Store (o `id/` repete o `id-ID/`). Os mesmos códigos de mercado estão em `appx.languages` do `electron-builder.store.yml`: a Store só deixa criar página para um idioma que o pacote declara.

Cada `listing.md` traz os campos da página: descrição, novidades da 1.2.0, recursos (até 20), termos de pesquisa (até 7), legendas das telas e endereços. As 10 telas de cada pasta mostram o aplicativo no idioma da página; nos pacotes de idioma, com o pacote instalado. Ordem: tela principal, instalação de um idioma (Preferências → Idioma → "Instalar um novo idioma..."), faixa de opções, Git, console SSH/Telnet, Transferências, consulta SQL em CSV, Exibir HTML, arquivo grande e JSON em árvore.

## Associações de extensões no pacote

O pacote da Store declara as extensões de `src/shared/fileAssociations.ts` (`ASSOC_GROUPS`) no manifesto, pelo `fileAssociations` do `electron-builder.store.yml`: assim o aplicativo aparece em "Abrir com" e em Aplicativos padrão logo após a instalação. Dentro do pacote, a janela "Associar com as seguintes extensões" não grava nada (o registro é virtualizado) e só abre os Aplicativos padrão. Ficam fora os tipos executáveis que o Windows não deixa um pacote associar (`bat`, `cmd`, `vbs`, `js`, `mjs`, `cjs`, `ps1`, `psm1`). O `electron-builder.yml` continua sem `fileAssociations`, para o instalador NSIS não registrar tudo.

## Passo a passo

1. **Reserve o nome** no [Partner Center](https://partner.microsoft.com/dashboard): Aplicativos e jogos → Novo produto → Aplicativo MSIX ou PWA → "Meu Editor de Arquivos".
2. **Copie a identidade do produto** (Gerenciamento do produto → Identidade do produto) para `electron-builder.yml`, seção `appx`:
   - `identityName` ← *Package/Identity/Name*
   - `publisher` ← *Package/Identity/Publisher* (começa com `CN=`)
   - `publisherDisplayName` ← *Package/Properties/PublisherDisplayName*
3. **Atualize as telas e os logotipos** (se a interface mudou):
   ```
   npm run manual
   npm run langpack -- it-IT        (um por pacote de idioma: captura as telas com o pacote instalado)
   npm run build
   npx tsx scripts/capture-store-languages.mts
   npm run store:assets
   ```
   `capture-store-languages.mts` captura a janela "Instalar um novo idioma" nos 20 idiomas, com um site de idiomas falso em loopback (`MEA_TEST_LANGUAGES_URL`), em `docs/store/<pasta>/screenshots/src-languages.png`. `store:assets` precisa do Python com Pillow (`pip install pillow`) e gera `build/appx/` (logotipos do pacote), `docs/store/images/` e `docs/store/<pasta>/screenshots/01..10-*.png`.
4. **Gere o pacote** no Windows (precisa do Windows SDK, que traz o `makeappx`):
   ```
   npm run dist:store
   ```
   O script usa `electron-builder.store.yml` (estende o `electron-builder.yml` com as associações e os 20 idiomas). Saem em `dist/` os arquivos `meu-editor-de-arquivos-1.2.0-x64.appx` e `-arm64.appx` (a pasta `dist/` não vai para o Git). A loja assina o pacote; não é preciso certificado próprio.
   Num computador x64, o `.appx` de ARM64 pode falhar com `spawn UNKNOWN` (o electron-builder tenta rodar o `makeappx` de ARM64). Gere o de ARM64 à parte com o kit x64, no PowerShell:
   ```
   $env:ELECTRON_BUILDER_WINDOWS_KITS_PATH = "$env:LOCALAPPDATA\electron-builder\Cache\win-codesign@1.1.0\<pasta windows-kits-bundle>\x64"
   npx electron-builder --config electron-builder.store.yml --win appx --arm64
   ```
5. **Crie o envio** no Partner Center (Aplicativos e jogos → Meu Editor de Arquivos → Iniciar envio, ou Atualizar no envio anterior):
   - **Preços e disponibilidade:** gratuito, todos os mercados.
   - **Propriedades:** categoria Ferramentas de desenvolvimento (secundária Produtividade); marque que o aplicativo acessa a internet (conta, nuvem, Git, SSH, FTP) e informe a política de privacidade.
   - **Classificação etária:** responda ao questionário (sem conteúdo sensível).
   - **Pacotes:** envie os dois `.appx` de `dist/` (x64 e ARM64) e confira se a versão aparece como 1.2.0.0 e se os 19 idiomas foram reconhecidos.
   - **Listagens da Store:** em "Gerenciar idiomas adicionais", marque os 19 mercados da tabela. Comece pelo Português (Brasil) e, em cada idioma, copie os campos do `listing.md` da pasta (nome, descrição, novidades, recursos, termos de pesquisa, endereços) e envie as 10 telas de `screenshots/` na ordem dos números, com as legendas. Os logotipos de `images/` vão em "Logotipos da Store". No `id-ID` use a pasta `id-ID/`; no `bn-IN`, a pasta `bn/`; no `sw-KE`, a `sw/`; no `nl-NL`, a `nl/`.
   - **Notas para a certificação:** informe que a conta da nuvem é opcional (tudo funciona sem login) e que o console SSH/Telnet, as Transferências e o Git só se conectam a servidores que o usuário configura.
6. **Envie para certificação.** O endereço da loja (`https://apps.microsoft.com/detail/9P9LZ413B1XL`, ID da Store 9P9LZ413B1XL) já está em `website/includes/bootstrap.php` (`STORE_URL`); o botão "Microsoft Store" do site só abre a página depois que o aplicativo for publicado.

## Vídeos de trailer (pt-BR, en, es)

Trailers de até 180 s em 1920x1080 (H.264 + AAC, `faststart`), com o aplicativo na interface do idioma, narração com a voz do Windows desse idioma e legenda WebVTT. Sem informações da classificação etária (IARC).

1. Grave as cenas em 16:9 (o Electron precisa do `npm run build` atual), um ou mais idiomas por vez:
   ```
   npx tsx scripts/capture-features.mts pt-BR en es --trailer --scene=code,markdown,yourway,ai,api,git,gitlab,ssh,transfer,data,large,detach,languages
   ```
   A narração está em `scripts/narration/trailer.json` (pt-BR), `trailer.en.json` e `trailer.es.json`. Os trechos sem som e os momentos da narração ficam em `dist/store-trailer/parts/<idioma>/`.
2. Monte cada vídeo: `python scripts/compose-trailer.py pt-BR` (depois `en` e `es`; precisa de Pillow e de um ffmpeg completo, `MEA_FFMPEG_FULL`). O script cria os cartões de abertura e encerramento, acelera as cenas longas, junta a narração e grava em `docs/store/trailer/`:
   - `trailer-<idioma>.mp4`;
   - `thumbnail-<idioma>.png` (1920x1080), com a descrição em `thumbnail-<idioma>.txt` (até 255 caracteres; escrita à mão);
   - `trailer-<idioma>.vtt`.
3. No Partner Center: envio → **Listagens da Store** → escolha o idioma (Português (Brasil), English (United States) ou Español (España)) → **Trailers** → **Adicionar trailer**. Envie o vídeo, a miniatura com a descrição e a legenda (closed caption) desse idioma. Se quiser, marque o trailer para aparecer no topo da página do produto.

## Importar as listagens de uma vez (CSV do Partner Center)

Em vez de preencher idioma por idioma, importe todas as listagens com um CSV:

1. Gere a pasta: `python scripts/store-import.py`. Ela lê `docs/store/<pasta>/listing.md` e `screenshots/`, confere os limites da Store (descrição 10.000, novidades 1.500, recurso 200, termo 30, legenda 200; 20 recursos, 7 termos, 10 telas com legenda) e cria:
   - `dist/partner-center-import/listings.csv` (UTF-8 com BOM; uma cópia fica em `docs/store/partner-center-import/listings.csv`);
   - `dist/partner-center-import/images/<mercado>/01..10.png` e `images/logo-300x300.png`;
   - `dist/partner-center-import.zip` (a mesma pasta compactada, para guardar ou enviar a outra pessoa).
2. Colunas: `Field`, `ID`, `Type (Type)`, `default` (o pt-BR) e uma por mercado, em minúsculas: `pt-br`, `pt-pt`, `en-us`, `es-es`, `fr-fr`, `de-de`, `it-it`, `ja-jp`, `zh-cn`, `zh-tw`, `hi-in`, `bn-bd`, `bn-in` (pasta `bn/`), `id-id`, `ur-pk`, `vi-vn`, `ru-ru`, `sw-ke` (pasta `sw/`) e `nl-nl` (pasta `nl/`). A Store não aceita `bn`, `id`, `sw` nem `nl` sozinhos e não aceita duas colunas para o mesmo mercado: o `id/` (igual ao `id-ID/`) fica de fora.
3. Linhas: `Description`, `ReleaseNotes`, `Title`, `ShortTitle`, `SortTitle`, `VoiceTitle`, `ShortDescription` (vazias), `DevStudio`, `CopyrightTrademarkInformation`, `AdditionalLicenseTerms` (vazia), `Feature1..20`, `SearchTerm1..7`, `DesktopScreenshot1..10` com `DesktopScreenshotCaption1..10` e `StoreLogo300x300`. Os caminhos das imagens começam pelo nome da pasta importada (`partner-center-import/images/pt-br/01.png`), como pede a documentação.
4. No Partner Center: Meu Editor de Arquivos → envio → **Listagens da Store** → **Importar/exportar listagens** → **Importar pasta** → escolha `dist/partner-center-import` (descompacte o ZIP antes, se for o caso). A pasta só pode ter um `.csv`.
5. Se o Partner Center recusar a importação (a documentação da Microsoft não publica a lista completa de linhas, e o `ID` de cada linha vem do próprio Partner Center): clique em **Exportar listagens**, abra o CSV exportado e copie para ele, linha a linha pelo `Field`, as colunas de idioma do nosso `listings.csv` (mantendo o `ID` e o `Type` do exportado); salve como "CSV UTF-8" na pasta `partner-center-import` no lugar do nosso e importe de novo. Os erros aparecem na tela e nada é salvo até o arquivo estar sem erros.
6. Confira cada idioma na tela das listagens antes de enviar para certificação.

## Antes de enviar

- A política de privacidade precisa estar no ar: `https://meueditordearquivos.aplicativoia.online/privacidade.php` (já existe no site, nos seis idiomas). Revise o texto com quem cuida da LGPD.
- O pacote da loja não usa o instalador NSIS nem a versão portátil: esses continuam em `npm run dist:win` para quem baixa fora da loja.
- A versão do pacote vem de `package.json` (`1.2.0` → `1.2.0.0`). Cada novo envio precisa de uma versão maior.
