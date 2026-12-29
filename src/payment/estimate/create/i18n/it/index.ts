import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: {
    payment: "pagamento",
    estimate: "preventivo",
    ar: "crediti verso clienti",
  },
  post: {
    title: "Nuovo preventivo",
    titleShort: "Nuovo preventivo",
    description:
      "Cosa offri e a che prezzo. Resta una bozza finché non lo invii.",
    form: {
      title: "Nuovo preventivo",
      description: "Compila i dati del preventivo.",
    },
    response: {
      success: "Preventivo creato",
      message: "Messaggio di stato",
      estimate: {
        title: "Preventivo",
        subtitle: "Dati del preventivo",
        id: "ID del preventivo",
        companyId: "ID dell’azienda",
        estimateNumber: "Numero di preventivo",
        status: "Stato",
        customerId: "ID del cliente",
        customerEmail: "Email del cliente",
        customerName: "Nome del cliente",
        currency: "Valuta",
        validUntil: "Valido fino al",
        title_field: "Titolo",
        notes: "Osservazioni",
        terms: "Condizioni",
        subtotal: "Totale parziale",
        taxAmount: "Importo IVA",
        total: "Totale",
        invoiceId: "ID della fattura",
        createdAt: "Data di creazione",
        updatedAt: "Ultima modifica",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Controlla i dati del preventivo.",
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
        description: "Devi essere amministratore o contabile di questa azienda",
      },
      notFound: {
        title: "Non trovato",
        description: "Società non trovata",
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
      description: "Preventivo salvato come bozza.",
    },
    widget: {
      send: "Invia al cliente",
      more: "Note e condizioni",
      linePlaceholder: "Cosa offri?",
      otherRate: "Altra aliquota",
      item: "Descrizione",
      quantity: "Quantità",
      price: "Prezzo unitario",
      vatRate: "IVA %",
      add: "Aggiungi riga",
      remove: "Rimuovi riga",
      empty: "Aggiungi i beni o i servizi del preventivo.",
      summary: "Riepilogo",

      back: "Indietro",
      submit: "Salva preventivo",
      viewButton: "Vedi preventivo",
    },
  },
  companyId: {
    label: "ID dell’azienda",
    description: "Azienda che emette il preventivo.",
    placeholder: "Inserisci l’ID dell’azienda",
  },
  opportunityId: {
    label: "Opportunità",
    description:
      "L'opportunità a cui appartiene il preventivo. Avanza quando lo invii ed è vinta quando il cliente accetta.",
  },
  update: {
    title: "Modifica preventivo",
    titleShort: "Modifica",
    description:
      "Cambia cliente, voci, prezzi e note. Puoi farlo finché non invii il preventivo.",
    linesDescription:
      "Tutte le voci del preventivo. Quelle che mancano vengono eliminate.",
    success: "Preventivo salvato",
    submit: "Salva preventivo",
    notFound: "Questo preventivo non esiste più.",
    onlyDrafts:
      "Questo preventivo è già stato inviato. Duplicalo se vuoi cambiare qualcosa.",
  },
  partnerId: {
    label: "Cliente",
    description:
      "Scegli il cliente dai tuoi contatti. Il nome e l'indirizzo email vengono copiati.",
  },
  customerId: {
    label: "ID del cliente",
    description: "Opzionale: UUID del cliente",
    placeholder: "Inserisci l’ID del cliente",
  },
  customerEmail: {
    label: "Email del cliente",
    description: "Indirizzo email del cliente",
    placeholder: "customer@example.com",
  },
  customerName: {
    label: "Nome del cliente",
    description: "Nome del cliente",
    placeholder: "Inserisci il nome del cliente",
  },
  currency: {
    code: "{{code}}",
    label: "Valuta",
    description: "Valuta del preventivo.",
    placeholder: "Valuta aziendale",
  },
  validUntil: {
    label: "Valido fino al",
    description: "Ultimo giorno di validità del preventivo.",
    placeholder: "Scegli la scadenza",
  },
  title: {
    label: "Titolo",
    description: "Titolo breve del preventivo.",
    placeholder: "Per esempio, rifacimento del sito web",
  },
  notes: {
    label: "Osservazioni",
    description: "Note facoltative visibili nel preventivo.",
    placeholder: "Per esempio, prezzi validi per 30 giorni",
  },
  terms: {
    label: "Condizioni",
    description: "Termini di pagamento o di consegna",
    placeholder: "Per esempio, 50% di anticipo e 50% alla consegna",
  },
  lines: {
    label: "Righe",
    description: "Prodotti o servizi inclusi nel preventivo.",
  },
};
