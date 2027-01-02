import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Servizio",
      physical: "Merce",
      digital: "Digitale",
    },
  },
  variants: {
    title: "Taglie e prezzi",
    add: "Aggiungi taglie",
    name: "Taglia",
    price: "Prezzo al pezzo",
    addMore: "Aggiungi un’altra taglia",
    remove: "Rimuovi taglia",
    single: "Usa un solo prezzo",
    nameError: "Assegna un nome diverso a ogni taglia.",
    priceError: "Inserisci un prezzo maggiore o uguale a zero.",
    saved:
      "Hai salvato {{count}} taglie, ciascuna con il proprio prezzo di vendita. Ora puoi indicare le scorte di ogni taglia.",
  },
  tags: {
    products: "Prodotti",
    catalog: "Catalogo",
    create: "Creare",
  },
  opening: {
    piece: "pezzo",
    quantity: "Giacenza iniziale",
    warehouse: "Magazzino per la giacenza iniziale",
    more: "Altri dati",
    saved: "{{quantity}} in magazzino. Il prodotto è stato salvato.",
    viewStock: "Vedi giacenze",
    warehouseError:
      "Per la giacenza iniziale serve un magazzino attivo della tua azienda.",
    quantityError:
      "Inserisci una quantità da 0 in su, con al massimo quattro decimali.",
    priceHint: "Al pezzo, imposte escluse",
    nameExample: "es. Tazza in ceramica",
  },
  post: {
    title: "Nuovo prodotto",
    titleShort: "Nuovo prodotto",
    description: "Aggiungi un prodotto o un servizio al tuo catalogo.",
    name: {
      label: "Nome del prodotto",
      description: "Nome del prodotto o del servizio",
      placeholder: "Pacchetto Web Design",
    },
    productDescription: {
      label: "Designazione",
      description:
        "Breve descrizione di ciò che il prodotto o il servizio include",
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
      description:
        "Che si tratti di un servizio, un bene fisico o un elemento digitale",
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
      description: "3 lettere ISO codice valutario",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "IVA",
      description:
        "Usata su nuovi preventivi e fatture. In decimale: 0,19 per il 19%",
      placeholder: "0.19",
    },
    companyId: {
      label: "Società",
      description: "Associare questo prodotto con un'azienda",
    },
    categoryId: {
      label: "Categoria",
      description: "Raggruppa i tuoi prodotti negli elenchi",
    },
    imageUrl: {
      label: "Immagine URL",
      description: "URL a un'immagine di prodotto",
      placeholder: "https://example.com/product.jpg",
    },
    isSubscription: {
      label: "Prodotto di abbonamento",
      description: "Addebita il prezzo ai clienti a intervalli regolari",
    },
    billingInterval: {
      label: "Intervallo di fatturazione",
      description: "Quanto spesso i clienti sono a carico",
      placeholder: "Selezionare l'intervallo",
      monthly: "Mensile",
      yearly: "Annuale",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla i campi del modulo e riprova",
      },
      unauthorized: {
        title: "Accedi",
        description: "Accedi per creare un prodotto",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di creare questo prodotto",
      },
      conflict: {
        title: "Gia'.",
        description: "Un prodotto con questo SKU esiste già",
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
        description: "Risorsa non trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Prodotto creato",
      description: "Il tuo prodotto è ora nel catalogo.",
    },
    response: {
      id: "Prodotto ID",
      name: "Nome del prodotto",
    },
    widget: {
      save: "Salva prodotto",
      otherRate: "Altra aliquota",
      viewProduct: "Visualizza prodotto",
      backToList: "Torna ai prodotti",
      back: "Indietro",
    },
  },
};
