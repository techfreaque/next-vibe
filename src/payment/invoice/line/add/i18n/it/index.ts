import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posizione",
    positionNumberHelp: "Numero della posizione, per esempio 01.020.",
    section: "Sezione",
    sectionHelp: "Sezione sotto cui sta la riga.",
    unit: "Unità",
    unitHelp:
      "Unità della quantità come codice UN/ECE: H87 pezzo, HUR ora, DAY giorno, MTR metro, MTK metro quadro, MTQ metro cubo, KGM kg, TNE tonnellata, LTR litro, KMT km, SET set, LS a corpo, C62 unità.",
  },
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    lines: "linee",
  },
  post: {
    title: "Aggiungi riga alla fattura",
    titleShort: "Aggiungi riga",
    description: "Aggiungi una riga alla bozza della fattura.",
    form: {
      title: "Nuova riga",
      description: "Inserisci i dati della voce da fatturare.",
    },
    response: {
      success: "Riga aggiunta",
      message: "Messaggio di stato",
      line: {
        currency: "Valuta",
        title: "Dettagli della riga",
        subtitle: "Riga aggiunta alla fattura",
        id: "ID riga",
        invoiceId: "ID fattura",
        lineDescription: "Descrizione",
        productId: "ID prodotto",
        quantity: "Quantità",
        unitPrice: "Prezzo unitario",
        taxRate: "Aliquota",
        taxAmount: "Importo dell’imposta",
        lineTotal: "Totale",
        sortOrder: "Ordine",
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
        description: "Controlla i dati della riga",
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
        description: "Puoi aggiungere righe solo alle bozze",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Riga aggiunta alla fattura",
    },
  },
  invoiceId: {
    label: "ID fattura",
    description: "Bozza di fattura a cui aggiungere la riga",
    placeholder: "Inserisci l’ID fattura",
  },
  description: {
    label: "Descrizione",
    description: "Voce da fatturare",
    placeholder: "Es. sviluppo web, 10 ore",
  },
  productId: {
    label: "ID prodotto",
    description: "Riferimento del prodotto opzionale",
    placeholder: "Inserisci l’ID prodotto",
  },
  quantity: {
    label: "Quantità",
    description: "Numero di unità",
    placeholder: "1",
  },
  unitPrice: {
    label: "Prezzo unitario",
    description:
      "Prezzo netto unitario. Se scegli un prodotto, lascia vuoto il campo per usare il listino del cliente.",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Aliquota",
    description: "Aliquota in formato decimale (0,23 per il 23%).",
    placeholder: "0.00",
  },
  revenueAccountId: {
    label: "Conto ricavi",
    description:
      "Registra l'imponibile di questa riga su questo conto. Vuoto: conto ricavi predefinito dell'azienda.",
    placeholder: "Conto ricavi predefinito",
  },
  dimensionId: {
    label: "Centro di costo / commessa",
    description:
      "Centro di costo, commessa o reparto a cui questa riga viene attribuita nel conto economico per dimensione.",
    placeholder: "Nessuna attribuzione",
  },
  widget: {
    accounting: "Contabilizzazione",
    accountingHint:
      "Facoltativo. Compila solo se la riga va su un altro conto o appartiene a un centro di costo o a una commessa.",
    searchProduct: "Cerca nel catalogo",
    searchPlaceholder: "Nome o SKU...",
    searchButton: "Cerca",
    clearProduct: "Azzera",
    noProductResults: "Nessuna corrispondenza. Inserisci i dati qui sotto.",
    orManual: "Oppure inserisci i dati a mano",
    multiplier: "×",
    taxLabel: "imposta",
    manualTaxRate: "Altra aliquota",
    linePreview: "Totale della riga",
    lineAdded: "Riga aggiunta",
    addAnotherLine: "Aggiungi un’altra riga",
    viewInvoice: "Apri fattura",
    submit: "Aggiungi riga",
  },
};
