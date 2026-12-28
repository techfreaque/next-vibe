import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Riconcilia abbonamenti",
    titleShort: "Riconcilia piani",
    description:
      "Rileggi dal fornitore gli abbonamenti Stripe e Whop rimasti attivi oltre la data di fine e applica la risposta con lo stesso percorso del webhook. Ferma anche i piani che abbiamo chiuso e che il fornitore continua a rinnovare.",
    tag: "Pagamenti",
    container: {
      title: "Riconcilia abbonamenti",
      description:
        "I piani oltre la data di cancellazione o la fine del periodo vengono verificati presso il fornitore",
    },
    fields: {
      graceHours: {
        label: "Tolleranza (ore)",
        description: "Solo piani in ritardo di almeno questo tempo",
      },
      limit: {
        label: "Max piani",
        description: "Limite di piani per esecuzione",
      },
      dryRun: {
        label: "Prova",
        description: "Solo consulta e conta, non modificare nulla",
      },
    },
    response: {
      checkedCount: "Piani verificati",
      endedCount: "Piani terminati",
      updatedCount: "Piani aggiornati",
      failedCount: "Consultazioni fallite",
      dryRun: "Prova",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Accedi come amministratore per eseguirlo",
      },
      forbidden: {
        title: "Vietato",
        description:
          "Solo gli amministratori possono riconciliare gli abbonamenti",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile riconciliare gli abbonamenti",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
      validation: {
        title: "Dati non validi",
        description: "Controlla i valori di ore e limite",
      },
    },
    success: {
      title: "Abbonamenti riconciliati",
      description: "I piani in ritardo sono stati verificati su Stripe e Whop",
    },
  },
  task: {
    name: "Riconcilia abbonamenti",
    description:
      "Ogni ora: rilegge i piani Stripe e Whop ancora attivi dopo la data di fine e ferma quelli che abbiamo chiuso ma che si rinnovano ancora",
  },
};
