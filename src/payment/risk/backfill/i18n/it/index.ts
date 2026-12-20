import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Rischio dei pagamenti passati",
    titleShort: "Rischio pagamenti",
    description:
      "Valuta i pagamenti con carta già effettuati tramite Whop secondo le regole attuali.",
    tag: "Pagamenti",
    submit: "Valuta un lotto",
    fields: {
      limit: {
        label: "Dimensione del lotto",
        description: "Numero massimo di pagamenti per esecuzione",
      },
    },
    response: {
      rulesVersion: "Versione delle regole",
      scored: "Valutati in questa esecuzione",
      remaining: "Rimanenti",
      low: "Basso",
      highUnclear: "Verifica dell’identità",
      clear: "Rischio evidente",
    },
    errors: {
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi come amministratore.",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Servono i permessi di amministratore.",
      },
      server: {
        title: "Valutazione non riuscita",
        description:
          "Non è stato possibile completare la valutazione del rischio dei pagamenti.",
      },
      unknown: {
        title: "Errore imprevisto",
        description: "Esegui di nuovo il lotto.",
      },
      validation: {
        title: "Dati non validi",
        description: "Controlla la dimensione del lotto.",
      },
    },
    success: {
      title: "Lotto completato",
      description:
        "Le valutazioni dei pagamenti passati sono pronte per la revisione.",
    },
  },
  task: {
    name: "Rischio dei pagamenti passati",
    description:
      "Valuta i pagamenti con carta già effettuati tramite Whop secondo le regole attuali.",
  },
};
