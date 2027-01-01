import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Browser",
    server: "Server",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "{{count}} errori aperti, {{fresh}} nuovi da ieri",
      summary:
        "Sono aperti {{count}} errori diversi, visti {{hits}} volte. {{fresh}} sono nuovi nelle ultime 24 ore, il giorno prima erano {{before}}.",
      cause: "Il più frequente è il {{share}} del totale: {{name}}.",
      ifNothing:
        "Le persone continuano a imbattersi in questi errori e quelli nuovi si perdono nella lista.",
    },
    recovery: {
      subject:
        "{{count}} riparazioni automatiche in un'ora, in media {{average}} il giorno prima",
      summary:
        "Nell'ora dalle {{time}}, {{count}} pagine o richieste hanno avuto bisogno di un secondo tentativo. Tutti hanno avuto il risultato, solo più tardi.",
      ifNothing:
        "Non si rompe niente. Se resta così alto, le persone noteranno pagine lente.",
    },
    connections: {
      subject: "{{ours}} connessioni dal vivo interrotte da noi in un'ora",
      summary:
        "Dalle {{time}} le pagine hanno aperto {{opened}} connessioni dal vivo in un'ora. {{lost}} si sono interrotte ({{share}}) su {{pages}} pagine, {{ours}} per colpa nostra. Queste pagine sono di nuovo connesse e hanno recuperato tutto.",
      ifNothing:
        "Finché la pagina non si ricollega, queste persone aspettano di più le risposte.",
    },
    connectionsOutside: {
      subject:
        "{{share}} delle connessioni dal vivo interrotte in un'ora, nessun guasto trovato da noi",
      ifNothing:
        "Finché la loro linea non regge, queste persone aspettano di più le risposte.",
    },
    scheduler: {
      subject: "Le attività pianificate sono ferme dalle {{time}}",
      summary:
        "Il server principale non avvia attività pianificate da {{lasts}}. {{standby}}",
      ifNothing:
        "Mail, registrazioni, promemoria e agenti aspettano che il pianificatore riparta.",
    },
    covered: {
      subject:
        "Il server principale non avvia attività dalle {{time}}, ci pensa il secondo",
      ifNothing:
        "Finché il secondo server avvia le attività, non resta indietro nulla. Se si ferma anche lui, si fermano mail, registrazioni, promemoria e agenti.",
    },
    missed: {
      subject: "Attività pianificate non partite il {{day}}: {{count}}",
      summary:
        "Queste attività erano previste e non sono mai partite, né sul server principale né sul secondo.",
      cause: "Nessuno dei due server ha registrato un avvio a quegli orari.",
      ifNothing:
        "Il lavoro di queste esecuzioni manca finché qualcuno non lo recupera.",
    },
    mail: {
      subject: "{{provider}} ci rimanda indietro le mail",
      summary:
        "{{provider}} rifiuta dal {{since}} le nostre mail a {{count}} persone.",
      ifNothing:
        "Chi ha un indirizzo lì non riceve né il codice di registrazione né la ricevuta.",
    },
  },
  standby: {
    runs: "Il secondo server è subentrato alle {{time}}, quindi le attività continuano.",
    silent: "Nemmeno il secondo server ne ha avviate.",
  },
  cause: {
    restart:
      "L'app è stata riavviata alle {{restart}}. Le pagine aperte avevano ancora la versione vecchia.",
    noRestart:
      "L'app è attiva dal {{restart}}, quindi non è stata una nuova versione. La causa non è ancora nota.",
    connectionsOurs: "Da noi la più frequente: {{name}} ({{count}}).",
    connectionsOutside:
      "Niente indica che i nostri server ne abbiano chiusa o rifiutata una.",
    schedulerRestart:
      "L'app è stata riavviata alle {{restart}} e da allora il pianificatore non è partito.",
    schedulerHangs:
      "L'app è attiva dal {{restart}}, quindi non è stato un riavvio. Il pianificatore è bloccato.",
    blocked:
      "Il nostro indirizzo di invio è nella lista di blocco di {{provider}}: {{code}}",
    refused: "{{provider}} ha rifiutato secondo le proprie regole: {{code}}",
  },
  repairs: {
    chunkReload: "Pagine ricaricate per avere la nuova versione",
    fetchRequest: "Pagine web recuperate con il secondo metodo",
    fetchBrowser: "Pagine web recuperate con un browser completo",
    fetchStatusless: "Pagine web consegnate senza stato",
    live: "Connessioni dal vivo ripristinate",
  },
  connections: {
    closed: "Il nostro server l'ha chiusa",
    refused: "Il nostro server ha rifiutato la connessione",
    unanswered: "Il nostro server non ha risposto alla pagina",
    together: "Più visitatori scollegati nello stesso secondo",
    release: "Spostata sull'altro server per una nuova versione",
    visitor: "Dispositivo in standby, offline o su un'altra rete",
    line: "Linea interrotta tra visitatore e noi, i nostri server non hanno chiuso nulla",
    unknown: "Causa sconosciuta",
    visits: "Visite in quest'ora",
  },
  steps: {
    topError: {
      title: "Guarda l'errore più frequente",
      effect:
        "Mostra il messaggio, il punto nel codice e le persone. Non cambia nulla.",
      link: "Apri l'errore",
    },
    newest: {
      title: "Guarda prima gli errori nuovi",
      effect: "Uno nuovo viene spesso dall'ultima versione. Non cambia nulla.",
      link: "Apri la lista degli errori",
    },
    close: {
      title: "Chiudilo quando la correzione è online",
      effect:
        "Toglie l'errore dalla lista. Se succede di nuovo, ricompare da solo.",
      undo: "Esegui lo stesso comando con --resolved=false.",
      link: "Chiudi l'errore",
      note: "La correzione è online.",
    },
    pulse: {
      title: "Avvia a mano le attività in attesa",
      effect:
        "Avvia una volta ogni attività in attesa. Se funziona, è bloccato solo il timer e basta riavviare l'app.",
      link: "Apri il pianificatore",
    },
    status: {
      title: "Controlla il pianificatore",
      effect: "Mostra gli ultimi avvii e che cosa aspetta. Non cambia nulla.",
      link: "Apri lo stato del pianificatore",
    },
    runTask: {
      title: "Esegui {{task}} adesso",
      effect: "Esegue l'attività una volta con le impostazioni normali.",
      link: "Apri l'attività",
    },
    bounces: {
      title: "Leggi le mail respinte",
      effect:
        "Mostra che cosa ha risposto {{provider}} e a chi abbiamo scritto. Non cambia nulla.",
      link: "Apri le mail respinte",
    },
    delist: {
      title: "Chiedi a {{provider}} di toglierci dalla lista",
      effect:
        "Compila il modulo con il nostro indirizzo di invio e il testo di una mail respinta.",
      link: "Apri il modulo",
    },
  },
  figures: {
    open: "Errori aperti",
    fresh: "Nuovi in 24 ore",
    hits: "Volte visti",
    repaired: "Riparazioni in un'ora",
    lastStart: "Ultimo avvio",
    missed: "Attività non partite",
    affected: "Persone senza la nostra mail",
  },
  tables: {
    errors: "Errori più frequenti",
    hits: "Volte",
    firstSeen: "Prima volta",
    lastSeen: "Ultima volta",
    id: "ID",
    tasks: "Attività non partite",
    due: "Previsto",
  },
  over: {
    subject: "Risolto: {{subject}}",
    errors: "Restano solo {{count}} errori aperti",
    summary: "Si è fermato. Non c'è più niente da fare.",
  },
};
