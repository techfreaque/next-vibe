import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: {
    payment: "pagamento",
    estimate: "preventivo",
  },
  post: {
    title: "Accetta preventivo",
    titleShort: "Accetta preventivo",
    description:
      "Accetta il preventivo con nome e cognome per confermare l’ordine.",
    response: {
      status: "Stato",
      acceptedName: "Accettato da",
      acceptedAt: "Accettato il",
      orderNumber: "N. ordine",
    },
    errors: {
      unauthorized: {
        title: "Accesso richiesto",
        description: "Per questa azione serve un accesso",
      },
      validation: {
        title: "Controlla i dati",
        description: "Alcuni campi mancano o non sono validi",
      },
      server: {
        title: "Errore del server",
        description:
          "Qualcosa non ha funzionato da parte nostra. Riprova tra un minuto",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "È successo qualcosa di imprevisto",
      },
      network: {
        title: "Problema di connessione",
        description: "Controlla la connessione internet e riprova",
      },
      forbidden: {
        title: "Link non valido",
        description:
          "Questo link al preventivo è errato o incompleto. Usa il link ricevuto via e-mail",
      },
      notFound: {
        title: "Preventivo non trovato",
        description:
          "Questo preventivo non esiste o non è ancora stato inviato",
      },
      conflict: {
        title: "Preventivo già gestito",
        description: "Questo preventivo non si può più modificare",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non ancora salvate",
      },
      declined:
        "Questo preventivo è stato rifiutato e non si può più accettare.",
      expired: "Questo preventivo è scaduto e non si può più accettare.",
    },
    success: {
      title: "Preventivo accettato",
      description: "Grazie. Il tuo ordine è confermato.",
    },
  },
  estimateId: {
    label: "Preventivo",
    description: "Il preventivo aperto da questo link",
  },
  token: {
    label: "Codice di accesso",
    description: "Il codice del link nell'e-mail del preventivo",
  },
  name: {
    label: "Nome e cognome",
    description: "Il tuo nome e cognome valgono come firma sul preventivo.",
    placeholder: "Mario Rossi",
  },
  confirmTerms: {
    label: "Accetto il preventivo e le sue condizioni",
    description: "Accettando, confermi l’ordine ai prezzi indicati.",
  },
  widget: {
    intro:
      "Inserisci nome e cognome come firma. Accettando, confermi l’ordine ai prezzi indicati.",
    submit: "Accetta e ordina",
    cancel: "Indietro",
    doneTitle: "Preventivo accettato",
    doneBy: "Accettato da {{name}} il {{date}}. Grazie.",
    doneDescription: "Grazie. Il tuo ordine è confermato.",
    orderNumber: "N. ordine: {{number}}",
  },
};
