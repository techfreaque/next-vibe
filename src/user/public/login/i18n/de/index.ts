import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Benutzer",
  title: "Willkommen zurück",
  titleShort: "Anmelden",
  description:
    "Greife auf unzensierte KI-Modelle und deine Gesprächsverläufe zu.",
  accountIntro: "Mit E-Mail und Passwort anmelden.",
  tag: "Authentifizierung",
  options: {
    category: "Benutzer",

    title: "Login-Optionen",
    description: "Login-Konfigurationsoptionen",
    tag: "login-optionen",
    container: {
      title: "Login-Konfiguration",
      description: "Login-Einstellungen und -Optionen konfigurieren",
    },
    fields: {
      email: {
        label: "E-Mail-Adresse",
        description: "Gib deine E-Mail-Adresse ein",
        placeholder: "ihre@email.com",
      },
      allowPasswordAuth: {
        label: "Passwort-Authentifizierung erlauben",
        description: "Passwort-basierte Authentifizierung aktivieren",
      },
      allowSocialAuth: {
        label: "Social-Media-Authentifizierung erlauben",
        description: "Social-Media-Provider-Authentifizierung aktivieren",
      },
      maxAttempts: {
        label: "Maximale Login-Versuche",
        description: "Maximale Anzahl erlaubter Login-Versuche",
      },
      requireTwoFactor: {
        label: "Zwei-Faktor-Authentifizierung erforderlich",
        description: "2FA für Benutzer-Login erforderlich",
      },
      socialProviders: {
        label: "Social-Media-Anbieter",
        description: "Verfügbare Social-Media-Authentifizierungsanbieter",
      },
      socialProvider: {
        title: "Social-Media-Anbieter",
        description: "Social-Media-Authentifizierungsanbieter-Konfiguration",
        enabled: {
          label: "Aktiviert",
          description: "Ob dieser Anbieter aktiviert ist",
        },
        name: {
          label: "Anbieter-Name",
          description: "Name des Social-Media-Anbieters",
        },
        providers: {
          label: "Anbieter-Optionen",
          description: "Verfügbare Social-Media-Anbieter-Optionen",
        },
      },
    },
    response: {
      title: "Login-Optionen-Antwort",
      description: "Verfügbare Login-Konfigurationsoptionen",
      success: {
        badge: "Erfolgreich",
      },
      message: {
        content: "Statusnachricht",
      },
      forUser: {
        content: "E-Mail-Adresse",
      },
      loginMethods: {
        title: "Login-Methoden",
        description: "Verfügbare Authentifizierungsmethoden",
        password: {
          title: "Passwort-Login",
          description: "Standard-Passwort-Authentifizierung",
          enabled: {
            badge: "Aktiviert",
          },
        },
        social: {
          title: "Social-Login",
          description: "Social-Media-Authentifizierungsoptionen",
          enabled: {
            badge: "Aktiviert",
          },
          providers: {
            item: {
              title: "Social-Media-Anbieter",
              description: "Social-Authentifizierungsanbieter",
            },
            name: {
              content: "Anbieter-Name",
            },
            id: {
              content: "Anbieter-ID",
            },
            enabled: {
              badge: "Verfügbar",
            },
            description: "Anbieter-Beschreibung",
          },
        },
      },
      security: {
        title: "Sicherheitseinstellungen",
        description: "Sicherheitsanforderungs-Zusammenfassung",
        maxAttempts: {
          content: "Maximale Login-Versuche",
        },
        requireTwoFactor: {
          badge: "2FA erforderlich",
        },
      },
      recommendations: {
        item: "Empfohlene Login-Option",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verboten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Änderungen wurden nicht gespeichert",
      },
    },
    success: {
      title: "Erfolgreich",
      description: "Login-Optionen erfolgreich abgerufen",
    },
    post: {
      title: "Login-Optionen",
      description: "Verfügbare Login-Optionen abrufen",
      response: {
        title: "Login-Optionen-Antwort",
        description: "Verfügbare Login-Konfigurationsoptionen",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Anfrageparameter",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Authentifizierung erforderlich",
        },
        server: {
          title: "Serverfehler",
          description: "Interner Serverfehler aufgetreten",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unbekannter Fehler ist aufgetreten",
        },
      },
      success: {
        description: "Login-Optionen erfolgreich abgerufen",
      },
    },
    enums: {
      socialProviders: {
        google: "Google",
        github: "GitHub",
        facebook: "Facebook",
      },
    },
    messages: {
      successMessage: "Login-Optionen erfolgreich abgerufen",
      passwordAuthDescription:
        "Melde dich mit deiner E-Mail-Adresse und deinem Passwort an",
      socialAuthDescription:
        "Social Login gibt es noch nicht. Melde dich mit E-Mail und Passwort an.",
      continueWithProvider: "Weiter mit {{provider}}",
      twoFactorRequired: "Erhöhte Sicherheit: 2FA erforderlich",
      standardSecurity: "Standard-Sicherheitsanforderungen",
      tryPasswordFirst: "Probier zuerst die Anmeldung mit Passwort",
      useSocialLogin: "Mit Social Login anmelden",
      socialLoginFaster: "Social-Login ist schneller für neue Benutzer",
    },
  },
  actions: {
    submit: "Anmelden",
    submitting: "Wird angemeldet...",
  },
  fields: {
    email: {
      label: "Deine E-Mail",
      description: "Die E-Mail, mit der du dich registriert hast.",
      placeholder: "E-Mail eingeben",
      validation: {
        required: "E-Mail ist erforderlich",
        invalid: "Bitte gib eine gültige E-Mail-Adresse ein",
      },
    },
    password: {
      label: "Dein Passwort",
      description:
        "Gib das Passwort ein, das du bei der Registrierung festgelegt hast.",
      placeholder: "Passwort eingeben",
      help: "Gib dein Kontopasswort ein",
      validation: {
        required: "Passwort ist erforderlich",
        minLength: "Passwort muss mindestens 8 Zeichen lang sein",
      },
    },
    twoFactorCode: {
      label: "Authentifizierungscode",
      description: "App-Code oder Wiederherstellungscode verwenden.",
      placeholder: "6-stelliger Code",
    },
    rememberMe: {
      label: "Angemeldet bleiben",
    },
  },
  emailCode: "Bestätigungscode per E-Mail",
  twoFactorStep: {
    title: "Zweiter Schritt",
    helper: "Gib den 6-stelligen Code aus deiner Authenticator-App ein.",
    recoveryHelper:
      "Gib einen deiner Wiederherstellungscodes ein. Jeder gilt nur einmal.",
    codeLabel: "Authentifizierungscode",
    recoveryLabel: "Wiederherstellungscode",
    recoveryPlaceholder: "XXXXX-XXXXX",
    useRecovery: "Wiederherstellungscode verwenden",
    useApp: "Authenticator-App verwenden",
    verify: "Bestätigen",
    verifying: "Prüfe...",
    back: "Zurück",
  },
  groups: {
    credentials: {
      title: "Anmeldedaten",
      description: "Gib deine Zugangsdaten ein",
    },
    options: {
      title: "Anmeldeoptionen",
      description: "Zusätzliche Anmeldeeinstellungen und Optionen",
    },
    preferences: {
      title: "Anmeldeeinstellungen",
      description: "Zusätzliche Anmeldeoptionen",
    },
    advanced: {
      title: "Erweiterte Optionen",
      description: "Erweiterte Anmeldeeinstellungen",
    },
  },
  footer: {
    forgotPassword: "Passwort vergessen?",
    createAccount: "Noch kein Konto? Registrieren",
  },
  response: {
    title: "Anmeldungsantwort",
    description: "Anmeldungsantwortdaten",
    success: "Anmeldung erfolgreich",
    message: "Status-Nachricht",
    user: {
      title: "Benutzerdetails",
      description: "Informationen des angemeldeten Benutzers",
      id: "Benutzer-ID",
      email: "E-Mail-Adresse",
      firstName: "Vorname",
      lastName: "Nachname",
      privateName: "Privater Name",
      publicName: "Öffentlicher Name",
      imageUrl: "Profilbild",
    },
    sessionInfo: {
      title: "Sitzungsinformationen",
      description: "Details der Benutzersitzung",
      expiresAt: "Sitzung läuft ab",
      rememberMeActive: "Angemeldet bleiben Status",
      loginLocation: "Anmeldeort",
    },
    nextSteps: {
      title: "Nächste Schritte",
      item: "Nächste Schritte",
    },
  },
  errors: {
    title: "Anmeldefehler",
    account_suspended:
      "Konto gesperrt. Hältst du das für einen Fehler, schreib dem Support.",
    account_locked:
      "Zu viele Fehlversuche. Versuch es in {{minutes}} Min. noch einmal oder setz dein Passwort zurück. Noch kein Konto? Registrieren.",
    account_locked_wait:
      "Zu viele Fehlversuche. Versuch es in {{minutes}} Min. noch einmal. Noch kein Konto? Registrieren.",
    accountLocked: "Konto ist gesperrt",
    accountLockedDescription: "Dein Konto wurde gesperrt. Schreib dem Support.",
    pendingEmail: "Bestätige zuerst deine E-Mail-Adresse, um dich anzumelden.",
    resendPending: "Bestätigungsmail erneut senden",
    invalid_credentials:
      "E-Mail oder Passwort falsch. Noch kein Konto? Erst registrieren.",
    shippedPassword:
      "Dieses Passwort wird mit der App ausgeliefert, jeder kennt es. Leg auf der Einrichtungsseite dein eigenes fest.",
    shippedPasswordReset:
      "Dieses Passwort wird mit der App ausgeliefert, jeder kennt es. Leg über „Passwort vergessen“ dein eigenes fest.",
    two_factor_required: "Zwei-Faktor-Authentifizierung erforderlich",
    invalid_two_factor_code: "Ungültiger Authentifizierungscode",
    auth_error: "Anmeldung für {{email}} fehlgeschlagen: {{error}}",
    user_not_found: "Kein Benutzer zu {{userId}} gefunden",
    session_creation_failed:
      "Sitzung für {{userId}} konnte nicht erstellt werden: {{error}}",
    token_save_failed:
      "Authentifizierungs-Token konnte nicht gespeichert werden",
    validation: {
      title: "Validierung fehlgeschlagen",
      description: "Prüf deine Eingabe",
    },
    unauthorized: {
      title: "Anmeldung fehlgeschlagen",
      description: "Ungültige Anmeldedaten",
    },
    unknown: {
      title: "Anmeldungsfehler",
      description: "Bei der Anmeldung ist ein Fehler aufgetreten",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Verbindung fehlgeschlagen",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Anmeldung nicht erlaubt",
    },
    notFound: {
      title: "Benutzer nicht gefunden",
      description: "Benutzerkonto nicht gefunden",
    },
    unsaved: {
      title: "Nicht gespeicherte Änderungen",
      description: "Änderungen wurden nicht gespeichert",
    },
    conflict: {
      title: "Anmeldungskonflikt",
      description: "Anmeldungskonflikt erkannt",
    },
    server: {
      title: "Serverfehler",
      description: "Interner Serverfehler aufgetreten",
    },
  },
  success: {
    title: "Login erfolgreich",
    description: "Du bist jetzt eingeloggt",
    message: "Willkommen zurück! Du hast dich erfolgreich eingeloggt.",
  },
  token: {
    save: {
      failed: "Authentifizierungstoken konnte nicht gespeichert werden",
      success: "Authentifizierungstoken erfolgreich gespeichert",
    },
  },
  process: {
    failed: "Anmeldevorgang fehlgeschlagen",
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  dev: {
    quickLogin: "Schnell-Login (Dev)",
  },
};
