import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    uploads: "Caricamenti",
  },
  start: {
    title: "Avvia caricamento grande",
    description:
      "Carica un video o un audio troppo pesante per un solo messaggio.",
    container: {
      title: "Avvia caricamento grande",
      description:
        "Carica un video o un audio troppo pesante per un solo messaggio.",
    },
    threadId: {
      label: "ID chat",
      description: "Chat a cui va il file.",
    },
    rootFolderId: {
      label: "Cartella principale",
      description:
        "Cartella della chat. I caricamenti in incognito appartengono a questo browser.",
    },
    filename: {
      label: "Nome file",
      description: "Nome del file scelto.",
    },
    mimeType: {
      label: "Tipo di file",
      description: "Tipo MIME del file.",
      validation: "Solo video e audio usano il caricamento grande.",
    },
    size: {
      label: "Dimensione in byte",
      description: "Dimensione esatta del file.",
      validation: "Il file supera il limite di caricamento.",
    },
    response: {
      uploadToken: "Token di caricamento",
      partSize: "Byte per parte",
      partCount: "Numero di parti",
    },
    success: {
      title: "Caricamento avviato",
      description: "Ora arrivano le parti.",
    },
    errors: {
      validation: {
        title: "Caricamento non valido",
        description: "Controlla il file e riprova.",
      },
      network: {
        title: "Connessione persa",
        description: "Il caricamento si è interrotto. Riprova.",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description: "Accedi o ricarica la pagina e riprova.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Questo caricamento è di un'altra persona.",
      },
      notFound: {
        title: "Caricamento non trovato",
        description: "Ricomincia il caricamento.",
      },
      server: {
        title: "Caricamento non riuscito",
        description: "Lo storage non ha accettato il file. Riprova.",
      },
      unknown: {
        title: "Caricamento non riuscito",
        description: "Qualcosa è andato storto. Riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima completa o annulla il caricamento.",
      },
      conflict: {
        title: "Conflitto di caricamento",
        description: "Questo caricamento è già completato. Avviane uno nuovo.",
      },
    },
  },
  part: {
    title: "Carica parte",
    description: "Salva una parte di un caricamento grande.",
    container: {
      title: "Carica parte",
      description: "Salva una parte di un caricamento grande.",
    },
    uploadToken: {
      label: "Token di caricamento",
      description: "Token firmato del passo iniziale.",
    },
    partNumber: {
      label: "Numero della parte",
      description: "Posizione di questa parte, da 1.",
    },
    chunk: {
      label: "Dati della parte",
      description: "I byte di questa parte.",
      validation: "La parte è vuota o supera la dimensione consentita.",
    },
    response: {
      etag: "Checksum della parte",
    },
    success: {
      title: "Parte salvata",
      description: "Parte salvata.",
    },
    errors: {
      validation: {
        title: "Caricamento non valido",
        description: "Controlla il file e riprova.",
      },
      network: {
        title: "Connessione persa",
        description: "Il caricamento si è interrotto. Riprova.",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description: "Accedi o ricarica la pagina e riprova.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Questo caricamento è di un'altra persona.",
      },
      notFound: {
        title: "Caricamento non trovato",
        description: "Ricomincia il caricamento.",
      },
      server: {
        title: "Caricamento non riuscito",
        description: "Lo storage non ha accettato il file. Riprova.",
      },
      unknown: {
        title: "Caricamento non riuscito",
        description: "Qualcosa è andato storto. Riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima completa o annulla il caricamento.",
      },
      conflict: {
        title: "Conflitto di caricamento",
        description: "Questo caricamento è già completato. Avviane uno nuovo.",
      },
    },
  },
  complete: {
    title: "Completa caricamento grande",
    description: "Unisce le parti in un unico file salvato.",
    container: {
      title: "Completa caricamento grande",
      description: "Unisce le parti in un unico file salvato.",
    },
    uploadToken: {
      label: "Token di caricamento",
      description: "Token firmato del passo iniziale.",
    },
    parts: {
      label: "Parti",
      description: "Ogni numero di parte con il suo checksum.",
    },
    response: {
      fileUrl: "Link al file",
      fileId: "ID file",
      filename: "Nome file",
      mimeType: "Tipo di file",
      size: "Dimensione in byte",
    },
    success: {
      title: "Caricamento completato",
      description: "Il file si può allegare.",
    },
    errors: {
      validation: {
        title: "Caricamento non valido",
        description: "Controlla il file e riprova.",
      },
      network: {
        title: "Connessione persa",
        description: "Il caricamento si è interrotto. Riprova.",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description: "Accedi o ricarica la pagina e riprova.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Questo caricamento è di un'altra persona.",
      },
      notFound: {
        title: "Caricamento non trovato",
        description: "Ricomincia il caricamento.",
      },
      server: {
        title: "Caricamento non riuscito",
        description: "Lo storage non ha accettato il file. Riprova.",
      },
      unknown: {
        title: "Caricamento non riuscito",
        description: "Qualcosa è andato storto. Riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima completa o annulla il caricamento.",
      },
      conflict: {
        title: "Conflitto di caricamento",
        description: "Questo caricamento è già completato. Avviane uno nuovo.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "Non si possono allegare file di tipo {{fileType}}.",
    storageFailed: "Lo storage non ha accettato il file. Riprova.",
    partMismatch:
      "Una parte del file è arrivata con la dimensione sbagliata. Invia di nuovo il file.",
    partsIncomplete:
      "Non sono arrivate tutte le parti del file. Invia di nuovo il file.",
    sessionExpired: "Questo caricamento è scaduto. Invia di nuovo il file.",
    sessionInvalid: "Questo caricamento non è valido. Invia di nuovo il file.",
    uploadInterrupted:
      "Il caricamento del file non è terminato. Controlla la connessione e invia di nuovo.",
  },
};
