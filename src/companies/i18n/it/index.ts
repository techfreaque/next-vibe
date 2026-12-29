import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Aziende",
  tags: {
    companies: "Aziende",
    create: "Creare",
    list: "Elenco",
    get: "Consulta",
    update: "Aggiornamento",
    members: "Membri",
    invite: "Invito",
    management: "Gestione",
  },
  endpointCategories: {
    companies: "Aziende",
    companyManagement: "Gestione aziendale",
    companyMembers: "Membri dell'azienda",
  },
  enums: {
    companyType: {
      b2b: "Vendita alle imprese",
      b2c: "Vendita ai privati",
      individual: "Persona fisica",
    },
    companyMemberRole: {
      owner: "Proprietario",
      admin: "Amministratore",
      member: "Membro",
      accountant: "Contabile",
      viewer: "Sola lettura",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di eseguire questa azione",
      },
      notFound: {
        title: "Società non trovata",
        description: "Questa azienda non esiste.",
      },
      server: {
        title: "Errore del server",
        description: "Qualcosa è andato storto. Riprova.",
      },
      patchNotFound: {
        title: "Società non trovata",
        description: "Impossibile trovare l'azienda da modificare.",
      },
      patchServer: {
        title: "Errore del server",
        description: "Impossibile salvare i dati dell'azienda.",
      },
    },
  },

  // update-role endpoint translations
  updateRole: {
    patch: {
      title: "Cambia il ruolo di un membro",
      titleShort: "Cambia ruolo",
      description:
        "Cambia il ruolo di un membro. Solo il proprietario dell'azienda può farlo.",
      companyId: { label: "ID azienda", description: "Azienda" },
      memberId: {
        label: "ID membro",
        description: "Membro di cui vuoi cambiare il ruolo.",
      },
      role: {
        label: "Nuovo ruolo",
        description: "Ruolo da assegnare al membro.",
        placeholder: "Scegli un ruolo",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i dati del modulo.",
        },
        unauthorized: {
          title: "Accesso richiesto",
          description: "Accedi per aggiornare i ruoli dei membri",
        },
        forbidden: {
          title: "Solo proprietario",
          description:
            "Solo il proprietario dell'azienda può cambiare i ruoli dei membri",
        },
        conflict: { title: "Conflitto", description: "Conflitto tra i dati." },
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
          title: "Membro non trovato",
          description: "Questo membro non esiste nella società",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Ruolo aggiornato",
        description: "Il ruolo del membro è stato aggiornato.",
      },
      response: {
        memberId: "ID membro",
        role: "Nuovo ruolo",
      },
      widget: {
        back: "Torna all'elenco dei membri",
        successLabel: "Ruolo aggiornato",
        title: "Cambia ruolo",
      },
    },
  },

  // remove endpoint translations
  removeMember: {
    post: {
      title: "Rimuovi membro",
      titleShort: "Rimuovi membro",
      description:
        "Revoca l'accesso a un membro dell'azienda. L'azienda deve avere almeno un proprietario.",
      companyId: { label: "ID azienda", description: "Azienda" },
      memberId: {
        label: "ID membro",
        description: "Membro a cui vuoi revocare l'accesso.",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i dati del modulo.",
        },
        unauthorized: {
          title: "Accesso richiesto",
          description: "Accedi per rimuovere i membri",
        },
        forbidden: {
          title: "Accesso negato",
          description:
            "Solo proprietari e amministratori possono rimuovere i membri. L'azienda deve avere almeno un proprietario.",
        },
        conflict: {
          title: "Ultimo proprietario",
          description:
            "Non è possibile rimuovere l'ultimo proprietario dell'azienda",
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
          title: "Membro non trovato",
          description: "Questo membro non esiste nella società",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Membro rimosso",
        description: "Il membro non ha più accesso all'azienda.",
      },
      response: {
        removedMemberId: "ID del membro rimosso",
      },
      widget: {
        back: "Torna all'elenco dei membri",
        successLabel: "Membro rimosso",
        confirmTitle: "Rimuovere questo membro?",
        confirmDescription:
          "Questa persona perderà subito l'accesso all'azienda. L'operazione non può essere annullata.",
        confirmButton: "Sì, revoca l'accesso",
        cancelButton: "Annulla",
      },
    },
  },
};
