import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chat IA sul tuo server con ChatGPT, Claude e Gemini",
    description:
      "Usa ChatGPT, Claude o Gemini nella tua chat IA, coi sottoagenti e le attività pianificate. Collega {{appName}} per i modelli senza censura.",
    category: "Self-hosting",
    imageAlt: "{{appName}} in self-hosting sulla tua macchina",
    keywords:
      "self-host, self-hosting, chat IA self-hosted, next-vibe, {{appName}}, open source, IA privata, IA locale, IA senza censura, contabilità self-hosted, ERP open source, CRM self-hosted",
  },
  hero: {
    badge: "Gratis e open source",
    title: "I tuoi abbonamenti.",
    titleHighlight: "La tua chat.",
    subtitle:
      "Ospita la tua chat IA e collega un account {{appName}} per accedere ai modelli senza censura. Con Codex (ChatGPT), Claude Code (Claude) o Gemini (Google) sul tuo account puoi chattare, avviare sottoagenti e pianificare attività senza costi aggiuntivi per token sulle esecuzioni in abbonamento.",
    ctaStart: "Scarica l'installer",
    ctaGithub: "Vedi su GitHub",
  },
  subscriptions: {
    heroCta: "Vedi i modelli per account",
    title: "Parti dall’account che hai",
    intro:
      "L’app avvia il client da terminale sulla tua macchina. Il fornitore a cui accedi mette a disposizione il modello e stabilisce la quota.",
    table: {
      account: "Account",
      models: "Modello e CLI",
      work: "Cosa puoi fare",
      activities: "Chat, sottoagenti, sviluppo e attività pianificate",
      rows: {
        chatgpt: {
          account: "Piano ChatGPT",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Piano Claude",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Account Google",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Collega l’account da terminale",
      steps: {
        login: {
          title: "Accedi sulla macchina",
          body: "Installa la CLI e accedi con l’utente di sistema che esegue l’app. Digita `codex login` per ChatGPT, accedi in Claude Code per Claude oppure esegui `agy acp --login` per Google.",
        },
        wizard: {
          title: "Completa la configurazione",
          body: "La procedura guidata controlla se Claude Code è installato. Non verifica l’accesso ad alcuna CLI. Se usi solo questi modelli, salta il passaggio dell’account e delle chiavi API.",
        },
        pick: {
          title: "Scegli il modello in chat",
          body: "Apri una chat privata da amministratore e seleziona un modello Codex, Claude Code o Gemini in Antigravity.",
        },
      },
      cta: "Scarica e configura l’app",
    },
    usage: {
      title: "Vedi quanto costa ogni risposta",
      body: "Sotto la risposta, il titolare vede la fonte, il costo dell’esecuzione (0 USD in abbonamento) e la variazione della quota settimanale, quando è possibile misurarla.",
      alt: "Riepilogo dell’abbonamento Codex sotto una risposta. Il costo dell’esecuzione è zero dollari.",
      caption:
        "Schermata di Atlas con una risposta Codex registrata e riprodotta in chat.",
      pacing:
        "Imposta il ritmo di consumo e una riserva per te per ciascun abbonamento. La parte inutilizzata rimane disponibile fino al rinnovo della quota.",
    },
    limits:
      "Per questi modelli serve un account amministratore. Valgono le condizioni e le quote del fornitore. Abbiamo provato dal vivo Claude Code, Codex e Gemini in Antigravity. Per OpenCode e Claude in Antigravity abbiamo usato le registrazioni.",
  },
  subscriptionGuide: {
    meta: {
      title: "Usa ChatGPT, Claude o Gemini nella tua chat",
      description:
        "Collega il tuo abbonamento ChatGPT o Claude, o l’account Google, alla tua chat IA. Scopri come accedere da CLI, quali quote valgono e chi può usarle.",
    },
    title: "Il tuo abbonamento IA nella tua chat",
    intro:
      "Hai già un account ChatGPT, Claude o Google? Accedi con la CLI corrispondente e scegli il modello nella tua istanza.",
    link: "Leggi la guida alla configurazione",
    cta: "Confronta gli account e configura la chat",
    faqTitle: "Come usare l’abbonamento",
    framework: "Scopri come funziona il ciclo degli agenti",
    faq: {
      chatgpt: {
        q: "Posso usare il piano ChatGPT nella mia chat?",
        a: "Sì. Installa Codex CLI sul computer che esegue l’app. Digita `codex login`, accedi a ChatGPT e scegli un modello Codex in una chat privata da amministratore.",
      },
      claude: {
        q: "Come uso il mio abbonamento Claude?",
        a: "Installa Claude Code sulla macchina e accedi. La procedura guidata controlla se Claude Code è installato. Al termine scegli un modello Claude Code nel selettore.",
      },
      gemini: {
        q: "Come uso Gemini con il mio account Google?",
        a: "Installa la CLI di Antigravity sulla macchina ed esegui `agy acp --login`. Accedi con Google e scegli Gemini in Antigravity nel selettore dei modelli.",
      },
      charges: {
        q: "Devo pagare di nuovo per i token?",
        a: "L’esecuzione usa la quota del fornitore. Il saldo locale del titolare resta intatto e la chat mostra un costo di 0 USD sotto la risposta. Quando può misurarla, mostra anche la variazione della quota settimanale.",
      },
      access: {
        q: "Gli altri utenti possono usare questi modelli?",
        a: "La selezione e l’esecuzione di questi modelli in chat richiedono un account amministratore. Le regole di utilizzo salvano le autorizzazioni per utente. Per questi modelli serve comunque un account amministratore.",
      },
      models: {
        q: "Ci sono modelli senza censura nella stessa app?",
        a: "Sì. Collega un account {{appName}} e scegli un modello senza censura dal catalogo. Codex, Claude e Gemini mantengono il comportamento dei loro modelli e le condizioni dei rispettivi fornitori.",
      },
    },
  },
  diagram: {
    link: "Un solo accesso",
    instance: {
      label: "Gira da te",
      title: "La tua istanza",
      points: {
        chats: "Chat, contabilità e clienti nel tuo Postgres",
        files: "File caricati e media generati sul tuo disco",
        tools: "Thea, i cron job e ogni strumento IA",
        admin: "Il tuo admin, le tue regole.",
      },
    },
    account: {
      label: "Gira su {{appName}}",
      title: "Il tuo account",
      points: {
        models: "{{modelCount}} modelli, addebitati sui tuoi crediti",
        keys: "Zero chiavi dei provider",
      },
    },
  },
  suite: {
    eyebrow: "Cosa installi",
    title: "Molto più di un'app di chat.",
    intro:
      "Un codice. Un database. Un pannello. Ogni modulo è nella stessa installazione.",
    link: "Scopri tutto il gestionale",
    cards: {
      ai: {
        title: "Chat AI",
        body: "{{modelCount}} modelli, memoria, ricerca web e chat in incognito. Più immagini, video, musica e voce.",
      },
      agents: {
        title: "Un agente che lavora",
        body: "Thea, l'agente integrato, esegue attività programmate e usa SSH, un browser e la tua email come strumenti.",
      },
      books: {
        title: "Contabilità ed ERP",
        body: "Libro mastro in partita doppia, fatture attive e passive, acquisti, magazzino e cassa.",
      },
      customers: {
        title: "Clienti",
        body: "CRM con import CSV, newsletter con doppio opt-in, un'unica casella per email, SMS, Telegram e WhatsApp.",
      },
      payments: {
        title: "Pagamenti",
        body: "Checkout con Stripe e cripto per piani in abbonamento, con webhook e rimborsi.",
      },
      build: {
        title: "Funzioni tue",
        body: "Un file di definizione diventa pagina web, comando CLI, strumento MCP e strumento AI.",
      },
    },
  },
  start: {
    eyebrow: "Per sviluppatori",
    title: "Preferisci il terminale?",
    intro:
      "Clona, installa, avvia. Tre comandi, poi ci pensa il browser. Nessun file di configurazione da toccare.",
    terminal: {
      eyebrow: "Nel terminale",
      title: "Avvia la tua istanza",
      copyAll: "Copia tutto",
      copy: "Copia",
      copied: "Copiato",
      rows: {
        clone: "Scarica il codice",
        install: "Apri la cartella next-vibe nel terminale, poi installa",
        dev: "Avvia. Database e dati iniziali si configurano da soli.",
      },
      facts: {
        docker: "Niente Docker",
        postgres: "Niente installazione di Postgres",
        config: "Niente .env da sistemare",
      },
    },
    prereqs: {
      summary: "Macchina nuova? Prima installa git e Bun",
      body: "Una volta per macchina. Ti servono git e Bun 1.4. Scegli il tuo sistema.",
      newTerminal:
        "Poi apri un nuovo terminale, così git e bun sono nel tuo PATH.",
    },
    browser: {
      eyebrow: "Nel browser",
      title: "Il resto lo fa la procedura guidata",
      recommended: "Consigliato",
      steps: {
        open: {
          title: "Apri {{url}}",
          body: "Un'istanza nuova apre da sola la configurazione guidata. Clicca su «Avvia la configurazione».",
        },
        admin: {
          title: "Crea il tuo login admin",
          body: "La tua email, la tua password. Sostituisce l'accesso predefinito. Le chiavi di sicurezza sono già generate.",
        },
        ai: {
          title: "Usa l’account IA che hai già",
          body: "Per un abbonamento tramite CLI, accedi sulla macchina e salta questo passaggio. Per usare il catalogo {{appName}}, accedi qui con il tuo account.",
        },
        extras: {
          title: "Extra, quando servono",
          body: "Email, pagamenti Stripe, storage S3. Tutto opzionale. Salta e torna dopo.",
        },
      },
      done: "Chiudi la configurazione. Inizia a chattare.",
    },
  },
  ai: {
    eyebrow: "Collega l'IA",
    title: "Collega altri fornitori di IA",
    intro:
      "Collega il tuo account {{appName}} per accedere al catalogo, compresi i modelli senza censura, oppure usa una tua chiave API.",
    account: {
      badge: "Consigliato",
      title: "Il tuo account {{appName}}",
      body: "Accedi una volta nella procedura guidata. Ogni chat gira sulla tua istanza, ogni chiamata ai modelli gira su {{appName}} e scala i tuoi crediti.",
      points: {
        models: {
          title: "{{modelCount}} modelli",
          body: "Mainstream, open e senza censura. Lo stesso catalogo di {{appName}}.",
        },
        local: {
          title: "La cronologia resta da te",
          body: "I thread stanno nel tuo database. Solo le chiamate ai modelli passano da {{appName}}. La sincronizzazione resta spenta finché non la attivi.",
        },
        sync: {
          title: "Il tuo setup ti segue",
          body: "Memorie, documenti, skill e preferiti si sincronizzano di default. Un interruttore ciascuno.",
        },
        paid: {
          title: "Basta un acquisto qualsiasi",
          body: "Un abbonamento o un pacchetto di crediti. Fino a tre istanze per account.",
        },
      },
      cta: "Crea il tuo account {{appName}}",
      pricing: "Vedi i piani",
    },
    keys: {
      title: "Le tue chiavi dei provider",
      body: "Senza account {{appName}}. Incolla una chiave nello stesso passaggio e paghi direttamente il provider.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Ottieni una chiave OpenRouter",
    },
  },
  own: {
    eyebrow: "Il tuo server, le tue regole",
    title: "Il tuo stack. Il tuo filtro.",
    subtitle:
      "Il tuo Postgres, i tuoi file, i tuoi log. Scegli tu i modelli e quanto filtro c'è tra te e loro.",
    cards: {
      api: {
        title: "Anche la tua API",
        body: "Ogni modulo è un comando CLI e uno strumento MCP sulla tua istanza. Automatizzalo o collegaci il tuo agente.",
      },
      filter: {
        title: "Il tuo livello di filtro",
        body: "Modelli mainstream, open o senza censura. Decidi per skill e per thread. Nessun ufficio policy di mezzo.",
      },
      code: {
        title: "Codice aperto, nessun vincolo",
        body: "Lo stesso codice di {{appName}}, pubblico su GitHub. Leggilo, modificalo, fanne un fork.",
      },
    },
  },
  server: {
    eyebrow: "In produzione",
    title: "Portalo su un server.",
    intro:
      "Stesso clone, stessa installazione. Poi una build di produzione al posto del server di sviluppo.",
    terminalTitle: "Sul tuo server",
    rows: {
      start: "Primo avvio: build di produzione",
      update: "Dopo aver scaricato modifiche: aggiornamento senza downtime",
    },
    points: {
      proxy: "Punta Caddy o nginx sulla porta 3000 per l'HTTPS.",
      env: "Alla prima visita la stessa procedura guidata. Preferisci le variabili d'ambiente? Impostale nel deploy e riavvia.",
      connect:
        "Colleghi il tuo account {{appName}} dal server esattamente come dal portatile.",
      db: "Postgres integrato (PGlite) di default. In produzione punta DATABASE_URL sul tuo Postgres.",
    },
  },
  developers: {
    title: "Vuoi costruirci sopra?",
    body: "Ogni modulo è normale TypeScript nel repository. Fanne un fork, estendilo o scrivine uno tuo.",
    cta: "Scopri come funziona next-vibe",
  },
  help: {
    title: "Bloccato, o lo installi per un team?",
    description:
      "Aiuto con il setup, installazioni per team, integrazioni su misura. Ogni messaggio lo legge una persona.",
  },
};
