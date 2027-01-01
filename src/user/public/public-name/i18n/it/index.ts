import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Controlla un nome pubblico",
  titleShort: "Nome pubblico",
  description:
    "Scopri se un nome pubblico è libero. Se è già preso, ricevi nomi liberi simili.",
  tag: "account",
  fields: {
    name: {
      label: "Nome pubblico",
      description: "Il nome con cui vuoi farti vedere dagli altri.",
      placeholder: "es. alex_crea",
    },
    taken: "Già preso",
    suggestions: "Nomi liberi",
  },
  notice: {
    taken: "Questo nome è già preso. Scegline uno libero o scrivine un altro.",
    takenNumbered:
      "Questo nome è già preso. Scegline uno libero, altrimenti aggiungiamo un numero al tuo.",
    takenOnSave: "Questo nome pubblico è già preso. Scegline un altro.",
  },
  errors: {
    validation: {
      title: "Errore di convalida",
      description: "Parametri della richiesta non validi",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso non consentito",
    },
    notFound: {
      title: "Non trovato",
      description: "Risorsa non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono in conflitto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Le modifiche non sono state salvate",
    },
  },
  success: {
    title: "Controllato",
    description: "Il nome è stato controllato",
  },
};
