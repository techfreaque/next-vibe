import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "basato su next-vibe",
  },
  rail: {
    steps: {
      welcome: "Benvenuto",
      folder: "Cartella",
      tools: "Strumenti",
      source: "Download",
      configure: "Configura",
      launch: "Avvio",
      finish: "Fatto",
    },
    language: "Lingua",
    themeLight: "Modalità chiara",
    themeDark: "Modalità scura",
    version: "Versione {{version}}",
  },
  common: {
    back: "Indietro",
    continue: "Avanti",
    retry: "Riprova",
    showDetails: "Mostra dettagli",
    hideDetails: "Nascondi dettagli",
    pending: "In attesa",
    working: "In corso",
    done: "Fatto",
    failed: "Non riuscito",
    skipped: "Saltato",
    copy: "Copia",
    copied: "Copiato",
    recommended: "Consigliato",
    whatNow: "Come risolvere",
    noOutput: "Ancora nessun output.",
  },
  welcome: {
    title: "La tua piattaforma AI. Sul tuo computer.",
    subtitle:
      "Questo installer configura unbottled.ai in pochi clic. Niente terminale, niente password di sistema.",
    points: {
      tools: {
        title: "Procura gli strumenti",
        body: "Controlla git e Bun. Installa quello che manca nella tua cartella utente.",
      },
      folder: {
        title: "Scarica unbottled.ai",
        body: "In una cartella che scegli tu. Una copia standard o una privata sul tuo GitHub.",
      },
      run: {
        title: "Avvia e ti fa accedere",
        body: "Crea il tuo accesso admin, collega la tua AI e apre unbottled.ai nel browser.",
      },
    },
    duration:
      "Ci vogliono da 5 a 15 minuti, a seconda della connessione. Servono circa 5 GB di spazio libero.",
    start: "Avvia la configurazione",
  },
  launcher: {
    resetDone: "Nuova password salvata. Accedi con quella.",
    resetSave: "Salva e riavvia",
    newPassword: "Nuova password admin",
    resetPassword: "Reimposta password admin",
    updateFailed:
      "Aggiornamento non riuscito. La tua copia ha modifiche locali o manca la connessione.",
    updated: "Aggiornato e avviato.",
    update: "Aggiorna",
    title: "unbottled.ai",
    subtitle: "La tua copia su questo computer.",
    folder: "Cartella",
    address: "Indirizzo",
    running: "Attivo",
    stopped: "Non attivo",
    start: "Avvia unbottled.ai",
    starting: "Avvio di unbottled.ai",
    open: "Apri unbottled.ai",
    stop: "Ferma",
    failed: "unbottled.ai non si è avviato.",
    another: "Installa un'altra copia",
  },
  folder: {
    useInside: "Usa una nuova cartella al suo interno",
    title: "Dove mettiamo unbottled.ai?",
    subtitle:
      "Scegli una cartella nuova o vuota. Va bene anche una cartella unbottled.ai esistente: la configurazione continua con quella e non sovrascrive niente.",
    label: "Cartella di installazione",
    browse: "Sfoglia",
    pickerTitle: "Scegli la cartella di unbottled.ai",
    status: {
      new: "Cartella nuova. La creiamo noi.",
      empty: "Cartella vuota. Pronti a partire.",
      checkout:
        "unbottled.ai è già qui. I tuoi file restano come sono, la configurazione continua con questa copia.",
      occupied:
        "In questa cartella ci sono altri file. Scegli una cartella vuota o nuova.",
      file: "Questo è un file, non una cartella. Scegli un altro percorso.",
      unwritable:
        "Non hai i permessi di scrittura qui. Scegli una cartella nella tua home.",
    },
  },
  tools: {
    title: "Procuro gli strumenti",
    subtitle:
      "unbottled.ai ha bisogno di git e Bun. Quello che manca viene installato nella tua cartella utente, senza diritti di amministratore.",
    git: {
      title: "git",
      body: "Scarica unbottled.ai e i suoi aggiornamenti.",
    },
    bun: {
      title: "Bun",
      body: "Fa girare unbottled.ai. Runtime JavaScript veloce.",
    },
    ready: "Entrambi gli strumenti sono pronti.",
  },
  source: {
    preparing: "Preparazione del download",
    subtitleRunning:
      "Download in corso. Puoi continuare a lavorare, procede da solo.",
    title: "Scarica unbottled.ai",
    subtitle: "Scegli il tipo di copia. Quasi a tutti basta quella standard.",
    public: {
      title: "Copia standard",
      body: "Scarica unbottled.ai da GitHub. Gli aggiornamenti li prendi quando vuoi.",
    },
    private: {
      title: "Copia privata sul tuo GitHub",
      body: "Per chi modifica il codice. Serve un account GitHub gratuito. Gli aggiornamenti arrivano lo stesso.",
      noAccount: "Non hai un account GitHub? Crealo",
    },
    summary: {
      public: "Copia standard da GitHub",
      private: "Copia privata sul tuo GitHub: {{repo}}",
    },
    existing: "Uso la copia di unbottled.ai già presente in {{dir}}.",
    github: {
      checking: "Controllo l'accesso a GitHub",
      missing:
        "GitHub CLI non è ancora installato. L'installer lo scarica nella tua cartella utente.",
      install: "Scarica GitHub CLI",
      installing: "Download di GitHub CLI",
      installFailed: "Download di GitHub CLI non riuscito: {{error}}",
      signInTitle: "Accedi a GitHub",
      signInBody:
        "Autorizza questo installer su github.com. unbottled.ai non salva nulla.",
      signIn: "Accedi con GitHub",
      codeLabel: "Il tuo codice monouso",
      openGithub: "Copia il codice e apri GitHub",
      waiting: "In attesa della tua autorizzazione su github.com",
      signInFailed: "L'accesso a GitHub non è andato a buon fine. Riprova.",
      signedIn: "Accesso effettuato come {{user}}",
      repoName: "Nome del repository",
      repoHint: "Viene creato come repository privato sul tuo account.",
      repoInvalid: "Usa lettere, numeri, punti, trattini o underscore.",
      needSignIn: "Prima accedi a GitHub.",
    },
    progress:
      "{{received}} di circa {{total}} MB, {{speed}} MB/s, mancano circa {{minutes}} min",
    progressReceived: "{{received}} di circa {{total}} MB",
    cancel: "Annulla",
    cancelled: "Download annullato. I file parziali sono stati rimossi.",
    start: "Scarica",
    startPrivate: "Scarica e crea la copia privata",
    tasks: {
      clone: {
        title: "Scarica unbottled.ai",
        body: "Circa 1 GB.",
      },
      github: {
        title: "Crea la copia privata",
        body: "Nuovo repository privato, poi caricamento.",
      },
      dependencies: {
        title: "Installa i pacchetti",
        body: "Le librerie su cui gira unbottled.ai.",
      },
    },
    ready: "unbottled.ai è scaricato e pronto da configurare.",
  },
  configure: {
    title: "Fallo tuo",
    subtitle:
      "La tua AI e il tuo accesso admin. Salvati solo nella tua cartella unbottled.ai.",
    admin: {
      title: "Accesso admin per la tua copia",
      body: "Un nuovo accesso per unbottled.ai su questo computer. Non è il tuo account unbottled.ai.",
      email: "Email",
      emailPlaceholder: "tu@esempio.it",
      password: "Password",
      passwordPlaceholder: "Almeno 8 caratteri",
      show: "Mostra password",
      hide: "Nascondi password",
      useAccountEmail: "Usa la mia email unbottled.ai",
    },
    ai: {
      title: "Connessione AI",
      unbottled: {
        title: "Account unbottled.ai",
        short: "I tuoi crediti, ogni modello",
        body: "L'account che usi già su unbottled.ai. Nessuna chiave API da gestire.",
        email: "Email unbottled.ai",
        password: "Password unbottled.ai",
        signup: "Non hai un account? Crealo gratis",
      },
      openrouter: {
        title: "Chiave OpenRouter",
        short: "Usa la tua chiave",
        body: "Paghi OpenRouter direttamente per quello che usi.",
        key: "Chiave API",
        keyPlaceholder: "sk-or-v1-...",
        getKey: "Ottieni una chiave su openrouter.ai",
      },
      later: {
        title: "Configura dopo",
        short: "Collega nell'app",
        body: "Parti senza AI. Collega un provider nell'app quando vuoi.",
      },
    },
    keep: {
      title: "Mantieni le impostazioni attuali",
      body: "Questa cartella è già configurata. Accesso admin e chiavi AI restano come sono.",
    },
    checking: "Controllo il tuo accesso unbottled.ai",
    errors: {
      email: "Inserisci un indirizzo email valido.",
      password: "Usa almeno 8 caratteri.",
      unbottled: "Inserisci email e password di unbottled.ai.",
      unbottledInvalid: "Email o password di unbottled.ai sbagliate.",
      unbottledUnreachable:
        "Al momento unbottled.ai non risponde. Vai avanti e collegalo dopo nell'app, oppure riprova.",
      openrouter: "Incolla la tua chiave API OpenRouter.",
    },
    submit: "Salva e avvia",
  },
  launch: {
    title: "Avvio di unbottled.ai",
    subtitle:
      "Al primo avvio viene compilato tutto una volta. Dagli un minuto o due.",
    tasks: {
      config: {
        title: "Salva le impostazioni",
        body: "Salvate nella tua cartella unbottled.ai.",
      },
      server: {
        title: "Avvia unbottled.ai",
        body: "Gira solo su questo computer.",
      },
      account: {
        title: "Collega unbottled.ai",
        body: "Collega il tuo account a questa copia.",
      },
    },
    accountFailed:
      "Impossibile collegare il tuo account unbottled.ai. Controlla email e password, oppure collegalo dopo nell'app.",
    skipAccount: "Collega dopo",
    ready: "unbottled.ai è attivo.",
  },
  finish: {
    title: "unbottled.ai è attivo",
    subtitle: "Apri unbottled.ai e accedi con il tuo accesso admin.",
    address: "Indirizzo",
    folder: "Cartella",
    adminLogin: "Accesso admin",
    privateRepo: "Repository privato",
    open: "Apri unbottled.ai",
    openFolder: "Apri cartella",
    stop: "Ferma unbottled.ai",
    stopped: "unbottled.ai è fermo. Riapri questo installer per avviarlo.",
    close: "Chiudi l'installer",
    background:
      'unbottled.ai continua a funzionare quando chiudi questa finestra. Con "Avvia all\'accesso" attivo, torna anche dopo un riavvio.',
  },
  autostart: {
    title: "Avvia all'accesso",
    body: "unbottled.ai parte in background quando accedi al computer.",
  },
  errors: {
    generic: "Qualcosa è andato storto.",
    unexpected: "Errore imprevisto: {{error}}",
  },
};
