import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    messageType: {
      all: "Tutti i tipi",
      system: "Sistema",
      transactional: "Transazionale",
      notification: "Notifica",
      marketing: "Marketing",
      leadCampaign: "Campagna lead",
      userCommunication: "Messaggio utente",
    },
  },
  post: {
    title: "Messaggi inviati",
    titleShort: "Inviati",
    description: "Messaggi in uscita inviati per intervallo di risoluzione",
    fields: {
      resolution: {
        label: "Risoluzione",
        description: "Intervallo di calcolo",
      },
      range: {
        label: "Intervallo",
        description: "Intervallo temporale da interrogare",
      },
      lookback: {
        label: "Finestra precedente",
        description: "Barre aggiuntive prima dell'inizio dell'intervallo",
      },
      messageType: {
        label: "Tipo di messaggio",
        description: "Conta tutti i messaggi inviati o un solo tipo",
      },
      result: {
        label: "Messaggi inviati",
        description: "Serie temporale di uscita",
      },
      meta: { label: "Meta", description: "Metadati di esecuzione del nodo" },
    },
    success: {
      title: "Messaggi inviati calcolati",
      description: "Serie dei messaggi inviati restituita",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Richiesto accesso amministratore",
      },
      server: { title: "Errore del server", description: "Query non riuscita" },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Validazione non riuscita",
        description: "Parametri della richiesta non validi",
      },
      notFound: { title: "Non trovato", description: "Non trovato" },
      conflict: { title: "Conflitto", description: "Conflitto" },
      network: {
        title: "Errore di rete",
        description: "Richiesta di rete non riuscita",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche",
      },
    },
  },
};
