import { translations as companyTranslations } from "@/companies/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Proprietario",
      admin: "Amministratore",
      member: "Membro",
      accountant: "Contabilità",
      viewer: "Visualizzatore",
    },
  },
  tags: {
    companies: "Aziende",
    members: "Membri",
    invite: "Invito",
  },
  post: {
    title: "Invita un membro",
    titleShort: "Invita un membro",
    description: "Invita un utente registrato alla società via email",
    companyId: {
      label: "Società ID",
      description: "La società per invitare l'utente a",
    },
    email: {
      label: "Email utente",
      description: "Email dell'utente registrato per invitare",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Role",
      description: "Il ruolo da assegnare al nuovo membro",
      placeholder: "Selezionare il ruolo",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controllare l'email e riprovare",
      },
      unauthorized: {
        title: "Non firmata",
        description: "Iscriviti per invitare i membri",
      },
      forbidden: {
        title: "Accesso negato",
        description:
          "ruolo di amministratore o proprietario richiesto per invitare i membri",
      },
      conflict: {
        title: "Già un membro",
        description: "Questo utente è già un membro della società",
      },
      server: {
        title: "Errore del server",
        description: "Qualcosa è andato storto. riprovare",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controllare la connessione e riprovare",
      },
      notFound: {
        title: "Utente non trovato",
        description: "Nessun utente registrato trovato con questa email",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Invito elaborato",
      description:
        "Se l’email ha un account, quella persona ora è membro. Non ha ancora un account? Chiedile di registrarsi con quella email, poi invitala di nuovo.",
    },
    response: {
      email: "Email",
      role: "Role",
    },
    widget: {
      back: "Torna ai Membri",
      invited: "Invito elaborato",
      invitedHint:
        "Se {{email}} ha un account, quella persona ora è membro. Non ha ancora un account? Chiedile di registrarsi con questa email, poi invitala di nuovo.",
    },
  },
};
