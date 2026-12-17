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
    badge: "Open source dal {{sinceYear}}",
    title: "La tua chat IA.",
    titleHighlight: "Con il piano IA che paghi già.",
    subtitle:
      "Chat, agenti e job programmati girano sul tuo piano ChatGPT, Claude o Google senza costi per token. Per i modelli senza censura basta un accesso.",
    ctaStart: "Scarica",
    ctaGithub: "Vedi su GitHub",
    copyLink: "Copia il link per il computer",
    copied: "Copiato. Aprilo sul computer.",
    ctaMeta:
      "Gratis per Windows, macOS e Linux. Pronto in 5-15 minuti, circa 5 GB.",
    noPlan:
      "Niente piano IA? Usa un account {{appName}} con modelli senza censura, da {{subPrice}} al mese",
    receipt: {
      caption:
        "Esempio di ricevuta per il proprietario: {{cost}} di spesa con il piano ChatGPT, {{value}} ai prezzi API.",
      question:
        "Controlla la mia posta ogni mattina alle {{time}} {{timezone}}. Dimmi a quali email devo rispondere e prepara le bozze.",
      answer:
        "Ho salvato {{count}} risposte nella cartella Bozze della tua posta. Ricontrollerò la posta in arrivo domani alle {{time}} {{timezone}}.",
      taskName: "Controllo mattutino della posta",
      taskPrompt:
        "Controlla i messaggi non letti delle ultime 24 ore. Apri quelli che richiedono più contesto. Salva le risposte necessarie nelle bozze della posta e indica quante ne hai salvate.",
      drafts: {
        dentist: {
          subject: "Appuntamento dal dentista",
          snippet:
            "Dobbiamo spostare il suo appuntamento. Le andrebbe bene martedì prossimo?",
          reply:
            "Grazie dell’avviso. Quali orari avete disponibili martedì prossimo?",
        },
        school: {
          subject: "Volontari per la gita scolastica",
          snippet:
            "Puoi dare una mano durante la gita? Facci sapere entro venerdì.",
          reply:
            "Grazie per avermelo chiesto. In quali orari vi serve una mano?",
        },
      },
    },
  },
  proof: {
    same: "Lo stesso codice su cui gira {{appName}}",
    license: "MIT + GPL-3.0 (core del framework)",
  },
  power: {
    eyebrow: "Scegli la tua IA",
    title: "Usa il piano che hai già. Aggiungi quello che gli manca.",
    intro:
      "Ogni opzione funziona da sola. Combinale sulla stessa istanza e scegli il modello chat per chat.",
    shot: {
      alt: "La procedura guidata di {{appName}}, passo 3: collega un fornitore IA",
      caption:
        "Procedura guidata, passo 3 di 3. Ha trovato Claude Code su questa macchina, quindi la chiave API non serve.",
    },
    plans: {
      title: "ChatGPT, Claude o Google",
      body: "L'app avvia sulla tua macchina la CLI del fornitore. Accedi una volta, i modelli li porta la CLI.",
      cli: "tramite {{cli}}",
      rows: {
        chatgpt: { account: "Piano ChatGPT", cli: "Codex CLI" },
        claude: { account: "Piano Claude", cli: "Claude Code" },
        google: {
          account: "Account Google",
          cli: "Antigravity",
        },
      },
      cost: "Nessun costo per token su queste esecuzioni. Vale la quota del tuo piano.",
      admin:
        "Usa la CLI ufficiale del fornitore, con il tuo accesso. Solo il tuo accesso admin può usarla.",
    },
    account: {
      badge: "Senza censura",
      title: "Un account {{appName}}",
      body: "Un solo accesso nella procedura guidata e la tua istanza riceve l'intero catalogo, modelli senza censura compresi. Ogni chiamata ai modelli scala i tuoi crediti.",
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
        body: "Sotto ogni risposta: quale piano o chiave ha pagato, il costo reale e il prezzo di listino.",
      },
      pace: {
        title: "I job notturni non ti prosciugano la settimana",
        body: "I job in background ricevono una quota giornaliera di ogni piano. Quello che non usano oggi resta per dopo.",
      },
      reserve: {
        title: "Le tue chat hanno sempre spazio",
        body: "Tieni per te una parte di ogni piano. I job in background si fermano prima di toccarla.",
      },
      override: {
        title: "Ti serve di più oggi? Alza il limite.",
        body: "Metti in pausa un piano, alza la sua quota giornaliera fino a mezzanotte o libera il resto prima del reset.",
      },
    },
    data: {
      title: "I tuoi dati risiedono nella tua istanza.",
      body: "La tua istanza tiene i dati nel proprio database, sul tuo disco o sul tuo server.",
      local: {
        label: "Resta sulla tua macchina",
        points: {
          chats: "Chat, memorie e file caricati",
          books: "Contabilità, clienti e fatture",
          logs: "Log, job e impostazioni",
        },
      },
      remote: {
        label: "Esce dalla tua macchina",
        points: {
          calls:
            "Istruzioni e allegati che invii al fornitore del modello che scegli",
          sync: "Dati che decidi di sincronizzare con un’altra istanza {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Cosa installi",
    title: "Chat, agente e gestionale in un'unica installazione.",
    intro:
      "Un codice, un database, un accesso admin. Tutto quello che vedi qui sotto è già nel download.",
    link: "Scopri il gestionale",
    modules: { title: "Incluso anche" },
    chat: {
      title: "Chat IA",
      stat: "modelli con un account {{appName}}",
      body: "Mainstream, aperti e senza censura. Cambi modello in ogni chat, la conversazione resta.",
      rows: {
        memory: {
          label: "Memoria e file",
          text: "Ricorda le conversazioni precedenti e può leggere, creare e modificare i tuoi file.",
        },
        browserDesktop: {
          label: "Browser e desktop",
          text: "Cerca sul web, usa un browser tutto suo e controlla il desktop su Windows o Linux con KDE Wayland.",
        },
        media: {
          label: "Media",
          text: "Immagini, video e musica nella stessa chat",
        },
      },
    },
    agent: {
      title: "Thea, l'agente integrato",
      body: "Descrivi a parole tue le attività da ripetere. Thea usa la tua posta, lavora via SSH e avvia agenti che modificano il codice ed eseguono i test.",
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
      note: "Il lavoro può partire qui o su un’altra istanza che hai collegato. Thea ti dà il risultato in chat.",
    },
    cards: {
      books: {
        title: "Contabilità ed ERP",
        body: "Libro mastro, fatture attive e passive, magazzino e cassa.",
      },
      customers: {
        title: "Clienti",
        body: "CRM, newsletter, un'unica casella per email, SMS e WhatsApp.",
      },
      payments: {
        title: "Pagamenti",
        body: "Checkout con Stripe e cripto, rimborsi compresi.",
      },
      build: {
        title: "Funzioni tue",
        body: "Un solo file diventa pagina, comando CLI e strumento IA.",
      },
    },
  },
  downloadMobile:
    "L'installer è un'app desktop. Apri questa pagina dal computer per installarlo.",
  start: {
    eyebrow: "Per sviluppatori",
    title: "Tre comandi, poi il browser.",
    intro:
      "Clona, installa, avvia. La procedura guidata si apre da sola su {{url}}. Nessun file di configurazione da modificare.",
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
  },
  server: {
    title: "Su un server",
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
      tokens: {
        q: "Se ho già un piano ChatGPT o Claude, pago di nuovo i token?",
        a: "No. Un'esecuzione in abbonamento usa la quota del tuo piano e registra 0 USD di costo reale. La ricevuta sotto la risposta mostra quanta quota settimanale è andata, se la CLI lo comunica.",
      },
      terms: {
        q: "Posso usare il mio piano ChatGPT o Claude in questo modo?",
        a: "L'app avvia la CLI del fornitore (Codex, Claude Code o Antigravity) con il tuo account, come faresti da terminale. Valgono i termini del fornitore, come sempre. Per questo solo il tuo login admin può usare questi piani.",
      },
      gpu: {
        q: "Mi serve una GPU?",
        a: "No. I modelli girano sui server dei fornitori: OpenAI, Anthropic, Google o il catalogo {{appName}}. Basta un portatile normale.",
      },
      updates: {
        q: "Come ricevo gli aggiornamenti?",
        a: "Sul computer, il launcher ha un pulsante Aggiorna che scarica l'ultimo codice da GitHub. Su un server, esegui `git pull` e poi `vibe rebuild` per aggiornare senza downtime.",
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
    title: "La tua chat IA in 15 minuti.",
    subtitle:
      "Installala sul computer, collega la tua IA nella procedura guidata, fai la prima domanda.",
  },
  help: {
    title: "Bloccato, o lo installi per un team?",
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
