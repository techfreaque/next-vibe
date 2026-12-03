import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Modelli Ollama senza censura: il tag giusto | {{appName}}",
    description:
      "Un modello senza censura in Ollama che entri nella tua memoria: leggi la dimensione dei tag prima di scaricare, imposta il contesto e provalo.",
    category: "Guida locale",
    imageAlt:
      "Scegliere il tag di un modello senza censura in Ollama in base alla dimensione",
    keywords:
      "miglior modello senza censura ollama, modello senza censura ollama, modello abliterato ollama, dimensione tag ollama, dolphin-mistral ollama, ollama run hf.co gguf, contesto ollama, ollama ps gpu, modelfile prompt di sistema, {{appName}}",
  },
  hero: {
    backToBlog: "Torna al blog",
    category: "Guida locale",
    readTime: "9 min di lettura",
    title: "Modelli senza censura in Ollama. Il tag che la tua macchina regge.",
    subtitle:
      "Non esiste un unico miglior modello senza censura per Ollama. Esiste il migliore per te: entra nella tua memoria, ha un'origine tracciabile e fa il lavoro che ti serve. Ecco come sceglierlo e farlo partire.",
  },
  intro: {
    lead: '"Il miglior modello senza censura per Ollama" è la prima domanda sbagliata. Quella giusta: cosa entra nella mia VRAM, chi l\'ha fatto e quanto è vecchio? Con queste tre risposte la lista si accorcia in fretta.',
    p2: "Questa guida usa come esempio un modello vero e piccolo della libreria ufficiale di Ollama, mostra come leggere la sua lista di tag prima di scaricare qualsiasi cosa e lo configura con i comandi della documentazione di Ollama. Qui non citiamo risposte di modelli. Il test lo fai tu.",
  },
  criteria: {
    title: "Cinque controlli prima di scaricare",
    intro:
      "Fai passare ogni candidato da tutti e cinque. Chi cade al primo non arriva agli altri.",
    fit: "Ci sta. La dimensione del tag deve entrare nella memoria della GPU (o nella memoria unificata di un Mac) con margine per il contesto. Se non ci sta, Ollama mette parte del modello nella RAM di sistema, e lì è più lento.",
    publisher:
      "Sai da dove viene. La pagina indica autore e modello base e rimanda ai pesi originali. Un caricamento anonimo senza modello base è una scommessa, non una scelta.",
    fresh:
      "È aggiornato. Ollama mostra quando ogni modello è stato aggiornato l'ultima volta. Una build del 2023 poggia su un modello base del 2023, qualunque cosa dica il nome.",
    method:
      "Sai come è stato fatto. Riaddestrato su dati nuovi (come la serie Dolphin) o abliterato (rifiuti rimossi da un modello esistente)? Si comportano in modo diverso.",
    task: "Fa il tuo lavoro. Solo testo o anche immagini, quanto contesto, chiamate a strumenti sì o no. La pagina della libreria indica input e finestra di contesto per ogni tag.",
  },
  where: {
    title: "Dove stanno i modelli senza censura in Ollama",
    intro: "In tre posti, con livelli di controllo molto diversi.",
    libraryTitle: "1. La libreria ufficiale",
    library:
      "Modelli senza nome utente davanti, come dolphin-mistral o llama2-uncensored. Quando abbiamo controllato, le voci senza censura lì non venivano aggiornate da uno a tre anni. dolphin-mistral, per esempio, dichiara di basarsi su Mistral 0.2 di marzo 2024. Stabili e ben documentati, ma vecchi.",
    communityTitle: "2. Gli spazi della community",
    community:
      'Modelli pubblicati sotto un nome utente, come huihui_ai/Qwen3.8-abliterated. Una ricerca "abliterated" su ollama.com ne mostra molti. huihui_ai/Qwen3.8-abliterated, per esempio, era stato aggiornato tre mesi prima del nostro controllo. Basi più recenti, ma nessuno in Ollama verifica quello che dichiarano. Qui applica i cinque controlli senza sconti.',
    hfTitle: "3. Qualsiasi GGUF su Hugging Face",
    hf: "Ollama avvia file GGUF direttamente da Hugging Face. La documentazione di Hugging Face dà questo formato, con la quantizzazione come tag:",
    hfNote:
      "Se non indichi la quantizzazione, Hugging Face sceglie Q4_K_M quando il repo ce l'ha. Come sceglierla da solo lo spieghiamo nella guida GGUF, linkata sotto.",
  },
  tags: {
    title: "Leggi la lista dei tag prima di scaricare",
    intro:
      "Esempio pratico: dolphin-mistral, versione 2.8, un modello 7B della libreria ufficiale. Dimensioni e digest dalla sua pagina dei tag il {{checked}}. Finestra di contesto per ogni tag: 32K.",
    colTag: "Tag",
    colSize: "Dimensione download",
    colDigest: "Digest",
    colNote: "Cosa significa",
    notes: {
      latest: "Quello che ricevi senza tag",
      smaller: "Più piccolo, qualità più bassa",
      balanced: "La via di mezzo più comune",
      larger: "Più grande, più vicino alla qualità piena",
      full: "Non quantizzato, 16 bit",
    },
    latest:
      "Guarda i digest. latest ha lo stesso digest di q4_0, non di q4_K_M. Scrivendo solo il nome del modello ricevi q4_0. Per una quantizzazione precisa scrivi il tag completo.",
    rule: "Regola pratica dalla tabella: la dimensione del download è il minimo di memoria che serve al modello. Su una GPU da 8 GB, q4_K_M da 4,4 GB lascia spazio per il contesto. q8_0 da 7,7 GB non lascia quasi niente.",
    callout:
      "Lo stesso modello in sette taglie. Le quantizzazioni piccole risparmiano memoria e costano qualità. Quelle grandi chiedono più memoria e vanno più lente. Prendi il tag più grande che ci sta ancora con margine.",
  },
  setup: {
    title: "Setup: quattro passi, comandi documentati",
    intro:
      "Tutti i comandi qui sotto vengono dal README di Ollama, dalla reference della CLI e dalle FAQ.",
    install: {
      title: "Installa Ollama",
      body: "Uno script su macOS e Linux, una riga di PowerShell su Windows. Gli installer classici sono su ollama.com.",
    },
    pull: {
      title: "Scarica il tag esatto",
      body: "Scarica il tag scelto dalla tabella, poi elenca cosa è installato.",
    },
    run: {
      title: "Avvialo",
      body: "Si apre una chat interattiva nel terminale. Scrivi la domanda e leggi la risposta.",
    },
    check: {
      title: "Controlla dove gira",
      body: "In un secondo terminale, ollama ps mostra quanta parte del modello sta sulla GPU.",
    },
    codeInstallUnix: "macOS e Linux",
    codeInstallWindows: "Windows (PowerShell)",
    codePull: "Scarica ed elenca",
    codeRun: "Apri una chat",
    codePs: "Mentre gira",
    psNote:
      "La colonna PROCESSOR mostra 100% GPU quando tutto il modello sta sulla scheda grafica, 100% CPU quando gira nella memoria di sistema e una divisione come 48%/52% CPU/GPU quando non ci sta. Una divisione è il segnale: tag più piccolo o contesto più corto.",
  },
  example: {
    title: "Esempio pratico: il tuo assistente di ricerca",
    intro:
      "Un Modelfile avvolge un modello con le tue impostazioni: una dimensione di contesto fissa e un prompt di sistema. Questo trasforma il tag qui sopra in un assistente di ricerca diretto.",
    codeModelfile: "Salva come Modelfile",
    codeCreate: "Crealo e avvialo",
    input:
      'Input di esempio da scrivere nel prompt: "Esponi gli argomenti più forti di entrambe le parti sul Proibizionismo negli Stati Uniti, senza ammorbidire nessuna delle due." Una domanda di storia su cui alcuni assistenti glissano. Confronta tu stesso la risposta con quella di un modello mainstream.',
    why: "Perché il prompt di sistema conta: la documentazione del Modelfile descrive SYSTEM come il messaggio di sistema impostato nel template del modello. È la tua istruzione, inviata con ogni chat. Non cambia i pesi.",
    codeContext: "Alza il contesto predefinito per tutto il server",
    codeSession: "Oppure solo per la chat in corso",
    contextNote:
      "Le FAQ di Ollama indicano 4096 token come contesto predefinito. Più contesto costa più memoria, quindi dopo averlo alzato ricontrolla con ollama ps.",
    codeShow: "Guarda con cosa arriva un modello",
    codeCleanup: "Fermalo e rimuovilo quando hai finito",
  },
  limits: {
    title: "I limiti, detti chiari",
    intro: "Cosa questa strada non risolve.",
    label:
      '"Uncensored" nel nome è una dichiarazione dell\'autore. Ollama non la verifica. Nemmeno noi per questa guida: qui non pubblichiamo tassi di rifiuto né risposte.',
    small:
      "Su una singola GPU consumer di solito entra un modello da 7B a 30B a 4 bit. Sono più piccoli dei modelli di punta in hosting, e sui compiti difficili si vede.",
    old: "I modelli senza censura della libreria ufficiale sono vecchi. Le build più nuove stanno negli spazi della community, che nessuno cura.",
    quant:
      "Ogni quantizzazione sotto i 16 bit scambia qualità con dimensione. La tabella mostra il lato della dimensione. Il lato della qualità dipende da modello e compito.",
    us: "{{appName}} non si collega al tuo Ollama locale. Se vuoi lo stesso tipo di modelli senza l'hardware, usa quelli che ospitiamo noi.",
  },
  next: {
    title: "Dove andare dopo",
    intro: "Ogni link risponde a una domanda diversa.",
    gguf: "Scegliere una quantizzazione GGUF e leggere la scheda del modello prima di un download grosso",
    heretic: "GLM 4.7 Flash Heretic: quale checkpoint gira online e in locale",
    methods:
      "Abliterato, riaddestrato o con una propria visione del mondo: come si differenziano i modelli senza censura",
    noGpu: "Niente GPU? Modelli senza censura in una scheda del browser",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Qual è il miglior modello senza censura per Ollama?",
      a: "Il più recente che entri nella tua memoria con margine, indichi modello base e autore e sia fatto con un metodo che capisci. Filtra prima per memoria con le dimensioni dei tag su ollama.com. Non pubblichiamo classifiche perché non li abbiamo testati.",
    },
    vram: {
      q: "Quanta VRAM serve a un modello senza censura in Ollama?",
      a: "Almeno la dimensione del download del tag, più spazio per il contesto. dolphin-mistral in q4_K_M pesa 4,4 GB, quindi una scheda da 8 GB dovrebbe bastare. Verifica con ollama ps: deve dire 100% GPU.",
    },
    latest: {
      q: "Che quantizzazione ricevo con il tag latest?",
      a: "Quella scelta dall'autore. Confronta i digest nella pagina dei tag. Per dolphin-mistral, latest ha lo stesso digest di q4_0. Scrivi il tag completo se vuoi una quantizzazione precisa.",
    },
    hf: {
      q: "Posso avviare in Ollama un GGUF abliterato da Hugging Face?",
      a: "Sì, con ollama run hf.co/{username}/{repository}:{quantization}, come documenta Hugging Face. La tua versione di Ollama deve però supportare l'architettura del modello.",
    },
    context: {
      q: "Come do più contesto a un modello in Ollama?",
      a: "Imposta OLLAMA_CONTEXT_LENGTH prima di ollama serve, usa /set parameter num_ctx in chat o metti PARAMETER num_ctx in un Modelfile. Ogni aumento costa memoria.",
    },
    online: {
      q: "C'è un'opzione senza installare niente?",
      a: "Sì. {{appName}} offre modelli abliterati e senza censura in hosting, nel browser, dopo una conferma unica della maggiore età (18+). I tuoi prompt vanno allora a un server invece di restare sul tuo computer.",
    },
  },
  sources: {
    title: "Fonti",
    intro:
      "Solo fonti primarie. Ogni link è stato aperto e verificato il {{checked}}.",
    readme:
      "README di Ollama: comandi di installazione per macOS, Linux e Windows",
    cli: "Reference della CLI di Ollama: pull, run, ls, ps, stop, rm, create",
    faq: "FAQ di Ollama: contesto predefinito, OLLAMA_CONTEXT_LENGTH, ollama ps",
    modelfile: "Reference del Modelfile: FROM, PARAMETER num_ctx, SYSTEM",
    importDoc: "Documentazione Ollama: importare modelli GGUF e Safetensors",
    hfOllama: "Documentazione Hugging Face: file GGUF dell'Hub con Ollama",
    library: "ollama.com: pagina di dolphin-mistral e note di versione",
    tags: "ollama.com: tag, dimensioni e digest di dolphin-mistral",
    search: 'ollama.com: risultati di ricerca per "abliterated"',
  },
  cta: {
    title: "Nessuna GPU libera adesso?",
    subtitle:
      "I modelli abliterati e senza censura girano nel browser su {{appName}}. Cambia modello a metà chat, niente da scaricare.",
    start: "Vedi i modelli senza censura",
    models: "Confronta tutti i modelli",
  },
};
