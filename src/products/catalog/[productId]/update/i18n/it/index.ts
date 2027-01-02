import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Servizio",
      physical: "Merce",
      digital: "Digitale",
    },
  },
  tags: {
    products: "Prodotti",
    catalog: "Catalogo",
    update: "Aggiornamento",
  },
  patch: {
    title: "Modifica prodotto",
    titleShort: "Modifica prodotto",
    description: "Modifica i dati di un prodotto già presente in catalogo.",
    purchasePrice: {
      title: "Prezzo di acquisto",
      label: "Prezzo di acquisto per unità",
      description:
        "Inserisci quanto paghi per unità prima delle imposte. La classifica lo usa per stimare i costi di acquisto mancanti.",
      invalid:
        "Inserisci un prezzo di acquisto valido, pari o superiore a zero.",
      currencyChanged:
        "La valuta del prodotto è cambiata. Riapri il rapporto e inserisci di nuovo il prezzo.",
      save: "Salva il prezzo di acquisto",
      saved: "Prezzo di acquisto salvato",
      next: "Controlla la nuova classifica. Se serve, completa i prezzi di acquisto degli altri prodotti.",
      back: "Vedi la classifica",
    },
    productId: {
      label: "Prodotto ID",
      description: "La ID del prodotto per aggiornare",
    },
    name: {
      label: "Nome del prodotto",
      description: "Nome aggiornato per il prodotto",
      placeholder: "Pacchetto Web Design",
    },
    productDescription: {
      label: "Designazione",
      description: "Descrizione del prodotto aggiornata",
      placeholder: "Progettazione completa del sito web con fino a 5 pagine",
    },
    sku: {
      label: "Codice articolo",
      description: "Il tuo codice per questo prodotto",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "Il numero del codice a barre dell’articolo (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Tipo di prodotto",
      description: "Tipo di prodotto aggiornato",
      placeholder: "Selezionare il tipo",
    },
    unit: {
      label: "Unità",
      description: "A cosa si riferisce il prezzo: ora, pezzo, licenza",
      placeholder: "ora",
    },
    basePrice: {
      label: "Prezzo netto",
      description: "IVA esclusa, per unità",
      placeholder: "150.00",
    },
    currency: {
      label: "Valuta",
      description: "Codice ISO a tre lettere della valuta",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "IVA",
      description:
        "Usata su nuovi preventivi e fatture. In decimale: 0,19 per il 19%",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Categoria",
      description: "Raggruppa i tuoi prodotti negli elenchi",
    },
    imageUrl: {
      label: "Immagine URL",
      description: "Nuovo URL dell’immagine del prodotto",
      placeholder: "https://example.com/product.jpg",
    },
    isActive: {
      label: "Attivo",
      description: "Se il prodotto è disponibile nel catalogo",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla i campi e riprova",
      },
      unauthorized: {
        title: "Accedi",
        description: "Accedi per aggiornare un prodotto",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di aggiornare questo prodotto",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      server: {
        title: "Errore del server",
        description: "Qualcosa è andato storto alla nostra fine. riprovare",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova",
      },
      notFound: {
        title: "Non trovato",
        description: "Prodotto non trovato",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Le modifiche sono salvate.",
      description: "I dettagli del prodotto sono stati salvati.",
    },
    response: {
      id: "Prodotto ID",
      name: "Nome del prodotto",
    },
    widget: {
      save: "Salva modifiche",
      catalogCompany: "Azienda del catalogo",
      billingCadence: "Frequenza di fatturazione",
      oneTime: "Acquisto singolo",
      personalCatalog: "Catalogo personale",
      companyUnavailable: "Nome dell’azienda non disponibile",
      couldNotLoad: "Impossibile caricare il prodotto.",
      retry: "Riprova",
      backToList: "Torna ai prodotti",
      back: "Indietro",
    },
  },
};
