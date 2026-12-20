/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Verifica i file di Cortex",
    description:
      "Controlla quali file puoi aprire dai percorsi indicati in Cortex.",
    paths: "Percorsi dei file",
    submit: "Verifica i file",
    available: "Disponibile",
    unavailable: "File non disponibile",
    success: {
      title: "Verifica completata",
      description: "Cortex ha verificato tutti i percorsi.",
    },
    errors: {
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
      },
      server: {
        title: "Errore del server",
        description: "Qualcosa di rotto",
      },
      unknown: {
        title: "Errore",
        description: "Qualcosa è andato storto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare o scartare prima",
      },
      conflict: {
        title: "Conflitto",
        description: "Versione maledetta",
      },
    },
  },
};
