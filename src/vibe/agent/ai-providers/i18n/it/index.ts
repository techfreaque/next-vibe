import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "Quote di cinque ore dei piani IA",
    weeklyQuotas: "Quote settimanali dei piani IA",
  },
  tags: { providers: "Provider IA" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Rimuovi chiave",
    models: "Modelli: {{count}}.",
    more: "Altri fornitori: {{group}}",
    connected: "Collegati",
    title: "Provider IA",
    description:
      "Tutti i provider IA in un solo posto: accessi, quote, chiavi API e saldi. In cima trovi ciò che richiede attenzione.",
    refresh: "Controlla di nuovo",
    refreshDescription:
      "Interroga tutti i provider invece di usare i dati dell’ultimo minuto.",
    subscriptions: "Abbonamenti di programmazione su questo server",
    subscriptionsHint:
      "Account Claude, Codex e Antigravity su cui girano gli agenti dell'amministratore.",
    servers: "Server di IA propri",
    facts: "Luogo e contratto",
    editFacts: "Luogo e contratto",
    quotas: "Quote",
    keys: "Chiavi API",
    writable: "Qui si possono salvare le chiavi",
    attention: "Da sistemare",
    rules: "Regole d’uso",
    back: "Indietro",
    signedOut: "Disconnesso",
    signedIn: "Connesso",
    signIn: "Accedi",
    signInAgain: "Accedi di nuovo",
    addAccount: "Aggiungi account",
    addKey: "Aggiungi chiave",
    replaceKey: "Sostituisci chiave",
    topUp: "Ricarica il saldo",
    moreActions: "Altro per {{name}}",
    openAccount: "Apri account",
    readOnly: "Questo server legge le chiavi dal suo ambiente. Modificale lì.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} crediti",
    lowBelow: "Basso con {{amount}} o meno",
    pausedUntil: "In pausa fino a {{time}}",
    asOf: "Aggiornato {{time}}",
    search: "Cerca per fornitore o per ciò che offre",
    noMatch: "Nessun fornitore corrisponde alla ricerca.",
    states: {
      removed: "Rimossa, in uso fino al riavvio",
      rejected: "Chiave rifiutata",
      empty: "Saldo esaurito",
      paused: "Rifiutato dal provider",
      low: "Saldo basso",
      unreachable: "Non raggiungibile",
      restart: "Salvata, attiva dopo il riavvio",
      working: "Funziona",
      saved: "Salvata, non verificata",
      missing: "Nessuna chiave",
    },
  },
  key: {
    remove: {
      done: "Chiave rimossa. Riavvia il server perché smetta di usarla.",
      submit: "Rimuovi chiave",
      description:
        "La chiave viene eliminata qui. Dopo il prossimo riavvio i modelli offerti solo da questo provider non rispondono più. Presso il provider la chiave resta valida finché non la elimini lì.",
      title: "Rimuovi la chiave del provider",
    },
    bringsSome: "Modelli con questa chiave: {{count}}, tra cui {{models}}.",
    brings: "Questa chiave porta: {{models}}.",
    title: "Chiave del provider",
    description:
      "Verifica una chiave API con il provider e la salva. Se viene rifiutata, non viene salvata.",
    envKey: "Impostazione",
    envKeyDescription: "Nome dell’impostazione, ad esempio OPENROUTER_API_KEY.",
    apiKey: "Chiave API",
    apiKeyDescription:
      "Verificata con una richiesta gratuita prima di salvarla.",
    provider: "Provider",
    checked: "Verificata dal provider",
    balance: "Saldo",
    submit: "Verifica e salva",
    checking: "Verifica della chiave…",
    saved: "Chiave salvata.",
    savedWorks: "{{provider}} ha accettato la chiave. È salvata.",
    savedUnchecked:
      "La chiave di {{provider}} è salvata. Questo provider non offre una verifica gratuita: sarà la prima richiesta a dire se funziona.",
    restart: "Riavvia il server per usarla.",
    restartInSetup:
      "Alla fine della configurazione il server si riavvia e la usa. Per ora non devi fare altro.",
    getKey: "Ottieni una chiave da {{provider}}",
    errors: {
      unknownProvider: "Nessun provider usa questa impostazione.",
      rejected:
        "{{provider}} ha rifiutato questa chiave. Non è cambiato nulla. Controlla di averla copiata per intero.",
    },
  },
  accounts: {
    title: "Account Claude",
    description:
      "Mostra gli account Claude a disposizione degli agenti, la loro quota e quale userà la prossima esecuzione.",
    intro:
      "Ogni esecuzione usa l’account da consumare più in fretta per arrivare al 100% entro il reset settimanale. Una conversazione in corso resta sul suo account finché la cache è attiva.",
    refresh: "Misura di nuovo",
    refreshDescription:
      "Controlla gli account misurati almeno un’ora fa. Costa una breve risposta per account. Un dato precedente a un azzeramento viene ricontrollato subito.",
    account: "Account",
    email: "E-mail",
    main: "Account principale",
    numbered: "Account {{number}}",
    add: "Aggiungi account",
    next: "Prossimo in uso",
    signedOut: "Accesso non effettuato",
    signInAgain: "Accedi di nuovo",
    unmeasured: "Nessuna misurazione nell’ultima ora.",
    providers: {
      "claude-code": "Claude Code",
      codex: "Codex",
      antigravity: "Antigravity",
    },
    signIn: {
      newLink: "Richiedi un nuovo link",
      titleFor: "Accedi a {{provider}}",
      provider: "Abbonamento",
      providerDescription: "Abbonamento a cui accedere. Se vuoto, Claude Code.",
      finish: "Completa l’accesso",
      finishDescription:
        "Per Codex: attivalo dopo aver inserito il codice sul sito.",
      introSingle:
        "Ricevi un link per accedere con il tuo account. Se hai già effettuato l’accesso, quello nuovo lo sostituisce.",
      stepOpenSingle: "1. Apri il link e accedi.",
      userCode: "Codice per il sito",
      stepUserCode: "2. Inserisci questo codice nella pagina:",
      stepReturn: "3. Torna qui quando la pagina conferma che hai finito.",
      signedInButton: "Ho effettuato l’accesso",
      title: "Accedi a un abbonamento",
      description:
        "Accede a Claude, Codex o Antigravity, oppure aggiunge un account Claude. Senza codice restituisce un link. Poi richiamalo con il codice mostrato dal browser o, per Codex, con finish.",
      accountDescription:
        "Numero dell’account a cui accedere di nuovo. Lascia vuoto per aggiungerne uno.",
      intro:
        "Ricevi un link per accedere con l’account da aggiungere. Gli altri restano collegati.",
      getLink: "Ottieni il link",
      gettingLink: "Recupero del link…",
      stepOpen: "1. Apri il link e accedi con l’account che vuoi aggiungere.",
      openLink: "Apri la pagina di accesso",
      stepCode: "2. Copia il codice mostrato nella pagina e incollalo qui.",
      code: "Codice",
      codeDescription:
        "Il codice del browser. Vale una volta e solo per l’ultimo link.",
      done: "{{account}} è collegato. Le prossime esecuzioni possono usarlo.",
    },
    remove: {
      title: "Rimuovi account Claude",
      description:
        "Disconnette l’account da questo computer ed elimina le sue sessioni agente salvate. Le chat restano.",
      accountDescription: "Numero dell’account da rimuovere.",
      submit: "Rimuovi",
      done: "Account rimosso.",
    },
    errors: {
      waiting:
        "L’accesso non è ancora completo. Inserisci il codice nella pagina, poi riprova.",
      unsupported:
        "Qui l’accesso non funziona su Windows. Avvia il server su Linux o macOS.",
      noCli:
        "{{provider}} non è installato su questo computer. Installalo prima.",
      mainAccount:
        "L’account principale è già collegato. Per cambiarlo, esegui `claude auth login` nel terminale.",
      unknownAccount: "Questo account non esiste.",
      noLink: "{{provider}} non ha restituito alcun link. {{detail}}",
      expired: "Questo link è scaduto. Richiedine uno nuovo.",
      rejected:
        "Accesso non riuscito. {{detail}} Richiedi un nuovo link e riprova.",
      duplicate:
        "{{email}} è già collegato. Passa prima all’altro account Claude nel browser.",
    },
  },
  usage: {
    title: "Quote degli agenti di codice",
    description:
      "Controlla le quote settimanali e di cinque ore, le scadenze e gli obiettivi di consumo. Scopri quale provider ha più quota settimanale residua.",
    refresh: "Aggiorna le quote",
    refreshDescription:
      "Misura subito Antigravity. Claude Code e Codex vengono controllati solo se l’ultimo rilevamento risale ad almeno un’ora fa. Un dato precedente a un azzeramento viene ricontrollato subito.",
    weekly: "Settimana",
    fiveHour: "Cinque ore",
    capturedAt: "Ora del rilevamento",
    snapshotAgeHours: "Età del rilevamento in ore",
    stale: "Rilevamento obsoleto",
    probeError: "Ultimo controllo della quota non riuscito",
    recommend: "Provider consigliato",
    unavailable: "Non disponibile",
    windowSummary:
      "{{title}} · {{used}}% usato · obiettivo {{target}} · rinnovo {{reset}}",
    windowReset: "{{title}} · azzerato, non ancora misurato",
    windowSummaryNoTarget: "{{title}} · {{used}}% usato · rinnovo {{reset}}",
    snapshot: "Rilevato alle {{at}}",
    recommended: "Più quota settimanale residua: {{provider}}",
    recommendOwner: "Consigliato per il proprietario",
    recommendedOwner: "Consiglio interattivo proprietario: {{provider}}",
    evaluatedAt: "Valutato il",
    policy: "Politica di ritmo",
    reserve: "Riserva proprietario",
    reserveSummary: "{{percent}}% riserva",
    override: "Eccezione attiva",
    overrideActive: "{{mode}} fino a {{expiresAt}}",
    overrideNone: "Nessuna",
    status: "Stato",
    ceiling: "Tetto autonomo {{ceiling}}%",
    manageProviders: "Provider IA",
    managePolicy: "Impostazioni politica",
    overrideModes: {
      "free-today": "Libero oggi",
      "burn-until-reset": "Consuma fino al reset",
      pause: "In pausa",
    },
    reasons: {
      eligible: "Idoneo",
      paused: "In pausa",
      unknown: "Quota sconosciuta",
      exhausted: "Esaurito",
      reserve: "Riserva proprietario",
      pace: "Oltre il ritmo",
      source_weekly_budget: "Budget settimanale raggiunto",
    },
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Un valore manca o non è valido.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Il server non è raggiungibile.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per gestire i provider.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Solo gli admin possono gestire i provider.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo provider non esiste.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile caricare o salvare i provider.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "È successo qualcosa di imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Le impostazioni sono cambiate nel frattempo. Ricarica e riprova.",
    },
  },
};
