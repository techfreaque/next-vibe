import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Leggi il file",
    titleShort: "Leggi il file",
    description:
      "Apri qualsiasi tuo file: note, chat, ricordi, skill o attività.",
    aiDescription:
      "Apri qualsiasi file - le tue note, fili, ricordi, abilità o compiti. Link di download: mostra sempre ogni link come link markdown [nome file](url), mai tra backtick o in un blocco di codice. Il link funziona nel browser con la sessione dell'utente (cookie), con un clic o in una nuova scheda; non è pensato per strumenti fetch o altre sessioni.",
    dynamicTitle: "Leggi {{path}}",
    status: {
      loading: "Leggere...",
      done: "Caricato",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Percorso",
        description:
          "Quale file. Usa la radice della tua lingua (ad esempio /erinnerungen/ per DE, /wspomnienia/ per PL). Esempio: /documents/notes/ideas.md. Sempre il percorso completo di un file dalla radice, mai una cartella (usa cortex-list per le cartelle) né solo il nome del file.",
      },
      startLine: {
        label: "Riga iniziale",
        description:
          "Inizia la lettura da questa riga. La prima è la numero 1.",
      },
      startByte: {
        label: "Byte iniziale",
        description:
          "Usa il byte iniziale indicato nella pagina precedente per riprendere da un punto della riga.",
      },
      maxLines: {
        label: "Righe max",
        description:
          "Numero massimo di righe. Lascia vuoto per visualizzare un file breve per intero.",
      },
      endLine: {
        label: "Riga finale",
        description:
          "Legge fino a questa riga inclusa. Da usare al posto di maxLines.",
      },
      query: {
        label: "Cerca nel file",
        description:
          "Mostra solo le sezioni che corrispondono a questo testo o regex.",
      },
      download: {
        label: "Scarica",
        description: "Restituisce il file stesso invece di mostrarlo",
      },
    },
    submitButton: {
      label: "Leggi tutto",
      loadingText: "Leggere...",
    },
    download: {
      label: "Scarica il file",
    },
    missingDownload: {
      title: "File non trovato",
      description: "Nessun file in {{path}}.",
      filesHeading: "File presenti in {{folder}}:",
      noFiles: "La cartella {{folder}} non contiene file.",
      openCortex: "Apri Cortex",
    },
    emptyFile: "Questo file è vuoto.",
    query: {
      matched:
        'Solo le sezioni che corrispondono a "{{query}}", le migliori per prime. Togli query per leggere il file.',
      noMatch:
        'Nessuna corrispondenza per "{{query}}". Ecco il file senza la ricerca.',
    },
    resolvedByName:
      "Nessun file in {{requested}}. L'unico file con questo nome è {{path}}, mostrato qui. D'ora in poi usa questo percorso completo.",
    partial: {
      tooLarge:
        "Il file è più grande di quanto mostrato: questo è solo l’inizio. Leggi le altre parti con un comando, per esempio sed -n o tail.",
      notText:
        "Questo file non è testo UTF-8: alcuni caratteri appaiono sbagliati. Non si può modificare qui.",
    },
    response: {
      coverage: { content: "Letto in questa conversazione" },
      path: { content: "Percorso" },
      content: { content: "Contenuti" },
      size: { text: "Dimensione" },
      truncated: { text: "Taglio corto" },
      page: { content: "Limiti della pagina", next: "Continua a leggere" },
      totalLines: { text: "Righe" },
      readonly: { text: "Leggere solo" },
      pinned: { text: "Fissato" },
      pinFits: { text: "Sta nel prompt" },
      nodeType: { text: "Tipologia" },
      updatedAt: { content: "Aggiornato" },
      lastChange: { content: "Ultima modifica di" },
      link: { content: "Link per le note" },
      links: { content: "File collegati" },
      usedIn: { content: "Usato in" },
      downloadUrl: { content: "Link per scaricare" },
      note: { content: "Nota" },
    },
    archive: {
      missingFile: "NON-INCLUSI.txt",
      missing: "Questi file non sono leggibili e non si trovano in questo zip:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} viene prima di startLine {{startLine}}. Invia un endLine uguale o successivo a startLine, oppure usa maxLines.",
      isDirectory:
        "{{path}} è una cartella. Elenca i suoi file con cortex-list, poi leggine uno.",
      pathEncoding:
        "Copia il percorso del file da cortex-list. Mantieni gli spazi ed evita i codici URL come %20.",
      isDirectoryNoList:
        "{{path}} è una cartella. Leggi uno dei suoi file con il percorso completo.",
      pathEncodingNoList:
        "Usa il percorso del file così come è scritto: mantieni gli spazi e togli i codici URL come %20.",
      validation: {
        title: "Bad Input",
        description: "Controllare il percorso",
      },
      network: {
        title: "Offline",
        description: "Non riesco a raggiungere il server",
      },
      unauthorized: {
        title: "Non è stato registrato",
        description: "Accedi per primo",
      },
      forbidden: {
        title: "Nessun accesso",
        description: "Non puoi leggere questo",
      },
      notFound: {
        title: "Non trovato",
        description: "Niente in questo percorso",
        noMatch:
          "Nessun file in {{path}} e nessun file con il nome {{name}}. Chiama cortex-list con il percorso {{folder}} per vedere cosa c'è, poi leggi il percorso esatto.",
        noMatchNoList:
          "Non ci sono file in {{path}} né file chiamati {{name}}. Chiedi il percorso esatto o una copia del file.",
        nearbyFiles:
          "Nessun file in {{path}}. File esistenti nelle cartelle vicine. Se trovi il file che cerchi, leggilo usando il percorso esatto:\n{{files}}",
        candidates:
          "Nessun file in {{path}}. File con il nome {{name}}: {{candidates}}. Rileggi con il percorso completo del file che intendi.",
      },
      server: { title: "Errore del server", description: "Qualcosa di rotto" },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare o scartare prima",
      },
      conflict: { title: "Conflitto", description: "Versione maledetta" },
    },
    success: {
      title: "Preso",
      description: "File caricato",
    },
  },
};
