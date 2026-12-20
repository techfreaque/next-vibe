import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stato dell'iscrizione alla newsletter",
  titleShort: "Stato newsletter",
  description:
    "Controlla lo stato dell'iscrizione alla newsletter per un indirizzo email",
  category: "Newsletter",
  tags: {
    status: "Stato",
  },
  form: {
    title: "Verifica stato newsletter",
    description:
      "Inserisci un indirizzo email per controllare lo stato dell'iscrizione alla newsletter",
  },
  email: {
    label: "Indirizzo email",
    description: "L'indirizzo email di cui verificare l'iscrizione",
    placeholder: "tu@esempio.it",
    helpText: "Lascia vuoto per controllare la tua iscrizione",
  },
  response: {
    subscribed: "Iscritto",
    status: "Stato attuale",
    confirmed: "Confermato",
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
