import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "Vendite per valuta",
  },
  category: "Vendite",
  tags: {
    sales: "vendite",
    register: "registro vendite",
  },
  enums: {
    channel: {
      website: "Sito web",
      pos: "Cassa",
      invoice: "Fattura",
    },
    kind: {
      sale: "Vendita",
      refund: "Rimborso",
    },
  },
  list: {
    title: "Tutte le vendite",
    titleShort: "Tutte le vendite",
    description:
      "Consulta tutte le vendite e tutti i rimborsi in un unico elenco. I pagamenti sul sito, tramite fattura e alla cassa riportano la data dell'incasso.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "Scegli l'azienda di cui vuoi vedere le vendite.",
      },
      search: {
        label: "Cerca",
        description: "Numero o nome del cliente.",
        placeholder: "Numero o cliente",
      },
      channel: {
        label: "Canale",
        description: "Dove è avvenuta la vendita.",
        placeholder: "Tutti i canali",
      },
      kind: {
        label: "Tipo",
        description: "Vendite o rimborsi.",
        placeholder: "Vendite e rimborsi",
      },
      from: { label: "Dal", description: "Primo giorno (data fattura)." },
      to: { label: "Al", description: "Ultimo giorno (data fattura)." },
      page: { label: "Pagina", description: "Numero di pagina." },
      pageSize: { label: "Per pagina", description: "Righe per pagina." },
    },
    response: {
      total: "Numero di vendite",
      currentPage: "Pagina",
      pageSizeApplied: "Per pagina",
      pageCount: "Pagine",
      selectedCompanyId: "Azienda",
      sales: "Vendite",
      id: "ID",
      source: "Documento",
      day: "Data",
      number: "Numero",
      customerName: "Cliente",
      channel: "Canale",
      provider: "Fornitore di pagamento",
      kind: "Tipo",
      currency: "Valuta",
      amount: "Importo",
      pageTotals: "Totali di questa pagina",
      totals: "Totali per valuta",
    },
    widget: {
      loading: "Caricamento vendite...",
      empty: "Nessuna vendita in questo periodo.",
      emptyHint:
        "Pagamenti sul sito, fatture e vendite in cassa compaiono qui il giorno del pagamento.",
      noMatch: "Nessuna vendita corrisponde ai filtri.",
      count: "{{shown}} di {{total}} vendite",
      previous: "Indietro",
      next: "Avanti",
      pageOf: "Pagina {{page}} di {{pages}}",
      noCustomer: "Senza cliente",
      presetThisYear: "Quest'anno",
      presetRefunds: "Rimborsi",
      presetWebsite: "Sito web",
      all: "Tutto",
    },
    errors: {
      validation: {
        title: "Controlla i dati",
        description: "Un valore del filtro non è valido.",
      },
      unauthorized: {
        title: "Accedi prima",
        description: "Accedi per vedere le tue vendite.",
      },
      forbidden: {
        title: "Nessun accesso a questa azienda",
        description: "Non fai parte di questa azienda.",
      },
      conflict: {
        title: "Dati cambiati",
        description:
          "I dati sono cambiati durante il caricamento. Ricarica l'elenco.",
      },
      server: {
        title: "Vendite non caricate",
        description: "Il server non è riuscito a caricare le vendite. Riprova.",
      },
      unknown: {
        title: "Qualcosa è andato storto",
        description: "Non siamo riusciti a caricare le vendite. Riprova.",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlla la connessione a internet e riprova.",
      },
      notFound: {
        title: "Azienda non trovata",
        description: "Questa azienda non esiste o è stata rimossa.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o scarta le tue modifiche.",
      },
    },
    success: {
      title: "Vendite caricate",
      description: "Tutte le vendite e i rimborsi del periodo.",
    },
  },
};
