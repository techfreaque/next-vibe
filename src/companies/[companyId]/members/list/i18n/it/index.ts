import { translations as companyTranslations } from "@/companies/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Aziende",
    members: "Membri",
    list: "Elenco",
  },
  record: {
    title: "Membro del team",
    description: "Consulta il ruolo e gli accessi di questo membro.",
    notFound: "Membro non trovato",
  },
  get: {
    search: "Nome o parte dell’indirizzo email",
    title: "Accessi all’azienda",
    titleShort: "Accessi all’azienda",
    description: "Elenca tutti i membri di questa società",
    companyId: {
      label: "ID azienda",
      description: "Azienda di cui vuoi consultare i membri.",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "L'ID dell'azienda non è valido.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per visualizzare i membri dell'azienda",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non fai parte di questa azienda.",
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
        title: "Società non trovata",
        description: "Questa azienda non esiste.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Membri caricati",
      description: "Ora puoi consultare l'elenco dei membri.",
    },
    response: {
      id: "ID membro",
      userId: "ID utente",
      email: "Email",
      name: "Nome",
      role: "Ruolo",
      isActive: "Attivo",
      joinedAt: "Data di ingresso",
    },
    widget: {
      title: "Accessi all’azienda",
      invite: "Concedi l’accesso",
      updateRole: "Cambia l’accesso",
      remove: "Revoca l’accesso",
      active: "Attivo",
      inactive: "Inattivo",
      empty: {
        title: "Nessun membro del team",
        hint: "Invita i colleghi a collaborare alla contabilità e alle operazioni di questa azienda.",
      },
    },
  },
  personAccess: {
    title: "Permessi",
    books: "Consultare i registri",
    booksHint: "Può consultare le entrate e le spese dell’azienda.",
    otherAreas: "Altre aree aziendali",
    noAccess: "Nessun accesso",
    grant: "Concedi l’accesso",
    revoke: "Revoca l’accesso",
    granted: "{{email}} ora può consultare i registri.",
    revoked: "{{email}} non ha più accesso ai registri.",
    failed:
      "Non è stato possibile confermare la modifica per {{email}}. Verifica l’accesso e riprova.",
    check: "Verifica l’accesso",
    team: "Apri l’elenco del team",
    more: "Gestisci tutti gli accessi",
    loading: "Caricamento degli accessi…",
    loadFailed: "Impossibile caricare gli accessi.",
    retry: "Riprova",
  },
};
