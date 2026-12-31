import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
  },
  get: {
    title: "Cifre di cassa",
    titleShort: "Cifre",
    description: "Vendite, rimborsi e casse aperte, come cifre per i pannelli.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "La società per mostrare i dati del cruscotto per",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      grossSales: {
        label: "Vendite in cassa prima dei rimborsi",
      },
      netSales: {
        label: "Vendite in cassa dopo i rimborsi",
        description: "Vendite concluse meno i rimborsi dello stesso periodo",
      },
      refunds: {
        label: "Rimborsi in cassa",
      },
      openTills: {
        label: "Casse aperte",
      },
      tills: {
        label: "Casse",
      },
    },
    sales: {
      one: "1 vendita",
      many: "{{count}} vendite",
    },
    refunds: {
      one: "1 rimborso",
      many: "{{count}} rimborsi",
    },
    tillsActive: "{{active}} attive su {{total}}",
    columns: {
      till: "Cassa",
      location: "Posizione",
      currency: "Valuta",
      expectedCash: "Contanti che devono esserci in cassa",
      status: "Stato",
    },
    states: {
      selling: "In vendita",
      ready: "Pronta",
      inactive: "Inattiva",
    },
    actions: {
      openRegister: "Vendi",
      reviewShift: "Controlla i contanti",
      closeTill: "Conta i contanti",
      openTill: "Apri cassa",
    },
    links: {
      sales: "Vendite e scontrini",
      tills: "Gestisci casse",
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
        description: "Devi far parte di questa azienda",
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
