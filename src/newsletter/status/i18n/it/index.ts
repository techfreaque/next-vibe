import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stato dell'iscrizione alla newsletter",
  titleShort: "Stato newsletter",
  description:
    "Mostra se ricevi la newsletter e se il tuo indirizzo è confermato",
  category: "Newsletter",
  tags: {
    status: "Stato",
  },
  response: {
    subscribed: "Iscritto",
    status: "Stato attuale",
    confirmed: "Confermato",
    confirmsAtOnce: "Conferma senza link via email",
    email: "Indirizzo email",
  },
  errors: {
    validation: {
      title: "Email non valida",
      description: "Inserisci un indirizzo email valido",
    },
    internal: {
      title: "Errore interno",
      description:
        "Si è verificato un errore durante la verifica dell'iscrizione",
      detail: "Verifica dell'iscrizione non riuscita: {{error}}",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Non hai il permesso di verificare questa iscrizione",
    },
    notFound: {
      title: "Non trovato",
      description: "Nessuna iscrizione trovata per questo indirizzo email",
    },
  },
  success: {
    title: "Stato caricato",
    description: "Stato dell'iscrizione alla newsletter recuperato",
  },
};
