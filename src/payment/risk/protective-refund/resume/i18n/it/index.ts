import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Rimborsi di protezione automatici",
    titleShort: "Rimborsi automatici",
    description:
      "Controlla i pacchetti di crediti acquistati con un nuovo abbonamento 24 ore dopo l’acquisto: sotto il 10% dei crediti di abbonamento e pacchetto usati parte un rimborso di protezione. Reinvia anche i rimborsi rifiutati per saldo insufficiente e porta a termine quelli interrotti. I crediti restano fino alla conferma; il cliente riceve l’avviso a rimborso completato.",
    tag: "Pagamenti",
    submit: "Esegui ora",
    fields: {
      limit: {
        label: "Casi max",
        description: "Numero massimo di casi per esecuzione",
      },
    },
    response: {
      packsChecked: "Pacchetti controllati",
      packsRefunded: "Pacchetti rimborsati",
      packsDropped: "Pacchetti scartati",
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
    name: "Rimborsi di protezione automatici",
    description:
      "Ogni 30 minuti: decide sui pacchetti con abbonamento inutilizzato 24 ore dopo l’acquisto e reinvia i rimborsi interrotti o rifiutati per saldo insufficiente",
  },
};
