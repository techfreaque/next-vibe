import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: {
    payment: "pagamento",
    estimate: "preventivo",
  },
  post: {
    title: "Rifiuta preventivo",
    titleShort: "Rifiuta preventivo",
    description: "Rifiuta il preventivo e spiega il motivo al fornitore",
    response: {
      status: "Stato",
      declineReason: "Motivo",
      declinedAt: "Rifiutato il",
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
      accepted:
        "Questo preventivo è già stato accettato. Per modificare l'ordine contatta il fornitore.",
      expired: "Questo preventivo è scaduto. Non serve rifiutarlo.",
    },
    success: {
      title: "Preventivo rifiutato",
      description: "Grazie per avercelo fatto sapere.",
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
  reason: {
    label: "Perché lo rifiuti?",
    description:
      "Un motivo breve aiuta il fornitore a fare un'offerta migliore",
    placeholder: "Il prezzo supera il nostro budget",
  },
  widget: {
    intro:
      "Spiega in breve il motivo. Il fornitore vede subito la tua risposta.",
    submit: "Rifiuta preventivo",
    cancel: "Indietro",
    doneTitle: "Preventivo rifiutato",
    doneDescription:
      "Grazie per la risposta. Il fornitore riceverà il motivo del rifiuto.",
  },
};
