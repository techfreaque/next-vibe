import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Inventario",
    dashboard: "cruscotto",
  },
  get: {
    title: "Panoramica del magazzino",
    titleShort: "Panoramica",
    description:
      "Che cosa è disponibile, che cosa sta finendo e quali trasferimenti sono in viaggio.",
    companyId: {
      label: "Azienda",
      description: "La società per mostrare i dati del cruscotto per",
    },
    period: "Periodo",
    noCompany:
      "Non fa ancora parte di nessuna azienda. Ne crei una o chieda un invito.",
    noWarehouses: {
      title: "Nessun magazzino",
      message:
        "Crea un magazzino per registrare arrivi e trasferimenti di merce.",
    },
    actions: {
      createProduct: "Aggiungi prodotto",
      reorder: "Riordina",
      newTransfer: "Nuovo trasferimento",
      receiveStock: "Ricevi merce",
      createWarehouse: "Crea magazzino",
    },
    links: {
      stock: "Livelli delle scorte",
      transfers: "Trasferimenti",
      warehouses: "Magazzini",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Errore di connessione di rete",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Deve essere un membro di questa azienda",
      },
      notFound: {
        title: "Non trovato",
        description: "Società non trovata",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Dati di Dashboard caricato",
    },
  },
};
