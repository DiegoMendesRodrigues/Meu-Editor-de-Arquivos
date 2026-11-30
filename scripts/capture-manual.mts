// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Captura as telas do manual do usuário em cada idioma.
 *
 * Abre o aplicativo já compilado (npm run build) com o idioma do sistema trocado, usa arquivos de exemplo no
 * idioma correspondente e salva as imagens em docs/manual/<idioma>/img.
 *
 * Uso: npx tsx scripts/capture-manual.mts [idioma ...]     (sem argumentos, gera os seis idiomas)
 *      npx tsx scripts/capture-manual.mts it-IT          (pacote de idioma: langpacks/it-IT, telas em langpacks/it-IT/manual/img)
 */
import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, parse, resolve } from 'node:path'
import { _electron as electron, expect, type ElectronApplication, type Locator, type Page } from '@playwright/test'
import { LOCALES, registerPack, translate, type Locale, type MessageKey } from '../src/shared/i18n/index.ts'
import { cleanMessages, manifestSchema } from '../src/shared/languagePack.ts'
import { ptBR } from '../src/shared/i18n/pt-BR.ts'
import { startSftpServer } from '../src/main/transfer/testing/sftpServer.ts'
import { FAKE_APP_ID, startFakeGitLab } from '../e2e/fakeGitlab.ts'

/** Idiomas embutidos e os pacotes com dados de exemplo aqui (pacote só quando pedido pelo nome). */
type CapLocale = Locale | 'it-IT'
const PACKS: CapLocale[] = ['it-IT']

interface Demo {
  /** Idioma do sistema passado ao Chromium. */
  system: string
  folder: string
  md: { name: string; text: (editLabel: string) => string }
  json: { name: string; data: unknown }
  badJson: { name: string; text: string }
  txt: { name: string; text: string }
  term: string
  replacement: string
  cloudPath: string
  cloudText: string
  user: { email: string; name: string; password: string }
  scratch: string
  /** Frase com uma palavra errada, para a tela do corretor ortográfico. */
  typo: { text: string; word: string }
}

const DEMOS: Record<CapLocale, Demo> = {
  'it-IT': {
    system: 'it-IT',
    folder: 'miei-documenti',
    md: {
      name: 'benvenuto.md',
      text: (edit) => `# Benvenuto in Meu Editor de Arquivos\n\nQuesto è un **documento di esempio** in Markdown.\n\n## Elenco delle attività\n\n- [x] Aprire una cartella\n- [ ] Rivedere il verbale della riunione\n- [ ] Inviare il rapporto\n\n> Suggerimento: fai clic su **${edit}** per modificare questo documento.\n`
    },
    json: { name: 'cliente.json', data: { nome: 'Anna Rossi', citta: 'Bologna', attivo: true, ordini: [{ id: 1, totale: 120.5 }, { id: 2, totale: 89.9 }] } },
    badJson: { name: 'con-errore.json', text: '{\n  "nome": "Anna Rossi",\n  "citta": "Bologna",\n}\n' },
    txt: { name: 'note.txt', text: 'Lunedì: riunione con il team\nMartedì: preparare la riunione sui risultati\nMercoledì: inviare il verbale della riunione\n' },
    term: 'riunione',
    replacement: 'incontro',
    cloudPath: 'lavoro/verbale-riunione.md',
    cloudText: '# Verbale della riunione\n\nPartecipanti: Anna e Marco.\n',
    user: { email: 'anna.rossi@esempio.it', name: 'Anna Rossi', password: 'la-mia-password-sicura-1' },
    scratch: 'Bozza: idee per la presentazione.\n\tPrimo punto   \n\tSecondo punto',
    // Sem dicionário italiano embutido: o corretor usa o do idioma base (inglês).
    typo: { text: 'Meeting with the cliant on Friday.', word: 'cliant' }
  },
  'pt-BR': {
    system: 'pt-BR',
    folder: 'meus-documentos',
    md: {
      name: 'bem-vindo.md',
      text: (edit) => `# Bem-vindo ao Meu Editor de Arquivos\n\nEste é um **documento de exemplo** em Markdown.\n\n## Lista de tarefas\n\n- [x] Abrir uma pasta\n- [ ] Revisar a ata da reunião\n- [ ] Enviar o relatório\n\n> Dica: clique em **${edit}** para alterar este documento.\n`
    },
    json: { name: 'cliente.json', data: { nome: 'Ana Souza', cidade: 'Recife', ativo: true, pedidos: [{ id: 1, total: 120.5 }, { id: 2, total: 89.9 }] } },
    badJson: { name: 'com-erro.json', text: '{\n  "nome": "Ana Souza",\n  "cidade": "Recife",\n}\n' },
    txt: { name: 'notas.txt', text: 'Segunda: reunião com a equipe\nTerça: preparar a reunião de resultados\nQuarta: enviar a ata da reunião\n' },
    term: 'reunião',
    replacement: 'encontro',
    cloudPath: 'trabalho/ata-da-reuniao.md',
    cloudText: '# Ata da reunião\n\nParticipantes: Ana e Bruno.\n',
    user: { email: 'ana.souza@exemplo.com', name: 'Ana Souza', password: 'minha-senha-segura-1' },
    scratch: 'Rascunho: ideias para a apresentação.\n\tPrimeiro tópico   \n\tSegundo tópico',
    typo: { text: 'Reunião com o clinete na sexta.', word: 'clinete' }
  },
  en: {
    system: 'en-US',
    folder: 'my-documents',
    md: {
      name: 'welcome.md',
      text: (edit) => `# Welcome to Meu Editor de Arquivos\n\nThis is a **sample document** in Markdown.\n\n## Task list\n\n- [x] Open a folder\n- [ ] Review the meeting minutes\n- [ ] Send the report\n\n> Tip: click **${edit}** to change this document.\n`
    },
    json: { name: 'customer.json', data: { name: 'Anna Smith', city: 'Boston', active: true, orders: [{ id: 1, total: 120.5 }, { id: 2, total: 89.9 }] } },
    badJson: { name: 'with-error.json', text: '{\n  "name": "Anna Smith",\n  "city": "Boston",\n}\n' },
    txt: { name: 'notes.txt', text: 'Monday: meeting with the team\nTuesday: prepare the results meeting\nWednesday: send the meeting minutes\n' },
    term: 'meeting',
    replacement: 'session',
    cloudPath: 'work/meeting-minutes.md',
    cloudText: '# Meeting minutes\n\nAttendees: Anna and Brian.\n',
    user: { email: 'anna.smith@example.com', name: 'Anna Smith', password: 'my-secure-password-1' },
    scratch: 'Draft: ideas for the presentation.\n\tFirst topic   \n\tSecond topic',
    typo: { text: 'Meeting with the cliant on Friday.', word: 'cliant' }
  },
  de: {
    system: 'de-DE',
    folder: 'meine-dokumente',
    md: {
      name: 'willkommen.md',
      text: (edit) => `# Willkommen bei Meu Editor de Arquivos\n\nDies ist ein **Beispieldokument** in Markdown.\n\n## Aufgabenliste\n\n- [x] Einen Ordner öffnen\n- [ ] Das Besprechungsprotokoll prüfen\n- [ ] Den Bericht senden\n\n> Tipp: Klicken Sie auf **${edit}**, um dieses Dokument zu ändern.\n`
    },
    json: { name: 'kunde.json', data: { name: 'Anna Schmidt', stadt: 'Hamburg', aktiv: true, bestellungen: [{ id: 1, summe: 120.5 }, { id: 2, summe: 89.9 }] } },
    badJson: { name: 'mit-fehler.json', text: '{\n  "name": "Anna Schmidt",\n  "stadt": "Hamburg",\n}\n' },
    txt: { name: 'notizen.txt', text: 'Montag: Besprechung mit dem Team\nDienstag: die Ergebnisbesprechung vorbereiten\nMittwoch: das Protokoll der Besprechung senden\n' },
    term: 'Besprechung',
    replacement: 'Sitzung',
    cloudPath: 'arbeit/besprechungsprotokoll.md',
    cloudText: '# Besprechungsprotokoll\n\nTeilnehmer: Anna und Bernd.\n',
    user: { email: 'anna.schmidt@beispiel.de', name: 'Anna Schmidt', password: 'mein-sicheres-passwort-1' },
    scratch: 'Entwurf: Ideen für die Präsentation.\n\tErstes Thema   \n\tZweites Thema',
    typo: { text: 'Besprechung mit dem Kundne am Freitag.', word: 'Kundne' }
  },
  es: {
    system: 'es-ES',
    folder: 'mis-documentos',
    md: {
      name: 'bienvenida.md',
      text: (edit) => `# Bienvenido a Meu Editor de Arquivos\n\nEste es un **documento de ejemplo** en Markdown.\n\n## Lista de tareas\n\n- [x] Abrir una carpeta\n- [ ] Revisar el acta de la reunión\n- [ ] Enviar el informe\n\n> Consejo: haz clic en **${edit}** para cambiar este documento.\n`
    },
    json: { name: 'cliente.json', data: { nombre: 'Ana García', ciudad: 'Sevilla', activo: true, pedidos: [{ id: 1, total: 120.5 }, { id: 2, total: 89.9 }] } },
    badJson: { name: 'con-error.json', text: '{\n  "nombre": "Ana García",\n  "ciudad": "Sevilla",\n}\n' },
    txt: { name: 'notas.txt', text: 'Lunes: reunión con el equipo\nMartes: preparar la reunión de resultados\nMiércoles: enviar el acta de la reunión\n' },
    term: 'reunión',
    replacement: 'encuentro',
    cloudPath: 'trabajo/acta-de-la-reunion.md',
    cloudText: '# Acta de la reunión\n\nAsistentes: Ana y Bruno.\n',
    user: { email: 'ana.garcia@ejemplo.es', name: 'Ana García', password: 'mi-contrasena-segura-1' },
    scratch: 'Borrador: ideas para la presentación.\n\tPrimer tema   \n\tSegundo tema',
    typo: { text: 'Reunión con el clinete el viernes.', word: 'clinete' }
  },
  fr: {
    system: 'fr-FR',
    folder: 'mes-documents',
    md: {
      name: 'bienvenue.md',
      text: (edit) => `# Bienvenue dans Meu Editor de Arquivos\n\nVoici un **document d'exemple** en Markdown.\n\n## Liste de tâches\n\n- [x] Ouvrir un dossier\n- [ ] Relire le compte rendu de la réunion\n- [ ] Envoyer le rapport\n\n> Astuce : cliquez sur **${edit}** pour modifier ce document.\n`
    },
    json: { name: 'client.json', data: { nom: 'Anne Martin', ville: 'Lyon', actif: true, commandes: [{ id: 1, total: 120.5 }, { id: 2, total: 89.9 }] } },
    badJson: { name: 'avec-erreur.json', text: '{\n  "nom": "Anne Martin",\n  "ville": "Lyon",\n}\n' },
    txt: { name: 'notes.txt', text: "Lundi : réunion avec l'équipe\nMardi : préparer la réunion de résultats\nMercredi : envoyer le compte rendu de la réunion\n" },
    term: 'réunion',
    replacement: 'rencontre',
    cloudPath: 'travail/compte-rendu-reunion.md',
    cloudText: '# Compte rendu de la réunion\n\nParticipants : Anne et Bruno.\n',
    user: { email: 'anne.martin@exemple.fr', name: 'Anne Martin', password: 'mon-mot-de-passe-sur-1' },
    scratch: "Brouillon : idées pour la présentation.\n\tPremier sujet   \n\tDeuxième sujet",
    typo: { text: 'Réunion avec le cliant vendredi.', word: 'cliant' }
  },
  'pt-PT': {
    system: 'pt-PT',
    folder: 'os-meus-documentos',
    md: {
      name: 'bem-vindo.md',
      text: (edit) => `# Bem-vindo ao Meu Editor de Arquivos\n\nEste é um **documento de exemplo** em Markdown.\n\n## Lista de tarefas\n\n- [x] Abrir uma pasta\n- [ ] Rever a ata da reunião\n- [ ] Enviar o relatório\n\n> Dica: clique em **${edit}** para alterar este documento.\n`
    },
    json: { name: 'cliente.json', data: { nome: 'Ana Pereira', cidade: 'Coimbra', ativo: true, encomendas: [{ id: 1, total: 120.5 }, { id: 2, total: 89.9 }] } },
    badJson: { name: 'com-erro.json', text: '{\n  "nome": "Ana Pereira",\n  "cidade": "Coimbra",\n}\n' },
    txt: { name: 'notas.txt', text: 'Segunda: reunião com a equipa\nTerça: preparar a reunião de resultados\nQuarta: enviar a ata da reunião\n' },
    term: 'reunião',
    replacement: 'encontro',
    cloudPath: 'trabalho/ata-da-reuniao.md',
    cloudText: '# Ata da reunião\n\nParticipantes: Ana e Bruno.\n',
    user: { email: 'ana.pereira@exemplo.pt', name: 'Ana Pereira', password: 'a-minha-palavra-passe-1' },
    scratch: 'Rascunho: ideias para a apresentação.\n\tPrimeiro tópico   \n\tSegundo tópico',
    typo: { text: 'Reunião com o clinete na sexta-feira.', word: 'clinete' }
  }
}

/** Conversa de exemplo do Assistente de IA (respondida por um Ollama falso local) e arquivos extras na nuvem. */
const EXTRAS: Record<CapLocale, { question: string; answer: string; cloud: { path: string; text: string }[] }> = {
  'it-IT': {
    question: 'Riassumi questo documento in tre punti.',
    answer: 'Riepilogo del documento:\n\n1. **Benvenuto** in Meu Editor de Arquivos, con un esempio in Markdown.\n2. **Elenco delle attività**: la cartella è aperta; restano da rivedere il verbale e inviare il rapporto.\n3. **Suggerimento**: il pulsante di modifica passa al testo Markdown.',
    cloud: [{ path: 'lavoro/rapporto-mensile.md', text: '# Rapporto mensile\n\nVendite: +12%.\n' }, { path: 'personale/lista-della-spesa.txt', text: 'Caffè\nPane\nFrutta\n' }, { path: 'progetti/api/config.json', text: '{\n  "ambiente": "collaudo"\n}\n' }]
  },
  'pt-BR': {
    question: 'Resuma este documento em três tópicos.',
    answer: 'Resumo do documento:\n\n1. **Boas-vindas** ao Meu Editor de Arquivos, com um exemplo em Markdown.\n2. **Lista de tarefas**: a pasta já foi aberta; faltam revisar a ata e enviar o relatório.\n3. **Dica**: o botão de edição troca para o texto Markdown.',
    cloud: [{ path: 'trabalho/relatorio-mensal.md', text: '# Relatório mensal\n\nVendas: +12%.\n' }, { path: 'pessoal/lista-de-compras.txt', text: 'Café\nPão\nFrutas\n' }, { path: 'projetos/api/config.json', text: '{\n  "ambiente": "homologação"\n}\n' }]
  },
  'pt-PT': {
    question: 'Resuma este documento em três tópicos.',
    answer: 'Resumo do documento:\n\n1. **Boas-vindas** ao Meu Editor de Arquivos, com um exemplo em Markdown.\n2. **Lista de tarefas**: a pasta já foi aberta; falta rever a ata e enviar o relatório.\n3. **Dica**: o botão de edição muda para o texto Markdown.',
    cloud: [{ path: 'trabalho/relatorio-mensal.md', text: '# Relatório mensal\n\nVendas: +12%.\n' }, { path: 'pessoal/lista-de-compras.txt', text: 'Café\nPão\nFruta\n' }, { path: 'projetos/api/config.json', text: '{\n  "ambiente": "testes"\n}\n' }]
  },
  en: {
    question: 'Summarize this document in three points.',
    answer: 'Document summary:\n\n1. **Welcome** to Meu Editor de Arquivos, with a Markdown sample.\n2. **Task list**: the folder is open; reviewing the minutes and sending the report are pending.\n3. **Tip**: the edit button switches to the Markdown text.',
    cloud: [{ path: 'work/monthly-report.md', text: '# Monthly report\n\nSales: +12%.\n' }, { path: 'personal/shopping-list.txt', text: 'Coffee\nBread\nFruit\n' }, { path: 'projects/api/config.json', text: '{\n  "environment": "staging"\n}\n' }]
  },
  es: {
    question: 'Resume este documento en tres puntos.',
    answer: 'Resumen del documento:\n\n1. **Bienvenida** a Meu Editor de Arquivos, con un ejemplo en Markdown.\n2. **Lista de tareas**: la carpeta ya está abierta; faltan revisar el acta y enviar el informe.\n3. **Consejo**: el botón de edición cambia al texto Markdown.',
    cloud: [{ path: 'trabajo/informe-mensual.md', text: '# Informe mensual\n\nVentas: +12%.\n' }, { path: 'personal/lista-de-compras.txt', text: 'Café\nPan\nFruta\n' }, { path: 'proyectos/api/config.json', text: '{\n  "entorno": "pruebas"\n}\n' }]
  },
  fr: {
    question: 'Résume ce document en trois points.',
    answer: 'Résumé du document :\n\n1. **Bienvenue** dans Meu Editor de Arquivos, avec un exemple en Markdown.\n2. **Liste de tâches** : le dossier est ouvert ; il reste à relire le compte rendu et à envoyer le rapport.\n3. **Astuce** : le bouton de modification passe au texte Markdown.',
    cloud: [{ path: 'travail/rapport-mensuel.md', text: '# Rapport mensuel\n\nVentes : +12 %.\n' }, { path: 'personnel/liste-de-courses.txt', text: 'Café\nPain\nFruits\n' }, { path: 'projets/api/config.json', text: '{\n  "environnement": "recette"\n}\n' }]
  },
  de: {
    question: 'Fasse dieses Dokument in drei Punkten zusammen.',
    answer: 'Zusammenfassung:\n\n1. **Willkommen** bei Meu Editor de Arquivos, mit einem Markdown-Beispiel.\n2. **Aufgabenliste**: Der Ordner ist geöffnet; Protokoll prüfen und Bericht senden stehen noch aus.\n3. **Tipp**: Die Bearbeiten-Schaltfläche wechselt zum Markdown-Text.',
    cloud: [{ path: 'arbeit/monatsbericht.md', text: '# Monatsbericht\n\nUmsatz: +12 %.\n' }, { path: 'privat/einkaufsliste.txt', text: 'Kaffee\nBrot\nObst\n' }, { path: 'projekte/api/config.json', text: '{\n  "umgebung": "test"\n}\n' }]
  }
}

/** Ollama falso em 127.0.0.1: versão, um modelo e a resposta da conversa em streaming (NDJSON). */
function startFakeOllama(answer: string): Promise<{ port: number; close(): void }> {
  const server = createHttpServer((req, res) => {
    res.setHeader('Content-Type', 'application/json')
    if (req.url === '/api/version') return void res.end(JSON.stringify({ version: '0.9.0' }))
    if (req.url === '/api/tags') return void res.end(JSON.stringify({ models: [{ name: 'llama3.2' }] }))
    if (req.url === '/api/chat') {
      req.resume()
      res.setHeader('Content-Type', 'application/x-ndjson')
      for (const piece of answer.match(/[\s\S]{1,24}/g) ?? []) res.write(JSON.stringify({ message: { role: 'assistant', content: piece }, done: false }) + '\n')
      return void res.end(JSON.stringify({ message: { role: 'assistant', content: '' }, done: true }) + '\n')
    }
    res.statusCode = 404
    res.end('{}')
  })
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done({ port: (server.address() as { port: number }).port, close: () => server.close() })))
}

const OUT = resolve('docs/manual')
let API_PORT = 0
/** Site falso dos pacotes de idioma (só o index.json): a janela "Instalar um novo idioma" lista o italiano. */
let LANGUAGES_URL = ''

async function startFakeLanguages(): Promise<{ close: () => void }> {
  const index = {
    format: 1,
    packs: [{ code: 'it-IT', name: 'Italiano', englishName: 'Italian', version: '1.0.0', appVersion: '1.2.0', file: 'meu-editor-idioma-it-IT-1.0.0.zip', size: 2_900_000, sha256: '0'.repeat(64), coverage: 100 }]
  }
  const server = createHttpServer((req, res) => {
    if (req.url === '/languages/index.json') {
      res.setHeader('Content-Type', 'application/json')
      return void res.end(JSON.stringify(index))
    }
    res.statusCode = 404
    res.end()
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  LANGUAGES_URL = `http://127.0.0.1:${(server.address() as { port: number }).port}`
  return { close: () => server.close() }
}
/** Controle de versão: mensagem do primeiro commit, linha nova no arquivo de notas e a mensagem do próximo commit. */
const GIT_DEMO: Record<CapLocale, { first: string; line: string; message: string }> = {
  'it-IT': { first: 'Prima versione', line: 'Giovedì: rivedere il rapporto\n', message: 'Aggiunge la revisione del rapporto' },
  'pt-BR': { first: 'Primeira versão', line: 'Quinta: revisar o relatório\n', message: 'Inclui a revisão do relatório' },
  'pt-PT': { first: 'Primeira versão', line: 'Quinta: rever o relatório\n', message: 'Inclui a revisão do relatório' },
  en: { first: 'First version', line: 'Thursday: review the report\n', message: 'Add the report review' },
  es: { first: 'Primera versión', line: 'Jueves: revisar el informe\n', message: 'Incluye la revisión del informe' },
  fr: { first: 'Première version', line: 'Jeudi : relire le rapport\n', message: 'Ajoute la relecture du rapport' },
  de: { first: 'Erste Version', line: 'Donnerstag: den Bericht prüfen\n', message: 'Berichtsprüfung ergänzen' }
}

const MENU = { file: 0, edit: 1, search: 2, view: 3, encoding: 4, language: 5, tools: 6, preferences: 7, help: 8 }

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** Servidor de teste em memória (a API do projeto), usado para mostrar as telas de conta e nuvem. */
async function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer()
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address() as { port: number }
      probe.close(() => done(port))
    })
  })
}

async function startApi(): Promise<ChildProcess> {
  API_PORT = await freePort() // porta nova a cada execução: nunca reaproveita um servidor antigo
  const child = spawn('npx', ['tsx', 'src/index.ts'], {
    cwd: resolve('server'),
    env: { ...process.env, PORT: String(API_PORT), DATABASE_URL: '', ALLOW_REGISTER: 'true' },
    shell: true,
    stdio: 'ignore'
  })
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${API_PORT}/v1/health`)).ok) return child
    } catch {
      /* ainda subindo */
    }
    await sleep(500)
  }
  throw new Error('A API de teste não subiu.')
}

function stopApi(child: ChildProcess): void {
  if (process.platform === 'win32' && child.pid) spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  else child.kill()
}

async function stubOpen(app: ElectronApplication, paths: string[]): Promise<void> {
  await app.evaluate(({ dialog }, filePaths) => {
    dialog.showOpenDialog = (async () => ({ canceled: false, filePaths })) as typeof dialog.showOpenDialog
  }, paths)
}

async function stubMessageBox(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ dialog }) => {
    dialog.showMessageBox = (async () => ({ response: 1, checkboxChecked: false })) as typeof dialog.showMessageBox
  })
}

async function launch(locale: CapLocale, userData: string): Promise<{ app: ElectronApplication; page: Page }> {
  const app = await electron.launch({
    args: [resolve('out/main/index.js'), `--user-data-dir=${userData}`, `--lang=${DEMOS[locale].system}`],
    env: { ...process.env, MEA_TEST_LANGUAGES_URL: LANGUAGES_URL } as Record<string, string>,
    colorScheme: 'light' // telas no tema claro, qualquer que seja o do sistema
  })
  const page = await app.firstWindow()
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1120, 720))
  await page.waitForSelector('[role=tab]')
  await sleep(500)
  return { app, page }
}

async function shot(page: Page, file: string, target?: Locator | { clip: { x: number; y: number; width: number; height: number } }): Promise<void> {
  mkdirSync(join(file, '..'), { recursive: true })
  await sleep(250)
  if (!target) await page.screenshot({ path: file })
  else if ('clip' in target) await page.screenshot({ path: file, clip: target.clip })
  else await target.screenshot({ path: file })
}

async function openMenu(page: Page, index: number): Promise<Locator> {
  await page.locator('nav button').nth(index).click()
  const menu = page.getByRole('menu')
  await menu.waitFor()
  return menu
}

/** Captura de um menu aberto: a barra de menus e a lista, num recorte só. */
/** Recorte do alto da janela até o fim da barra superior (faixa de opções ou barra simples). */
async function topBarClip(page: Page): Promise<{ clip: { x: number; y: number; width: number; height: number } }> {
  const box = (await page.getByTestId('ribbon').or(page.getByTestId('simple-bar')).first().boundingBox())!
  return { clip: { x: 0, y: 0, width: 1120, height: Math.ceil(box.y + box.height + 40) } }
}

/** Recorte do começo da área de edição (abaixo da barra superior e das abas). */
async function editorClip(page: Page, height: number): Promise<{ clip: { x: number; y: number; width: number; height: number } }> {
  const box = (await page.locator('.monaco-editor').first().boundingBox())!
  return { clip: { x: Math.max(0, box.x - 20), y: Math.max(0, box.y - 36), width: Math.min(820, 1120 - box.x + 20), height } }
}

async function shotMenu(page: Page, file: string, index: number): Promise<void> {
  const menu = await openMenu(page, index)
  const box = (await menu.boundingBox())!
  await shot(page, file, { clip: { x: 0, y: 0, width: Math.min(box.x + box.width + 24, 1100), height: Math.min(box.y + box.height + 16, 700) } })
  await page.keyboard.press('Escape')
  await sleep(150)
}

/** Escolhe a área da barra lateral no seletor do topo (Arquivos, API, Controle de versão, Transferências). */
async function chooseArea(page: Page, area: 'files' | 'api' | 'git' | 'transfer'): Promise<void> {
  await page.locator('aside select').first().selectOption(area) // o seletor do topo (a área de API tem outro, o do ambiente)
  await sleep(150)
}

/** Captura de um submenu aberto (menu da barra → item com submenu), num recorte só. */
async function shotSubmenu(page: Page, file: string, index: number, path: string[]): Promise<void> {
  await openMenu(page, index)
  for (const name of path) await page.getByRole('menuitem', { name, exact: true }).hover()
  const sub = page.getByRole('menu').nth(path.length)
  await sub.waitFor()
  await sleep(200)
  const box = (await sub.boundingBox())!
  await shot(page, file, { clip: { x: 0, y: 0, width: Math.min(box.x + box.width + 24, 1120), height: Math.min(box.y + box.height + 16, 720) } })
  await page.keyboard.press('Escape')
  await page.getByRole('menu').first().waitFor({ state: 'hidden' })
  await sleep(150)
}

async function shotDialog(page: Page, file: string): Promise<void> {
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  await shot(page, file, dialog)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
}

/** CSV de exemplo das capturas de Dados tabulares (nome do arquivo, colunas e linhas). */
const CSV_DEMO: Record<CapLocale, { file: string; columns: string[]; rows: (string | number)[][] }> = {
  'it-IT': { file: 'inventario', columns: ['prodotto', 'categoria', 'quantita'], rows: [['Penna', 'Cancelleria', 120], ['Quaderno', 'Cancelleria', 45], ['Mouse', 'Informatica', 30], ['Tastiera', 'Informatica', 18], ['Spillatrice', 'Ufficio', 12]] },
  'pt-BR': { file: 'estoque', columns: ['produto', 'categoria', 'quantidade'], rows: [['Caneta', 'Papelaria', 120], ['Caderno', 'Papelaria', 45], ['Mouse', 'Informática', 30], ['Teclado', 'Informática', 18], ['Grampeador', 'Escritório', 12]] },
  'pt-PT': { file: 'stock', columns: ['produto', 'categoria', 'quantidade'], rows: [['Caneta', 'Papelaria', 120], ['Caderno', 'Papelaria', 45], ['Rato', 'Informática', 30], ['Teclado', 'Informática', 18], ['Agrafador', 'Escritório', 12]] },
  en: { file: 'inventory', columns: ['product', 'category', 'quantity'], rows: [['Pen', 'Stationery', 120], ['Notebook', 'Stationery', 45], ['Mouse', 'Computers', 30], ['Keyboard', 'Computers', 18], ['Stapler', 'Office', 12]] },
  es: { file: 'inventario', columns: ['producto', 'categoria', 'cantidad'], rows: [['Bolígrafo', 'Papelería', 120], ['Cuaderno', 'Papelería', 45], ['Ratón', 'Informática', 30], ['Teclado', 'Informática', 18], ['Grapadora', 'Oficina', 12]] },
  fr: { file: 'inventaire', columns: ['produit', 'categorie', 'quantite'], rows: [['Stylo', 'Papeterie', 120], ['Cahier', 'Papeterie', 45], ['Souris', 'Informatique', 30], ['Clavier', 'Informatique', 18], ['Agrafeuse', 'Bureau', 12]] },
  de: { file: 'bestand', columns: ['produkt', 'kategorie', 'menge'], rows: [['Kugelschreiber', 'Schreibwaren', 120], ['Heft', 'Schreibwaren', 45], ['Maus', 'Computer', 30], ['Tastatur', 'Computer', 18], ['Hefter', 'Büro', 12]] }
}

/** Nome da conexão de exemplo da Transferência de Arquivos. */
const TRANSFER_DEMO: Record<CapLocale, string> = {
  'it-IT': 'Sito aziendale',
  'pt-BR': 'Site da empresa',
  'pt-PT': 'Site da empresa',
  en: 'Company website',
  es: 'Sitio de la empresa',
  fr: 'Site de l’entreprise',
  de: 'Firmenwebsite'
}

/**
 * Pacote de idioma: registra os textos aqui (para `t`) e grava o pacote em userData/languages/<código>, como o
 * aplicativo instalado pelo site (manifesto com o SHA-256 de messages.json; o manual ainda não existe).
 */
function stagePack(locale: CapLocale, userData: string): void {
  const dir = resolve('langpacks', locale)
  const messagesRaw = readFileSync(join(dir, 'messages.json'))
  const manifest = manifestSchema.omit({ files: true }).parse(JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')))
  const { messages } = cleanMessages(JSON.parse(messagesRaw.toString('utf8')), ptBR)
  registerPack({ code: manifest.code, name: manifest.name, englishName: manifest.englishName, baseLocale: manifest.baseLocale, monaco: manifest.monaco }, messages)
  const target = join(userData, 'languages', locale)
  mkdirSync(target, { recursive: true })
  writeFileSync(join(target, 'messages.json'), messagesRaw)
  const files = { 'messages.json': createHash('sha256').update(messagesRaw).digest('hex') }
  writeFileSync(join(target, 'manifest.json'), JSON.stringify({ ...manifest, files }, null, 2))
}

async function captureLocale(locale: CapLocale): Promise<void> {
  const demo = DEMOS[locale]
  const t = (key: MessageKey, params?: Record<string, string | number>): string => translate(locale, key, params)
  const isPack = PACKS.includes(locale)
  const imgDir = isPack ? resolve('langpacks', locale, 'manual', 'img') : join(OUT, locale, 'img')
  const img = (name: string): string => join(imgDir, `${name}.png`)

  // A pasta de exemplo fica na raiz do disco (ex.: C:/Manual/de): o caminho aparece na lista de recentes
  // e não pode mostrar o nome do usuário do computador onde as telas foram geradas.
  const work = join(parse(tmpdir()).root, 'Manual', locale)
  rmSync(work, { recursive: true, force: true })
  const folder = join(work, demo.folder)
  mkdirSync(folder, { recursive: true })
  // Pacote: textos registrados antes de qualquer `t(...)` dos arquivos de exemplo.
  if (isPack) stagePack(locale, join(work, 'dados'))
  writeFileSync(join(folder, demo.md.name), demo.md.text(t('toolbar.editText')))
  writeFileSync(join(folder, demo.json.name), JSON.stringify(demo.json.data, null, 2))
  writeFileSync(join(folder, demo.badJson.name), demo.badJson.text)
  writeFileSync(join(folder, demo.txt.name), demo.txt.text)
  // A pasta de exemplo é um repositório Git com um commit (o controle de versão aparece na barra lateral).
  const gitDemo = (...args: string[]): void => void execFileSync('git', ['-C', folder, ...args], { stdio: 'ignore' })
  gitDemo('init', '-b', 'main')
  gitDemo('config', 'user.name', demo.user.name)
  gitDemo('config', 'user.email', demo.user.email)
  gitDemo('config', 'core.autocrlf', 'false')
  gitDemo('add', '-A')
  gitDemo('commit', '-m', GIT_DEMO[locale].first)
  const userData = join(work, 'dados')
  const extras = EXTRAS[locale]
  const ollama = await startFakeOllama(extras.answer)
  mkdirSync(userData, { recursive: true })
  writeFileSync(join(userData, 'ai-settings.json'), JSON.stringify({ host: `http://127.0.0.1:${ollama.port}`, model: 'llama3.2', temperature: 0.7, allowRemote: false }))

  console.log(`\n== ${locale} ==`)
  let { app, page } = await launch(locale, userData)
  const api = await startApi()
  const sample = createHttpServer((_req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ id: 42, name: 'Ana Souza', city: 'Recife', active: true, orders: [{ id: 1, total: 120.5 }, { id: 2, total: 89.9 }] }))
  })
  await new Promise<void>((done) => sample.listen(0, '127.0.0.1', done))
  try {
    // --- Visão geral: pasta aberta e um documento Markdown formatado
    await stubOpen(app, [folder])
    await page.keyboard.press('Control+Shift+K')
    await page.getByRole('tree').first().waitFor()
    await stubOpen(app, [join(folder, demo.md.name)])
    await page.keyboard.press('Control+O')
    await page.waitForSelector('.ProseMirror')
    await shot(page, img('s01-main'))

    // --- Faixa de opções (padrão) na aba Início, com o grupo de formatação do Markdown
    await shot(page, img('s39-ribbon'), await topBarClip(page))

    // --- Botão Novo e a seta
    await page.getByRole('button', { name: t('toolbar.newTypeChoose') }).click()
    await page.getByRole('menu').waitFor()
    const newMenuBox = (await page.getByRole('menu').first().boundingBox())!
    await shot(page, img('s02-new-menu'), { clip: { x: 0, y: 0, width: Math.min(newMenuBox.x + newMenuBox.width + 24, 1120), height: Math.min(newMenuBox.y + 200, 720) } })
    await page.keyboard.press('Escape')

    // --- Controle de versão: um arquivo alterado, a mensagem do commit e o submenu Ferramentas → Utilizar Git
    writeFileSync(join(folder, demo.txt.name), demo.txt.text + GIT_DEMO[locale].line)
    await chooseArea(page, 'git')
    const gitSection = page.locator('aside section[data-section="git"]')
    await gitSection.hover()
    await gitSection.getByRole('button', { name: t('sidebar.refresh') }).click()
    await page.getByTestId('git-unstaged').waitFor()
    await page.getByTestId('git-commit-message').fill(GIT_DEMO[locale].message)
    await page.mouse.move(700, 400)
    await shot(page, img('s28-git-panel'))
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.git'), exact: true }).hover()
    const gitMenu = page.getByRole('menu').nth(1)
    await gitMenu.waitFor()
    const gitBox = (await gitMenu.boundingBox())!
    await shot(page, img('s29-git-menu'), { clip: { x: 0, y: 0, width: Math.min(gitBox.x + gitBox.width + 24, 1120), height: Math.min(gitBox.y + gitBox.height + 16, 720) } })
    await page.keyboard.press('Escape')
    await page.getByRole('menu').first().waitFor({ state: 'hidden' })
    // Volta ao repositório limpo para as próximas telas.
    writeFileSync(join(folder, demo.txt.name), demo.txt.text)
    await page.getByTestId('git-commit-message').fill('')
    await gitSection.hover()
    await gitSection.getByRole('button', { name: t('sidebar.refresh') }).click()
    await page.getByTestId('git-unstaged').waitFor({ state: 'detached' })
    await chooseArea(page, 'files')

    // --- Markdown em modo de edição (barra de formatação)
    await page.getByRole('button', { name: t('toolbar.editText') }).first().click()
    await page.locator('.monaco-editor').waitFor()
    await shot(page, img('s03-markdown-edit'))
    await page.getByRole('button', { name: new RegExp(`^${t('toolbar.preview')}$`) }).click()
    await page.waitForSelector('.ProseMirror')

    // --- JSON em árvore e JSON com erro
    await stubOpen(app, [join(folder, demo.json.name)])
    await page.keyboard.press('Control+O')
    await page.getByRole('tree').last().waitFor()
    await page.getByRole('tree').last().getByText(Object.keys(demo.json.data as object)[0]).first().click()
    await shot(page, img('s04-json-tree'))
    await stubOpen(app, [join(folder, demo.badJson.name)])
    await page.keyboard.press('Control+O')
    await page.getByRole('button', { name: t('json.editGoToError') }).waitFor()
    await shot(page, img('s05-json-error'))

    // --- Busca em arquivos (com o documento Markdown ativo ao fundo)
    await page.getByRole('tab', { name: new RegExp(demo.md.name.replace('.', '[.]')) }).click()
    await page.keyboard.press('Control+Shift+F')
    await page.getByLabel(t('search.queryLabel')).fill(demo.term)
    await page.locator('form button[type=submit]').click() // (o nome do botão pode ser igual ao do menu Pesquisar)
    await page.getByRole('status').filter({ hasText: /\d/ }).first().waitFor()
    await page.getByLabel(t('search.replaceLabel')).fill(demo.replacement)
    await shot(page, img('s06-search'))
    await page.keyboard.press('Control+Shift+B')
    await page.keyboard.press('Control+Shift+B')

    // --- Menus
    await shotMenu(page, img('s07-menu-file'), MENU.file)
    await shotMenu(page, img('s09-menu-encoding'), MENU.encoding)
    await shotMenu(page, img('s10-menu-language'), MENU.language)
    await shotMenu(page, img('s19-menu-help'), MENU.help)

    // --- Arquivo → Arquivos recentes, Exibir → Áreas da barra lateral e Preferências → Idioma
    await shotSubmenu(page, img('s36-menu-recent'), MENU.file, [t('menu.file.recent')])
    await shotSubmenu(page, img('s35-sidebar-areas'), MENU.view, [t('menu.view.sidebarAreas'), t('sidebar.area.files')])
    await shotSubmenu(page, img('s08-language-menu'), MENU.preferences, [t('menu.prefs.language')])

    // --- Preferências → Idioma → Instalar um novo idioma (lista do site falso)
    await openMenu(page, MENU.preferences)
    await page.getByRole('menuitem', { name: t('menu.prefs.language'), exact: true }).hover()
    await page.getByRole('menuitem', { name: t('menu.prefs.installLanguage'), exact: true }).click()
    await page.getByTestId('language-available').first().waitFor()
    await shotDialog(page, img('s70-languages'))

    // --- Caracteres invisíveis num documento de texto
    await page.getByRole('button', { name: t('toolbar.newTypeChoose') }).click()
    await page.getByRole('menuitem', { name: new RegExp(`^\\.txt`) }).click()
    await page.locator('.monaco-editor').click()
    await page.keyboard.insertText(demo.scratch)
    await page.locator('nav button').nth(MENU.view).click()
    await page.getByRole('menuitem', { name: t('menu.view.invisibles') }).click()
    await sleep(400)
    await shot(page, img('s11-invisibles'), await editorClip(page, 200))
    await page.locator('nav button').nth(MENU.view).click()
    await page.getByRole('menuitem', { name: t('menu.view.invisibles') }).click()

    // --- Corretor ortográfico: palavra sublinhada e as sugestões (Ctrl+.)
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+A')
    await page.keyboard.insertText(demo.typo.text)
    await page.locator('.monaco-editor .squiggly-info').first().waitFor()
    await page.keyboard.press('Control+Home')
    for (let i = 0; i <= demo.typo.text.indexOf(demo.typo.word); i++) await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Control+.')
    await page.locator('.action-widget').first().waitFor()
    await sleep(300)
    await shot(page, img('s11a-spelling'), await editorClip(page, 300))
    await page.keyboard.press('Escape')

    // --- Snippets
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.snippets') }).click()
    await page.getByRole('dialog').getByRole('button').nth(1).click()
    await shotDialog(page, img('s12-snippets'))

    // --- Macros: grava uma sequência e abre a janela
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.press('Control+Shift+R')
    await page.keyboard.type('OK')
    await page.keyboard.press('Control+Shift+R')
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.macroSubmenu') }).hover()
    await page.getByRole('menuitem', { name: t('menu.tools.macros') }).click()
    await shotDialog(page, img('s13-macros'))

    // --- Menu Editar com o submenu "Converter letras para" aberto
    await openMenu(page, MENU.edit)
    await page.getByRole('menuitem', { name: t('menu.edit.case') }).hover()
    const caseMenu = page.getByRole('menu', { name: t('menu.edit.case') })
    await caseMenu.waitFor()
    await sleep(200)
    const editBox = (await page.getByRole('menu', { name: t('menu.edit'), exact: true }).boundingBox())!
    const caseBox = (await caseMenu.boundingBox())!
    await shot(page, img('s20-menu-edit'), {
      clip: { x: 0, y: 0, width: Math.min(caseBox.x + caseBox.width + 24, 1100), height: Math.min(Math.max(editBox.y + editBox.height, caseBox.y + caseBox.height) + 16, 700) }
    })
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await sleep(150)

    // --- MD5 e SHA: janela "Gerar SHA-256" com um texto
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.hashSubmenu') }).hover()
    await page.getByRole('menuitem', { name: 'SHA-256' }).hover()
    // Pelo teclado: com o mouse, o caminho até o 3º nível passa por SHA-512 e fecha o submenu.
    await page.getByRole('menuitem', { name: 'SHA-256' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menu', { name: 'SHA-256' }).getByRole('menuitem', { name: t('menu.tools.hashGenerate'), exact: true })).toBeFocused()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog').locator('textarea').first().fill('Meu Editor de Arquivos')
    await sleep(300)
    await shotDialog(page, img('s21-hash'))

    // --- Comparar arquivos: duas versões de um arquivo de configuração, lado a lado
    const compareDir = join(work, 'comparar') // fora da pasta de exemplo (não aparece no explorador)
    mkdirSync(compareDir, { recursive: true })
    const configV1 = join(compareDir, 'config-1.ini')
    const configV2 = join(compareDir, 'config-2.ini')
    writeFileSync(configV1, '[app]\nname = Meu Editor de Arquivos\nversion = 1.1.0\ntheme = light\nautosave = true\n\n[editor]\nfontSize = 14\ntabSize = 4\n')
    writeFileSync(configV2, '[app]\nname = Meu Editor de Arquivos\nversion = 1.2.0\ntheme = dark\nautosave = true\nlanguage = pt-BR\n\n[editor]\nfontSize = 16\ntabSize = 4\n')
    await page.locator('nav button').nth(MENU.view).click()
    await page.getByRole('menuitem', { name: t('menu.view.compare'), exact: true }).hover()
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.tools.compare') }).click()
    await stubOpen(app, [configV1, configV2])
    await page.getByRole('button', { name: t('compare.openFile') }).first().click()
    await page.getByTestId('compare-summary').filter({ hasText: /\d/ }).waitFor()
    await sleep(400)
    await shotDialog(page, img('s32-compare'))
    rmSync(compareDir, { recursive: true, force: true })
    await page.keyboard.press('Escape')
    await sleep(200)

    // --- Exibir HTML: página com CSS local, código e visualização lado a lado
    const htmlDir = join(work, 'pagina') // fora da pasta de exemplo
    mkdirSync(join(htmlDir, 'css'), { recursive: true })
    writeFileSync(join(htmlDir, 'css', 'estilo.css'), 'body{font-family:system-ui,sans-serif;margin:24px;color:#1f2937}h1{color:#2563eb;margin:0 0 8px}.card{border:1px solid #cbd5e1;border-radius:8px;padding:12px 16px;background:#f8fafc}li{margin:4px 0}')
    const htmlFile = join(htmlDir, 'index.html')
    writeFileSync(htmlFile, `<!doctype html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <link rel="stylesheet" href="css/estilo.css">\n</head>\n<body>\n  <h1>Meu Editor de Arquivos</h1>\n  <div class="card">\n    <ul>\n      <li>Markdown</li>\n      <li>JSON</li>\n      <li>HTML</li>\n    </ul>\n  </div>\n</body>\n</html>\n`)
    await stubOpen(app, [htmlFile])
    await page.keyboard.press('Control+O')
    await page.getByRole('tab', { name: /index\.html/ }).waitFor()
    await page.keyboard.press('Control+Shift+V')
    await page.getByTestId('html-preview').locator('iframe').waitFor()
    await sleep(1200)
    await shot(page, img('s44-html-preview'))
    await page.keyboard.press('Control+Shift+V')
    await page.keyboard.press('Control+W')
    await sleep(200)
    rmSync(htmlDir, { recursive: true, force: true })

    // --- Dados tabulares: consulta SQL sobre um CSV e painel Problemas com o resultado da validação
    const csvDir = join(work, 'tabelas') // fora da pasta de exemplo (não aparece no explorador)
    mkdirSync(csvDir, { recursive: true })
    const csvHead = CSV_DEMO[locale]
    const csvPath = join(csvDir, `${csvHead.file}.csv`)
    const csvLines = (rows: string[]): string => rows.map((r) => `${r}\n`).join('')
    writeFileSync(csvPath, csvLines([csvHead.columns.join(';'), ...csvHead.rows.map((r) => r.join(';'))]))
    await stubOpen(app, [csvPath])
    await page.keyboard.press('Control+O')
    await page.locator('.view-lines').filter({ hasText: csvHead.columns[0]! }).waitFor()
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.tabular'), exact: true }).hover()
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.csv.query') }).click()
    await page.getByTestId('csv-query').locator('textarea').fill(`SELECT ${csvHead.columns[1]}, SUM(${csvHead.columns[2]}) AS total FROM data GROUP BY ${csvHead.columns[1]} ORDER BY total DESC`)
    await page.getByTestId('csv-query').getByRole('button', { name: t('common.run'), exact: true }).click()
    await page.getByTestId('csv-query-result').waitFor()
    await sleep(300)
    await shotDialog(page, img('s37-csv-query'))

    // Uma linha com campo a menos e um espaço no fim: Analisar documento lista os dois no painel Problemas.
    const csvPath2 = join(csvDir, `${csvHead.file}-2.csv`)
    writeFileSync(csvPath2, csvLines([csvHead.columns.join(';'), `${csvHead.rows[0]!.join(';')} `, csvHead.rows[1]!.slice(0, 2).join(';'), ...csvHead.rows.slice(2).map((r) => r.join(';'))]))
    await stubOpen(app, [csvPath2])
    await page.keyboard.press('Control+O')
    await page.getByRole('tab', { name: new RegExp(`${csvHead.file}-2\\.csv`) }).waitFor()
    await sleep(500)
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.codeAnalysis'), exact: true }).hover()
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.lint.document') }).click()
    await page.getByTestId('problem-row').first().waitFor()
    await sleep(400)
    await shot(page, img('s38-problems'))
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.codeAnalysis'), exact: true }).hover()
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.lint.clear') }).click()
    await sleep(150)

    // --- Barra superior: aba contextual CSV da faixa, barra simples num Markdown e a janela Personalizar barra
    await page.getByTestId('ribbon').getByRole('radio', { name: t('ribbon.tab.csv'), exact: true }).click()
    await sleep(300)
    await shot(page, img('s40-ribbon-csv'), await topBarClip(page))
    await page.getByTestId('ribbon').getByRole('radio', { name: t('ribbon.tab.home'), exact: true }).click()
    await stubOpen(app, [join(folder, demo.md.name)])
    await page.keyboard.press('Control+O')
    await page.waitForSelector('.ProseMirror')
    await page.locator('nav button').nth(MENU.view).click()
    await page.getByRole('menuitem', { name: t('menu.view.topBar'), exact: true }).hover()
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.view.topBarSimple'), exact: true }).click()
    await page.getByTestId('simple-bar').waitFor()
    await sleep(300)
    await shot(page, img('s41-simple-bar'), await topBarClip(page))
    await page.locator('nav button').nth(MENU.view).click()
    await page.getByRole('menuitem', { name: t('menu.view.topBar'), exact: true }).hover()
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.view.customizeBar') }).click()
    await page.getByRole('dialog').waitFor()
    await sleep(200)
    await shotDialog(page, img('s42-customize-bar'))
    await page.keyboard.press('Escape')
    await page.locator('nav button').nth(MENU.view).click()
    await page.getByRole('menuitem', { name: t('menu.view.topBar'), exact: true }).hover()
    await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.view.topBarRibbon'), exact: true }).click()
    await page.getByTestId('ribbon').waitFor()
    await sleep(150)

    // --- Arquivo grande (mais de 50 MB): editado por janelas, com a busca no arquivo inteiro
    const bigLog = join(work, 'servidor.log')
    const logLines: string[] = []
    for (let i = 0; i < 1_000_000; i++) logLines.push(`2026-11-30 10:${String(Math.floor(i / 60_000) % 60).padStart(2, '0')}:${String(Math.floor(i / 1000) % 60).padStart(2, '0')} ${i % 997 === 0 ? 'ERROR' : 'INFO '} [worker-${i % 8}] request ${i} completed in ${(i * 7) % 900} ms`)
    writeFileSync(bigLog, logLines.join('\n') + '\n')
    logLines.length = 0
    await stubOpen(app, [bigLog])
    await page.keyboard.press('Control+O')
    await page.getByTestId('large-editor').locator('.view-lines').filter({ hasText: 'request 0 completed' }).waitFor()
    // Indexação terminada: a barra de status passa a mostrar o total de linhas.
    await page.getByTestId('status-large').filter({ hasText: '1000001' }).waitFor({ timeout: 120_000 })
    await page.getByTestId('large-editor').locator('.view-lines').click()
    await page.keyboard.press('Control+G')
    await page.getByTestId('large-goto').getByRole('textbox').fill('612000')
    await page.keyboard.press('Enter')
    await page.getByTestId('large-editor').locator('.view-lines').filter({ hasText: 'request 611999 completed' }).waitFor()
    await page.getByTestId('large-editor').locator('.view-lines').click()
    await page.keyboard.press('Control+F')
    await page.getByRole('textbox', { name: t('large.find.find') }).fill('ERROR')
    await page.keyboard.press('Enter')
    await page.getByTestId('large-editor').locator('.view-lines').filter({ hasText: 'ERROR' }).waitFor()
    await sleep(600)
    await shot(page, img('s43-large-file'))
    await page.keyboard.press('Escape')
    await page.keyboard.press('Control+W')
    await sleep(200)

    // --- Transferência de Arquivos: servidor SFTP local de teste (127.0.0.1), área da barra lateral com um
    // arquivo remoto aberto para editar, e o gerenciador com a fila
    const remoteRoot = join(work, 'servidor')
    mkdirSync(join(remoteRoot, 'www', 'css'), { recursive: true })
    mkdirSync(join(remoteRoot, 'backup'), { recursive: true })
    writeFileSync(join(remoteRoot, 'www', 'index.html'), `<!doctype html>
<html lang="${locale}">
  <head>
    <title>${demo.user.name}</title>
    <link rel="stylesheet" href="css/style.css">
  </head>
  <body>
    <h1>${demo.user.name}</h1>
  </body>
</html>
`)
    writeFileSync(join(remoteRoot, 'www', 'css', 'style.css'), 'body {\n  font-family: sans-serif;\n}\n')
    writeFileSync(join(remoteRoot, 'www', 'robots.txt'), 'User-agent: *\nAllow: /\n')
    writeFileSync(join(remoteRoot, 'www', demo.txt.name), demo.txt.text)
    const sftp = await startSftpServer({ root: remoteRoot, user: 'deploy', password: 'senha-de-exemplo' })
    try {
      await stubMessageBox(app) // confiar na chave do servidor (confirmação nativa)
      await page.locator('nav button').nth(MENU.tools).click()
      await page.getByRole('menuitem', { name: t('menu.tools.transfer'), exact: true }).hover()
      await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.transfer.connections') }).click()
      await page.getByTestId('transfer-connections').getByRole('button', { name: t('transfer.connections.new') }).click()
      const form = page.getByTestId('transfer-form')
      await form.getByLabel(t('transfer.form.name')).fill(TRANSFER_DEMO[locale])
      await form.getByLabel(t('transfer.form.host')).fill('127.0.0.1')
      await form.getByLabel(t('transfer.form.port')).fill(String(sftp.port))
      await form.getByLabel(t('transfer.form.username')).fill('deploy')
      await form.getByLabel(t('transfer.form.password')).fill('senha-de-exemplo')
      await form.getByLabel(t('transfer.form.remoteDirectory')).fill('/www')
      await form.getByRole('button', { name: t('common.save') }).click()
      const row = page.getByTestId('transfer-connection').filter({ hasText: TRANSFER_DEMO[locale] })
      await row.getByRole('button', { name: t('transfer.action.connect') }).click()
      await row.getByRole('button', { name: t('transfer.action.disconnect') }).waitFor()
      await page.keyboard.press('Escape')
      const panel = page.getByTestId('transfer-panel')
      await panel.getByRole('option', { name: /index\.html/ }).dblclick()
      await page.getByTestId('status-transfer').waitFor()
      await page.locator('aside section[data-section="transfer"]').scrollIntoViewIfNeeded()
      await sleep(400)
      await shot(page, img('s33-transfer-panel'))

      await page.locator('nav button').nth(MENU.tools).click()
      await page.getByRole('menuitem', { name: t('menu.tools.transfer'), exact: true }).hover()
      await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.transfer.manager') }).click()
      const manager = page.getByTestId('transfer-manager')
      await manager.getByTestId('transfer-remote').getByRole('option', { name: /robots\.txt/ }).click()
      await manager.getByTestId('transfer-local').getByRole('option').first().waitFor()
      await manager.getByTestId('transfer-local').getByRole('option', { name: demo.txt.name }).click()
      await manager.getByRole('button', { name: t('transfer.manager.send'), exact: true }).click()
      await manager.getByTestId('transfer-task').filter({ hasText: demo.txt.name }).and(page.locator('[data-status=completed]')).first().waitFor()
      await sleep(300)
      await shotDialog(page, img('s34-transfer-manager'))

      // Volta ao estado anterior: desconecta, fecha o arquivo remoto e tira a área da barra lateral.
      await page.getByRole('tab').filter({ hasText: 'index.html' }).getByRole('button').click()
      await panel.getByRole('button', { name: t('transfer.action.disconnect') }).click()
      const transferSection = page.locator('aside section[data-section="transfer"]')
      await transferSection.hover()
      await transferSection.getByRole('button', { name: t('sidebar.removeArea', { name: t('sidebar.transfer') }) }).click()
      await chooseArea(page, 'files')
    } finally {
      await sftp.close()
      rmSync(remoteRoot, { recursive: true, force: true })
    }

    // --- Console SSH: servidor local de teste com shell de eco, uma sessão aberta abaixo do documento
    const sshRoot = join(work, 'ssh')
    const ssh = await startSftpServer({ root: sshRoot, user: 'deploy', password: 'senha-de-exemplo', shell: true, quietResize: true, shellBanner: 'web-01 · Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)' })
    try {
      await stubMessageBox(app) // confiar na chave do servidor (confirmação nativa)
      await page.locator('nav button').nth(MENU.tools).click()
      await page.getByRole('menuitem', { name: new RegExp(`^${t('menu.tools.sshConsole').replace(/[/]/g, '\\/')}`) }).click()
      const consolePanel = page.getByTestId('remote-console')
      await consolePanel.getByRole('button', { name: t('remote.newConnection') }).click()
      const form = page.getByTestId('remote-form')
      await form.getByLabel(t('remote.form.name'), { exact: true }).fill('web-01')
      await form.getByLabel(t('remote.form.host'), { exact: true }).fill('127.0.0.1')
      await form.getByLabel(t('remote.form.port'), { exact: true }).fill(String(ssh.port))
      await form.getByLabel(t('remote.form.username'), { exact: true }).fill('deploy')
      await form.getByRole('button', { name: t('remote.form.save') }).click()
      await page.getByTestId('remote-connections').getByRole('button', { name: t('remote.connect'), exact: true }).click()
      const ask = page.getByTestId('remote-credentials')
      await ask.getByRole('textbox').fill('senha-de-exemplo')
      await ask.getByRole('button', { name: t('remote.connect'), exact: true }).click()
      const rows = page.locator('[data-remote-terminal]:visible .xterm-rows')
      await rows.filter({ hasText: 'Ubuntu' }).waitFor()
      await sleep(400)
      await shot(page, img('s45-ssh-console'))
      await consolePanel.getByRole('button', { name: t('remote.closePanel') }).click()
    } finally {
      await ssh.close()
      rmSync(sshRoot, { recursive: true, force: true })
    }

    // --- GitLab: instância Self-Managed de teste (http em loopback), conectada pelo Device Flow; pipeline com o log de um job
    const gitlab = await startFakeGitLab()
    try {
      await stubMessageBox(app) // aceitar http (confirmação nativa)
      await page.locator('nav button').nth(MENU.tools).click()
      await page.getByRole('menuitem', { name: t('menu.tools.gitlab'), exact: true }).hover()
      await page.getByRole('menu').nth(1).getByRole('menuitem', { name: t('menu.gitlab.connect') }).click()
      const glDialog = page.getByTestId('gitlab-dialog')
      await glDialog.getByRole('button', { name: t('gitlab.instance.add') }).click()
      const glForm = glDialog.getByTestId('gitlab-instance-form')
      await glForm.getByLabel(t('gitlab.instance.name'), { exact: true }).fill('GitLab Self-Managed')
      await glForm.getByLabel(t('gitlab.instance.url'), { exact: true }).fill(gitlab.url)
      await glForm.getByLabel(t('gitlab.instance.applicationId'), { exact: true }).fill(FAKE_APP_ID)
      await glForm.getByText(t('gitlab.instance.advanced')).click()
      await glForm.getByLabel(t('gitlab.instance.allowHttp')).check()
      await glForm.getByRole('button', { name: t('common.save') }).click()
      const glRow = glDialog.getByTestId('gitlab-instance').filter({ hasText: 'GitLab Self-Managed' })
      await glRow.getByRole('button', { name: t('gitlab.connect'), exact: true }).click()
      await glRow.getByRole('button', { name: t('gitlab.disconnect'), exact: true }).waitFor({ timeout: 20_000 })
      await glDialog.getByRole('tab', { name: t('gitlab.view.projects') }).click()
      await glDialog.getByTestId('gitlab-project-row').getByRole('button', { name: t('gitlab.projects.use') }).click()
      await glDialog.getByRole('tab', { name: t('gitlab.view.pipelines') }).click()
      await glDialog.getByTestId('gitlab-pipeline').getByRole('button', { name: t('gitlab.pipelines.jobs') }).click()
      await glDialog.getByTestId('gitlab-job').filter({ hasText: 'testar' }).getByRole('button', { name: t('gitlab.jobs.log') }).click()
      await glDialog.getByTestId('gitlab-job-log').waitFor()
      await sleep(400)
      await shotDialog(page, img('s46-gitlab'))
      await page.keyboard.press('Escape')
    } finally {
      await gitlab.close()
    }

    // --- Modo escuro: a janela inteira, e depois volta ao claro
    await page.locator('nav button').nth(MENU.preferences).click()
    await page.getByRole('menuitem', { name: t('menu.view.toggleTheme') }).click()
    await sleep(500)
    await shot(page, img('s22-dark-mode'))
    await page.locator('nav button').nth(MENU.preferences).click()
    await page.getByRole('menuitem', { name: t('menu.view.toggleTheme') }).click()
    await sleep(300)

    // --- Atalhos e Sobre
    await page.locator('nav button').nth(MENU.help).click()
    await page.getByRole('menuitem', { name: t('menu.help.shortcuts') }).click()
    await shotDialog(page, img('s14-shortcuts'))
    await page.locator('nav button').nth(MENU.help).click()
    await page.getByRole('menuitem', { name: t('menu.help.about') }).click()
    await shotDialog(page, img('s15-about'))

    // --- Preferências: menu, Preferências, Configurações de estilos e Mapeador de atalhos do teclado
    await shotMenu(page, img('s28-menu-preferences'), MENU.preferences)
    await page.locator('nav button').nth(MENU.preferences).click()
    await page.getByRole('menuitem', { name: t('menu.prefs.preferences'), exact: true }).click()
    await shotDialog(page, img('s29-preferences'))
    await page.locator('nav button').nth(MENU.preferences).click()
    await page.getByRole('menuitem', { name: t('menu.prefs.styles') }).click()
    await page.getByRole('dialog').getByRole('option').nth(1).waitFor({ state: 'attached' })
    await shotDialog(page, img('s30-styles'))
    await page.locator('nav button').nth(MENU.preferences).click()
    await page.getByRole('menuitem', { name: t('menu.prefs.keymap') }).click()
    await shotDialog(page, img('s31-keymap'))

    // --- Cliente de API: requisição enviada a um servidor HTTP local (respostas fixas, sem internet) e um ambiente
    // O painel inferior (da captura da busca) cobriria a resposta.
    const closePanel = page.getByRole('button', { name: t('bottom.close'), exact: true })
    if (await closePanel.isVisible()) await closePanel.click()
    await page.keyboard.press('Control+Shift+A')
    const apiView = page.getByTestId('api-request')
    await apiView.waitFor()
    await apiView.getByLabel(t('apiClient.url'), { exact: true }).fill(`http://127.0.0.1:${(sample.address() as { port: number }).port}/customers/42`)
    await page.getByTestId('api-send').click()
    await page.getByTestId('api-status').filter({ hasText: '200' }).waitFor()
    await page.getByTestId('api-response').getByRole('treeitem').first().waitFor()
    await shot(page, img('s23-api-request'))
    await page.locator('nav button').nth(MENU.tools).click()
    await page.getByRole('menuitem', { name: t('menu.tools.apiSubmenu') }).click()
    await page.getByRole('menuitem', { name: t('menu.tools.apiEnvironments') }).click()
    await page.getByTestId('api-environment').waitFor()
    await page.getByLabel(t('apiClient.env.name'), { exact: true }).fill(locale.startsWith('pt') ? 'Homologação' : locale === 'it-IT' ? 'Collaudo' : 'Staging')
    await page.getByRole('button', { name: t('apiClient.env.add') }).click()
    await page.getByLabel(t('apiClient.env.keyN', { n: 1 })).fill('baseUrl')
    await page.getByLabel(t('apiClient.env.valueN', { n: 1 })).fill('https://api.example.com')
    await page.getByRole('button', { name: t('apiClient.env.add') }).click()
    await page.getByLabel(t('apiClient.env.keyN', { n: 2 })).fill('token')
    await page.getByLabel(t('apiClient.env.secretN', { n: 2 })).check()
    await page.getByLabel(t('apiClient.env.valueN', { n: 2 })).fill('valor-de-exemplo')
    await shot(page, img('s24-api-environment'))

    // --- Assistente de IA (Ollama falso local): pergunta sobre o documento Markdown aberto
    await page.getByRole('tab').filter({ hasText: demo.md.name }).first().click()
    await page.keyboard.press('Control+Shift+I')
    const aiPanel = page.getByTestId('ai-panel')
    await aiPanel.getByTestId('ai-status').and(page.locator('[data-state=ok]')).waitFor()
    await aiPanel.getByLabel(t('ai.input.label')).fill(extras.question)
    await aiPanel.getByTestId('ai-send').click()
    await aiPanel.getByTestId('ai-assistant-message').filter({ hasText: extras.answer.split('\n').pop()!.replace(/\*\*/g, '').slice(-20) }).waitFor()
    await aiPanel.getByTestId('ai-send').waitFor()
    await shot(page, img('s25-ai-assistant'))
    await aiPanel.getByRole('button', { name: t('ai.close') }).first().click()

    // --- Conta e nuvem (API de teste em memória)
    // Primeiro acesso: o aplicativo pede o endereço do servidor; depois mostra a tela de entrada.
    await page.locator('nav button').nth(MENU.preferences).click()
    await page.getByRole('menuitem', { name: t('menu.prefs.signIn') }).click()
    await page.getByRole('dialog').getByLabel(t('account.serverUrl'), { exact: true }).fill(`http://localhost:${API_PORT}`)
    await shot(page, img('s16a-account-server'), page.getByRole('dialog'))
    await page.getByRole('dialog').getByRole('button', { name: t('account.submit.server') }).click()
    await page.getByRole('button', { name: t('account.link.register') }).waitFor()
    await shot(page, img('s16-account-login'), page.getByRole('dialog'))
    // A conta é criada no site (o aplicativo só entra): a conta de demonstração é criada direto na API de teste.
    await fetch(`http://127.0.0.1:${API_PORT}/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: demo.user.email, name: demo.user.name, password: demo.user.password })
    })
    await page.getByRole('dialog').getByLabel(t('account.email'), { exact: true }).fill(demo.user.email)
    await page.getByRole('dialog').getByLabel(t('account.password'), { exact: true }).fill(demo.user.password)
    await page.getByRole('dialog').getByRole('button', { name: t('account.submit.login') }).click()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    await page.evaluate(
      async ({ path, text }) => {
        const api = (window as unknown as { api: { cloudSave(r: object): Promise<unknown> } }).api
        await api.cloudSave({ path, content: text, encoding: 'UTF-8', baseVersion: null, force: false })
      },
      { path: demo.cloudPath, text: demo.cloudText }
    )
    await page.locator('nav button').nth(MENU.file).click()
    await page.getByRole('menuitem', { name: t('menu.file.openCloud') }).click()
    await page.getByRole('tree', { name: t('cloud.list') }).getByRole('treeitem').first().waitFor()
    await shotDialog(page, img('s17-cloud-open'))
    await page.locator('nav button').nth(MENU.preferences).click()
    await page.getByRole('menuitem', { name: new RegExp(demo.user.name) }).click()
    await shotDialog(page, img('s18-account-profile'))

    // --- Arquivos na nuvem: pastas na barra lateral, documento da nuvem aberto e o espaço usado no rodapé
    await page.evaluate(async (files) => {
      const api = (window as unknown as { api: { cloudSave(r: object): Promise<unknown> } }).api
      for (const f of files) await api.cloudSave({ path: f.path, content: f.text, encoding: 'UTF-8', baseVersion: null, force: false })
    }, [
      // O primeiro arquivo ganha volume (o espaço usado aparece em MB); um script Python e uma requisição de API
      // completam a variedade de ícones.
      { ...extras.cloud[0], text: extras.cloud[0].text + 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.\n'.repeat(6000) },
      ...extras.cloud.slice(1),
      { path: `${extras.cloud[2].path.split('/')[0]}/main.py`, text: 'print("Meu Editor de Arquivos")\n' },
      { path: `${extras.cloud[2].path.split('/').slice(0, -1).join('/')}/clientes.apireq`, text: '{}\n' }
    ])
    await page.locator('nav button').nth(MENU.file).click()
    await page.getByRole('menuitem', { name: t('menu.file.openCloud') }).click()
    const cloudTree = page.getByRole('dialog').getByTestId('cloud-open-tree')
    const cloudFile = cloudTree.getByRole('button', { name: new RegExp('^' + demo.cloudPath.split('/').pop()!.replace('.', '\\.')) })
    // Janela "Abrir da nuvem" com o resumo, o plano e todas as pastas abertas (usada no site).
    for (let i = 0; i < 10; i++) {
      const closed = cloudTree.locator('[role=treeitem][aria-expanded="false"]')
      if ((await closed.count()) === 0) break
      await closed.first().locator('> div').first().click()
    }
    await cloudFile.waitFor()
    await shot(page, img('s27-cloud-open-tree'), page.getByRole('dialog'))
    await cloudFile.dblclick()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    await page.getByTestId('cloud-usage').waitFor()
    await chooseArea(page, 'files')
    // Só a área da nuvem aberta na barra lateral, com as pastas expandidas.
    const openHeads = page.locator('aside section[data-section]:not([data-section="cloud"]) > :first-child button[aria-expanded="true"]')
    for (let i = 0; i < 10 && (await openHeads.count()) > 0; i++) await openHeads.first().click()
    const cloudSection = page.locator('aside section[data-section="cloud"]')
    for (const f of [...extras.cloud.map((c) => c.path), demo.cloudPath]) {
      const name = f.split('/')[0]
      const folderRow = cloudSection.getByRole('treeitem', { name, exact: true }).first()
      if ((await folderRow.count()) > 0 && (await folderRow.getAttribute('aria-expanded')) === 'false') await cloudSection.getByRole('button', { name, exact: true }).first().click()
    }
    await shot(page, img('s26-cloud-files'))

  } finally {
    await stubMessageBox(app).catch(() => undefined)
    await app.close().catch(() => undefined)
    stopApi(api)
    sample.close()
    ollama.close()
    rmSync(work, { recursive: true, force: true })
  }
}

const wanted = process.argv.slice(2)
const languagesSite = await startFakeLanguages()
const all: CapLocale[] = [...LOCALES.map((l) => l.code as Locale), ...PACKS]
for (const locale of all) {
  // Pacotes de idioma só quando pedidos pelo nome (npm run langpack).
  if (wanted.length === 0 ? !PACKS.includes(locale) : wanted.includes(locale)) await captureLocale(locale)
}
languagesSite.close()
console.log('\nTelas geradas em', wanted.length === 1 && PACKS.includes(wanted[0] as CapLocale) ? resolve('langpacks', wanted[0]!, 'manual', 'img') : OUT)
