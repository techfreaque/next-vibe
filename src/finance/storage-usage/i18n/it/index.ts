import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Spazio occupato e costi",
  titleShort: "Spazio",
  description:
    "Quanto spazio occupano ricevute, documenti originali e allegati, quanto in fretta cresce e quanto costa al mese.",
  submit: "Mostra spazio",
  success: "Spazio calcolato",
  noPrice: "Inserisci un prezzo",
  noFiles: "Nessun file archiviato.",
  duplicateNote:
    "{{count}} allegati sono copie identiche di un altro file ({{size}}). Rimuovili dai relativi record per liberare spazio.",
  tags: {
    storage: "Archiviazione",
    costs: "Costi",
  },
  enums: {
    store: {
      originals: "Documenti contabili originali",
      attachments: "Allegati",
      deletedAttachments:
        "Allegati rimossi (conservati per la traccia di audit)",
    },
    quota: {
      noQuota: "Nessun limite impostato",
      ok: "Entro il limite",
      near: "Vicino al limite",
      over: "Oltre il limite",
    },
  },
  fields: {
    currencyPlaceholder: "Valuta dell'azienda",
    moreOptions: "Altre opzioni",
    companyId: "Azienda",
    pricePerGbMonth: "Prezzo per GB al mese",
    pricePerGbMonthHelp:
      "Quanto addebita il tuo fornitore di archiviazione, backup inclusi. Vuoto: solo dimensioni, nessun costo.",
    priceCurrency: "Valuta del prezzo",
    priceCurrencyHelp: "Vuoto: valuta aziendale.",
    quotaMb: "Limite di spazio (MB)",
    quotaMbHelp:
      "Facoltativo. Avvisa dall'80 % e indica quando il limite viene raggiunto.",
    reportCompanyName: "Azienda",
    totalBytes: "Totale archiviato",
    totalFiles: "File",
    stores: "Per tipo",
    store: "Tipo",
    files: "File",
    size: "Dimensione",
    duplicateBytes: "Copie doppie",
    duplicateFiles: "File doppi",
    growth: "Crescita mensile",
    month: "Mese",
    addedFiles: "Nuovi file",
    addedBytes: "Aggiunto",
    cumulativeBytes: "Totale a fine mese",
    averageMonthlyGrowthBytes: "Crescita media mensile (ultimi 6 mesi)",
    projectedBytes12Months: "Previsto tra 12 mesi",
    monthlyCost: "Costo mensile attuale",
    projectedMonthlyCost12Months: "Costo mensile tra 12 mesi",
    usedPercent: "Limite usato",
    quotaStatus: "Limite",
    monthsUntilFull: "Mesi al raggiungimento del limite",
    largestFiles: "File più grandi",
    filename: "File",
    storedAt: "Archiviato il",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni valori mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per vedere lo spazio occupato.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "L'azienda non esiste qui.",
    },
    server: {
      title: "Errore del server",
      description: "Il calcolo non è riuscito. Riprova più tardi.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati durante la lettura. Riprova.",
    },
  },
};
