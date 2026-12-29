import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Prodotti",
    category: "Categoria",
    create: "Creare",
  },
  patch: {
    title: "Modifica categoria",
    description:
      "Rinominala, spostala sotto un'altra, cambia l'ordine o nascondila.",
    isActiveLabel: "In uso",
    isActiveHint:
      "Le categorie nascoste non si possono più scegliere. I prodotti mantengono la loro.",
    saved: "Categoria salvata",
    save: "Salva",
    productCount: "Prodotti",
    edit: "Modifica",
    hiddenState: "Nascosta",
    showProducts: "Mostra prodotti",
    loop: "Una categoria non può stare sotto se stessa.",
  },
  post: {
    title: "Crea categoria",
    titleShort: "Crea categoria",
    description:
      "Aggiungi una categoria per organizzare i tuoi prodotti di catalogo.",
    name: {
      label: "Nome della categoria",
      placeholder: "Servizi di progettazione",
    },
    companyId: {
      label: "Società",
      description: "Associa questa categoria a un'azienda",
    },
    parentId: {
      label: "Categoria principale",
      description: "Categoria madre opzionale per l'organizzazione gerarchica",
    },
    sortOrder: {
      label: "Ordine",
      description:
        "Ordine di visualizzazione: i numeri più bassi appaiono prima",
      placeholder: "0",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla i campi del modulo e riprova",
      },
      unauthorized: {
        title: "Non firmata",
        description: "Accedi per creare una categoria",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di creare questa categoria",
      },
      conflict: {
        title: "Gia'.",
        description: "Una categoria con questo nome esiste già",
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
        description: "Controllare la connessione e riprovare",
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
      title: "Categoria Creato",
      description: "La vostra categoria di prodotto è pronta.",
    },
    response: {
      id: "Categoria ID",
      name: "Nome della categoria",
    },
  },
};
