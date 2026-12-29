import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    warehouse: "magazzino",
    bins: "ubicazioni",
  },
  list: {
    title: "Ubicazioni",
    titleShort: "Ubicazioni",
    description:
      "Scaffali e posti nei tuoi magazzini, così chiunque trova la merce.",
    success: "Ubicazioni caricate",
    empty: "Ancora nessuna ubicazione",
    back: "Indietro",
    createAction: "Nuova ubicazione",
    statusInactive: "Inattiva",
    emptyHint:
      "Dai a ogni scaffale un codice breve come A-01. Poi ci metti i lotti e li ritrovi.",
  },
  create: {
    title: "Nuova ubicazione",
    titleShort: "Nuova ubicazione",
    description:
      "Dai un codice breve a uno scaffale. Zona, corsia e scaffale aiutano a trovarlo.",
    success: "Ubicazione creata",
    createdNotice:
      "L'ubicazione {{code}} è ora pronta nel magazzino {{warehouseName}}.",
    submitAction: "Crea ubicazione",
    sectionTitle: "Dove si trova?",
    backToList: "Tutte le ubicazioni",
    createAnother: "Crea un'altra",
  },
  fields: {
    id: "ID ubicazione",
    companyId: "Azienda",
    warehouseId: "Magazzino",
    warehouseName: "Magazzino",
    warehouseCode: "Codice magazzino",
    code: "Codice",
    zone: "Zona",
    aisle: "Corsia",
    shelf: "Scaffale",
    isActive: "Attiva",
    createdAt: "Creato il",
    updatedAt: "Aggiornato il",
    bins: "Ubicazioni",
    total: "Totale",
    location: "Posizione",
    status: "Stato",
    search: "Cerca",
  },
  placeholders: {
    code: "es. A-01-S2",
    zone: "es. Cella frigorifera",
    aisle: "es. Corsia 01",
    shelf: "es. Scaffale 2B",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare le ubicazioni di magazzino.",
    },
    validation: {
      title: "Dati ubicazione non validi",
      description: "Controlla il magazzino selezionato e il codice ubicazione.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dell'autorizzazione per gestire le ubicazioni di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Il magazzino o l'ubicazione richiesta non esiste.",
    },
    conflict: {
      title: "Codice ubicazione duplicato",
      description:
        "Esiste già un'ubicazione con questo codice nel magazzino selezionato.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare le ubicazioni di magazzino ora.",
    },
    unknown: {
      title: "Errore imprevisto",
      description:
        "Si è verificato un errore imprevisto durante l'elaborazione delle ubicazioni.",
    },
    network: {
      title: "Errore di rete",
      description:
        "Connessione interrotta durante il caricamento delle ubicazioni.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate in questo modulo.",
    },
  },
};
