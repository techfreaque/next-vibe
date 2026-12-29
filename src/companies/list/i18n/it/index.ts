import { translations as companyTranslations } from "@/companies/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Proprietario",
      admin: "Amministratore",
      member: "Membro",
      accountant: "Contabile",
      viewer: "Sola lettura",
    },
  },
  tags: {
    companies: "Aziende",
    list: "Elenco",
  },
  get: {
    title: "Aziende",
    titleShort: "Elenco aziende",
    description:
      "Consulta le aziende di cui fai parte. Gli amministratori della piattaforma possono aprire l’elenco completo.",
    includeAll: {
      label: "Tutte le aziende",
      description:
        "Includi le aziende di cui non fai parte. Solo per gli amministratori della piattaforma.",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina (a partire da 1)",
    },
    pageSize: {
      label: "Per pagina",
      description: "Risultati per pagina (max 100)",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Richiesta non valida",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per visualizzare le tue aziende",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso negato",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflitto tra i dati.",
      },
      server: {
        title: "Errore del server",
        description: "Qualcosa è andato storto. Riprova.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova.",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessuna compagnia trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Aziende caricate",
      description: "Ora puoi consultare l'elenco delle aziende.",
    },
    widget: {
      noMembership: "Non fai parte dell'azienda",
      title: "Aziende",
      create: "Nuova azienda",
      previous: "Indietro",
      next: "Avanti",
      inactive: "Inattiva",
      searchPlaceholder: "Filtra aziende per nome, paese o valuta...",
      selectedWorkspace: "Attiva",
      empty: {
        title: "Nessuna azienda",
        hint: "Crea un'azienda per gestire la contabilità, la fatturazione e il tuo team.",
      },
    },
    response: {
      total: "Totale",
      id: "ID",
      name: "Nome",
      type: "Tipologia",
      role: "Il tuo ruolo",
      isActive: "Attiva",
      country: "Paese",
      currency: "Valuta",
    },
  },
};
