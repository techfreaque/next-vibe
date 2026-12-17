import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Framework IA senza censura: API, MCP, self-host | next-vibe",
    description:
      "Stack IA senza censura in self-hosting: API compatibile OpenAI e Anthropic, server MCP nativo e un solo endpoint TypeScript per web, CLI, mobile e IA.",
    category: "Sviluppatori",
    imageAlt: "unbottled.ai per sviluppatori: API, MCP e self-hosting",
    keywords:
      "API IA senza censura, API compatibile OpenAI, API compatibile Anthropic, API modelli abliterati, API modelli abliterated, API UncensoredLM, server MCP, IA self-hosted, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source dal 2023",
    title: "Un solo definition.ts.",
    titleAccent: "Ogni interfaccia.",
    subtitle:
      "Di solito una funzionalità vuol dire una route API, un form, i flag della CLI, uno schema MCP e la specifica di uno strumento IA. In next-vibe è un solo file tipizzato. Il resto lo genera il framework, e {{appName}} ci gira sopra in produzione.",
    stats: {
      endpoints: "endpoint tipizzati in tutto il repo",
      languages: "lingue integrate",
      models: "modelli di chat, una chiave API",
    },
    ctaGithub: "Clona su GitHub",
    ctaApi: "Usa l'API in hosting",
    meta: "MIT + GPL-3.0 per il core del framework. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "lo registra su {{count}} interfacce",
      web: "Form, validazione, avvisi",
      native: "Schermata Expo, beta",
      more: "In più:",
    },
  },
  modules: {
    eyebrow: "Costruito su next-vibe",
    title: "Prodotti interi, stesso pattern.",
    intro:
      "Contabilità, fatturazione, CRM e messaggi seguono lo stesso pattern del modulo di contatto qui sopra. Ogni endpoint è un comando CLI, uno strumento MCP e uno strumento AI, a meno che la sua definizione lo disattivi. Apri una cartella qualsiasi: definition, repository, route.",
    source: "Sfoglia i moduli su GitHub",
    items: {
      accounting: "Contabilità in partita doppia",
      documents: "Fatture, acquisti, preventivi",
      purchasing: "Acquisti",
      pos: "Cassa",
      inventory: "Magazzino",
      crm: "CRM e lead",
      newsletter: "Newsletter",
      messaging: "Posta e messaggi",
    },
    total: "dei {{total}} endpoint stanno in questi {{count}} moduli aziendali",
  },
  quickstart: {
    eyebrow: "API in hosting",
    title: "Niente setup. {{modelCount}} modelli, una chiave.",
    intro:
      "Modelli mainstream e senza censura su un'unica API. Parla OpenAI Chat Completions e Responses, e anche Anthropic Messages. Nel tuo codice cambiano tre cose: la base URL, la chiave e l'id del modello.",
    step1: {
      title: "Attiva un piano e crea una chiave",
      description:
        "L'API è inclusa in ogni piano da {{subPrice}} al mese. Poi apri le chiavi API, dai un nome alla chiave e copiala. La vedi una volta sola.",
      ctaPlans: "Vedi i piani",
      ctaKeys: "Apri le chiavi API",
    },
    step2: {
      title: "Punta il tuo client su di noi",
      description:
        "I client OpenAI usano il primo URL. Claude Code e gli SDK Anthropic usano il secondo.",
      baseUrl: "Base URL OpenAI",
      baseUrlNote:
        "Nel percorso va bene qualsiasi locale. Cambia solo la lingua dei messaggi di errore.",
      anthropicBaseUrl: "Base URL Anthropic",
      anthropicNote:
        "Niente `/v1` alla fine: i client Anthropic aggiungono `/v1/messages` da soli.",
    },
    step3: {
      title: "Invia una richiesta",
      description:
        "Inserisci la tua chiave e lancia la richiesta. `{{model}}` è un id di modello. `GET /v1/models` elenca tutti gli id che la tua chiave può chiamare.",
    },
    agents: {
      title: "Gli agenti di coding funzionano subito",
      link: "Configurazioni per agenti di coding",
    },
    reference: "Riferimento API completo",
  },
  pricing: {
    title: "Quanto costa",
    unlockPlan: "Si sblocca con qualsiasi piano, da {{subPrice}} al mese",
    unlockGrant:
      "Oppure con crediti che aggiungiamo al tuo account, per esempio come tester",
    never:
      "Non il piano gratuito. Senza piano o crediti assegnati, `/v1` risponde 402 `paid_plan_required`.",
    bill: "Costo del provider più il nostro margine, addebitato in crediti a ogni chiamata. `GET /v1/models` elenca il prezzo di ogni modello.",
    topup:
      "Ne vuoi di più? Gli abbonati ricaricano con pacchetti di crediti da {{packPrice}}. I crediti dei pacchetti non scadono mai.",
    facts: {
      credit: "1 credito = {{creditValue}}",
      rate: "Nessun limite fisso (tariffazione a richiesta)",
      keys: "Fino a {{maxKeys}} chiavi per account",
      preflight: "Crediti insufficienti: 402 prima che parta qualsiasi cosa",
    },
  },
  uncensored: {
    title: "Due modi di essere senza censura. Entrambi sull'API.",
    intro:
      "Quasi tutta l'IA senza censura è un modello mainstream con i rifiuti tagliati o eliminati con l'addestramento. Noi offriamo quelli, più uno addestrato in modo diverso fin dall'inizio. Scegli a ogni richiesta con l'id del modello.",
    abliterated: {
      label: "Abliterati e fine-tuned",
      title: "Modelli mainstream che smettono di schivare",
      body: "Rifiuti tagliati dai pesi o eliminati con l'addestramento. Stesse conoscenze, risposte dirette.",
    },
    worldview: {
      label: "Davvero senza censura",
      title: "Un modello con una sua visione del mondo",
      body: "{{model}} è addestrato su libri e documenti banditi dall'internet mainstream: il risultato è un modello con opinioni politiche controcorrente.",
    },
    more: "+{{count}} altri",
    consent:
      "Conferma una volta di avere 18 anni o più nella pagina delle chiavi API. Fino ad allora i modelli senza censura rispondono 403 `uncensored_consent_required` e non viene addebitato nulla.",
    allModels: "Tutti i modelli senza censura",
    titleOne: "Modelli senza censura con la stessa chiave.",
    introOne:
      "Stessa chiave, stessi endpoint. Scegli il modello senza censura a ogni richiesta con il suo ID.",
  },
  agentSubscriptions: {
    title: "Avvia agenti con i tuoi abbonamenti",
    intro:
      "Sulla tua istanza, il ciclo degli agenti di next-vibe usa Claude Code, Codex CLI e Gemini in Antigravity per chat e sottoagenti con i tuoi account.",
    cta: "Configura l’abbonamento sulla tua istanza",
  },
  mcp: {
    title: "Ogni endpoint è uno strumento per il tuo agente di coding.",
    intro:
      "`bun i` scrive la configurazione MCP per Claude Code, Cursor, VS Code, OpenCode e Codex. Apri il repo nel tuo agente e gli strumenti sono già lì.",
    points: {
      stdio: "MCP via stdio. Nessun server in più, nessuna porta.",
      roles:
        "Stessi ruoli e stessa validazione dell'interfaccia web. I modelli arrivano solo dove il tuo ruolo lo consente.",
      connect:
        "Collega l'installazione al tuo account {{appName}} e i suoi agenti girano sui nostri modelli.",
      help: "Ogni comando si documenta da solo: `vibe <command> --help`.",
    },
    configNote:
      "La voce `atlas` che scrive `bun i`, accorciata. Il file vero contiene anche un server `hermes` e usa il percorso del tuo clone.",
  },
  selfHost: {
    eyebrow: "Avvialo tu",
    title: "Tre comandi. Niente Docker.",
    intro:
      "L'intera piattaforma dietro {{appName}}, sulla tua macchina. Clona, installa, avvia. La configurazione la finisci nel browser.",
    terminal: "Terminale",
    db: "Postgres integrato (PGlite) di default. Quando non ti basta più, punta `DATABASE_URL` sul tuo Postgres.",
    guide: "Guida completa al self-hosting",
  },
  framework: {
    eyebrow: "Come funziona",
    title: "Segui un endpoint.",
    intro:
      "Il modulo di contatto di {{appName}}, ridotto all'osso ma vero. Tre file, e gira su ogni interfaccia.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "Strumento IA",
      cron: "Cron",
    },
    source: "Sorgente completo su GitHub",
    moreSurfaces: {
      webApi: "REST API",
      websocket: "Eventi WebSocket",
      adminPanel: "Pannello di amministrazione",
      vibeFrame: "Widget incorporabile",
    },
    surfaces: {
      web: {
        title: "Interfaccia web",
        body: "Il modulo in fondo a questa pagina. Campi, validazione e messaggio di conferma arrivano dalla definizione.",
      },
      cli: {
        title: "Comando CLI",
        body: "`vibe contact-form`, un flag per campo, help già incluso.",
      },
      mcp: {
        title: "Strumento MCP",
        body: "Gli agenti lo raggiungono tramite `vibe mcp` con lo strumento `execute-tool`. Lo schema di input arriva dritto da Zod.",
      },
      ai: {
        title: "Strumento IA",
        body: "I modelli possono chiamarlo. Con `requiresConfirmation` l'utente deve approvare prima.",
      },
      native: {
        title: "Schermata nativa",
        body: "L'app Expo mostra lo stesso widget con input nativi. Beta.",
      },
      cron: {
        title: "Cron job",
        body: "Ogni endpoint può girare a orari programmati. Stesso handler, nessun secondo percorso di codice.",
      },
    },
    maturity: {
      stable: {
        title: "In produzione",
        body: "{{appName}} gira su questo codice: web, CLI, MCP, strumenti IA, cron, realtime, pagamenti.",
      },
      beta: {
        title: "Beta",
        body: "Schermate React Native, sincronizzazione tra istanze e skill remote funzionano, ma con qualche spigolo.",
      },
      churn: {
        title: "Aspettati cambiamenti",
        body: "Un solo team, che va veloce. Ancora niente semver e la documentazione resta indietro rispetto al codice. Fissa un commit o fai un fork.",
      },
      title: "Cosa è stabile e cosa non ancora",
    },
    widget: {
      preview: "Anteprima del widget",
      description:
        "Lo stesso widget viene renderizzato sul web, nell’app nativa e nelle interfacce CLI, MCP e IA.",
    },
    steps: {
      define: {
        title: "Definiscilo una volta",
        body: "Campi, schemi Zod, ruoli, errori ed esempi stanno in `definition.ts`. Ogni interfaccia legge questo file.",
      },
      implement: {
        title: "Scrivi la logica",
        body: "TypeScript normale, in due file. Il repository contiene la logica, `route.ts` la collega alla definizione.",
        points: {
          types: "I tipi di input e output arrivano dalla definizione.",
          noThrow:
            "Niente `throw`: ogni percorso restituisce `success()` o `fail()`.",
          db: "Le query passano da Drizzle sulla tabella di `db.ts`.",
          route:
            "`route.ts` assegna un handler a ogni metodo HTTP. Nient'altro.",
        },
      },
      call: {
        title: "Chiamalo da qualsiasi parte",
        body: "`vibe gen` lo registra. Stesso handler, stessa validazione, stessi ruoli su ogni interfaccia.",
      },
      add: {
        title: "Aggiungi la tua",
        body: "Una funzionalità è una cartella. Creane una, lancia `vibe gen` e compare su ogni interfaccia. Cancellala e sparisce da tutte in un colpo.",
      },
    },
    webLive: {
      badge: "Live",
      body: "Generato dalla definizione. Invialo e arriva al nostro team.",
    },
  },
  faq: {
    title: "Domande frequenti",
    free: {
      q: "Esiste un piano API gratuito?",
      a: "No. L'API si sblocca con qualsiasi piano, da {{subPrice}} al mese, oppure con crediti assegnati dal nostro team. La quota gratuita della chat non la sblocca.",
    },
    sdks: {
      q: "Quali SDK e strumenti funzionano?",
      a: "Gli SDK ufficiali di OpenAI e Anthropic, qualsiasi libreria compatibile con OpenAI e agenti di coding come Claude Code, Codex CLI, OpenCode, Aider, Cline e Continue. Cambi la base URL e la chiave.",
    },
    uncensored: {
      q: "Posso chiamare i modelli senza censura via API?",
      a: "Sì. Conferma una volta nella pagina delle chiavi API di avere almeno 18 anni, poi li chiami come qualsiasi altro modello. I modelli abliterati e UncensoredLM usano gli stessi endpoint.",
    },
    media: {
      q: "Anche immagini, voce, video e musica?",
      a: "Stessa chiave. `/v1/images`, `/v1/audio`, `/v1/videos` e `/v1/music` seguono i formati OpenAI dove esistono. Il riferimento API copre ogni endpoint.",
    },
    limits: {
      q: "Quali sono i limiti di frequenza?",
      a: "Nessun limite fisso di richieste. Ogni richiesta viene scalata dai tuoi crediti. Protezioni su picchi e stream simultanei fermano gli abusi. I 429 dei provider vengono inoltrati con il loro header `Retry-After`. Prevedi volumi molto alti? Usa il modulo di contatto qui sotto.",
    },
    selfHost: {
      q: "Il self-hosting è gratis?",
      a: "Sì. Il codice è open source: MIT, con GPL-3.0 per il core del framework. Usa le tue chiavi dei provider, oppure collega l'installazione al tuo account {{appName}} e paghi solo quello che usi.",
    },
    eyebrow: "FAQ",
  },
  code: {
    copy: "Copia",
    copied: "Copiato",
    wrap: "A capo",
    anthropic: "Anthropic",
    show: "Mostra il codice: {{name}}",
  },
  finalCta: {
    title: "Parti da un endpoint.",
    subtitle:
      "Clona il repo, aggiungi una cartella, lancia `vibe gen`. Oppure salta il setup e chiama l'API ospitata con una sola chiave.",
  },
};
