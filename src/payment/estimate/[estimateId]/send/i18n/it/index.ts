import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Stime",
  tags: { payment: "pagamento", estimate: "Grafico" },
  post: {
    title: "Invia il preventivo",
    titleShort: "Invia il preventivo",
    description:
      "Invia il preventivo al cliente per email o indica che l'hai già spedito.",
    form: {
      title: "Invia il preventivo",
      description:
        "Invia il preventivo al cliente per email o indica che l'hai già spedito.",
    },
    response: { success: "Operazione riuscita", message: "Messaggio di stato" },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri non validi",
      },
      server: {
        title: "Errore del server",
        description: "Errore del server interno",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: { title: "Accesso negato", description: "Accesso negato" },
      notFound: { title: "Non trovato", description: "Stima non trovata" },
      conflict: {
        title: "Conflitto",
        description: "L'azione non è disponibile nello stato attuale",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono cambiamenti non rilevati",
      },
    },
    success: {
      title: "Preventivo inviato",
      description: "Preventivo inviato",
    },
  },
  estimateId: { label: "Stima ID", description: "La stima di agire su" },
  widget: {
    markOnly: "Segna come inviato, senza email",
    back: "Indietro",
    submit: "Invia per email",
    sent: "Preventivo inviato",
    sendNote:
      "Il cliente riceve un link per leggere il preventivo e accettarlo o rifiutarlo online. Dopo non si può più modificare.",
  },
  share: {
    emailFailed:
      "Il preventivo risulta inviato, ma l'email non è partita. Copia il link e invialo tu.",
    emailTo: "Invia a",
    viewUrl: "Link per il cliente",
    emailedTo: "Inviato a",
    emailed:
      "Preventivo inviato a {{email}} con un link per accettarlo o rifiutarlo online.",
    noEmail:
      "Non è partita nessuna email. Copia il link se il cliente deve rispondere online.",
    copyLink: "Copia link per il cliente",
    linkCopied: "Link copiato",
  },
  email: {
    subject: "Preventivo {{number}} da {{company}}",
    text: "{{company}} ti ha inviato il preventivo {{number}}.\n\nLeggilo e accettalo o rifiutalo online:\n{{url}}",
  },
};
