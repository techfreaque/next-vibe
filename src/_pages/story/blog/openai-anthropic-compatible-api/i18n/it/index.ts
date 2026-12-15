import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "API compatibile OpenAI e Anthropic | {{appName}}",
    description:
      "Confronta {{appName}} con OpenRouter. Usa il tuo SDK OpenAI con una sola API per {{modelCount}} modelli di chat e {{mediaModelCount}} modelli multimediali.",
    category: "Guida per sviluppatori",
    imageAlt: "{{appName}}: un endpoint API per ogni modello",
    keywords:
      "{{appName}}, alternativa a OpenRouter, una sola API per GPT Claude Gemini, API compatibile OpenAI, API compatibile OpenAI con tanti modelli, endpoint compatibile con l'API Anthropic, Anthropic Messages API, Responses API, usare Claude Code con altri modelli, provider personalizzato Codex CLI, gateway API per LLM, API per modelli senza censura, API immagini compatibile OpenAI, API text to speech, API Whisper, API generazione video, API generazione musicale",
  },
  hero: {
    backToBlog: "Torna al blog",
    category: "Guida per sviluppatori",
    readTime: "11 min di lettura",
    title: "Una chiave API. {{modelCount}} modelli. Tre formati.",
    subtitle:
      "Usa Chat Completions, Responses o Anthropic Messages con una chiave {{appName}}. Mantieni il tuo SDK, aggiorna l’URL di base e la chiave e verifica l’ID del modello. La stessa chiave funziona anche con {{mediaModelCount}} modelli multimediali.",
  },
  intro: {
    lead: "GPT da OpenAI, Claude da Anthropic, Gemini da Google. Tre SDK, tre chiavi, tre fatture, tre dashboard. O peggio: lo strumento che ti piace parla un solo formato, quindi ha accesso ai modelli di un solo fornitore.",
    p2: "{{appName}} mette {{modelCount}} modelli di chat di {{providerCount}} laboratori dietro una sola chiave e un solo saldo di crediti. Chiamali nel formato OpenAI, nel formato Responses o nel formato Anthropic. Stessi modelli su ogni endpoint. Ecco esattamente come funziona, quanto costa e quando conviene di più andare direttamente dal fornitore o usare un router.",
    access:
      "Prima di tutto: l'API richiede un account a pagamento. È inclusa in ogni piano, da {{subPrice}} al mese. I crediti gratuiti e bonus non bastano.",
    accessLink: "Vedi i piani con accesso API",
  },
  endpoints: {
    title: "Ogni endpoint, una chiave",
    intro:
      "Ogni endpoint accetta la stessa chiave e scala lo stesso saldo. I tre formati di chat servono gli stessi modelli.",
    chat: "POST /v1/chat/completions: OpenAI Chat Completions. Streaming via SSE che termina con data: [DONE], stream_options.include_usage, tool calling. Il formato che parla quasi ogni client compatibile con OpenAI.",
    responses:
      "POST /v1/responses: la OpenAI Responses API, il formato che parla Codex CLI. Streaming e strumenti. Stateless: store è false e previous_response_id viene rifiutato con un 400, quindi a ogni turno invia l'input completo.",
    messages:
      "POST /v1/messages: la Anthropic Messages API. Streaming e uso degli strumenti. È quella con cui parlano Claude Code e gli SDK di Anthropic.",
    countTokens:
      "POST /v1/messages/count_tokens: non costa crediti. Una stima locale, senza chiamare il modello, e non rientra nei limiti anti-abuso. Claude Code lo chiama costantemente per dimensionare il contesto.",
    models:
      "GET /v1/models: ogni modello che la tua chiave può chiamare in questo momento, con lunghezza del contesto, supporto agli strumenti e prezzi. Un unico corpo di risposta che leggono sia gli SDK di OpenAI sia quelli di Anthropic.",
    media:
      "Media in formato OpenAI, {{mediaModelCount}} modelli: POST /v1/images/generations e /v1/images/edits, /v1/audio/speech, /v1/audio/transcriptions e /v1/audio/translations. Video (POST /v1/videos) e musica (POST /v1/music) girano come job asincroni: avvio, polling, download. GET /v1/models indica la modalità di ogni modello.",
    auth: "L'autenticazione funziona in due modi, su ogni endpoint. Authorization: Bearer sk-unb-... per i client OpenAI e per Claude Code con ANTHROPIC_AUTH_TOKEN. x-api-key: sk-unb-... per gli SDK di Anthropic. Le chiavi iniziano con sk-unb-, vengono mostrate una sola volta e salvate solo come hash. Le crei in Impostazioni > Chiavi API, fino a 20 chiavi attive per account.",
    baseUrlLabel: "Base URL",
    baseUrlNote:
      "Per gli SDK di OpenAI e gli strumenti in stile OpenAI. La lingua fa parte del percorso. Decide solo la lingua dei messaggi di errore e va bene qualsiasi lingua supportata, ma deve esserci.",
    anthropicBaseUrlLabel: "Base URL Anthropic",
    anthropicBaseUrlNote:
      "Per gli SDK di Anthropic e Claude Code. Stesso URL senza /v1: aggiungono loro /v1/messages.",
  },
  switching: {
    title: "Passare da OpenRouter a {{appName}}",
    intro:
      "Cerchi un’alternativa a OpenRouter? Entrambi i servizi accettano richieste Chat Completions in formato OpenAI. Puoi tenere il tuo SDK OpenAI e aggiornarne la configurazione.",
    key: "Attiva l’accesso all’API nel tuo account {{appName}} e crea una nuova chiave API nelle impostazioni.",
    baseUrl:
      "Imposta nel client OpenAI l’URL di base indicato qui sopra per la tua lingua, incluso /v1.",
    model:
      "Chiama GET /v1/models sulla nuova API e usa uno degli ID restituiti nel campo model.",
    routing:
      "Prima di passare alla nuova API, controlla le opzioni di instradamento specifiche di OpenRouter. Prova le funzioni che usa la tua app, come lo streaming o le chiamate agli strumenti, con il modello scelto.",
    openrouterDocs: "Riferimento API di OpenRouter",
  },
  samples: {
    title: "Codice: il tuo SDK, la nostra base URL",
    intro:
      "Nessuna nuova libreria client. Gli SDK ufficiali di OpenAI e Anthropic funzionano così come sono. Sostituisci sk-unb-YOUR_KEY con la tua chiave.",
    curl: {
      title: "curl",
      body: "Il modo più rapido per verificare che la chiave funzioni. Una semplice chat completion, niente da installare.",
      caption: "Chat completions con curl",
    },
    openai: {
      title: "OpenAI Python SDK",
      body: "Imposta base_url e api_key sul client, poi chiama chat.completions.create come sempre. Nel campo model va qualsiasi modello di GET /v1/models, Claude e Gemini compresi.",
      caption: "Chat completions con l'SDK di OpenAI",
      responses:
        "Lo stesso client parla anche la Responses API. Chiama client.responses.create. Ricorda che qui è stateless: a ogni turno passa l'intera conversazione come input.",
      responsesCaption: "Responses API con l'SDK di OpenAI",
    },
    anthropic: {
      title: "Anthropic Python SDK",
      body: "Imposta base_url senza /v1 e la tua chiave come api_key, poi chiama messages.create. I modelli che ragionano mettono prima un blocco di thinking, quindi l'esempio stampa il blocco di testo, non il primo blocco.",
      caption: "Messages API con l'SDK di Anthropic",
      countTokens:
        "Ti serve una dimensione prima di inviare? count_tokens restituisce una stima senza chiamare un modello. Nessun credito speso.",
      countTokensCaption: "Contare i token con curl",
    },
    models: {
      title: "Elenca i modelli",
      body: "GET /v1/models è la fonte di verità. Mostra esattamente quali id può chiamare la tua chiave, con lunghezza del contesto, supporto agli strumenti e prezzo per token.",
      caption: "Elencare i modelli con curl",
    },
    media: {
      title: "Immagini, voce, video, musica",
      body: "Stessa chiave, stessa base URL, i formati media di OpenAI. I client images e audio dell'SDK di OpenAI funzionano senza modifiche. Scegli da GET /v1/models un modello con la modalità giusta.",
      imageCaption: "Generare un'immagine con curl",
      async:
        "Video e musica richiedono minuti, quindi girano come job. La POST risponde subito con un id. Fai polling gratis, poi scarica il file. Un job fallito non costa niente.",
      videoCaption: "Avvia un job video",
      pollCaption: "Fai polling, poi scarica l'MP4",
    },
  },
  ids: {
    title: "ID dei modelli: nostri o del fornitore",
    intro:
      "Non devi riscrivere le configurazioni che indicano già un modello. Accettiamo le grafie più comuni.",
    ours: "I nostri id, come li elenca GET /v1/models: claude-sonnet-5.5, gpt-6.1-sol, glm-5.3. Usali quando parti da zero.",
    vendor:
      "Funzionano anche le grafie dei fornitori. Gli id Anthropic con la data (claude-sonnet-4-5-20250929 diventa claude-sonnet-4.5), i numeri di versione con il trattino, i suffissi -latest, il suffisso di contesto [1m] e gli id con il punto come gpt-5.5.",
    prefix:
      "Per i modelli supportati, l’API riconosce prefissi comuni come anthropic/ e openai/.",
    claudeFallback:
      "Solo su /v1/messages: un id Claude che il tuo account non può chiamare, come gli id integrati che Claude Code usa per le chiamate in background, ripiega sul Claude più recente della stessa famiglia (Opus, Sonnet o Haiku) che puoi chiamare. Claude Code funziona senza variabili d'ambiente aggiuntive. Qualsiasi altro id sconosciuto restituisce 404 model_not_found.",
  },
  tools: {
    title: "Usare Claude Code e Codex CLI con altri modelli",
    intro:
      "Entrambi si collegano direttamente. Nessun proxy, nessun livello di traduzione, niente da installare.",
    p1: "Ogni snippet usa {{model}} come predefinito. Ha superato esecuzioni reali di Claude Code e Codex CLI, chiama gli strumenti in modo affidabile e costa poco per token di output. Quando tutto funziona, sostituiscilo con qualsiasi id.",
    claudeCode:
      "Per usare Claude Code con altri modelli non serve altro. ANTHROPIC_BASE_URL lo punta verso di noi, ANTHROPIC_AUTH_TOKEN porta la tua chiave e le variabili dei modelli decidono cosa gira. Sostituisci l'id del modello con qualsiasi id di GET /v1/models: GPT, Gemini, Kimi, DeepSeek o un modello senza censura. CLAUDE_CODE_MAX_CONTEXT_TOKENS è impostato sulla finestra di contesto reale di quel modello, così Claude Code compatta al momento giusto.",
    codex:
      "Codex CLI riceve un provider di modelli personalizzato con wire_api impostato su responses. Ci parla con la Responses API esattamente come fa con OpenAI. Cambia modello con -m.",
    others:
      "Funzionano anche OpenCode, Continue, Aider e Cline, tutti testati. Le loro configurazioni, i file di configurazione permanenti e gli intoppi che abbiamo incontrato sono nella guida agli strumenti di programmazione.",
    guideLink: "Configura ogni strumento di programmazione",
  },
  picks: {
    title: "Quale modello per quale lavoro",
    intro:
      "Tutti i modelli qui sotto supportano il tool calling. Clicca su un nome per prezzo e specifiche, copia l'id nel tuo codice.",
    frontier: {
      title: "Frontiera: il codice e i ragionamenti più difficili",
      body: "Grandi refactoring, codebase sconosciuti, lunghe catene di ragionamento. Prezzo per token più alto, meno strade sbagliate.",
    },
    cheap: {
      title: "Economici e veloci: loop, volumi, chiamate in background",
      body: "Loop di agenti che mandano prompt grandi, job in batch, classificazione, le chiamate in background che gli strumenti di programmazione fanno tutto il giorno. Una frazione dei prezzi dei modelli di frontiera.",
    },
    uncensored: {
      title: "Senza censura: nessun riflesso di rifiuto",
      body: "GLM 5.3 Uncensored e Qwen 3.6 Plus Uncensored sono modelli mainstream a cui sono stati tolti i rifiuti. UncensoredLM v1.2 è diverso: addestrato su libri e documenti banditi dall'internet mainstream, non semplicemente un modello sbloccato. Stessa API, stessi strumenti.",
    },
    compare:
      "Indeciso tra due? Le pagine di confronto mettono due modelli fianco a fianco.",
    compareLink: "{{a}} vs {{b}}",
    allModels: "Tutti i {{modelCount}} modelli",
  },
  billing: {
    title: "Quanto costa",
    intro: "Crediti, fatturati a token. Nessun costo per utente.",
    price:
      "La maggior parte dei modelli si paga al prezzo per token indicato più il nostro ricarico. I token di input in cache si pagano al prezzo di cache del modello. I modelli serviti tramite OpenRouter si pagano al costo reale che OpenRouter ha addebitato per la chiamata, più lo stesso ricarico.",
    reported:
      "Ogni risposta riporta usage.credits_charged. Non devi mai indovinare quanto è costata una chiamata.",
    preflight:
      "Prima che una chiamata parta, il tuo saldo viene confrontato con una stima del caso peggiore. Se non basta ricevi HTTP 402 insufficient_credits: non parte niente, non paghi niente.",
    abort:
      "Streaming: chiudi la connessione e la generazione si ferma. Paghi solo quello che è stato generato. Lo stesso vale se il provider si interrompe a metà.",
    chat: "Chat e API si pagano allo stesso modo. OpenRouter distribuisce un modello su diversi host, e alcuni costano più di quello più economico che indichiamo. Per quei modelli il prezzo indicato è quindi una stima, e il numero vero è usage.credits_charged. Se OpenRouter non riporta un costo per una chiamata, si paga il prezzo indicato.",
    media:
      "I media si pagano allo stesso modo: il costo reale del provider più il nostro ricarico quando il provider lo comunica, altrimenti il prezzo indicato per il modello. Immagini a immagine, voce a carattere, trascrizione a secondo di audio, video e musica quando il file è pronto.",
    paid: "Stesso saldo di crediti dell'app di chat. L'API in sé richiede un account a pagamento: qualsiasi piano. I crediti gratuiti non la sbloccano.",
    sub: "Piani mensili: quattro taglie, a partire da {{subCredits}} crediti per {{subPrice}}.",
    pack: "Pacchetti per ricaricare i crediti dell’abbonamento. {{packCredits}} crediti per {{packPrice}}. Non scadono mai. Al momento: {{payment}}.",
    link: "Vedi piani e prezzi",
  },
  versus: {
    title: "Direttamente dal fornitore, un router o noi?",
    intro: "Tre opzioni oneste. Ognuna è quella giusta per qualcuno.",
    direct: {
      title: "Direttamente da OpenAI, Anthropic o Google",
      body: "Le novità ufficiali arrivano prima lì. Nessun ricarico di intermediari. Un solo set di condizioni da leggere. Se usi sempre e solo i modelli di un fornitore, vai direttamente da lui.",
    },
    router: {
      title: "Un aggregatore come OpenRouter",
      body: "OpenRouter offre un’API per più modelli con selezione del fornitore e fallback. Gestisce anche alcune delle nostre richieste ai modelli.",
    },
    here: {
      title: "{{appName}}",
      body: "Una chiave per tre formati: chat completions, Responses e Anthropic Messages con count_tokens. Claude Code e Codex CLI si collegano senza proxy. I modelli senza censura stanno accanto a quelli mainstream, dietro un'unica conferma dei 18 anni. Lo stesso saldo paga l'app di chat e l'API, con i crediti dell'abbonamento o dei pacchetti. E {{appName}} è open source e puoi ospitarlo tu.",
    },
    verdict:
      "Confronta i cataloghi e le funzioni di instradamento che ti servono. Se vuoi usare modelli senza censura via API e condividere il saldo con la chat, verifica quali modelli puoi chiamare con la tua chiave {{appName}}.",
  },
  limits: {
    title: "Limiti da conoscere",
    intro: "Nessuna sorpresa in produzione. Questi sono i paletti fissi.",
    stateless:
      "Stateless. La Responses API gira con store impostato a false e rifiuta previous_response_id. Invia tutta la cronologia a ogni turno. Vale per ogni endpoint.",
    maxTokens:
      "Nessun tetto di output nostro: una richiesta può arrivare al limite di output completo del modello.",
    rateLimit:
      "Nessun limite fisso di richieste. L'utilizzo viene scalato per chiamata dal tuo saldo di crediti e si applica un'ampia protezione anti-abuso. I 429 dei provider passano con l'header Retry-After.",
    countTokens:
      "count_tokens è una stima, non il tokenizer esatto del provider. Va bene per dimensionare il contesto, non per i conti della fatturazione.",
    tools:
      "Le chiamate agli strumenti funzionano solo sui modelli che le supportano. Altrimenti ricevi 400 tools_not_supported. GET /v1/models mostra supports_tools per ogni modello.",
    consent:
      "I modelli senza censura richiedono un'unica conferma dei 18 anni nella pagina delle chiavi API. Senza ricevi 403 uncensored_consent_required, e non viene addebitato nulla.",
    localeUrl:
      "I due errori di configurazione classici, entrambi un 404. Primo: togliere la lingua dal percorso. La base URL è /api/<locale>/v1, non /api/v1. Secondo: lasciare /v1 sulla base URL di Anthropic. Claude Code e gli SDK di Anthropic aggiungono da soli /v1/messages, quindi con /v1 due volte non si trova niente.",
  },
  privacy: {
    title: "Cosa succede ai tuoi prompt",
    intro: "In breve: teniamo la fattura, non la conversazione.",
    noStore:
      "L'API non salva nessuna conversazione e non crea thread. Da noi resta solo il record di fatturazione: quale modello, quanti crediti.",
    upstream:
      "Il tuo prompt va al provider che serve il modello. Su ciò che riceve valgono le sue condizioni.",
    incognito:
      "Nell'app di chat, le chat in incognito vivono solo nella memoria locale del tuo browser, non sui nostri server.",
    selfHost:
      "Vuoi il controllo totale? {{appName}} è open source (MIT e GPL v3). Fai girare un'istanza tua con le tue chiavi dei provider e paga direttamente i provider.",
    selfHostLink: "Ospitalo tu",
  },
  faq: {
    title: "FAQ",
    openrouter: {
      q: "{{appName}} è un'alternativa a OpenRouter?",
      a: "{{appName}} offre Chat Completions, Responses e Anthropic Messages con una sola chiave. Puoi usare i modelli senza censura dopo aver confermato di avere almeno 18 anni. Chat e API condividono lo stesso saldo. Alcune richieste passano attraverso OpenRouter.",
    },
    openrouterModels: {
      q: "Posso mantenere gli ID dei modelli OpenRouter quando cambio API?",
      a: "Alcuni ID con prefisso del fornitore funzionano se il modello corrispondente è disponibile. Controlla la disponibilità con GET /v1/models e copia l’ID esatto restituito dalla nuova API.",
    },
    claudeCode: {
      q: "Posso usare Claude Code con modelli non Claude?",
      a: "Sì. Imposta ANTHROPIC_BASE_URL sulla base URL Anthropic di {{appName}}, metti la tua chiave in ANTHROPIC_AUTH_TOKEN e scegli qualsiasi id di modello da GET /v1/models. GPT, Gemini, GLM, Kimi, DeepSeek e i modelli senza censura girano tutti in Claude Code in questo modo.",
    },
    sdk: {
      q: "Mi serve un nuovo SDK?",
      a: "Usa l’SDK ufficiale di OpenAI o Anthropic. Imposta l’URL di base previsto dal tuo SDK, aggiungi la chiave API e scegli l’ID di un modello disponibile.",
    },
    free: {
      q: "C'è un piano gratuito per l'API?",
      a: "No. I crediti gratuiti valgono nell’app di chat. Per l’API serve un piano, a partire da {{subCredits}} crediti al mese per {{subPrice}}. Gli abbonati possono ricaricare con pacchetti da {{packCredits}} crediti per {{packPrice}} che non scadono mai.",
    },
    pricing: {
      q: "Il prezzo di listino è quello che pago?",
      a: "Per la maggior parte dei modelli sì: il prezzo per token indicato più il nostro ricarico. I modelli serviti tramite OpenRouter si pagano al costo reale che OpenRouter ha addebitato per la chiamata, più lo stesso ricarico, sia nell'app di chat sia nell'API. Il loro prezzo indicato è una stima. Ogni risposta riporta l'addebito esatto in usage.credits_charged.",
    },
    models: {
      q: "Quali modelli posso chiamare?",
      a: "{{modelCount}} modelli di chat in questo momento: Claude, GPT, Gemini, DeepSeek, Kimi, GLM, Qwen e modelli senza censura. In più {{mediaModelCount}} modelli per immagini, video, musica, voce e trascrizione. GET /v1/models elenca esattamente cosa può chiamare la tua chiave, con i prezzi.",
    },
    data: {
      q: "{{appName}} salva i miei prompt?",
      a: "Non dall'API. Non viene salvata nessuna conversazione, solo il record di fatturazione: modello e crediti addebitati. Il provider che serve il modello vede il prompt, secondo le sue condizioni.",
    },
    docsLink: "Leggi la documentazione API completa",
    pricingLink: "Vedi piani e prezzi",
  },
  partners: {
    body: "Crei strumenti o contenuti per sviluppatori? Il programma partner di {{appName}} ti paga una quota ricorrente di ogni pagamento che porti.",
    link: "Entra nel programma partner",
  },
  cta: {
    title: "Una chiave. Ogni modello. Inizia subito.",
    subtitle:
      "Crea una chiave, cambia una base URL, tieni il tuo SDK. La documentazione API copre ogni endpoint, campo e codice di errore.",
    key: "Crea una chiave API",
    docs: "Leggi la documentazione API",
  },
};
