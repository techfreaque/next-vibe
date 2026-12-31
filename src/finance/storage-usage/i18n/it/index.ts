import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Spazio previsto tra 12 mesi",
    storageProjectedCost: "Costo mensile dello spazio tra 12 mesi",
    storageCostNow: "Costo mensile dello spazio oggi",
    storageQuota: "Limite di spazio",
  },
  title: "Spazio occupato e costi",
  titleShort: "Spazio",
  description:
    "Controlla i file conservati dall’azienda e stimane il costo di archiviazione.",
  submit: "Aggiorna il rapporto",
  success: "Spazio calcolato",
  noPrice: "Costo non disponibile senza tariffa",
  noFiles: "Nessun file archiviato.",
  duplicateNote:
    "Copie aggiuntive negli allegati attivi: {{count}} ({{size}}). Gli allegati rimossi occupano spazio fino all’eliminazione definitiva.",
  unknown: "Sconosciuto",
  loading: "Caricamento del rapporto…",
  estimates: "Stime di costo e capacità",
  scope:
    "Tutte e tre le categorie concorrono al totale. Il rapporto somma le dimensioni dei file senza contare backup e spazio aggiuntivo del database.",
  growthScope:
    "L’ultimo mese è incompleto. Il conteggio include solo i file ancora presenti al momento della rilevazione.",
  usage: "{{size}} · File: {{count}}",
  growthRow: "Aggiunti: {{added}} ({{count}} file) · Conservati: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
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
    snapshotAt: "Rilevato il",
    currencyPlaceholder: "Valuta dell'azienda",
    moreOptions: "Tariffa e limite di archiviazione",
    companyId: "Azienda",
    pricePerGbMonth: "Prezzo per GiB al mese",
    pricePerGbMonthHelp:
      "Inserisci la tariffa per stimare il costo mensile dei file nel rapporto.",
    priceCurrency: "Valuta del prezzo",
    priceCurrencyHelp: "Vuoto: valuta aziendale.",
    quotaMb: "Limite di spazio (MiB)",
    quotaMbHelp:
      "Facoltativo. Avvisa dall'80 % e indica quando il limite viene raggiunto.",
    reportCompanyName: "Azienda",
    totalBytes: "Totale archiviato",
    totalFiles: "File",
    stores: "Stato dell’archivio",
    store: "Tipo",
    files: "File",
    size: "Dimensione",
    duplicateBytes: "Copie doppie",
    duplicateFiles: "File doppi",
    growth: "Aggiunte mensili tra i file conservati",
    month: "Mese",
    addedFiles: "Nuovi file",
    addedBytes: "Aggiunto",
    cumulativeBytes: "Conservati fino al mese",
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
