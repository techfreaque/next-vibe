import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Riprova i rimborsi in attesa di saldo",
    titleShort: "Riprova rimborsi",
    description:
      "Reinvia i rimborsi di protezione che il fornitore ha rifiutato per saldo del venditore insufficiente. I crediti restano finché il rimborso non è confermato; il cliente riceve l’avviso quando tutto è rimborsato.",
    tag: "Pagamenti",
    submit: "Esegui ora",
    fields: {
      limit: {
        label: "Casi max",
        description: "Numero massimo di casi per esecuzione",
      },
    },
    response: {
      waitingCount: "Casi in attesa",
      completedCount: "Rimborsati del tutto",
      stillWaitingCount: "Ancora in attesa",
      noticesSent: "Avvisi inviati",
    },
    errors: {
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi come admin",
      },
      forbidden: {
        title: "Non consentito",
        description: "Solo gli admin possono riprovare i rimborsi",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile riprovare i rimborsi",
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
      title: "Esecuzione terminata",
      description: "I rimborsi in attesa sono stati reinviati al fornitore",
    },
  },
  task: {
    name: "Riprova i rimborsi in attesa di saldo",
    description:
      "Ogni 30 minuti: reinvia i rimborsi rifiutati per saldo insufficiente",
  },
};
