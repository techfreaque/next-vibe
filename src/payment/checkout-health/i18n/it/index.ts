import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Stato dei pagamenti",
    titleShort: "Stato pagamenti",
    description:
      "Invia un avviso quando i pagamenti non completati sono più numerosi del solito per quel gestore e quella fascia oraria.",
    tag: "Pagamenti",
    container: {
      title: "Stato dei pagamenti",
      description: "Pagamenti avviati e incassati, rinnovi esclusi",
    },
    fields: {
      dryRun: {
        label: "Prova",
        description: "Mostra cosa verrebbe inviato, senza mail",
      },
    },
    response: {
      checkoutsStarted: "Pagamenti avviati (12 h)",
      checkoutsPaid: "Pagamenti incassati (12 h)",
      hoursSinceLastPaid: "Ore dall’ultimo pagamento incassato",
      alertDelivery: "Avviso",
    },
    errors: {
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi come admin per eseguirlo",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Solo gli admin possono avviare il controllo",
      },
      server: {
        title: "Errore del server",
        description: "Il controllo non è riuscito a leggere i pagamenti",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
      validation: {
        title: "Dato non valido",
        description: "Controlla il valore della prova",
      },
    },
    success: {
      title: "Pagamenti controllati",
      description: "Pagamenti avviati e incassati confrontati",
    },
  },
  task: {
    name: "Stato dei pagamenti",
    description:
      "Ogni 30 minuti: avviso quando i pagamenti non vanno più a buon fine",
  },
};
