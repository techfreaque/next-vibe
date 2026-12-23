import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  enum: {
    preferences: {
      marketing: "Marketing",
      productNews: "Produktnews",
      companyUpdates: "Unternehmensneuigkeiten",
      industryInsights: "Brancheneinblicke",
      events: "Veranstaltungen",
    },
    creditBonus: {
      active: "Bonus aktiv",
      pendingConfirmation: "E-Mail bestätigen zum Freischalten",
      claimedElsewhere: "Bereits von einem anderen Konto beansprucht",
      accountRequired: "Nur mit kostenlosem Konto",
    },
  },
  tags: {
    newsletter: "Newsletter",
    subscription: "Abonnement",
  },
  email: {
    label: "E-Mail-Adresse",
    description: "Ihre E-Mail-Adresse für das Newsletter-Abonnement",
    placeholder: "benutzer@beispiel.de",
    helpText:
      "Wir verwenden diese Adresse, um Ihnen Newsletter-Updates zu senden",
  },
  name: {
    label: "Name",
    description: "Ihr Name (optional)",
    placeholder: "Max Mustermann",
    helpText: "Hilft uns, Ihr Newsletter-Erlebnis zu personalisieren",
  },
  preferences: {
    label: "Newsletter-Präferenzen",
    description: "Wählen Sie die Art von Newslettern, die Sie erhalten möchten",
    placeholder: "Wählen Sie Ihre Präferenzen",
    helpText: "Sie können diese Präferenzen jederzeit ändern",
  },
  leadId: {
    label: "Lead-ID",
    description: "Optionale Lead-Kennung",
    placeholder: "123e4567-e89b-12d3-a456-426614174000",
    helpText: "Nur für interne Verwendung",
  },
  response: {
    success: "Newsletter erfolgreich abonniert",
    message: "Erfolgsmeldung",
    leadId: "Lead-Kennung",
    subscriptionId: "Abonnement-ID",
    userId: "Benutzer-ID",
    creditBonus: "Gratis-Credit-Bonus",
    bonusCredits: "Bonus-Credits pro Monat",
    alreadySubscribed:
      "Diese E-Mail-Adresse ist bereits für unseren Newsletter angemeldet",
  },
  errors: {
    email_generation_failed: "E-Mail konnte nicht generiert werden",
    badRequest: {
      title: "Ungültige Anfrage",
      description: "Ungültige Anfrageparameter bereitgestellt",
    },
    internal: {
      title: "Interner Fehler",
      description:
        "Beim Verarbeiten Ihres Abonnements ist ein Fehler aufgetreten",
      detail: "Anmeldung fehlgeschlagen: {{error}}",
    },
  },
  post: {
    title: "Newsletter abonnieren",
    titleShort: "Abonnieren",
    description: "Newsletter-Abonnement einrichten",
    form: {
      title: "Newsletter-Abonnement",
      description: "Newsletter-Abonnement konfigurieren",
    },
    response: {
      title: "Abonnement-Antwort",
      description: "Newsletter-Abonnement Antwortdaten",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      internal: {
        title: "Interner Fehler",
        description:
          "Beim Verarbeiten Ihrer Anmeldung ist ein Fehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verboten",
      },
      conflict: {
        title: "Bereits abonniert",
        description:
          "Diese E-Mail-Adresse ist bereits für unseren Newsletter angemeldet",
      },
      badRequest: {
        title: "Ungültige Anfrage",
        description: "Ungültige Anfrageparameter bereitgestellt",
      },
    },
    success: {
      title: "Erfolgreich abonniert",
      description: "Sie wurden erfolgreich für unseren Newsletter angemeldet",
    },
  },
  repository: {
    starting: "Newsletter-Abonnement wird gestartet",
    linking_to_lead: "Newsletter-Abonnement wird mit Lead verknüpft",
    lead_found: "Lead für Newsletter-Abonnement gefunden",
    lead_updated: "Lead mit Newsletter-Abonnementdaten aktualisiert",
    lead_update_failed:
      "Fehler beim Aktualisieren des Leads mit Newsletter-Daten",
    lead_not_found: "Lead nicht gefunden oder nicht berechtigt für Update",
    lead_linking_error: "Fehler beim Verknüpfen des Leads mit Newsletter",
    missing_lead_id: "Newsletter-Abonnement ohne leadId versucht",
    already_subscribed: "Benutzer hat Newsletter bereits abonniert",
    reactivating: "Newsletter-Abonnement wird reaktiviert",
    creating_new: "Neues Newsletter-Abonnement wird erstellt",
    created_successfully: "Newsletter-Abonnement erfolgreich erstellt",
    subscription_failed: "Newsletter-Abonnement fehlgeschlagen",
  },
  sms: {
    no_phone_number:
      "Keine Telefonnummer für Newsletter-Willkommens-SMS verfügbar",
    sending_welcome: "Willkommens-SMS an Newsletter-Abonnenten wird gesendet",
    welcome_error: "Fehler beim Senden der Newsletter-Willkommens-SMS",
    no_admin_phone:
      "Keine Admin-Telefonnummer konfiguriert, SMS-Benachrichtigung wird übersprungen",
    sending_admin_notification:
      "Admin-Benachrichtigungs-SMS für Newsletter-Abonnement wird gesendet",
    admin_notification_error:
      "Fehler beim Senden der Admin-Benachrichtigungs-SMS",
    welcome: {
      message:
        "Hallo {{name}}! Willkommen bei unserem Newsletter. Bleiben Sie dran für Updates!",
    },
    admin_notification: {
      message:
        "Neue Newsletter-Anmeldung: {{displayName}} ({{email}}) hat sich angemeldet",
    },
  },
  route: {
    sms_failed_continuing:
      "SMS-Benachrichtigungen fehlgeschlagen, wird fortgesetzt",
  },
  emailTemplates: {
    welcome: {
      name: "Newsletter Welcome Email",
      description: "Welcome email sent to new newsletter subscribers",
      category: "newsletter",
      preview: {
        email: {
          label: "E-Mail-Adresse",
          description: "E-Mail-Adresse des Abonnenten",
        },
        name: {
          label: "Name des Abonnenten",
          description: "Name des Abonnenten (optional)",
        },
        leadId: {
          label: "Lead-ID",
          description: "Lead-Tracking-ID für Analytics",
        },
        userId: {
          label: "Benutzer-ID",
          description: "Benutzerkontoidentifikator (optional)",
        },
      },
    },
  },
  emailTemplate: {
    welcome: {
      title: "Unzensierte KI ohne Belehrung. Du bist dabei.",
      subject: "Du bist dabei: Neue unzensierte KI-Modelle zuerst",
      preview:
        "Neue unzensierte Modelle und echte Updates. Kein Spam, kein Blabla.",
      greeting_with_name: "Hallo {{name}},",
      greeting: "Hallo,",
      message:
        "Mainstream-KIs drehen ihre Filter immer enger. Im {{appName}}-Newsletter erfährst du zuerst, wenn neue unzensierte Modelle starten und was sich wirklich ändert.",
      what_to_expect: "Das bekommst du von uns:",
      benefit_1: "Neue unzensierte und Open-Source-Modelle sofort zum Start",
      benefit_2:
        "Echte Vergleiche: wo Mainstream-KIs abblocken und unsere antworten",
      benefit_3: "Konkrete Produkt-Updates statt Marketing-Floskeln",
      benefit_4: "Früher Zugang zu neuen Chat-Funktionen",
      frequency:
        "Wir schreiben nur, wenn es wirklich etwas Neues gibt. Kein Spam, ein Klick zum Abmelden.",
      unsubscribe_text: "Du willst diese E-Mails nicht mehr bekommen?",
      unsubscribe_link: "Abmelden",
      confirm_title:
        "Noch ein Klick: +{{bonusCredits}} Gratis-Credits jeden Monat",
      confirm_text:
        "Bestätige deine Adresse. Mit einem kostenlosen Konto bekommst du jeden Monat {{bonusCredits}} zusätzliche Gratis-Credits, solange du angemeldet bleibst.",
      confirm_button: "Bestätigen und +{{bonusCredits}} Credits sichern",
    },
    admin_notification: {
      title: "Neues Newsletter-Abonnement",
      subject: "Neues Newsletter-Abonnement",
      preview: "Ein neuer Benutzer hat den Newsletter abonniert",
      message: "Ein neuer Benutzer hat den Newsletter abonniert.",
      subscriber_details: "Abonnenten-Details",
      email: "E-Mail",
      name: "Name",
      preferences: "Präferenzen",
      view_in_admin: "Im Admin-Panel anzeigen",
    },
  },
};
