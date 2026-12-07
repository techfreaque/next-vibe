import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Libro mastro",
  titleShort: "Libro mastro",
  description:
    "Ogni conto con saldo iniziale, ogni registrazione con il suo documento e il saldo finale.",
  tag: "Libro mastro",
  company: {
    label: "Azienda",
    description: "L'azienda di cui vuoi leggere la contabilità.",
    placeholder: "Scegli un'azienda",
  },
  currency: {
    label: "Valuta",
    description:
      "Lascia vuoto per la valuta aziendale. Con un codice vedi solo le registrazioni in quella valuta.",
  },
  dateFrom: {
    label: "Dal",
    description: "Primo giorno del periodo.",
  },
  dateTo: {
    label: "Al",
    description: "Ultimo giorno del periodo.",
  },
  accountCodeFrom: {
    label: "Dal conto",
    description: "Numero di conto più basso incluso.",
  },
  accountCodeTo: {
    label: "Al conto",
    description: "Numero di conto più alto incluso.",
  },
  accountType: {
    label: "Tipo di conto",
    description:
      "Mostra solo attività, passività, patrimonio netto, ricavi o costi.",
  },
  accountTypes: {
    ASSET: "Attività",
    LIABILITY: "Passività",
    EQUITY: "Patrimonio netto",
    REVENUE: "Ricavi",
    EXPENSE: "Costi",
  },
  page: {
    label: "Pagina",
  },
  pageSize: {
    label: "Conti per pagina",
    description:
      "Quanti conti mostra una pagina, ognuno con tutti i movimenti.",
  },
  columns: {
    code: "N. conto",
    account: "Conto",
    opening: "Saldo iniziale",
    debit: "Dare",
    credit: "Avere",
    closing: "Saldo finale",
    date: "Data",
    entry: "Registrazione",
    source: "Documento",
    partner: "Controparte",
    description: "Descrizione",
    balance: "Saldo",
  },
  totals: {
    accounts: "Conti",
    debits: "Totale dare",
    credits: "Totale avere",
    balanced: "Dare uguale avere",
  },
  widget: {
    back: "Indietro",
    selectCompany: "Scegli un'azienda per aprire il suo libro mastro.",
    loading: "Caricamento del libro mastro",
    empty: "Nessun movimento e nessun saldo in questo periodo.",
    noLines: "Nessun movimento nel periodo",
    openingRow: "Saldo iniziale",
    closingRow: "Saldo finale",
    periodTotal: "Movimenti del periodo",
    balanced: "Nel periodo dare e avere coincidono.",
    unbalanced: "Dare e avere differiscono di {{amount}}.",
    pageInfo: "Conti da {{from}} a {{to}} di {{total}}",
    previous: "Conti precedenti",
    next: "Conti successivi",
    openEntry: "Apri la registrazione {{entry}}",
    openSource: "Apri il documento",
    downloadCsv: "Scarica CSV",
    copyCsv: "Copia CSV",
    copiedCsv: "CSV copiato",
    copyFailed: "Copia non riuscita",
    mixedCurrency:
      "Ci sono registrazioni in più valute senza controvalore in valuta aziendale. Scegli una valuta.",
  },
  success: {
    title: "Libro mastro pronto",
    description: "Movimenti e saldi del periodo sono caricati.",
  },
  errors: {
    validation: {
      title: "Controlla i filtri",
      description: "Scegli un'azienda e un periodo valido.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per leggere il libro mastro.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai accesso alla contabilità di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Azienda o conto non trovati.",
    },
    server: {
      title: "Libro mastro non caricato",
      description: "Riprova a caricare il report.",
    },
    network: {
      title: "Connessione assente",
      description: "Controlla la connessione e riprova.",
    },
    conflict: {
      title: "Più valute",
      description:
        "Alcune registrazioni non hanno un controvalore in valuta aziendale. Scegli una valuta.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Riprova o contatta l'assistenza.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o scarta le modifiche prima di uscire.",
    },
  },
};
