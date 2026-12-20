import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Newsletter",
  post: {
    title: "Invio massivo newsletter",
    titleShort: "Invio massivo",
    description:
      "Invia una newsletter una tantum solo agli iscritti confermati. La simulazione mostra i conteggi per lingua. Invia ora spedisce subito questa newsletter e lascia invariato tutto il resto.",
    container: {
      title: "Invio massivo newsletter",
      description: "Solo iscritti confermati. Conta, accoda, invia.",
    },
    fields: {
      dryRun: {
        label: "Simulazione",
        description:
          "Conta il pubblico con consenso per lingua. Non scrive nulla, non invia nulla.",
      },
      send: {
        label: "Invia ora",
        description:
          "Spedisci subito questa newsletter al pubblico con consenso. Le altre campagne in sospeso non vengono toccate.",
      },
    },
    response: {
      audience: "Pubblico con consenso",
      byLocale: "Destinatari per lingua",
      scheduled: "Appena accodati",
      alreadyPending: "Già in coda",
      cancelled: "Annullati (senza consenso)",
      alreadySent: "Saltati (già ricevuta)",
      duplicates: "Righe duplicate annullate",
      errors: "Errori",
      sent: "Inviate",
      sendSkipped: "Saltati all'invio (già ricevuta)",
      sendFailed: "Invio non riuscito",
    },
    success: {
      title: "Invio massivo accodato",
      description:
        "I destinatari con consenso sono in coda. Con «Invia ora» attivo, vengono spediti in questa esecuzione.",
    },
  },
  errors: {
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per avviare l'invio massivo della newsletter.",
    },
    forbidden: {
      title: "Non consentito",
      description:
        "Solo gli amministratori possono avviare l'invio massivo della newsletter.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description:
        "Impossibile avviare l'invio massivo della newsletter. Riprova.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto.",
    },
    validation: {
      title: "Dati non validi",
      description: "Controlla la richiesta e riprova.",
    },
    notFound: {
      title: "Non trovato",
      description: "La risorsa richiesta non è stata trovata.",
    },
    conflict: {
      title: "Conflitto",
      description: "Questa azione è in conflitto con lo stato attuale.",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate.",
    },
  },
};
