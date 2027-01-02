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
  category: "Preventivi",
  tags: { payment: "pagamento", estimate: "preventivo", lines: "righe" },
  post: {
    title: "Aggiungi riga al preventivo",
    titleShort: "Aggiungi riga",
    description: "Aggiungi un prodotto o un servizio al preventivo.",
    form: {
      title: "Aggiungi riga al preventivo",
      description: "Aggiungi un prodotto o un servizio al preventivo.",
    },
    response: {
      success: "Operazione riuscita",
      message: "Messaggio di stato",
      line: {
        currency: "Valuta",
        title: "Riga",
        subtitle: "Dati della riga",
        id: "ID della riga",
        estimateId: "ID del preventivo",
        lineDescription: "Descrizione",
        productId: "ID del prodotto",
        quantity: "Quantità",
        unitPrice: "Prezzo unitario",
        taxRate: "Aliquota IVA",
        taxAmount: "Importo IVA",
        lineTotal: "Totale",
        sortOrder: "Posizione",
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
        description: "Controlla i dati della riga.",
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
        description: "Puoi aggiungere righe solo a un preventivo in bozza.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Riga aggiunta",
      description: "Riga aggiunta al preventivo.",
    },
  },
  estimateId: {
    label: "ID del preventivo",
    description: "Preventivo a cui vuoi aggiungere la riga.",
    placeholder: "UUID del preventivo",
  },
  description: {
    label: "Descrizione",
    description: "Descrizione del prodotto o del servizio",
    placeholder: "Per esempio, 10 ore di sviluppo web",
  },
  productId: {
    label: "ID del prodotto",
    description: "Riferimento del prodotto opzionale",
    placeholder: "UUID del prodotto",
  },
  quantity: {
    label: "Quantità",
    description: "Numero di unità",
    placeholder: "1",
  },
  unitPrice: {
    label: "Prezzo unitario",
    description:
      "Prezzo netto unitario. Dopo aver scelto un prodotto, lascia il campo vuoto per applicare il listino del cliente.",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Aliquota IVA",
    description:
      "Aliquota IVA in formato decimale (per esempio, 0,23 per il 23%).",
    placeholder: "0.23",
  },
  widget: {
    searchProduct: "Cerca prodotto",
    searchPlaceholder: "Nome del prodotto o SKU...",
    searchButton: "Cerca",
    clearProduct: "Azzera",
    noProductResults: "Nessun prodotto trovato.",
    orManual: "Oppure inserisci i dati a mano",
    multiplier: "×",
    taxLabel: "IVA",
    linePreview: "Totale riga",
    addAnotherLine: "Aggiungi un'altra riga",
    viewEstimate: "Torna al preventivo",
    submit: "Aggiungi riga",
  },
};
