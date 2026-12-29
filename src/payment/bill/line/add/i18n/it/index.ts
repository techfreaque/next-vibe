import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "fatturazione",
    ap: "contabilità-pagabile",
  },
  post: {
    title: "Aggiungi riga alla fattura",
    titleShort: "Aggiungi riga",
    description:
      "Aggiungi una riga di spesa alla bozza della fattura fornitore.",
    form: {
      title: "Nuova riga di fattura",
      description: "Inserisci i dettagli della spesa",
    },
    errors: {
      evidenceReview:
        "Verifica la fattura originale del fornitore prima di modificare l’imputazione.",
      validation: {
        title: "Errore di convalida",
        description: "Controlla tutti i campi",
      },
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per aggiungere righe alla fattura",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Servono i permessi di contabile o amministratore",
      },
      conflict: {
        title: "Fattura non modificabile",
        description: "Puoi aggiungere righe solo alle bozze",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile aggiungere la riga",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione",
      },
      notFound: {
        title: "Fattura non trovata",
        description: "Questa fattura non esiste",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Riga aggiunta",
      description: "Riga di spesa aggiunta alla fattura",
    },
    response: {
      success: "Operazione riuscita",
      message: "Messaggio",
      line: {
        currency: "Valuta",
        title: "Dettagli della riga",
        subtitle: "Riga aggiunta",
        id: "ID riga",
        billId: "ID fattura",
        lineDescription: "Descrizione",
        productId: "ID prodotto",
        quantity: "Quantità",
        unitPrice: "Prezzo unitario",
        taxRate: "Aliquota",
        taxAmount: "Importo dell’imposta",
        lineTotal: "Totale",
        expenseAccountId: "Conto di costo",
        sortOrder: "Ordine",
        createdAt: "Creato",
        updatedAt: "Aggiornato",
      },
    },
  },
  billId: {
    label: "ID fattura",
    description: "Fattura a cui aggiungere la riga",
    placeholder: "UUID fattura",
  },
  description: {
    label: "Descrizione",
    description: "Che cosa è stato acquistato",
    placeholder: "Forniture di ufficio",
  },
  productId: {
    label: "ID prodotto",
    description: "Riferimento del prodotto opzionale",
    placeholder: "UUID prodotto",
  },
  quantity: {
    label: "Quantità",
    description: "Numero di unità",
    placeholder: "1",
  },
  unitPrice: {
    label: "Prezzo unitario",
    description: "Prezzo per unità",
    placeholder: "100.00",
  },
  taxRate: {
    label: "Aliquota",
    description:
      "Aliquota IVA o di un’altra imposta in formato decimale (0,19 per il 19%).",
    placeholder: "0.19",
  },
  expenseAccountId: {
    label: "A cosa serviva?",
    description: "Conto di costo su cui registrare questa riga",
    placeholder: "Scegli un conto di costo",
  },
  dimensionId: {
    label: "Centro di costo / commessa",
    description:
      "Centro di costo, commessa o reparto che sostiene questo costo nel conto economico per dimensione.",
    placeholder: "Nessuna attribuzione",
  },
  widget: {
    accounting: "Contabilizzazione",
    accountingHint:
      "Facoltativo. Compila solo se la riga va su un altro conto o appartiene a un centro di costo o a una commessa.",
    submit: "Aggiungi riga",
    searchProduct: "Cerca prodotto",
    searchPlaceholder: "Nome del prodotto o SKU...",
    searchButton: "Cerca",
    clearProduct: "Azzera",
    noProductResults: "Nessun prodotto trovato.",
    orManual: "Oppure inserisci i dati a mano",
    multiplier: "×",
    taxLabel: "imposta",
    linePreview: "Totale della riga (anteprima)",
    addAnotherLine: "Aggiungi un’altra riga",
    viewBill: "Apri fattura",
  },
};
