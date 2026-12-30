import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    streaming: "Streaming",
  },
  get: {
    title: "Riprendi turno incognito",
    titleShort: "Riprendi turno",
    description:
      "Recupera i messaggi del turno incognito completati durante la disconnessione",
    container: {
      title: "Consegna in sospeso",
      description: "Controlla se c'è un turno incognito in sospeso",
    },
    threadId: {
      label: "ID conversazione",
      description: "ID della conversazione incognito da riprendere",
    },
    onlySettled: {
      label: "Solo la risposta completa",
      description:
        "Finché la risposta è in corso, restituisce solo lo stato, senza i messaggi",
    },
    response: {
      deliveryId: "ID consegna",
      streamingState: "Stato streaming",
      messages: "Messaggi consegnati",
    },
    errors: {
      validation: {
        title: "Errore di validazione",
        description: "Dati della richiesta di ripresa non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile connettersi al server",
      },
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta per riprendere un turno",
      },
      forbidden: {
        title: "Vietato",
        description: "Puoi riprendere solo le tue conversazioni incognito",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessuna consegna in sospeso trovata",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile recuperare la consegna in sospeso",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto durante la ripresa",
      },
    },
    success: {
      title: "Consegna recuperata",
      description: "Stato del turno incognito recuperato",
    },
  },
  post: {
    title: "Conferma turno incognito",
    titleShort: "Conferma turno",
    description:
      "Conferma la ricezione di un turno incognito consegnato e rimuovilo dal server",
    container: {
      title: "Conferma consegna",
      description:
        "Rimuovi un turno incognito consegnato dopo il salvataggio locale",
    },
    threadId: {
      label: "ID conversazione",
      description: "ID della conversazione incognito",
    },
    deliveryId: {
      label: "ID consegna",
      description: "ID consegna opzionale da confermare",
    },
    response: {
      acknowledged: "Se una consegna in sospeso è stata rimossa",
    },
    errors: {
      validation: {
        title: "Errore di validazione",
        description: "Dati di conferma non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile connettersi al server",
      },
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta per confermare la consegna",
      },
      forbidden: {
        title: "Vietato",
        description: "Puoi confermare solo le tue consegne incognito",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessuna consegna in sospeso trovata",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile confermare la consegna",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto durante la conferma",
      },
    },
    success: {
      title: "Consegna confermata",
      description: "Ricezione del turno incognito confermata",
    },
  },
};
