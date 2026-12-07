import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    warehouse: "magazzino",
    bins: "ubicazioni",
  },
  list: {
    title: "Ubicazioni di magazzino",
    titleShort: "Ubicazioni",
    description:
      "Consulta ubicazioni fisiche, zone, corsie e scaffali per ciascun magazzino.",
    success: "Ubicazioni di magazzino caricate",
    empty: "Nessuna ubicazione creata finora per questo ambito.",
    createAction: "Nuova ubicazione",
    back: "Indietro",
    allStatuses: "Tutti gli stati",
    activeOnly: "Solo attive",
    inactiveOnly: "Solo inattive",
    pickCompany:
      "Seleziona un'azienda per visualizzare le ubicazioni di magazzino.",
    totalLabel: "Totale ubicazioni",
    activeLabel: "Ubicazioni attive",
    zonesLabel: "Zone distinte",
    statusActive: "Attiva",
    statusInactive: "Inattiva",
  },
  create: {
    title: "Crea ubicazione di magazzino",
    titleShort: "Nuova ubicazione",
    description:
      "Definisci un codice ubicazione con coordinate opzionali di zona, corsia e scaffale.",
    success: "Ubicazione creata",
    createdNotice:
      "L'ubicazione {{code}} è ora pronta nel magazzino {{warehouseName}}.",
    submitAction: "Crea ubicazione",
    sectionTitle: "Posizione ubicazione",
    backToList: "Tutte le ubicazioni",
    createAnother: "Crea un'altra",
  },
  fields: {
    id: "ID ubicazione",
    companyId: "Azienda",
    warehouseId: "Magazzino",
    warehouseName: "Magazzino",
    warehouseCode: "Codice magazzino",
    code: "Codice ubicazione",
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
