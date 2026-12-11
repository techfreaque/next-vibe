import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      "Ogni vendita e ogni rimborso in un'unica lista: pagamenti sul sito, fatture e cassa, con la data dell'incasso.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "L'azienda di cui vuole vedere le vendite.",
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
        title: "Controlli i dati",
        description: "Un valore del filtro non è valido.",
      },
      unauthorized: {
        title: "Prima acceda",
        description: "Acceda per vedere le sue vendite.",
      },
      forbidden: {
        title: "Nessun accesso a questa azienda",
        description: "Non è membro di questa azienda.",
      },
      conflict: {
        title: "Dati cambiati",
        description:
          "Qualcosa è cambiato durante il caricamento. Ricarichi la lista.",
      },
      server: {
        title: "Vendite non caricate",
        description: "Il server non ha caricato le vendite. Riprovi.",
      },
      unknown: {
        title: "Qualcosa è andato storto",
        description: "Non è stato possibile caricare le vendite. Riprovi.",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlli la connessione internet e riprovi.",
      },
      notFound: {
        title: "Azienda non trovata",
        description: "Questa azienda non esiste o è stata rimossa.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvi o annulli prima le modifiche.",
      },
    },
    success: {
      title: "Vendite caricate",
      description: "Tutte le vendite e i rimborsi del periodo.",
    },
  },
};
