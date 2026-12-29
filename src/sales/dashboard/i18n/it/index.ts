import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vendite",
  tags: {
    sales: "vendite",
    dashboard: "cruscotto",
  },
  get: {
    title: "Le tue vendite in breve",
    titleShort: "Panoramica",
    description:
      "Preventivi aperti, ordini da spedire e da fatturare e quanto ha venduto questo mese.",
    companyId: {
      label: "Azienda",
      description: "L'azienda di cui vuole vedere le vendite.",
    },
    period: "Periodo",
    noCompany:
      "Non fa ancora parte di nessuna azienda. Ne crei una o chieda un invito.",
    actions: {
      newQuote: "Nuovo preventivo",
      newOrder: "Nuovo ordine",
    },
    links: {
      sales: "Tutte le vendite",
      orders: "Tutti gli ordini",
      quotes: "Tutti i preventivi",
      invoices: "Fatture",
    },
    errors: {
      validation: {
        title: "Controlli i dati",
        description: "L'ID dell'azienda non è valido.",
      },
      unauthorized: {
        title: "Acceda prima",
        description: "Acceda per vedere le sue vendite.",
      },
      forbidden: {
        title: "Nessun accesso a questa azienda",
        description: "Non è membro di questa azienda.",
      },
      conflict: {
        title: "I dati sono cambiati",
        description:
          "Qualcosa è cambiato durante il caricamento. Ricarichi la panoramica.",
      },
      server: {
        title: "Vendite non caricate",
        description:
          "Il server non è riuscito a caricare la panoramica. Riprovi.",
      },
      unknown: {
        title: "Qualcosa è andato storto",
        description: "Non è stato possibile caricare la panoramica. Riprovi.",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlli la connessione a internet e riprovi.",
      },
      notFound: {
        title: "Azienda non trovata",
        description: "Questa azienda non esiste o è stata rimossa.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvi o scarti prima le modifiche.",
      },
    },
    success: {
      title: "Panoramica vendite caricata",
      description: "I suoi preventivi e ordini attuali.",
    },
  },
};
