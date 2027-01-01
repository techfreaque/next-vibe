import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  category: "Benutzer",
  tags: {
    create: "Erstellen",
    admin: "Administrator",
  },
  post: {
    title: "Benutzer erstellen",
    titleShort: "Benutzer erstellen",
    description: "Neues Benutzerkonto erstellen",
    form: {
      title: "Benutzer-Erstellungsformular",
      description: "Gib die Daten für das neue Benutzerkonto ein",
    },
    email: {
      label: "E-Mail-Adresse",
      description: "E-Mail-Adresse des Benutzers für Anmeldung und Kontakt",
    },
    password: {
      label: "Passwort",
      description:
        "Mindestens 8 Zeichen. Bleibt das Feld leer, geht ein Link per E-Mail raus, über den die Person ihr Passwort festlegt.",
    },
    privateName: {
      label: "Privater Name",
      description:
        "Vollständiger rechtlicher Name des Benutzers (nur für Administratoren sichtbar)",
    },
    publicName: {
      label: "Öffentlicher Name",
      description: "Anzeigename des Benutzers (für alle Benutzer sichtbar)",
    },
    firstName: {
      label: "Vorname",
      description: "Vorname des Benutzers",
    },
    lastName: {
      label: "Nachname",
      description: "Nachname des Benutzers",
    },
    company: {
      label: "Unternehmen",
      description: "Unternehmen oder Organisation des Benutzers",
    },
    phone: {
      label: "Telefonnummer",
      description: "Kontakt-Telefonnummer des Benutzers",
    },
    preferredContactMethod: {
      label: "Bevorzugte Kontaktmethode",
      description: "Wie der Benutzer bevorzugt kontaktiert werden möchte",
    },
    roles: {
      label: "Benutzerrollen",
      placeholder: "Rollen zuweisen",
      description: "Rollen dem Benutzer zuweisen",
    },
    imageUrl: {
      label: "Profilbild-URL",
      description: "URL zum Profilbild des Benutzers",
    },
    bio: {
      label: "Biografie",
      description: "Kurze Beschreibung über den Benutzer",
    },
    website: {
      label: "Website",
      description: "Persönliche oder Unternehmens-Website des Benutzers",
    },
    jobTitle: {
      label: "Berufsbezeichnung",
      description: "Berufsbezeichnung oder Position des Benutzers",
    },
    emailVerified: {
      label: "E-Mail verifiziert",
      description: "Ob die E-Mail des Benutzers verifiziert ist",
    },
    isActive: {
      label: "Aktiver Status",
      description: "Ob das Benutzerkonto aktiv ist",
    },
    leadId: {
      label: "Lead-ID",
      description: "Zugehörige Lead-Kennung",
    },
    country: {
      label: "Land",
      placeholder: "Land auswählen",
      description: "Wohnsitzland des Benutzers",
    },
    language: {
      label: "Sprache",
      placeholder: "Sprache auswählen",
      description: "Bevorzugte Sprache des Benutzers",
    },
    response: {
      title: "Benutzer erstellt",
      description: "Details des neu erstellten Benutzers",
      id: {
        content: "Benutzer-ID",
      },
      leadId: {
        content: "Zugehörige Lead-ID",
      },
      country: {
        label: "Land",
        description: "Wohnsitzland des Benutzers",
      },
      language: {
        label: "Sprache",
        description: "Bevorzugte Sprache des Benutzers",
      },
      email: {
        content: "E-Mail-Adresse",
      },
      privateName: {
        content: "Privater Name",
      },
      publicName: {
        content: "Öffentlicher Name",
      },
      firstName: {
        content: "Vorname",
      },
      lastName: {
        content: "Nachname",
      },
      company: {
        content: "Unternehmen",
      },
      phone: {
        content: "Telefonnummer",
      },
      preferredContactMethod: {
        content: "Bevorzugte Kontaktmethode",
      },
      imageUrl: {
        content: "Profilbild",
      },
      bio: {
        content: "Biografie",
      },
      website: {
        content: "Website",
      },
      jobTitle: {
        content: "Berufsbezeichnung",
      },
      emailVerified: {
        content: "E-Mail verifiziert",
      },
      isActive: {
        content: "Aktiver Status",
      },
      stripeCustomerId: {
        content: "Stripe-Kunden-ID",
      },
      userRoles: {
        content: "Benutzerrollen",
        id: {
          content: "Rollen-ID",
        },
        role: {
          content: "Rolle",
        },
      },
      createdAt: {
        content: "Erstellt am",
      },
      updatedAt: {
        content: "Aktualisiert am",
      },
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisierter Zugriff",
        description: "Melde dich an, um Benutzerkonten anzulegen",
      },
      validation: {
        title: "Validierung fehlgeschlagen",
        description: "Prüfe deine Eingaben und versuche es erneut",
      },
      server: {
        title: "Serverfehler",
        description:
          "Benutzer konnte aufgrund eines Serverfehlers nicht erstellt werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description:
          "Ein unerwarteter Fehler ist beim Erstellen des Benutzers aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description:
          "Netzwerkverbindung während der Benutzererstellung fehlgeschlagen",
      },
      forbidden: {
        title: "Zugriff verboten",
        description: "Du darfst keine Benutzerkonten anlegen",
      },
      notFound: {
        title: "Ressource nicht gefunden",
        description:
          "Erforderliche Ressource für Benutzererstellung nicht gefunden",
      },
      conflict: {
        title: "Benutzer existiert bereits",
        description: "Ein Benutzer mit dieser E-Mail existiert bereits",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Deine ungespeicherten Änderungen gehen verloren",
      },
      internal: {
        title: "Interner Fehler: {{details}}",
        description:
          "Ein interner Fehler ist beim Erstellen des Benutzers aufgetreten",
      },
    },
    sms: {
      errors: {
        welcome_failed: {
          title: "SMS-Willkommensnachricht fehlgeschlagen",
          description:
            "Willkommensnachricht per SMS konnte nicht gesendet werden",
        },
        verification_failed: {
          title: "SMS-Verifizierung fehlgeschlagen",
          description:
            "Verifizierungsnachricht per SMS konnte nicht gesendet werden",
        },
      },
    },
    success: {
      title: "Benutzerkonto angelegt",
      description: "Das neue Benutzerkonto wurde erstellt",
      message: {
        content: "Benutzerkonto angelegt",
      },
      created: {
        content: "Erstellt",
      },
    },
  },
  widget: {
    headerCreated: "Benutzer erstellt",
    headerCreate: "Neuer Nutzer",
    headerSubtitle:
      "Lege ein Konto für einen Administrator oder einen Kunden an. Bei unbestätigter E-Mail-Adresse erhält die Person beim Anmelden einen Code.",
    activeBadge: "Aktiv",
    verifiedBadge: "Verifiziert",
    copiedTooltip: "Kopiert!",
    copyUserIdTooltip: "Benutzer-ID kopieren",
    copyIdButton: "ID kopieren",
    copiedButton: "Kopiert!",
    viewUserButton: "Benutzer anzeigen",
    fullProfileButton: "Vollständiges Profil",
    creditHistoryButton: "Credit-Verlauf",
    createAnotherButton: "Weiteren Benutzer erstellen",
    createdPrefix: "Erstellt",
    createButton: "Nutzer anlegen",
    sections: {
      signIn: "Anmeldung",
      profile: "Profil",
      access: "Zugriff",
    },
  },
  email: {
    users: {
      welcome: {
        greeting: "Willkommen auf unserer Plattform, {{firstName}}!",
        preview: "Ihr Konto wurde erfolgreich erstellt",
        subject: "Willkommen bei {{companyName}} - Ihr Konto ist bereit!",
        introduction:
          "Hallo {{firstName}}, wir freuen uns, Sie an Bord zu haben! Ihr Konto wurde erfolgreich erstellt und Sie können nun alle unsere Funktionen nutzen.",
        accountDetails: "Kontodetails",
        email: "E-Mail",
        name: "Name",
        publicName: "Anzeigename",
        company: "Unternehmen",
        phone: "Telefon",
        nextSteps: "Nächste Schritte",
        loginButton: "In Ihr Konto einloggen",
        support:
          "Wenn Sie Fragen haben, steht Ihnen unser Support-Team jederzeit zur Verfügung. Kontaktieren Sie uns!",
      },
      admin: {
        newUser: "Neuer Benutzer erstellt",
        preview: "Ein neuer Benutzer {{firstName}} {{lastName}} wurde erstellt",
        subject: "Neues Benutzerkonto erstellt - {{firstName}} {{lastName}}",
        notification:
          "Ein neues Benutzerkonto wurde im System erstellt. Hier sind die Details:",
        userDetails: "Benutzerdetails",
        viewUser: "Benutzerprofil anzeigen",
      },
      errors: {
        missing_data: "Erforderliche Benutzerdaten fehlen für E-Mail-Vorlage",
      },
      error: {
        general: {
          internal_server_error: "Ein interner Serverfehler ist aufgetreten",
        },
      },
      labels: {
        id: "ID:",
        email: "E-Mail:",
        name: "Name:",
        privateName: "Vollständiger Name:",
        publicName: "Anzeigename:",
        company: "Unternehmen:",
        created: "Erstellt:",
        leadId: "Lead-ID:",
      },
    },
  },
  sms: {
    welcome: {
      message:
        "Willkommen {{firstName}}! Ihr Konto wurde erfolgreich erstellt. Besuchen Sie uns unter {{appUrl}}",
    },
    verification: {
      message:
        "{{firstName}}, Ihr Verifizierungscode ist: {{code}}. Code innerhalb von 10 Minuten eingeben.",
    },
    errors: {
      welcome_failed: {
        title: "SMS-Willkommensnachricht fehlgeschlagen",
        description:
          "Willkommensnachricht per SMS konnte nicht gesendet werden",
      },
      verification_failed: {
        title: "SMS-Verifizierung fehlgeschlagen",
        description:
          "Verifizierungsnachricht per SMS konnte nicht gesendet werden",
      },
    },
  },
  countries: {
    ...regionalCountryNames("de"),
    global: "Global",
    de: "Deutschland",
    pl: "Polen",
    fr: "Frankreich",
    us: "Vereinigte Staaten",
  },
  languages: {
    it: "Italienisch",
    es: "Spanisch",
    sk: "Slowakisch",
    hi: "Hindi",
    pt: "Portugiesisch",
    id: "Indonesisch",
    en: "Englisch",
    de: "Deutsch",
    pl: "Polnisch",
    fr: "Französisch",
  },
  enums: {
    userRole: {
      public: "Öffentlich",
      customer: "Kunde",
      partnerAdmin: "Partner-Administrator",
      partnerEmployee: "Partner-Mitarbeiter",
      admin: "Administrator",
      cliOff: "CLI Deaktiviert",
      cliAuthBypass: "CLI Auth Bypass",
      aiToolOff: "KI-Tool Deaktiviert",
      aiAsksFirst: "KI fragt zuerst",
      webOff: "Web Deaktiviert",
      mcpOff: "MCP Deaktiviert",
      mcpVisible: "MCP Sichtbar",
      productionOff: "Produktion Deaktiviert",
      skillOff: "Skill Deaktiviert",
    },
  },
  invite: {
    name: "Dein Konto ist bereit",
    subject: "Dein Konto bei {{appName}}",
    preview: "Lege dein Passwort fest und melde dich an",
    title: "Dein Konto ist bereit",
    greeting: "Hallo {{name}},",
    body: "ein Administrator hat für dich ein Konto bei {{appName}} angelegt. Du meldest dich mit dieser E-Mail-Adresse an: {{email}}. Lege zuerst dein Passwort fest.",
    button: "Passwort festlegen",
    expiry:
      "Der Link gilt {{hours}} Stunden. Danach öffnest du {{loginUrl}} und wählst „Passwort vergessen?“. Dann bekommst du einen neuen Link.",
  },
};
