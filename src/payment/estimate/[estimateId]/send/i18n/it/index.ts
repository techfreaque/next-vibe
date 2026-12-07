import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Stime",
  tags: { payment: "pagamento", estimate: "Grafico" },
  post: {
    title: "Segna il preventivo come inviato",
    titleShort: "Segna il preventivo come inviato",
    description: "Valuta di marca come inviato al cliente",
    form: {
      title: "Segna il preventivo come inviato",
      description: "Valuta di marca come inviato al cliente",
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
        description: "Non può eseguire l'azione nello stato attuale",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono cambiamenti non rilevati",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Valuta di marca come inviato al cliente",
    },
  },
  estimateId: { label: "Stima ID", description: "La stima di agire su" },
  widget: {
    back: "Indietro",
    submit: "Segna come inviato",
    sent: "Stime contrassegnate come inviate al cliente.",
    sendNote: "Conferma di aver inviato il preventivo al cliente.",
  },
  share: {
    viewUrl: "Link per il cliente",
    emailedTo: "Inviato a",
    emailed:
      "Preventivo inviato a {{email}} con un link per accettarlo o rifiutarlo online.",
    noEmail:
      "Nessuna e-mail del cliente in archivio. Copia il link e invialo tu al cliente.",
    copyLink: "Copia link per il cliente",
    linkCopied: "Link copiato",
  },
  email: {
    subject: "Preventivo {{number}} da {{company}}",
    text: "{{company}} ti ha inviato il preventivo {{number}}.\n\nLeggilo e accettalo o rifiutalo online:\n{{url}}",
  },
};
