import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Riprova la registrazione dei pagamenti",
    titleShort: "Riprova registrazioni",
    description:
      "Registra di nuovo i pagamenti il cui webhook è arrivato prima che il fornitore li mostrasse nel suo registro. Whop, Stripe e NOWPayments, con pause sempre più lunghe tra i tentativi.",
    tag: "Pagamenti",
    submit: "Esegui ora",
    yes: "Sì",
    no: "No",
    fields: {
      whopPaymentId: {
        label: "ID del pagamento Whop",
        description:
          "Riprova la registrazione di una vendita Whop già verificata",
      },
      limit: {
        label: "Pagamenti max",
        description: "Limite di pagamenti per esecuzione",
      },
      dryRun: {
        label: "Prova",
        description: "Conta solo ciò che è in scadenza, non registra nulla",
      },
    },
    response: {
      dueCount: "Da fare ora",
      postedCount: "Registrati",
      pendingCount: "Ancora in attesa",
      abandonedCount: "Abbandonati, registrali a mano",
      dryRun: "Prova",
    },
    errors: {
      saleNotFound: {
        title: "ID del pagamento Whop",
        description:
          "Non è stata trovata una vendita Whop verificata corrispondente",
      },
      unauthorized: {
        title: "Non connesso",
        description: "Accedi come admin per eseguirlo",
      },
      forbidden: {
        title: "Non consentito",
        description: "Solo gli admin possono riprovare le registrazioni",
      },
      server: {
        title: "Errore del server",
        description: "Non è stato possibile riprovare le registrazioni",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
      validation: {
        title: "Dati non validi",
        description: "Controlla il limite",
      },
    },
    success: {
      title: "Nuovo tentativo concluso",
      description:
        "I pagamenti in scadenza sono stati verificati presso il fornitore",
    },
  },
  task: {
    name: "Riprova la registrazione dei pagamenti",
    description:
      "Ogni 10 minuti: registra i pagamenti il cui webhook è arrivato prima del registro del fornitore",
  },
};
