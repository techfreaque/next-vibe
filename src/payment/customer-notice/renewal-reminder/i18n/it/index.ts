import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "pagamenti",
  },
  run: {
    title: "Promemoria di rinnovo",
    titleShort: "Promemoria di rinnovo",
    description:
      "Scrive agli abbonati Whop 3 giorni prima del rinnovo, una volta per periodo. La prova elenca chi è in scadenza e non invia nulla.",
    taskDescription:
      "Ogni ora: avvisa gli abbonati Whop 3 giorni prima del rinnovo",
    endingPlans: "Piani pagati una volta",
    endingPlansHint:
      "Scrivi anche a chi ha un piano che termina invece di rinnovarsi (UPI), con un link per pagare di nuovo",
    dryRun: "Prova",
    dryRunHint: "Elenca chi è in scadenza senza inviare nulla",
    due: "Da avvisare",
    sent: "Inviati",
    steps: "Abbonamenti",
    submit: "Avvia promemoria",
    success: "Promemoria controllati",
    nothing: "Nessun abbonamento si rinnova nei prossimi 3 giorni",
    nothingHint:
      "Qui compaiono gli abbonamenti che si rinnovano in automatico entro 3 giorni.",
    subscription: "Abbonamento",
    renewsAt: "Si rinnova il",
    outcomeLabel: "Esito",
    outcome: {
      due: "Da avvisare (prova)",
      sent: "Inviato",
      alreadySent: "Già inviato per questo periodo",
      failed: "Invio non riuscito, riprova al prossimo giro",
      noPayment: "Nessun pagamento saldato trovato",
    },
    errors: {
      validation: {
        title: "Richiesta non valida",
        description: "Controlla i dati e riprova",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi come admin",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Solo per admin",
      },
      notFound: {
        title: "Non trovato",
        description: "Niente da ricordare",
      },
      server: {
        title: "Errore del server",
        description: "Il giro di promemoria non è riuscito",
      },
      network: {
        title: "Errore di rete",
        description: "Server non raggiungibile",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche",
      },
      conflict: {
        title: "Conflitto",
        description: "È già in corso un altro giro",
      },
    },
  },
};
