import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chat IA sul tuo server con ChatGPT, Claude e Gemini",
    description:
      "Usa il tuo account ChatGPT, Claude o Google nella tua chat IA, coi sottoagenti e le attività pianificate. Collega {{appName}} per i modelli senza censura.",
    category: "Self-hosting",
    imageAlt: "{{appName}} in self-hosting sulla tua macchina",
    keywords:
      "self-host, self-hosting, chat IA self-hosted, next-vibe, {{appName}}, open source, IA privata, IA locale, IA senza censura, contabilità self-hosted, ERP open source, CRM self-hosted",
  },
  hero: {
    badge: "Gratis e open source",
    title: "La tua chat IA.",
    titleHighlight: "Con il piano IA che paghi già.",
    subtitle:
      "Chat, agenti e job programmati girano sul tuo piano ChatGPT, Claude o Google senza costi per token, sul portatile o sul server. Modelli senza censura da {{subPrice}} al mese.",
    ctaStart: "Scarica l'installer",
    ctaGithub: "Vedi su GitHub",
    copyLink: "Copia il link per il computer",
    copied: "Copiato. Aprilo sul computer.",
    ctaMeta: "Windows, macOS e Linux. Pronto in 5-15 minuti, circa 5 GB.",
    facts: {
      free: "Installazione gratuita",
      noKey: "Nessuna chiave API",
      uncensored: "Modelli senza censura con un solo accesso",
      data: "Le chat restano nel tuo database",
    },
    receipt: {
      caption:
        "La riga grigia è la ricevuta che vedi solo tu: 0 USD pagati con il tuo piano ChatGPT, {{value}} a prezzi API.",
      question:
        "Il mio container Postgres si riavvia ogni notte alle 3:00 e nel log c'è out of memory. La macchina ha 4 GB. Da dove comincio?",
      answer:
        "Se succede alle 3:00, il colpevole è un'attività pianificata, non il traffico normale. Controlla in quest'ordine:\n\n1. **Cosa parte alle 3:00.** `crontab -l` e `systemctl list-timers`. Di solito sono i backup o i job di `VACUUM`.\n2. **Le impostazioni di memoria di Postgres.** Con 4 GB tieni `shared_buffers` intorno a 1 GB e `maintenance_work_mem` a 256 MB al massimo.\n3. **Il limite del container.** Senza `mem_limit` è il kernel a scegliere chi sacrificare. Impostane uno, così a fallire è il job e non il database.\n\nMandami il crontab e ti trovo il job.",
    },
  },
  proof: {
    since: "Open source dal {{sinceYear}} (next-vibe)",
    same: "Lo stesso codice su cui gira {{appName}}",
    license: "MIT + GPL-3.0 (core del framework)",
  },
  power: {
    ctaNote: "Prima installi, poi scegli l'IA nella procedura guidata",
    eyebrow: "Scegli la tua IA",
    title: "Porta il piano che hai. Aggiungi quello che gli manca.",
    intro:
      "Ogni opzione funziona da sola. Combinale sulla stessa istanza e scegli il modello chat per chat.",
    plans: {
      title: "ChatGPT, Claude o Google",
      body: "L'app avvia sulla tua macchina la CLI del fornitore. Accedi una volta, i modelli li porta la CLI.",
      cli: "tramite {{cli}}",
      modelCount: "{{count}} modelli",
      signIn: "Accedi sulla macchina",
      rows: {
        chatgpt: { account: "Piano ChatGPT", cli: "Codex CLI" },
        claude: { account: "Piano Claude", cli: "Claude Code" },
        google: {
          account: "Account Google",
          cli: "Antigravity",
          note: "Antigravity fa girare anche i modelli Claude sulla tua quota Google.",
        },
      },
      cost: "Nessun costo per token su queste esecuzioni. Vale la quota del tuo piano.",
      admin:
        "Questi piani li usa solo il tuo accesso admin. Valgono le condizioni del fornitore.",
    },
    account: {
      badge: "Senza censura",
      title: "Un account {{appName}}",
      body: "Un solo accesso nella procedura guidata e la tua istanza riceve l'intero catalogo, modelli senza censura compresi. Ogni chiamata ai modelli scala i tuoi crediti.",
      points: {
        models: "Modelli mainstream, open e senza censura in un unico catalogo",
        local:
          "Le chat restano nel tuo database. La loro sincronizzazione è spenta di default.",
        sync: "Memorie, documenti, skill e preferiti si sincronizzano. Un interruttore ciascuno.",
        paid: "Si attiva con qualsiasi abbonamento {{appName}} o pacchetto di crediti. Fino a {{maxConnections}} istanze per account.",
      },
      cta: "Modelli senza censura da {{subPrice}}",
    },
    keys: {
      title: "Le tue chiavi API",
      body: "Nessun account da noi. Incolla una chiave nella procedura guidata e paghi direttamente il fornitore.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
    },
  },
  control: {
    eyebrow: "Il controllo resta a te",
    title: "Imposta i limiti una volta. Vedi quanto costa ogni risposta.",
    intro:
      "Se gli agenti lavorano di notte, la quota settimanale di un piano finisce in fretta. Quattro controlli la tengono a bada.",
    cards: {
      receipt: {
        title: "Ogni risposta mostra quanto costa",
        body: "Sotto ogni risposta: quale piano o chiave ha pagato, il costo reale e il prezzo di listino. Più la quota settimanale usata, quando la CLI la comunica.",
      },
      pace: {
        title: "I job notturni non ti prosciugano la settimana",
        body: "Assegna ai job in background una quota giornaliera di ogni piano. Quello che non usano oggi resta disponibile fino al reset.",
      },
      reserve: {
        title: "Le tue chat hanno sempre spazio",
        body: "Tieni per te una parte di ogni piano. I job in background si fermano prima di toccarla.",
      },
      override: {
        title: "Ti serve di più oggi? Alza il limite.",
        body: "Metti in pausa un piano, alza la quota giornaliera fino a mezzanotte o lascia che i job usino il resto prima del reset.",
      },
    },
    data: {
      title: "Cosa esce dalla tua macchina",
      local: {
        label: "Resta sulla tua macchina",
        points: {
          chats: "Chat, memorie e file caricati",
          books: "Contabilità, clienti e fatture",
          logs: "Log, job e impostazioni",
        },
      },
      remote: {
        label: "Esce",
        points: {
          calls:
            "Il prompt di ogni chiamata al modello, verso il fornitore che hai scelto",
          sync: "Gli elementi sincronizzati, se colleghi un account {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Cosa installi",
    title: "Chat, agente e gestionale in un'unica installazione.",
    intro:
      "Un codice, un database, un accesso admin. Tutto quello che vedi qui sotto è già nel download.",
    link: "Scopri tutto il gestionale",
    chat: {
      title: "Chat IA",
      stat: "modelli con un account {{appName}}",
      body: "Mainstream, aperti e senza censura. Cambi modello in ogni chat, la conversazione resta.",
      rows: {
        memory: {
          label: "Memoria",
          text: "Ricorda quello che gli dici, da una chat all'altra",
        },
        search: { label: "Ricerca web", text: "Risponde con fonti aggiornate" },
        media: {
          label: "Media",
          text: "Immagini, video e musica nella stessa chat",
        },
      },
    },
    agent: {
      title: "Thea, l'agente integrato",
      body: "Dai a Thea un compito e un orario. Thea lavora con SSH, un browser e la tua email, poi ti aggiorna in chat.",
      jobs: {
        inbox: {
          when: "Ogni giorno 07:00",
          task: "Riordinare la posta, preparare le risposte",
        },
        server: {
          when: "Ogni notte 03:30",
          task: "Controllare disco e backup via SSH",
        },
        prices: {
          when: "Lun 09:00",
          task: "Confrontare i prezzi dei concorrenti nel browser",
        },
      },
      note: "Sono esempi. Scrivi il compito a parole tue e scegli l'orario.",
    },
    cards: {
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
        body: "Checkout con Stripe e cripto per ciò che vendi, con webhook e rimborsi.",
      },
      build: {
        title: "Funzioni tue",
        body: "Un file di definizione diventa pagina web, comando CLI, strumento MCP e strumento AI.",
      },
    },
  },
  downloadMobile:
    "L'installer è un'app desktop. Apri questa pagina dal computer per installarlo.",
  start: {
    eyebrow: "Per sviluppatori",
    title: "Tre comandi, poi il browser.",
    intro:
      "Clona, installa, avvia. La procedura guidata si apre da sola. Nessun file di configurazione da toccare. Su un server, sostituisci l'ultimo comando con una build di produzione.",
    local: "Sul tuo portatile",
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
          title: "Collega la tua IA",
          body: "Usi un piano via CLI? Accedi sulla macchina e salta questo passaggio. Per i modelli senza censura, accedi qui con il tuo account {{appName}}.",
        },
        extras: {
          title: "Extra, quando servono",
          body: "Email, pagamenti Stripe, storage S3. Tutto opzionale. Salta e torna dopo.",
        },
      },
      done: "Chiudi la configurazione. Inizia a chattare.",
    },
  },
  server: {
    title: "Portalo su un server",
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
  faq: {
    eyebrow: "Domande",
    title: "Prima di installare",
    items: {
      free: {
        q: "È davvero gratis?",
        a: "Sì. Il codice è pubblico su GitHub: MIT, con GPL-3.0 per il core del framework. Paghi solo l'IA che usi: il tuo piano ChatGPT, Claude o Google, le tue chiavi API o i crediti {{appName}}.",
      },
      tokens: {
        q: "Se ho già un piano ChatGPT o Claude, pago di nuovo i token?",
        a: "No. Un'esecuzione in abbonamento usa la quota del tuo piano e registra 0 USD di costo reale. La ricevuta sotto la risposta mostra quanta quota settimanale è andata, se la CLI lo comunica.",
      },
      team: {
        q: "Gli altri utenti della mia istanza possono usare il mio piano?",
        a: "In chat no. I modelli in abbonamento richiedono l'accesso da amministratore. Gli altri utenti chattano con i modelli {{appName}} o con le tue chiavi API e pagano in crediti sulla tua istanza.",
      },
      uncensored: {
        q: "Come ottengo i modelli senza censura?",
        a: "Collega un account {{appName}} nella procedura guidata. Qualsiasi abbonamento {{appName}} o pacchetto di crediti attiva sulla tua istanza l'intero catalogo di {{modelCount}} modelli.",
      },
      requirements: {
        q: "Cosa serve per farlo girare?",
        a: "Windows 10 o 11, macOS o Linux, con circa 5 GB di spazio su disco. L'installer scarica git, Bun e l'app. Postgres è già incluso.",
      },
    },
  },
  final: {
    title: "La tua chat IA è a un download di distanza.",
    subtitle:
      "Scarica, collega la tua IA nella procedura guidata, fai la prima domanda. Le tue chat restano nel tuo database.",
  },
  help: {
    title: "Bloccato, o lo installi per un team?",
    description:
      "Aiuto con il setup, installazioni per team, integrazioni su misura. Ogni messaggio lo legge una persona.",
    cta: "Scrivici",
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
        a: "Sì. Installa Codex CLI sul computer che esegue l’app. Digita `codex login`, accedi a ChatGPT e scegli {{models}} in una chat privata da amministratore.",
      },
      claude: {
        q: "Come uso il mio abbonamento Claude?",
        a: "Installa Claude Code sulla macchina e accedi. La procedura guidata controlla se Claude Code è installato. Al termine scegli {{models}} nel selettore.",
      },
      google: {
        q: "Come uso il mio account Google con Antigravity?",
        a: "Installa la CLI di Antigravity sulla macchina ed esegui `agy acp --login`. Accedi con Google e scegli {{models}} nel selettore.",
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
};
