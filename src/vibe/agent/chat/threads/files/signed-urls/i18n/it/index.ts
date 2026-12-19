import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    files: "File",
  },
  post: {
    title: "Link firmati ai file",
    description:
      "Link di breve durata ai file della chat per lettori multimediali e download che non possono usare il tuo accesso.",
    container: {
      title: "Link firmati ai file",
      description:
        "Link di breve durata ai file della chat per lettori multimediali e download che non possono usare il tuo accesso.",
    },
    paths: {
      label: "Percorsi dei file",
      description:
        "Percorsi di archiviazione dei file della chat mostrati nella pagina.",
    },
    response: {
      urls: "Link firmati",
    },
    success: {
      title: "Link pronti",
      description: "Ogni link vale per un'ora.",
    },
    errors: {
      validation: {
        title: "Richiesta non valida",
        description: "Invia da 1 a 50 percorsi di file.",
      },
      network: {
        title: "Connessione persa",
        description: "Controlla la connessione e riprova.",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description: "Ricarica la pagina e riprova.",
      },
      forbidden: {
        title: "Nessun accesso",
        description: "Non puoi aprire questi file.",
      },
      notFound: {
        title: "Non trovato",
        description: "Questi file non esistono più.",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile creare i link. Riprova.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto. Riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche.",
      },
      conflict: {
        title: "Conflitto",
        description: "Ricarica la pagina e riprova.",
      },
    },
  },
};
