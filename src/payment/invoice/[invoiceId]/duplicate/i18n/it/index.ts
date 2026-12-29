import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    ar: "A.",
  },
  post: {
    title: "Duplica fattura",
    titleShort: "Duplica fattura",
    description:
      "Crea una bozza con le stesse righe, lo stesso cliente, la stessa azienda e la stessa valuta. La copia ha la data di oggi e riceve un nuovo numero quando la emetti.",
    form: {
      title: "Duplica fattura",
      description: "Crea una bozza a partire da questa fattura.",
    },
    response: {
      success: "Fattura duplicata",
      message: "Messaggio di stato",
      invoice: {
        title: "Nuova fattura",
        subtitle: "Copia in bozza",
        id: "Fattura",
        companyId: "Azienda",
        customerId: "Cliente",
        invoiceSequenceNumber: "Numero fattura",
        currency: "Valuta",
        status: "Stato",
        dueDate: "Data di scadenza",
        notes: "Osservazioni",
        amount: "Importo",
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
        description: "Parametri non validi",
      },
      server: {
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
        title: "Non trovato",
        description: "Fattura non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Fattura duplicata come nuova bozza",
    },
  },
  invoiceId: {
    label: "Fattura",
    description: "ID della fattura da duplicare",
    placeholder: "Inserisci l’ID fattura",
  },
  widget: {
    duplicate: "Duplica",
    cancel: "Annulla",
    loading: "Caricamento della fattura",
    total: "Totale",
    duplicateNote:
      "Viene creata una nuova bozza con lo stesso cliente, valuta e righe. Riceve il numero quando la emetti.",
    back: "Indietro",
    submit: "Duplica fattura",
    duplicated: "Fattura duplicata",
    invoiceNumber: "N. fattura",
    viewDuplicate: "Apri la copia",
  },
};
