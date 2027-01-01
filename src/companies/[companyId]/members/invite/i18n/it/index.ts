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
    invite: "Invito",
  },
  post: {
    title: "Concedi l’accesso",
    titleShort: "Concedi l’accesso",
    description:
      "Usa l'e-mail con cui la persona accede. Non ha ancora un account? Dopo l'invio ricevi il link di registrazione da passarle. Non inviamo nessuna e-mail.",
    companyId: {
      label: "ID azienda",
      description: "Azienda a cui vuoi invitare la persona.",
    },
    email: {
      required: "Inserisci l'e-mail della persona, come name@example.com.",
      label: "Email utente",
      description: "Indirizzo e-mail dell'account da invitare.",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Ruolo",
      description: "Il ruolo da assegnare al nuovo membro",
      placeholder: "Scegli un ruolo",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla l'indirizzo e-mail e riprova.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per invitare nuovi membri.",
      },
      forbidden: {
        title: "Accesso negato",
        description:
          "Solo proprietari e amministratori possono invitare nuovi membri.",
      },
      conflict: {
        title: "Già nel team",
        description:
          "Questo indirizzo ha già accesso. Cercalo nella lista del gruppo per modificarlo.",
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
        title: "Utente non trovato",
        description: "Nessun account è registrato con questo indirizzo e-mail.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Invito elaborato",
      description:
        "Se esiste già un account con quell'indirizzo, la persona è stata aggiunta al team. Altrimenti, chiedile di registrarsi con lo stesso indirizzo e invitala di nuovo.",
    },
    response: {
      email: "Email",
      role: "Ruolo",
    },
    widget: {
      notInTeam: "Ancora nessun accesso",
      notInTeamHint:
        "{{email}} non è ancora nel team. Invia il link alla persona. Quando si sarà registrata con questo indirizzo, dalle di nuovo accesso qui.",
      copySignup: "Copia il link di registrazione",
      signupCopied: "Link copiato",
      checkAccess: "Verifica l’accesso",
      granted: "Accesso concesso",
      grantedHint: "{{person}} ha ora accesso all’azienda come {{role}}.",
      back: "Torna all'elenco dei membri",
      invited: "Invito elaborato",
      invitedHint:
        "Se esiste già un account con {{email}}, la persona è stata aggiunta al team. Altrimenti, chiedile di registrarsi con lo stesso indirizzo e invitala di nuovo.",
    },
  },
};
