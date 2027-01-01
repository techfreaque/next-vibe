import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Austria (AT)",
      DE: "Germania (DE)",
      XX: "Piano generico (aliquote da configurare)",
      SK: "Slovacchia (SK)",
    },
  },
  tags: {
    companies: "aziende",
    onboard: "avvio azienda",
    setup: "configurazione",
  },
  post: {
    title: "Configura la contabilità",
    titleShort: "Configura la contabilità",
    description:
      "Installa il piano dei conti e prepara i conti di cassa e banca per le registrazioni.",
    companyId: { label: "Azienda", description: "Azienda" },
    chart: "Piano dei conti",
    country: {
      genericPreview:
        "Aggiunge un piano generico. Configura le aliquote prima di emettere fatture.",
      regionalPreview:
        "Usa il piano dei conti e le aliquote IVA del paese scelto.",
      label: "Modello del piano dei conti",
      description:
        "Scegli il modello austriaco o tedesco se l’azienda ha sede in uno di questi paesi. Per gli altri paesi, scegli il piano generico.",
      placeholder: "Scegli un modello",
    },
    period: {
      title: "Primo periodo contabile",
      open: "Apri questo periodo durante la configurazione",
      description:
        "Il mese in corso è già selezionato. Cambia le date per aprire un periodo diverso o l'intero esercizio.",
      name: "Nome del periodo",
      start: "Data di inizio",
      end: "Data di fine",
      proposal: "Periodo proposto {{name}}, dal {{start}} al {{end}}",
      kept: "Il calendario contabile esistente viene mantenuto.",
      invalid:
        "Inserisci il nome del periodo e una data di fine uguale o successiva a quella di inizio.",
      opened: "Puoi inserire registrazioni contabili nel periodo {{name}}.",
      view: "Vedi periodi contabili",
      viewHint: "Controlla il calendario contabile.",
      createHint:
        "Scegli le date prima di inserire la prima registrazione contabile.",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla tutti i campi",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per configurare la contabilità dell'azienda.",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Ruolo di amministrazione richiesto",
      },
      conflict: {
        title: "Il piano dei conti esistente usa il modello di un altro paese",
        description:
          "Controlla il piano dei conti esistente prima di cambiare modello.",
      },
      profileMismatch:
        "Scegli il modello che corrisponde al paese del profilo aziendale.",
      server: {
        title: "Errore del server",
        description: "Impossibile completare la configurazione iniziale.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione",
      },
      notFound: {
        title: "Società non trovata",
        description: "Questa azienda non esiste.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Configurazione contabile completata",
      description:
        "Il piano dei conti è pronto. Puoi aprire un periodo e iniziare a creare documenti.",
    },
    widget: {
      books: "Configurazione contabile",
      setupCounts: "Conti pronti {{accounts}} · Aliquote aggiunte {{rates}}",
      invoiceHint:
        "Prepara una bozza per questa azienda e controllala prima di emetterla.",
      submit: "Configura la contabilità",
      company: "Azienda: {{name}}",
      back: "Indietro",
      cashAndBankReady:
        "I conti di cassa e banca sono pronti per le registrazioni contabili.",
      nextHint:
        "Apri un periodo contabile prima di inserire una registrazione contabile.",
      period: "Crea un periodo",
      invoice: "Crea una bozza di fattura",
    },
    response: {
      accountsCreated: "Conti aggiunti",
      accountsSkipped: "Conti già presenti",
      taxRatesCreated: "Aliquote aggiunte",
      cashAccountId: "ID del conto cassa",
      bankAccountId: "ID del conto bancario",
      success: "Operazione riuscita",
    },
  },
};
