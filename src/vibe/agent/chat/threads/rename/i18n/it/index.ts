import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Conversazioni",
  },
  patch: {
    title: "Rinominare il filo",
    titleShort: "Rinominare il filo",
    description: "Aggiornare il titolo e l'anteprima di un thread di chat",
    container: {
      title: "Rinominare il filo",
      description: "Impostare un nuovo titolo o anteprima per il thread",
    },
    threadId: {
      label: "File ID",
      description: "ID del thread per rinominare",
    },
    threadTitle: {
      label: "Titolo",
      description: "Nuovo titolo per il thread",
      placeholder: "Inserire il titolo thread...",
    },
    preview: {
      label: "Anteprima",
      description: "Breve descrizione o testo di anteprima per il thread",
      placeholder: "Inserisci il testo di anteprima...",
    },
    userRequested: {
      label: "Titolo richiesto dall'utente",
      description:
        "Imposta true solo se l'utente ha chiesto esplicitamente questo titolo o ha dato lui il nome al thread in questa chat. Il titolo resta finché l'utente non ne chiede un altro. Omettilo per i titoli scelti da te.",
    },
    response: {
      threadId: {
        content: "File ID",
      },
      title: {
        content: "Titolo",
      },
      preview: {
        content: "Anteprima",
      },
      updatedAt: {
        content: "Aggiornato il",
      },
      note: {
        content: "Nota",
      },
    },
    errors: {
      validation: {
        title: "Input non valido",
        description:
          "Controllare che threadId sia un valido UUID e che almeno un campo sia fornito",
        noActiveThread: "Nessun thread attivo nel contesto del flusso",
        folderUnresolved: "Non è possibile risolvere la cartella del thread",
        titleRequired:
          "Questa conversazione non ha ancora un titolo. Invia un titolo.",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description: "Accedi per rinominare i thread",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di rinominare questo thread",
      },
      notFound: {
        title: "Conversazione non trovata",
        description: "Nessun filo esiste con questo ID",
        detail: "Thread non trovato: {{threadId}}",
      },
      server: {
        title: "Errore del server",
        description: "Non rinominare il filo",
        detail: "Errore del server: {{error}}",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono cambiamenti non rilevati",
      },
      conflict: {
        title: "Conflitto",
        description: "Il filo è stato modificato da qualcun altro",
        titleSetByUser:
          "Questo titolo l'ha scelto l'utente. Lascialo così. Rinomina solo se l'utente chiede un nuovo titolo, e in quel caso imposta userRequested a true.",
      },
    },
    unchanged: {
      kept: "Nessuna modifica: non è arrivato né un nuovo titolo né un nuovo testo di anteprima. Il titolo resta «{{title}}».",
      untitled:
        "Nessuna modifica: non è arrivato alcun titolo e questa conversazione non ne ha ancora uno.",
    },
    success: {
      title: "Discussione rinominato",
      description: "Il titolo e l'anteprima del thread sono stati aggiornati",
    },
    backButton: {
      label: "Annulla",
    },
    submitButton: {
      label: "Salva",
      loadingText: "Salvare...",
    },
    dynamicTitle: "Rinominare il filo: {{title}}",
  },
};
