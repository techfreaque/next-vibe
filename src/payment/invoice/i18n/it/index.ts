import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    transactions: "transazioni",
  },
  defaultItem: "Voce fattura",
  success: {
    created: "Fattura creata con successo",
  },
  post: {
    title: "Crea fattura Stripe",
    titleShort: "Fattura Stripe",
    description: "Crea una fattura Stripe per un cliente",
    form: {
      title: "Dettagli della fattura",
      description: "Inserisci importo, valuta e data di scadenza",
    },
    response: {
      success: "Fattura creata con successo",
      message: "Messaggio di stato",
      invoice: {
        title: "Dettagli della fattura",
        description: "Informazioni sulla fattura generata",
        id: "ID fattura",
        userId: "ID utente",
        stripeInvoiceId: "ID fattura Stripe",
        invoiceNumber: "Numero fattura",
        amount: "Importo",
        currency: "Valuta",
        status: "Stato",
        invoiceUrl: "URL fattura",
        invoicePdf: "PDF fattura",
        dueDate: "Data di scadenza",
        paidAt: "Pagata il",
        createdAt: "Creata il",
        updatedAt: "Aggiornata il",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      server: {
        detail: "Impossibile creare la fattura: {{error}}",
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        noStripeCustomer: "Nessun cliente Stripe trovato per il tuo account",
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono in conflitto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Operazione completata",
    },
    widget: {
      back: "Indietro",
    },
  },
  customerId: {
    label: "Cliente",
    description: "Scegli l'account associato al cliente su Stripe.",
    placeholder: "Cerca un cliente",
  },
  amount: {
    label: "Importo",
    description: "Importo della fattura",
    placeholder: "Inserisci l'importo",
  },
  currency: {
    label: "Valuta",
    description: "Codice valuta",
    placeholder: "Seleziona la valuta",
    usd: "Dollaro statunitense (USD)",
    eur: "Euro (EUR)",
    pln: "Zloty polacco (PLN)",
    gbp: "Sterlina britannica (GBP)",
  },
  description: {
    label: "Descrizione",
    description: "Descrizione della fattura",
    placeholder: "Inserisci la descrizione",
  },
  dueDate: {
    label: "Data di scadenza",
    description: "Data di scadenza del pagamento",
    placeholder: "Seleziona la data di scadenza",
  },
  metadata: {
    label: "Metadati",
    description: "Metadati aggiuntivi",
    placeholder: "Inserisci i metadati come JSON",
  },
};
