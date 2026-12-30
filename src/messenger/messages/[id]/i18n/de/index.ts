import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "E-Mails",
  tags: {
    emails: "E-Mails",
  },
  title: "E-Mail-Details",
  titleShort: "E-Mail-Details",
  description: "Eine einzelne E-Mail anhand ihrer eindeutigen Kennung abrufen",
  container: {
    title: "E-Mail-Details",
    description:
      "Detaillierte Informationen über eine bestimmte E-Mail anzeigen",
  },
  fields: {
    id: {
      label: "E-Mail-ID",
      description: "Eindeutige Kennung der abzurufenden E-Mail",
    },
  },
  response: {
    email: {
      title: "E-Mail-Details",
      description: "Vollständige Informationen über die angeforderte E-Mail",
      id: "E-Mail-ID",
      subject: "Betreff",
      recipientEmail: "Empfänger-E-Mail",
      recipientName: "Empfängername",
      senderEmail: "Absender-E-Mail",
      senderName: "Absendername",
      type: "E-Mail-Typ",
      status: "Status",
      templateName: "Vorlagenname",
      emailProvider: "E-Mail-Anbieter",
      externalId: "Externe ID",
      sentAt: "Gesendet am",
      deliveredAt: "Zugestellt am",
      openedAt: "Geöffnet am",
      clickedAt: "Geklickt am",
      retryCount: "Erneute Versandversuche",
      error: "Fehlermeldung",
      userId: "Benutzer-ID",
      leadId: "Lead-ID",
      createdAt: "Erstellt am",
      updatedAt: "Aktualisiert am",
    },
  },
  get: {
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Die angegebene E-Mail-ID ist ungültig",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um diese Nachricht zu sehen.",
      },
      not_found: {
        title: "E-Mail nicht gefunden",
        description: "Keine E-Mail mit der angegebenen ID gefunden",
      },
      forbidden: {
        title: "Verboten",
        description: "Du hast keinen Zugriff auf diese Nachricht.",
      },
      server: {
        title: "Serverfehler",
        description:
          "Ein interner Serverfehler ist beim Abrufen der E-Mail aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
    },
  },
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Die angegebene E-Mail-ID ist ungültig",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Melde dich an, um diese Nachricht zu sehen.",
    },
    notFound: {
      title: "E-Mail nicht gefunden",
      description: "Keine E-Mail mit der angegebenen ID gefunden",
    },
    forbidden: {
      title: "Verboten",
      description: "Du hast keinen Zugriff auf diese Nachricht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Ein interner Serverfehler ist beim Abrufen der E-Mail aufgetreten",
    },
    conflict: {
      title: "Konfliktfehler",
      description:
        "Ein Konflikt ist beim Verarbeiten der E-Mail-Anfrage aufgetreten",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Ein Netzwerkfehler ist beim Abrufen der E-Mail aufgetreten",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
  },
  success: {
    title: "E-Mail abgerufen",
    description: "E-Mail-Details erfolgreich abgerufen",
  },
  widget: {
    parties: "Beteiligte",
    to: "An",
    from: "Von",
    timestamps: "Versand und Zustellung",
    sentAt: "Gesendet am",
    deliveredAt: "Zugestellt am",
    openedAt: "Geöffnet am",
    clickedAt: "Geklickt am",
    technical: "Technische Details",
    template: "Vorlage",
    provider: "Anbieter",
    externalId: "Externe ID",
    retryCount: "Erneute Versandversuche",
    error: "Fehler",
    associations: "Verknüpfungen",
    lead: "Interessent",
    user: "Benutzer",
    notFound: "E-Mail nicht gefunden",
  },
  enums: {
    status: {
      pending: "Ausstehend",
      sent: "Gesendet",
      delivered: "Zugestellt",
      opened: "Geöffnet",
      clicked: "Geklickt",
      bounced: "Zurückgewiesen",
      failed: "Fehlgeschlagen",
      unsubscribed: "Abgemeldet",
    },
    type: {
      transactional: "Automatisch zu einem Vorgang",
      marketing: "Werbung",
      notification: "Benachrichtigung",
      system: "System",
      leadCampaign: "Werbung für Interessenten",
      userCommunication: "Persönliche Nachricht",
    },
    provider: {
      resend: "Resend",
      sendgrid: "SendGrid",
      mailgun: "Mailgun",
      ses: "Amazon SES",
      smtp: "SMTP",
      mailjet: "Mailjet",
      postmark: "Postmark",
      other: "Sonstiges",
    },
  },
};
