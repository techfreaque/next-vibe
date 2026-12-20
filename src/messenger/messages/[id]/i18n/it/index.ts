import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Email",
  tags: {
    emails: "Email",
  },
  title: "Dettaglio email",
  titleShort: "Dettaglio email",
  description:
    "Recupera una singola email tramite il suo identificativo univoco",
  container: {
    title: "Dettagli email",
    description:
      "Visualizza le informazioni dettagliate di una specifica email",
  },
  fields: {
    id: {
      label: "ID email",
      description: "Identificativo univoco dell'email da recuperare",
    },
  },
  response: {
    email: {
      title: "Dettagli email",
      description: "Informazioni complete sull'email richiesta",
      id: "ID email",
      subject: "Oggetto",
      recipientEmail: "Email destinatario",
      recipientName: "Nome destinatario",
      senderEmail: "Email mittente",
      senderName: "Nome mittente",
      type: "Tipo email",
      status: "Stato",
      templateName: "Nome modello",
      emailProvider: "Provider email",
      externalId: "ID esterno",
      sentAt: "Inviata il",
      deliveredAt: "Consegnata il",
      openedAt: "Aperta il",
      clickedAt: "Cliccata il",
      retryCount: "Tentativi",
      error: "Messaggio di errore",
      userId: "ID utente",
      leadId: "ID lead",
      createdAt: "Creata il",
      updatedAt: "Aggiornata il",
    },
  },
  get: {
    errors: {
      validation: {
        title: "Errore di validazione",
        description: "L'ID email fornito non è valido",
      },
      unauthorized: {
        title: "Non autorizzato",
        description: "Devi accedere per visualizzare i dettagli dell'email",
      },
      not_found: {
        title: "Email non trovata",
        description: "Nessuna email trovata con l'ID specificato",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai i permessi per visualizzare questa email",
      },
      server: {
        title: "Errore del server",
        description:
          "Si è verificato un errore interno durante il recupero dell'email",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
    },
  },
  errors: {
    validation: {
      title: "Errore di validazione",
      description: "L'ID email fornito non è valido",
    },
    unauthorized: {
      title: "Non autorizzato",
      description: "Devi accedere per visualizzare i dettagli dell'email",
    },
    notFound: {
      title: "Email non trovata",
      description: "Nessuna email trovata con l'ID specificato",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai i permessi per visualizzare questa email",
    },
    server: {
      title: "Errore del server",
      description:
        "Si è verificato un errore interno durante il recupero dell'email",
    },
    conflict: {
      title: "Errore di conflitto",
      description:
        "Si è verificato un conflitto durante l'elaborazione della richiesta email",
    },
    network: {
      title: "Errore di rete",
      description:
        "Si è verificato un errore di rete durante il recupero dell'email",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
  },
  success: {
    title: "Email recuperata",
    description: "Dettagli email recuperati con successo",
  },
  widget: {
    parties: "Parti",
    to: "A",
    from: "Da",
    timestamps: "Date e orari",
    sentAt: "Inviata il",
    deliveredAt: "Consegnata il",
    openedAt: "Aperta il",
    clickedAt: "Cliccata il",
    technical: "Dettagli tecnici",
    template: "Modello",
    provider: "Provider",
    externalId: "ID esterno",
    retryCount: "Tentativi",
    error: "Errore",
    associations: "Associazioni",
    lead: "Lead",
    user: "Utente",
    notFound: "Email non trovata",
  },
  enums: {
    status: {
      pending: "In attesa",
      sent: "Inviata",
      delivered: "Consegnata",
      opened: "Aperta",
      clicked: "Con clic",
      bounced: "Respinta",
      failed: "Non inviata",
      unsubscribed: "Disiscritto",
    },
    type: {
      transactional: "Transazionale",
      marketing: "Marketing",
      notification: "Notifica",
      system: "Sistema",
      leadCampaign: "Campagna lead",
      userCommunication: "Comunicazione utente",
    },
    provider: {
      resend: "Resend",
      sendgrid: "SendGrid",
      mailgun: "Mailgun",
      ses: "Amazon SES",
      smtp: "SMTP",
      mailjet: "Mailjet",
      postmark: "Postmark",
      other: "Altro",
    },
  },
};
