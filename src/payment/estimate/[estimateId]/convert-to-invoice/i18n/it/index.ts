import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: { payment: "pagamento", estimate: "preventivo", invoice: "fattura" },
  post: {
    title: "Crea fattura da preventivo",
    titleShort: "Crea fattura",
    description: "Crea una bozza di fattura da un preventivo accettato.",
    form: {
      title: "Crea fattura",
      description: "Crea una bozza di fattura con le righe del preventivo.",
    },
    response: {
      success: "Bozza di fattura creata",
      message: "Messaggio di stato",
      invoiceId: "ID della fattura creata",
    },
    errors: {
      orderExists:
        "Per l'ordine {{orderNumber}} non c'è ancora nulla da fatturare: puoi fatturare la merce dopo la consegna. Apri l'ordine per vedere cosa manca.",
      reconcile:
        "La somma delle righe non coincide con il totale del preventivo. Duplica il preventivo e verifica la bozza.",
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
        description: "Puoi fatturare solo i preventivi inviati o accettati.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Bozza di fattura creata",
      description: "Dal preventivo è stata creata una bozza di fattura.",
    },
  },
  estimateId: {
    label: "ID del preventivo",
    description: "Preventivo da cui vuoi creare la fattura.",
  },
  widget: {
    back: "Indietro",
    submit: "Crea fattura",
    converted: "Fattura creata da questo preventivo.",
    savedDraftNumber: "Bozza di fattura n. {{number}} creata",
    savedDraft: "Bozza di fattura creata",
    convertedNumber: "Creata dal preventivo {{number}}.",
    viewInvoice: "Apri la bozza di fattura",
    convertNote:
      "La bozza di fattura conterrà le stesse righe. Il preventivo risulterà fatturato.",
  },
};
