import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "Modifica i prezzi di un gruppo",
    category: "Gruppo di prodotti",
    percent: "Variazione del prezzo",
    hint: "Inserisci 5 per aumentare i prezzi del 5%. Usa il segno meno per abbassarli.",
    apply: "Modifica i prezzi di vendita",
    saved: "Prezzi di {{count}} prodotti modificati del {{change}}.",
    view: "Vedi i prodotti del gruppo",
    categoryError: "Scegli un gruppo con prodotti di questa azienda.",
    percentError:
      "Inserisci una percentuale maggiore di −100 e fino a 1000, diversa da zero.",
    scope:
      "Cambiano i prezzi di vendita del gruppo. I documenti precedenti conservano i loro prezzi e le regole dei listini continuano a valere.",
    preview: "Controlla i nuovi prezzi",
    before: "Prezzo attuale",
    after: "Nuovo prezzo",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "prodotti",
  },
  enums: {
    productType: {
      service: "Servizio",
      physical: "Prodotto fisico",
      digital: "Digitale",
    },
  },
  title: "Modifica i prodotti selezionati",
  titleShort: "Modifica prodotti",
  description:
    "Imposti un campo su più prodotti insieme: tipo, categoria, attivo, unità, valuta o aliquota IVA.",
  success: {
    title: "Prodotti aggiornati",
    description: "Per ogni prodotto selezionato vede se è cambiato.",
  },
  fields: {
    ids: "Prodotti",
    type: "Tipo",
    categoryId: "Categoria",
    isActive: "Attivo",
    isActiveHint:
      "I prodotti non attivi restano sui documenti passati ma non compaiono su quelli nuovi.",
    unit: "Unità",
    unitPlaceholder: "es. pezzo, ora, kg",
    currency: "Valuta",
    defaultTaxRate: "Aliquota IVA predefinita",
    defaultTaxRateHint: "Come frazione: 0,2 vuol dire 20 %.",
  },
  response: {
    updated: "Modificati",
    failed: "Non modificati",
    results: "Esito per prodotto",
  },
  errors: {
    noChange: "Scegli il campo da modificare.",
    validation: {
      title: "Controlla il valore",
      description: "Il valore manca o ha un formato errato.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Il server non risponde. Riprova.",
    },
    unauthorized: {
      title: "Accedi",
      description: "I prodotti appartengono a un account.",
    },
    forbidden: {
      title: "Non consentito",
      description:
        "Per modificare i prodotti dell'azienda servono i permessi di amministratore.",
    },
    notFound: {
      title: "Non trovato",
      description: "Alcuni prodotti non esistono.",
    },
    server: {
      title: "Errore del server",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Riprova o ricarica la pagina.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Nel frattempo è stata salvata un'altra modifica. Ricarica la pagina e riprova.",
    },
  },
};
