import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Account",

  widget: {
    adminOverview:
      "Gestisci le chiavi del tuo account. Consulta la documentazione API per collegare un'app.",
    loadFailed: "Impossibile caricare le chiavi API",
    retry: "Riprova",
    revokeNamed: "Revoca {{name}}",
    revokeConfirm:
      "Le app che usano questa chiave perderanno subito l’accesso. L’operazione è irreversibile.",
    close: "Chiudi",
    cancel: "Annulla",
    upgradeTitle:
      "L'accesso API è incluso in ogni piano, da {{subPrice}} al mese",
    upgradeBody:
      "Qualsiasi piano attiva le chiavi API. I crediti gratuiti e bonus no.",
    upgradeCta: "Attiva l'API",
    createInactiveHint: "Scegli un piano per creare le chiavi.",
    docsLink: "Leggi la documentazione API",
    codingGuideLink: "Guida agli strumenti di sviluppo",
    back: "Indietro",
    loading: "Caricamento chiavi API…",
    intro:
      "Chiama {{modelCount}} modelli di chat dal tuo codice e dal tuo agente di programmazione. Formati OpenAI e Anthropic. Addebitati sui tuoi crediti allo stesso prezzo della chat.",
    baseUrlTitle: "URL base",
    baseUrlHint: "SDK OpenAI, Codex, OpenCode, Continue, Aider, Cline.",
    anthropicBaseUrlTitle: "URL base Anthropic",
    anthropicBaseUrlHint:
      "Claude Code e SDK Anthropic. Lo stesso URL senza /v1: aggiungono /v1/messages automaticamente.",
    setupTitle: "Collega uno strumento",
    setupKeyFilled:
      "La tua nuova chiave è già in ogni blocco. Copia, incolla ed esegui. Quando chiudi questo avviso, i blocchi tornano al segnaposto.",
    setupKeyMissing:
      "I blocchi mostrano {{placeholder}}. Crea una chiave e si compileranno automaticamente.",
    copy: "Copia",
    copied: "Copiato",
    keysTitle: "Le tue chiavi",
    empty: "Nessuna chiave API ancora",
    emptyHint: "Creane una per iniziare a chiamare l'API.",
    nameLabel: "Nome della chiave",
    nameHint: "Usa il nome dell’app o del dispositivo che userà questa chiave.",
    namePlaceholder: "es. Claude Code portatile",
    create: "Crea chiave",
    creating: "Creazione…",
    createFailed: "Impossibile creare la chiave. Riprova.",
    newKeyTitle: "Copia ora la tua chiave",
    newKeyHint:
      "La chiave completa viene mostrata solo questa volta. Salviamo un hash, non la chiave. Se la perdi dovrai crearne una nuova.",
    dismiss: "L'ho salvata",
    copyBlocked:
      "Il browser ha bloccato la copia. Seleziona la chiave sopra e copiala manualmente.",
    lastUsed: "Ultimo utilizzo",
    neverUsed: "Mai usata",
    created: "Creata",
    revoke: "Revoca",
    revoking: "Revoca in corso…",
    revokeFailed: "Impossibile revocare quella chiave. Riprova.",
    maskedKey: "{{prefix}}…",
    meta: "{{lastUsed}} · Creata {{created}}",
    uncensoredLabel: "Consenti modelli senza censura sulle mie chiavi",
    uncensoredHint:
      "Ho almeno 18 anni e accetto che i modelli senza censura possano generare contenuti offensivi, falsi, pericolosi, illegali o dannosi. Sono responsabile dell'uso che ne faccio. Senza questa opzione, gli ID dei modelli senza censura restituiscono HTTP 403.",
    uncensoredFailed: "Impossibile salvare. Riprova.",
    spendCapped: "Questo mese: {{spent}} di {{limit}} crediti",
    spendUncapped: "Questo mese: {{spent}} crediti · nessun limite",
    spendTotal: "{{total}} crediti dalla creazione",
    spendResets: "Si azzera il {{date}}",
    spendCapReached:
      "Limite raggiunto. Le chiamate restituiscono HTTP 402 fino al {{date}}.",
    limitSet: "Imposta limite",
    limitEdit: "Modifica limite",
    limitLabel: "Limite mensile in crediti",
    limitPlaceholder: "Nessun limite",
    limitSave: "Salva",
    limitSaving: "Salvataggio…",
    limitRemove: "Rimuovi limite",
    limitFailed: "Impossibile salvare il limite. Riprova.",
    limitHint:
      "Al raggiungimento del limite, le chiamate si fermano con HTTP 402. I contatori si azzerano il 1° di ogni mese (UTC). Il tuo saldo resta il tetto massimo.",
    limitMoney: "{{money}} a prezzo pacchetto",
    limitNamed: "Limite di spesa per {{name}}",
    createLimitLabel: "Limite mensile (facoltativo)",
    capNote:
      "Assegna a ogni app una chiave dedicata e un limite mensile. Un ciclo fuori controllo si ferma al limite, non al tuo saldo.",
    billingNote:
      "Nessun limite fisso di richieste. L'utilizzo viene addebitato per richiesta dai tuoi crediti, con un'ampia protezione anti-abuso. A crediti esauriti restituisce HTTP 402. Lo streaming funziona su ogni endpoint.",
  },

  codingTools: {
    blocks: {
      oneCommand: "Un comando",
      config: "Configurazione permanente",
      run: "Poi avvialo",
      fields: "Impostazioni",
      credentials: "File della chiave API",
      check: "Verifica la chiave",
      request: "Prima richiesta",
    },
    tested: "Testato con {{name}} {{version}}",
    anyModel:
      "Sostituisci {{model}} con qualsiasi ID da GET /v1/models, come {{examples}}.",
    tools: {
      codex: {
        hint: "Incolla il comando e Codex gira su unbottled.ai. Per salvarlo, aggiungi il blocco a ~/.codex/config.toml e avvia Codex con --profile unbottled.",
      },
      claudeCode: {
        hint: "Incolla il comando e Claude Code gira su unbottled.ai. Per salvarlo, inserisci gli stessi valori nel blocco env di ~/.claude/settings.json, accanto a quelli esistenti. Se togli le righe dei modelli, Claude Code usa i nostri modelli Claude con i nomi che conosce già.",
      },
      opencode: {
        hint: "Salva come opencode.json nel tuo progetto, oppure in ~/.config/opencode/opencode.json per tutti i progetti. Aggiungi qualsiasi ID modello nella mappa models.",
      },
      continue: {
        hint: "Salva il modello nella configurazione locale di Continue e la chiave nel relativo file .env. Seleziona il modello nell’estensione per VS Code. Il comando qui sotto è per la CLI.",
      },
      aider: {
        hint: "Un comando. Aider richiede openai/ davanti all'ID del modello. Indica i file da modificare dopo il comando, come al solito.",
      },
      cline: {
        hint: "Nelle impostazioni di Cline in VS Code, scegli OpenAI Compatible e incolla i valori qui sotto. I comandi sono per la CLI di Cline.",
      },
      openaiCompatible: {
        hint: "Qualsiasi strumento o SDK con campo URL base. Gli strumenti in stile OpenAI usano l'URL con /v1. Quelli in stile Anthropic usano l'URL senza /v1. Stessa chiave, stessi modelli.",
      },
      curl: {
        hint: "Verifica che la chiave funzioni ed elenca tutti gli ID modello disponibili. Poi invia una prima richiesta.",
      },
    },
  },

  list: {
    title: "Chiavi API",
    titleShort: "Chiavi API",
    description:
      "Crea e revoca chiavi API. Mostra gli URL base, configurazioni pronte per strumenti di programmazione e le tue chiavi.",
    tag: "API",
    response: {
      baseUrl: "URL base",
      isPaid: "Piano a pagamento",
      keys: "Chiavi",
      spendResetsAt: "Azzeramento limiti di spesa",
      apiUnlock: "Stato accesso API",
    },
    success: {
      title: "Chiavi API caricate",
      description: "Le tue chiavi API sono state recuperate",
    },
  },

  create: {
    title: "Crea chiave API",
    titleShort: "Nuova chiave",
    description:
      "Crea una chiave per l'API. Funziona con client OpenAI e Anthropic. La chiave completa viene restituita una sola volta.",
    tag: "API",
    form: {
      name: "Nome della chiave",
      namePlaceholder: "A cosa serve questa chiave?",
      monthlySpendLimit: "Limite mensile di spesa (crediti)",
      monthlySpendLimitDescription:
        "Facoltativo. Le chiamate si fermano con HTTP 402 quando la chiave raggiunge questa spesa nel mese UTC corrente. Vuoto significa nessun limite.",
      acceptProviderPolicies:
        "Rispetterò le norme d'uso del provider di ogni modello e non userò gli output per addestrare modelli concorrenti.",
      acceptProviderPoliciesDescription:
        "Obbligatorio, imposta a true. Conferma che rispetti le norme d'uso di ciascun provider e non usi gli output per addestrare modelli concorrenti.",
      acceptProviderPoliciesRequired:
        "Accetta le norme d'uso dei provider dei modelli per creare una chiave.",
      providerPoliciesLink: "Leggi le condizioni",
    },
    response: {
      key: "Chiave API (mostrata una volta)",
      id: "ID chiave",
      keyPrefix: "Prefisso chiave",
    },
    success: {
      title: "Chiave creata",
      description: "Copia ora la chiave. Non verrà più mostrata.",
    },
    errors: {
      limit: "Hai già {{max}} chiavi attive. Revocane prima una.",
      paidRequired:
        "Le chiavi API si attivano con qualsiasi acquisto, da {{subPrice}} al mese, o con crediti assegnati dal nostro team. Attivale su {{url}}.",
    },
  },

  revoke: {
    title: "Revoca chiave API",
    titleShort: "Revoca",
    description:
      "Disattiva definitivamente una chiave API. Le chiamate che la usano falliranno subito.",
    tag: "API",
    response: {
      message: "Chiave revocata. Le chiamate che la usano ora falliscono.",
    },
    success: {
      title: "Chiave revocata",
      description: "La chiave API non può più essere usata",
    },
    errors: {
      notFound: {
        detail: "Nessuna chiave attiva con quell'ID nel tuo account.",
      },
    },
  },

  limit: {
    title: "Imposta limite di spesa chiave API",
    titleShort: "Limite di spesa",
    description:
      "Imposta o rimuovi il limite mensile di spesa in crediti per una chiave. Al limite, le chiamate restituiscono HTTP 402 fino al 1° del mese successivo (UTC).",
    tag: "API",
    form: {
      id: "ID chiave",
      idDescription: "La chiave da limitare",
      monthlySpendLimit: "Limite mensile (crediti)",
      monthlySpendLimitDescription:
        "Crediti per mese UTC. Invia null per rimuovere il limite.",
    },
    response: {
      message: "Risultato",
      set: "Limite di spesa salvato.",
      cleared:
        "Limite di spesa rimosso. La chiave può spendere fino al tuo saldo.",
    },
    success: {
      title: "Limite di spesa salvato",
      description: "Il limite mensile della chiave è stato aggiornato",
    },
    errors: {
      notFound: {
        detail: "Nessuna chiave attiva con quell'ID nel tuo account.",
      },
    },
  },

  errors: {
    validation: {
      title: "Errore di convalida",
      description: "Richiesta non valida",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    server: {
      title: "Errore del server",
      description: "Errore interno del server",
      detail: "Richiesta chiave API non riuscita: {{error}}",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
    forbidden: { title: "Accesso negato", description: "Accesso negato" },
    notFound: {
      title: "Non trovato",
      description: "Chiave API non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "La richiesta è in conflitto con lo stato attuale",
    },
  },
};
