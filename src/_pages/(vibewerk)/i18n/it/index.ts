import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title:
      "{{name}}: un solo programma per tutta l’azienda. Quello che manca lo aggiunge l’IA.",
    description:
      "{{count}} app per fatture, acquisti, magazzino, commesse e personale. Ne manca una? La descriva in una frase e l’IA la costruisce. Un unico prezzo per tutti.",
    category: "Software per aziende ed enti pubblici",
  },
  nav: {
    label: "Menu principale",
    apps: "App",
    industries: "Settori",
    prices: "Prezzi",
    contact: "Chiedi un preventivo",
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Richiesta",
    home: "Pagina iniziale",
    toContent: "Vai al contenuto",
    account: "Account",
  },
  hero: {
    title: "Si va a casa\ncon la scrivania libera.",
    text: "Vibewerk è un solo programma per tutta l’azienda: fatture, ore, magazzino, personale. Prenda pure un foglietto.",
    action: "Chiedi un preventivo",
    price: "Un prezzo unico per tutti, non a persona",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Ancora {{count}} foglietti.",
    lastOne: "Ne manca uno.",
    clear: "Finito tutto.",
    evening: "Buona serata.",
    again: "Rimetti i foglietti",
    back: "Rimetti a posto il foglietto",
    /** The button that ends a finished job, and the note with it. */
    away: "Butta il foglietto",
    yours: "E sul Suo, cosa c’è?",
    write: "Lo scriva qui.",
    send: "Un preventivo per questo",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample: "Una sera da Elettrica Valdroni, 12 persone. Dati di esempio.",
        notes: {
          reminder: {
            text: "Lo studio Fringuelli non ha ancora pagato.",
            done: "Il sollecito è partito.",
          },
          payment: {
            text: "Locanda Porto Quieto ha pagato. Quale fattura?",
            done: "Incasso abbinato.",
          },
          cable: {
            text: "Il cavo sta per finire.",
            done: "L’ordine è pronto. Resta solo da inviarlo.",
          },
          leave: {
            text: "Elena vorrebbe le ferie.",
            done: "Elena ha la sua risposta.",
          },
        },
      },
      trade: {
        sample: "Una sera da Elettrica Valdroni, 12 persone. Dati di esempio.",
        notes: {
          signOff: {
            text: "Hotel Coronetta ha collaudato le luci del corridoio.",
            done: "Collaudo spuntato.",
          },
          extra: {
            text: "La signora Bernardi vuole una seconda wallbox.",
            done: "Il preventivo aggiuntivo è partito.",
          },
          hours: {
            text: "15 ore non sono in nessuna fattura.",
            done: "La bozza di fattura è pronta.",
          },
          quoteToInvoice: {
            text: "Le colonnine di Lindori vanno. Manca la fattura.",
            done: "Fattura inviata.",
          },
        },
      },
      townHall: {
        sample:
          "Una sera al Comune di Borgo Valmirto, 12 persone. Dati di esempio.",
        notes: {
          quoteToInvoice: {
            text: "La banda ha fatto festa. Nessuno l’ha fatturata.",
            done: "Fattura inviata.",
          },
          payment: {
            text: "Locanda Porto Quieto ha pagato. Per cosa?",
            done: "Incasso abbinato.",
          },
          cable: {
            text: "Il sale antighiaccio sta per finire.",
            done: "L’ordine è pronto. Resta solo da inviarlo.",
          },
          key: {
            text: "La banda ha ancora la chiave della sala.",
            done: "La chiave è di nuovo al suo gancio.",
          },
        },
      },
      office: {
        sample:
          "Una sera allo Studio Falchetti Progetti, 12 persone. Dati di esempio.",
        notes: {
          reminder: {
            text: "Lo studio Fringuelli non ha ancora pagato.",
            done: "Il sollecito è partito.",
          },
          quoteToInvoice: {
            text: "Il rilievo è finito. Nessuno l’ha fatturato.",
            done: "Fattura inviata.",
          },
          cable: {
            text: "La carta per la stampante sta per finire.",
            done: "L’ordine è pronto. Resta solo da inviarlo.",
          },
          cancel: {
            text: "O si disdice il telefono, o si paga un altro anno.",
            done: "Disdetta annotata. La lettera va ancora spedita.",
          },
        },
      },
      security: {
        sample:
          "Una sera da Lupini Sicurezza Informatica, 12 persone. Dati di esempio.",
        notes: {
          quoteToInvoice: {
            text: "Il test da Lindori è finito. Manca la fattura.",
            done: "Fattura inviata.",
          },
          payment: {
            text: "Locanda Porto Quieto ha pagato. Quale fattura?",
            done: "Incasso abbinato.",
          },
          cable: {
            text: "Il cavo di rete sta per finire.",
            done: "L’ordine è pronto. Resta solo da inviarlo.",
          },
          finding: {
            text: "I vecchi account admin sono ancora attivi.",
            done: "Promemoria inviato a Emre Kaya.",
          },
        },
      },
    },
  },
  wall: {
    title: "{{count}} app già pronte.\nLa prossima è la Sua.",
    text: "Tutte comprese nel prezzo. Quelle che non servono, le spegne.",
    yours: { name: "La Sua app", question: "Cosa Le manca?" },
  },
  day: {
    letter: "Ecco il sollecito:",
    approve: "Va bene, invia",
    decline: "No, non inviare",
  },
  jobs: {
    names: {
      money: "Soldi",
      customers: "Clienti",
      stock: "Magazzino e acquisti",
      people: "Persone",
      projects: "Commesse e ufficio",
    },
    all: "Vedi tutte le {{count}} app",
  },
  sample: {
    note: "Dati di esempio",
    scheduleQuestion: "Cosa fai ogni giorno senza che nessuno te lo chieda?",
    scheduleAnswer:
      "Ogni mattina alle 7 passo in rassegna le attività aperte. Il controllo di stamattina è andato a buon fine.",
    schedule: "Le attività aperte, al mattino",
    contractQuestion: "Entro quando possiamo disdire il telefono?",
    contractAnswer: "Entro il {{date}}. Dopo, si rinnova.",
    invoiceQuestion: "Quali fatture sono ancora da incassare?",
    invoiceAnswer:
      "Una è scaduta: {{invoice}}, {{customer}}, {{amount}}. Per le altre c’è ancora tempo.",
  },
  yours: {
    get: "L’IA costruisce",
  },
  talk: {
    message: "{{customer}} non ha ancora pagato. Manda un sollecito cortese.",
    confirmed:
      "Il sollecito a {{customer}} è partito, con la fattura allegata.",
    again: "Riprova",
    reminder:
      "Buongiorno,\n\nla nostra fattura {{invoice}} di {{amount}} scadeva il {{due}}. Sarà certamente sfuggita. Potete saldarla entro il {{until}}?\n\nCordiali saluti\n{{company}}",
    denied: "Va bene, non ho inviato niente.",
    finding: {
      message: "Ricorda a {{name}} gli account amministratore.",
      letter:
        "Ciao {{name}},\n\ndal rapporto di audit è ancora aperto un punto: {{task}}. La scadenza è il {{due}}. Riesci a farcela?",
      confirmed: "Promemoria inviato a {{name}}.",
    },
  },
  tools: {
    tag: "Esempio",
    save: "Salva",
    note: "Provi pure. Ricaricando la pagina, il Suo inserimento sparisce.",
    added: "Salvato. Ora è nell’elenco.",
    pickDay: "Scegli un giorno",
    saved: "Salvato.",
    failed: "Non ha funzionato.",
    keys: {
      list: "Chiavi consegnate",
      until: "da restituire il {{date}}",
      paid: "{{amount}} di cauzione",
      entries: {
        first: { key: "Municipio, ingresso laterale" },
        second: { key: "Sala giovani", holder: "Banda" },
      },
      title: "Consegna una chiave",
      key: "Chiave",
      holder: "A chi",
      back: "Da restituire il",
      deposit: "Cauzione",
      sample: { key: "Palestra", holder: "Società sportiva" },
    },
    siteReport: {
      list: "Rapportini della settimana",
      worked: "{{hours}} ore",
      missing: "manca ancora: {{what}}",
      entries: {
        first: {
          site: "Locanda Porto Quieto",
          material: "6 prese",
          open: "due placche",
        },
        second: {
          site: "Autofficina Lindori",
          material: "8 lampade a LED",
          open: "collaudo",
        },
      },
      title: "Rapportino giornaliero",
      site: "Cantiere",
      hours: "Ore",
      material: "Materiale montato",
      open: "Cosa manca",
      sample: {
        site: "Famiglia Bernardi",
        material: "12 m di cavo",
        open: "il coperchio",
      },
    },
    calls: {
      list: "Chiamate da richiamare",
      returns: "Richiama {{name}}",
      until: "entro il {{date}}",
      entries: {
        first: { about: "Domanda su una fattura" },
        second: { about: "Vuole spostare un appuntamento" },
      },
      title: "Annota una chiamata",
      caller: "Chi ha chiamato",
      about: "Per cosa",
      who: "Chi richiama",
      due: "Richiamare entro",
      sample: { about: "Vuole un preventivo" },
    },
    snags: {
      list: "Da sistemare prima della consegna",
      until: "entro il {{date}}",
      entries: {
        first: { room: "Cucina", what: "Placca dell’interruttore" },
        second: { room: "Cantina", what: "Etichette nel quadro" },
      },
      title: "Aggiungi un difetto",
      room: "Stanza",
      what: "Cosa manca",
      who: "Chi ci pensa",
      due: "Entro",
      sample: { room: "Corridoio al piano", what: "Rilevatore di fumo" },
    },
    weakness: {
      list: "Vulnerabilità aperte",
      until: "da risolvere entro il {{date}}",
      entries: {
        first: {
          system: "Servizio di directory",
          what: "Vecchi account amministratore",
        },
        second: { system: "Server web", what: "Certificato in scadenza" },
      },
      title: "Registra una vulnerabilità",
      system: "Sistema",
      severity: "Gravità",
      what: "Descrizione",
      due: "Da risolvere entro",
      levels: { high: "Alta", medium: "Media", low: "Bassa" },
      sample: { system: "Server di posta", what: "Porta aperta" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "La tecnica dietro {{name}}",
    title: "Per il Suo tecnico.",
    text: "Cosa gira dove, cosa esce dall’azienda e come può lasciarci.",
    source: "Leggi il codice sorgente su GitHub",
    drawing: {
      server: "Il Suo server",
      stays: {
        database: "La banca dati: ogni registrazione, ogni cliente",
        files: "Tutti i file e i giustificativi",
        access: "Accessi, permessi e approvazioni",
      },
      asks: "Solo se usa l’IA",
      provider: "Fornitore dell’IA",
      gets: "Per rispondere riceve:",
      leaves: {
        question: "La Sua domanda",
        read: "Quello che l’IA legge nelle Sue app",
      },
    },
    items: {
      server: {
        title: "Server",
        text: "Ogni azienda ha il suo server con la sua banca dati. Il programma ci gira in Docker con PostgreSQL. Lo ospitiamo noi in Germania, oppure usa il Suo.",
      },
      models: {
        title: "Cosa va all’IA",
        text: "I modelli girano presso i loro fornitori. Il fornitore vede la domanda e quello che l’IA legge per rispondere. Quali modelli sono ammessi, lo sceglie Lei.",
      },
      rights: {
        title: "Permessi",
        text: "Decide Lei chi può fare cosa. L’IA non può mai fare più di chi la interroga.",
      },
      ask: {
        title: "Approvazioni",
        text: "Azione per azione, decide Lei se l’IA deve prima chiedere.",
      },
      budgets: {
        title: "Tetti di spesa",
        text: "Un limite al giorno, alla settimana o al mese: uguale per tutti o uno per persona.",
      },
      export: {
        title: "Altri programmi",
        text: "Quello che può fare nel programma, lo può fare anche un altro software tramite l’API. Il Suo negozio online, per esempio, può creare ordini. Il collegamento lo realizziamo nelle ore di avvio.",
      },
      exit: {
        title: "Se se ne va",
        text: "Riceve la banca dati e tutti i file. Il codice sorgente è aperto (GPL-3.0 per il nucleo, MIT per il resto) e si chiama next-vibe. Con questi due può far girare il sistema senza di noi.",
      },
      contract: {
        title: "Trattamento dei dati",
        text: "Prima di ricevere qualsiasi dato, firmiamo con Lei un accordo per il trattamento dei dati.",
      },
    },
  },
  duties: {
    title: "{{country}}: cosa funziona e cosa ancora no.",
    general: "IVA, fattura elettronica\ne passaggio dei dati.",
    states: { full: "Funziona", partly: "In parte" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "A che punto siamo oggi. Paese: {{country}}.",
      general:
        "Le regole fiscali del Suo Paese non sono ancora incluse. Questo funziona già oggi.",
      other:
        "{{country}}: le Sue regole fiscali non sono ancora incluse. Quello che legge qui vale per: {{shown}}.",
      open: "Scelga il Suo Paese in alto per vedere cosa funziona lì.",
      list: "Regole già incluse: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "Fattura elettronica",
          text: "Invia e importa file ZUGFeRD e XRechnung. Manca solo l’invio tramite Peppol.",
        },
        AT: {
          title: "Fattura elettronica",
          text: "Crea e importa file ZUGFeRD e Peppol. Per ora li trasmette Lei.",
        },
        SK: {
          title: "eFaktúra",
          text: "In Slovacchia diventa obbligatoria dal {{from}}. {{name}} scrive e legge il file. A consegnarlo deve essere un servizio certificato.",
        },
        XX: {
          title: "Fattura elettronica",
          text: "Crea e importa file Factur-X e Peppol. Se il Suo Paese ha una piattaforma propria, la fattura la comunica Lei lì.",
        },
        PL: {
          title: "Fattura elettronica",
          text: "Crea e importa file Factur-X e Peppol. {{name}} non comunica ancora con KSeF.",
        },
        IT: {
          title: "Fattura elettronica",
          text: "Crea e importa file Factur-X e Peppol. {{name}} non invia ancora al SdI.",
        },
        GLOBAL: {
          title: "Fattura elettronica",
          text: "Crea e importa file Factur-X e Peppol. Per ora li trasmette Lei.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Il Suo commercialista riceve registrazioni e documenti in formato DATEV, con SKR03 o SKR04. Le scritture di chiusura che fa lui tornano indietro come file.",
        },
        AT_UGB: {
          title: "Contabilità",
          text: "Conti, bilancio e conto economico seguono l’UGB austriaco. Il commercialista riceve il giornale in CSV, non in formato BMD.",
        },
        SK_MUJ: {
          title: "Contabilità",
          text: "Il piano dei conti slovacco e la chiusura per le piccole imprese sono inclusi. La prima la faccia insieme al commercialista.",
        },
        IFRS: {
          title: "Contabilità",
          text: "Parte da un piano dei conti generale e lo adatta. Il piano ufficiale del Suo Paese non è ancora incluso.",
        },
        GLOBAL: {
          title: "Contabilità",
          text: "Parte da un piano dei conti generale e lo adatta. I piani nazionali ci sono per: {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} calcola la Sua liquidazione IVA tedesca e Le dà il file per Mein ELSTER. Lì lo invia Lei.",
        },
        AT_UVA: {
          title: "Dichiarazione IVA (UVA)",
          text: "{{name}} calcola ogni casella del modulo U30. I numeri in FinanzOnline li inserisce Lei.",
        },
        SK_DPH: {
          title: "Dichiarazione IVA (DPH)",
          text: "{{name}} calcola la dichiarazione IVA riga per riga. Il prospetto di controllo esce come file. Li presenta entrambi Lei.",
        },
        GENERIC: {
          title: "Dichiarazione IVA",
          text: "Inserisce le Sue aliquote, {{name}} somma l’imposta. I numeri nella dichiarazione li riporta Lei.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Una fattura emessa non si modifica più. Per una verifica fiscale esporta un anno intero. Non abbiamo un certificato di revisione.",
        },
        NONE: {
          title: "Verifica fiscale",
          text: "Una fattura emessa non si modifica più. Per una verifica consegna il giornale in CSV, non nel formato del Suo ufficio delle imposte.",
        },
      },
      people: {
        RATES: {
          title: "Paghe e trasferte",
          text: "Le paghe le calcola il Suo consulente del lavoro, Lei le importa. La diaria e il rimborso chilometrico del Suo Paese, {{name}} li conosce.",
        },
        NO_RATES: {
          title: "Paghe e trasferte",
          text: "Le paghe le calcola il Suo consulente del lavoro, Lei le importa. Per le trasferte inserisce quanto ha speso davvero.",
        },
      },
      move: {
        DE: {
          title: "Passaggio dei dati",
          text: "Clienti, fornitori e articoli arrivano da lexoffice, sevdesk o Excel. Vede ogni riga prima che venga salvata.",
        },
        AT: {
          title: "Passaggio dei dati",
          text: "Clienti, fornitori e articoli arrivano da sevdesk o Excel. Vede ogni riga prima che venga salvata.",
        },
        SK: {
          title: "Passaggio dei dati",
          text: "Clienti e articoli arrivano da Excel, le fatture dei fornitori da POHODA. Vede ogni riga prima che venga salvata.",
        },
        XX: {
          title: "Passaggio dei dati",
          text: "Clienti, fornitori e articoli arrivano da un elenco Excel o CSV. Vede ogni riga prima che venga salvata.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Le festività sono già incluse.",
      NONE: "Le festività le inserisce Lei.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Ogni sera voglio che i ragazzi scrivano [dove sono stati], [quanto tempo] e [cosa hanno montato].",
        question: "Devono segnare anche cosa resta da fare?",
      },
      snags: {
        sentence:
          "Prima della consegna voglio tutti i difetti in un elenco: [quale stanza], [cosa manca] e [chi ci pensa].",
        question: "Ci metto anche una data per ognuno?",
      },
      keys: {
        sentence:
          "Voglio sapere [quale chiave] è fuori, [chi ce l’ha] e [quando torna].",
        question: "Segno anche la cauzione?",
      },
      calls: {
        sentence:
          "Per ogni chiamata voglio sapere [chi era], [di cosa si trattava] e [chi richiama].",
        question: "Aggiungo anche entro quando richiamare?",
      },
      weakness: {
        sentence:
          "Per ogni vulnerabilità voglio sapere [quale sistema], [quanto è grave] e [cosa non va di preciso].",
        question: "Metto a ognuna una scadenza?",
      },
    },
    title: "Una frase.\nUn’app in più.",
    text: "Scriva cosa Le manca. L’IA lo costruisce. Lei lo prova.",
    asks: "L’IA ha una domanda",
    yes: "Sì",
    no: "No",
    added: "Aggiunto.",
    left: "Va bene, senza.",
    sample: "Esempio già pronto",
    own: "Scriva il Suo",
    how: "Nell’avvio sono comprese {{hours}} ore per questo. Dopo, l’ora costa {{price}}, e solo se la richiede.",
  },
  job: {
    title: "Si scrive una volta sola.",
    text: "Autofficina Lindori accetta il preventivo. Il preventivo diventa ordine, l’ordine diventa fattura. Quando arrivano i soldi, carica il file della banca e il programma sa a cosa si riferiscono.",
    label: "Un lavoro, dal preventivo all’incasso",
    steps: {
      quote: "Preventivo",
      order: "Ordine",
      invoice: "Fattura",
      bank: "Soldi",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Accettato",
      toInvoice: "Consegnato, da fatturare",
      invoiced: "Consegnato e fatturato",
      noInvoice: "Ancora da scrivere",
      sent: "{{number}} è partita",
      noMoney: "Prima la fattura",
      arrived: "I soldi ci sono. Li abbiniamo?",
      matched: "Pagata e abbinata",
    },
    open: "Mandi Lei la fattura",
    openBank: "Abbini Lei l’incasso",
    see: "Apri la fattura",
    sent: "Fattura inviata.",
    next: "Vedi nella pagina",
  },
  cost: {
    amount: "al mese.\nPer tutti insieme.",
    text: "In più, {{setup}} una volta sola per l’avvio. L’IA si paga a consumo: {{people}} persone possono spendere da {{low}} a {{high}} al mese, mai oltre il tetto che fissa Lei. Prezzi IVA esclusa. Disdetta quando vuole, con effetto a fine mese.",
    ai: "In più l’IA a consumo, mai oltre il Suo tetto. {{people}} persone possono spendere da {{low}} a {{high}} al mese.",
    term: "Disdetta quando vuole, a fine mese",
    exit: {
      server: {
        title: "Il Suo server",
        text: "La Sua azienda ha un server e una banca dati tutti suoi. I dati sono Suoi.",
      },
      word: {
        title: "L’ultima parola è Sua",
        text: "Decide Lei per cosa l’IA deve prima chiedere. E non mostra mai a nessuno quello che non può vedere.",
      },
      source: {
        title: "Il codice sorgente è aperto",
        text: "Se un giorno chiudiamo, il Suo programma continua a funzionare. Qualsiasi ditta informatica può prenderlo in mano.",
      },
    },
    includes: {
      install: {
        title: "Un sistema tutto Suo",
        text: "Installato e pronto, sul nostro server o sul Suo.",
      },
      access: {
        title: "Accessi per i Suoi",
        text: "Ognuno ha il suo e vede solo quello che deve vedere.",
      },
      hours: {
        title: "{{hours}} ore di lavoro nostro",
        text: "Per trasferire i dati, per esempio, o costruire la prima app Sua. Dopo, l’ora costa {{price}} più IVA, e solo se la richiede.",
      },
    },
    all: "Tutti i prezzi",
  },
  prices: {
    metaTitle: "Prezzi di {{name}}",
    text: "Tre persone o trenta, un’app o tutte le {{count}}: il prezzo è lo stesso.",
    start: "{{price}} per partire.\nEcco cosa riceve:",
    terms:
      "IVA esclusa, sul nostro server. Disdetta quando vuole, con effetto a fine mese.",
    perMonthNet: "al mese, IVA esclusa",
    cloud: {
      name: "Sul nostro server",
      text: "Un server solo per la Sua azienda. Lo avviamo insieme a Lei, di persona. Gestione, aggiornamenti e manutenzione sono compresi.",
    },
    server: {
      name: "Sul Suo server",
      text: "Tutto gira in casa Sua. Installiamo e manteniamo noi. Al fornitore del modello va solo quello che serve all’IA per rispondere.",
      cta: "Chiedi un preventivo",
      enquiry: "Vorremmo far girare {{name}} sul nostro server.",
    },
    self: {
      text: "Ha un Suo reparto informatico? Il software dietro {{name}} è aperto: può anche installarlo e gestirlo da sé, gratis.",
      cta: "Di più sulla tecnica",
    },
    setup: "Avvio, una volta",
    safety: {
      title: "E se …",
      items: {
        backup: {
          title: "il server si ferma?",
          text: "Se è il nostro, lo rimettiamo in funzione senza costi in più. I dati tornano dal backup. Nel preventivo è scritto ogni quanto lo facciamo e dove lo teniamo. Prima che inizi, ne ripristiniamo uno per dimostrare che funziona.",
        },
        help: {
          title: "qualcosa non va?",
          text: "Ci scriva un’e-mail e ci pensiamo noi. Non abbiamo un’assistenza telefonica.",
        },
        leave: {
          title: "vuole smettere?",
          text: "Ci scriva un’e-mail, e si chiude a fine mese. Vuole i Suoi dati? Li riceve tutti: la banca dati e ogni file. Ne teniamo una copia per 90 giorni, poi la cancelliamo.",
        },
        gone: {
          title: "{{name}} chiude?",
          text: "Il codice sorgente è aperto e i dati sono Suoi. Qualsiasi ditta informatica può continuare a farle girare il programma.",
        },
      },
    },
    detailsTitle: "Altre domande sul prezzo?",
    details: {
      usage: {
        title: "Quanto costa l’IA?",
        text: "Mettiamo che {{people}} persone le facciano ognuna {{questions}} domande al giorno, {{days}} giorni lavorativi al mese. Con {{small}} sono circa {{low}} al mese. Con {{large}}, circa {{high}}. Entrambi IVA esclusa, e mai più del tetto che fissa Lei.",
      },
      pay: {
        title: "Come si paga?",
        text: "Le mandiamo una fattura ogni mese. Paga con bonifico o carta. Il primo mese parte il giorno in cui il sistema è pronto.",
      },
      who: {
        title: "Chi può abbonarsi?",
        text: "Aziende ed enti pubblici. Non vendiamo ai privati.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "Cosa Le resta sulla scrivania?",
        text: "Basta una frase. Rispondiamo entro il giorno lavorativo successivo.",
      },
      prices: {
        title: "Cosa Le serve?",
        text: "Basta una frase. Rispondiamo entro il giorno lavorativo successivo.",
      },
      technology: {
        title: "Resta un dubbio?",
        text: "Ce lo chieda, o faccia prima leggere la pagina al Suo tecnico. Rispondiamo entro il giorno lavorativo successivo.",
      },
    },
    direct: "Preferisce l’e-mail?",
    reads:
      "La Sua richiesta la leggono il titolare e Thea, la nostra assistente IA.",
    plain: "Mi interessa {{name}}. Vi prego di contattarmi.",
    fields: {
      message: "La Sua frase (facoltativa)",
      name: "Il Suo nome",
      email: "Il Suo indirizzo e-mail",
    },
    problems: {
      message: "Il testo è troppo lungo. Lo accorci, per favore.",
      name: "Ci dica il Suo nome.",
      email: "Inserisca un indirizzo e-mail valido, così possiamo rispondere.",
    },
    send: "Invia richiesta",
    failed:
      "La richiesta non è arrivata. Riprovi, oppure scriva all’indirizzo nelle note legali.",
    sent: {
      title: "Grazie, è arrivata.",
      text: "Le scriviamo entro il giorno lavorativo successivo.",
    },
  },
  footer: {
    imprint: "Note legali",
    privacy: "Privacy",
    technology: "Tecnica",
  },
  missing: {
    metaTitle: "Pagina non trovata",
    title: "Questa pagina\nnon esiste.",
    text: "Forse è stata spostata. Qui trova tutte le app e i nostri prezzi:",
  },
  imprint: {
    title: "Note legali",
    description: "Chi gestisce {{name}} e come contattarci.",
    provider: "Fornitore",
    contact: "Contatti",
    responsible: "Responsabile dei contenuti",
  },
  privacy: {
    title: "Privacy",
    description: "Quali dati tratta questo sito e perché.",
    controller: {
      title: "Titolare del trattamento",
    },
    visit: {
      title: "Quando visita la pagina",
      text: "Alla prima visita il nostro server crea una registrazione: un ID del browser casuale, il Suo indirizzo IP e il Paese corrispondente, browser, dispositivo e lingua, e la pagina da cui arriva. La usiamo per proteggere il sito dagli attacchi e il modulo dagli abusi, e per capire come i visitatori ci trovano. È il nostro legittimo interesse (art. 6, par. 1, lett. f del GDPR). Non usiamo strumenti di analisi di terzi.",
    },
    cookies: {
      title: "Cookie",
      text: "Due cookie contengono l’ID del browser e restano fino a dieci anni. Uno protegge i moduli da richieste contraffatte e scade dopo un giorno. Altri ricordano lingua e Paese. Qui non ci sono cookie pubblicitari.",
    },
    form: {
      title: "Quando ci scrive",
      text: "Salviamo il Suo nome, l’indirizzo e-mail e il messaggio, l’ora e la pagina da cui ha inviato il modulo. Ci serve per risponderLe e preparare un preventivo (art. 6, par. 1, lett. b del GDPR).",
    },
    readers: {
      title: "Chi legge la Sua richiesta",
      text: "La richiesta è conservata nella nostra banca dati e arriva via e-mail a due caselle sul nostro server di posta. Una è del gestore, l’altra della nostra assistente IA Thea. Quando la legge Thea, il contenuto va al fornitore del suo modello linguistico negli USA, Anthropic o OpenAI.",
    },
    hosting: {
      title: "Dove stanno i dati",
      text: "Noleggiamo i server da Hostinger in data center in Germania. Il server di posta è presso hosttech in Svizzera, Paese coperto da una decisione di adeguatezza dell’UE. Le e-mail agli indirizzi Microsoft e Deutsche Telekom partono tramite Amazon SES in Svezia.",
    },
    storage: {
      title: "Per quanto li conserviamo",
      text: "Cancelliamo i log degli errori dopo 180 giorni. Cancelliamo la registrazione del visitatore se non ci ha mai scritto e non torna da dodici mesi. La richiesta non viene cancellata in automatico, ma appena ce lo chiede.",
    },
    rights: {
      title: "I Suoi diritti",
      text: "Può chiedere l’accesso ai Suoi dati, la rettifica, la cancellazione, la limitazione e la portabilità, e opporsi al trattamento. Può presentare reclamo all’autorità bavarese per la protezione dei dati (BayLDA) ad Ansbach.",
    },
  },
};
