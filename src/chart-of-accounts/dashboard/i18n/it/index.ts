import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilità",
  },
  title: "Panoramica contabilità",
  get: {
    title: "Panoramica contabilità",
    titleShort: "Panoramica",
    description:
      "Consulta crediti, debiti, liquidità, utile e periodo contabile in corso.",
    companyId: {
      label: "Azienda",
      description: "Azienda di cui vuoi consultare la contabilità",
    },
    period: "Periodo",
    selectCompany: {
      title: "Seleziona un’azienda per visualizzarne i dati contabili.",
      message:
        "Seleziona un'azienda sopra per consultare saldi, periodo aperto e report.",
      action: "Gestisci aziende",
    },
    setup: {
      title: "Configura la contabilità",
      message:
        "Prepara i conti e le impostazioni fiscali dell’attività prima di registrare le operazioni.",
      askAdmin:
        "Chiedi a un amministratore dell’azienda di configurare la contabilità.",
      action: "Inizia la configurazione",
    },
    actions: {
      newExpense: "Annota una spesa",
      newEntry: "Nuova registrazione",
      createPeriod: "Crea periodo",
    },
    groups: {
      daily: "Operatività e controllo",
      reports: "Report finanziari",
      setup: "Configurazione ed export",
    },
    links: {
      bills: "Fatture fornitori",
      invoices: "Fatture clienti",
      bank: "Riconciliazione bancaria",
      journalEntries: "Scritture contabili",
      postingReview: "Controllo scritture",
      periods: "Periodi",
      supplierEvidence: "Documenti fornitori",
      profitLoss: "Conto economico",
      trialBalance: "Bilancio di verifica",
      balanceSheet: "Stato patrimoniale",
      receivablesAging: "Scadenziario clienti",
      payablesAging: "Scadenziario fornitori",
      vatReturn: "Bozza IVA",
      taxReport: "Riepilogo imposte",
      statutoryStatements: "Bilancio (bozza)",
      journalExport: "Esporta libro giornale",
      chartOfAccounts: "Piano dei conti",
      exchangeRates: "Tassi di cambio",
      companies: "Aziende",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "Controlla i dati inseriti",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Nessun accesso a questa azienda",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile caricare la panoramica contabile",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflitto tra i dati",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: {
        title: "Non trovato",
        description: "Società non trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Panoramica caricata",
      description: "Panoramica contabile recuperata",
    },
  },
};
