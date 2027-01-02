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
  roleHelp: {
    compare: "Confronta tutti i ruoli",
    owner: "Può fare tutto, cambia i ruoli e nomina altri proprietari.",
    admin:
      "Gestisce l’azienda con te: impostazioni, accessi e approvazioni, più tutto ciò che possono fare i ruoli seguenti.",
    accountant:
      "Tiene la contabilità: fatture, fatture dei fornitori, banca e registrazioni, più il lavoro quotidiano di un membro.",
    member:
      "Svolge il lavoro quotidiano: contatti, vendite, acquisti, magazzino e cassa. Può anche consultare la contabilità.",
    viewer:
      "Consulta contabilità, acquisti, magazzino e opportunità di vendita e apre il profilo aziendale. Non può modificare nulla.",
    booksViewer:
      "Consulta la contabilità e i prospetti come conto economico e stato patrimoniale. Non apre il profilo aziendale e non modifica nulla.",
  },
  enums: {
    companyType: {
      b2b: "Vendita alle imprese",
      b2c: "Vendita ai privati",
      individual: "Persona fisica",
    },
    companyMemberRole: {
      booksViewer: "Solo consultazione dei libri",
      owner: "Proprietario",
      admin: "Amministratore",
      member: "Membro",
      accountant: "Contabile",
      viewer: "Consultare contabilità e attività aziendali",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      noAccess: {
        title:
          "Non hai accesso a questa azienda, oppure il tuo ruolo non lo consente. Scegli una delle tue aziende dall'elenco delle aziende.",
      },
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
      titleShort: "Cambia l’accesso",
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
      title: "Revoca l’accesso",
      titleShort: "Revoca l’accesso",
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
        description:
          "Questa persona non ha più accesso all’azienda. Puoi controllare gli accessi nell’elenco del gruppo.",
      },
      response: {
        removedMemberId: "ID del membro rimosso",
      },
      widget: {
        currentAccess: "Accesso attuale",
        revokedHint:
          "{{person}} non ha più l’accesso «{{role}}» a questa azienda. Apri l’elenco del team per vedere chi ha ancora accesso.",
        back: "Torna all'elenco dei membri",
        successLabel: "Accesso revocato",
        confirmTitle: "Revoca l’accesso?",
        confirmDescription:
          "Confermando, la persona perde subito l’accesso all’azienda. Potrai concederglielo di nuovo in seguito.",
        confirmButton: "Revoca l’accesso",
        cancelButton: "Annulla",
      },
    },
  },
};
