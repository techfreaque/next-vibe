import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Benutzer",
  tag: "Benutzerverwaltung",

  id: {
    roles: {
      post: {
        title: "Benutzerrolle hinzufügen",
        description: "Einem bestimmten Benutzerkonto eine Rolle zuweisen",
        container: {
          title: "Rolle hinzufügen",
          description: "Wähle die Rolle, die du dem Benutzer zuweisen willst",
        },
        id: {
          label: "Benutzer-ID",
          description:
            "Eindeutige Kennung des Benutzers, dem die Rolle zugewiesen werden soll",
          placeholder: "Benutzer-ID eingeben...",
        },
        role: {
          label: "Rolle",
          description: "Die dem Benutzer zu gewährende Rolle",
          placeholder: "Rolle auswählen...",
        },
        submit: {
          label: "Rolle hinzufügen",
        },
        response: {
          roleId: {
            content: "Rollenzuweisungs-ID",
          },
          userId: {
            content: "Benutzer-ID",
          },
          assignedRole: {
            content: "Zugewiesene Rolle",
          },
        },
        errors: {
          unauthorized: {
            title: "Nicht autorisiert",
            description: "Melde dich an, um Benutzerrollen zu verwalten",
          },
          validation: {
            title: "Validierung fehlgeschlagen",
            description:
              "Gib eine gültige Benutzer-ID ein und wähle eine Rolle",
          },
          forbidden: {
            title: "Zugriff verweigert",
            description: "Nur Administratoren können Benutzerrollen verwalten",
          },
          notFound: {
            title: "Benutzer nicht gefunden",
            description: "Der angegebene Benutzer konnte nicht gefunden werden",
          },
          conflict: {
            title: "Rolle bereits zugewiesen",
            description: "Dieser Benutzer hat die angegebene Rolle bereits",
          },
          network: {
            title: "Netzwerkfehler",
            description: "Verbindung zum Server nicht möglich",
          },
          unsavedChanges: {
            title: "Ungespeicherte Änderungen",
            description: "Deine ungespeicherten Änderungen gehen verloren",
          },
          server: {
            title: "Serverfehler",
            description:
              "Rolle konnte aufgrund eines Serverfehlers nicht hinzugefügt werden",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description:
              "Beim Hinzufügen der Rolle ist ein unerwarteter Fehler aufgetreten",
          },
        },
        success: {
          title: "Rolle hinzugefügt",
          description: "Rolle zugewiesen",
        },
      },
      delete: {
        title: "Benutzerrolle entfernen",
        description: "Eine Rolle von einem bestimmten Benutzerkonto entziehen",
        container: {
          title: "Rolle entfernen",
          description: "Wähle die Rolle, die du dem Benutzer entziehen willst",
        },
        id: {
          label: "Benutzer-ID",
          description:
            "Eindeutige Kennung des Benutzers, dem die Rolle entzogen werden soll",
          placeholder: "Benutzer-ID eingeben...",
        },
        role: {
          label: "Rolle",
          description: "Die dem Benutzer zu entziehende Rolle",
          placeholder: "Rolle auswählen...",
        },
        submit: {
          label: "Rolle entfernen",
        },
        response: {
          success: {
            content: "Rolle entfernt",
          },
        },
        errors: {
          unauthorized: {
            title: "Nicht autorisiert",
            description: "Melde dich an, um Benutzerrollen zu verwalten",
          },
          validation: {
            title: "Validierung fehlgeschlagen",
            description:
              "Gib eine gültige Benutzer-ID ein und wähle eine Rolle",
          },
          forbidden: {
            title: "Zugriff verweigert",
            description: "Nur Administratoren können Benutzerrollen verwalten",
          },
          notFound: {
            title: "Benutzer nicht gefunden",
            description: "Der angegebene Benutzer konnte nicht gefunden werden",
          },
          conflict: {
            title: "Konfliktfehler",
            description:
              "Rolle konnte aufgrund bestehender Abhängigkeiten nicht entfernt werden",
          },
          network: {
            title: "Netzwerkfehler",
            description: "Verbindung zum Server nicht möglich",
          },
          unsavedChanges: {
            title: "Ungespeicherte Änderungen",
            description: "Deine ungespeicherten Änderungen gehen verloren",
          },
          server: {
            title: "Serverfehler",
            description:
              "Rolle konnte aufgrund eines Serverfehlers nicht entfernt werden",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description:
              "Beim Entfernen der Rolle ist ein unerwarteter Fehler aufgetreten",
          },
        },
        success: {
          title: "Rolle entfernt",
          description: "Rolle entzogen",
        },
      },
    },
    get: {
      title: "Benutzer abrufen",
      titleShort: "Benutzerdetails",
      description:
        "Detaillierte Informationen zu einem bestimmten Benutzer abrufen",
      container: {
        title: "Benutzerdetails",
        description: "Detaillierte Benutzerinformationen anzeigen",
      },
      id: {
        label: "Benutzer-ID",
        description: "Eindeutige Kennung für den Benutzer",
        placeholder: "Benutzer-ID eingeben...",
      },
      response: {
        userProfile: {
          title: "Benutzerprofil",
          description: "Detaillierte Benutzerprofilinformationen",
          basicInfo: {
            title: "Grundinformationen",
            description: "Kernbenutzerinformationen",
            id: {
              content: "Benutzer-ID",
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
          },
          contactDetails: {
            title: "Kontaktdaten",
            description: "Benutzer-Kontaktinformationen",
            phone: {
              content: "Telefonnummer",
            },
            preferredContactMethod: {
              content: "Bevorzugte Kontaktmethode",
            },
            website: {
              content: "Website",
            },
          },
        },
        profileDetails: {
          title: "Profildetails",
          description: "Zusätzliche Profilinformationen",
          imageUrl: {
            content: "Profilbild",
          },
          bio: {
            content: "Biografie",
          },
          jobTitle: {
            content: "Berufsbezeichnung",
          },
          leadId: {
            content: "Zugeordnete Lead-ID",
          },
        },
        accountStatus: {
          title: "Kontostatus",
          description: "Informationen zum Benutzerkontostatus",
          isActive: {
            content: "Aktiver Status",
          },
          emailVerified: {
            content: "E-Mail verifiziert",
          },
          stripeCustomerId: {
            content: "Stripe-Kunden-ID",
          },
          userRoles: {
            content: "Benutzerrollen",
          },
        },
        timestamps: {
          title: "Zeitstempel",
          description: "Erstellungs- und Aktualisierungszeitstempel",
          createdAt: {
            content: "Erstellt am",
          },
          updatedAt: {
            content: "Aktualisiert am",
          },
        },
        referralInfo: {
          title: "Empfehlungsinfo",
          description: "Empfehlungskette und Verdienste",
          referredByUserId: {
            content: "Empfohlen von (Benutzer-ID)",
          },
          referredByCode: {
            content: "Verwendeter Empfehlungscode",
          },
          totalReferrals: {
            content: "Geworbene Nutzer",
          },
          totalEarnedCents: {
            content: "Gesamtverdienst (Cent)",
          },
          confirmedEarnedCents: {
            content: "Bestätigter Verdienst (Cent)",
          },
          pendingEarnedCents: {
            content: "Ausstehender Verdienst (Cent)",
          },
        },
        engagement: {
          title: "Guthaben & Aktivität",
          description: "Guthaben, Verbrauch, Verdienst und Aktivität",
          creditBalance: {
            content: "Guthaben",
          },
          freeAllowance: {
            content: "Freikontingent",
          },
          lifetimeCreditsSpent: {
            content: "Gesamtverbrauch",
          },
          favoritesCount: {
            content: "Favoriten",
          },
          customSkillsCount: {
            content: "Eigene KI-Anleitungen",
          },
          newsletterConsent: {
            content: "Newsletter-Zustimmung",
          },
          hasConfirmedNewsletter: {
            content: "Newsletter bestätigt",
          },
          paymentsCount: {
            content: "Zahlungen",
          },
          creditEntriesCount: {
            content: "Guthabenbewegungen",
          },
          threadsCount: {
            content: "Unterhaltungen",
          },
        },
        leadId: {
          content: "Zugehörige Lead-ID",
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
          description: "Melde dich an, um die Benutzerdetails zu sehen",
        },
        validation: {
          title: "Validierung fehlgeschlagen",
          description: "Ungültige Benutzer-ID angegeben",
        },
        forbidden: {
          title: "Zugriff verboten",
          description: "Du darfst dieses Benutzerkonto nicht ansehen",
        },
        notFound: {
          title: "Benutzer nicht gefunden",
          description: "Der angeforderte Benutzer konnte nicht gefunden werden",
          detail: "Kein Benutzer mit der ID {{userId}} vorhanden.",
        },
        conflict: {
          title: "Konfliktfehler",
          description:
            "Benutzer kann aufgrund bestehender Konflikte nicht abgerufen werden",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung zum Server kann nicht hergestellt werden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Deine ungespeicherten Änderungen gehen verloren",
        },
        server: {
          title: "Serverfehler",
          description:
            "Benutzer kann aufgrund eines Serverfehlers nicht abgerufen werden",
          detail: "Benutzerdaten nicht abrufbar: {{error}}",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description:
            "Ein unerwarteter Fehler ist beim Abrufen des Benutzers aufgetreten",
        },
      },
      success: {
        title: "Benutzer geladen",
        description: "Benutzerdaten geladen",
      },
    },
    put: {
      title: "Benutzer aktualisieren",
      titleShort: "Benutzer aktualisieren",
      description: "Benutzerinformationen und Profildetails aktualisieren",
      container: {
        title: "Benutzer aktualisieren",
        description: "Benutzerinformationen und Einstellungen ändern",
      },
      id: {
        label: "Benutzer-ID",
        description: "Eindeutige Kennung für den zu aktualisierenden Benutzer",
        placeholder: "Benutzer-ID eingeben...",
      },
      sections: {
        basicInfo: {
          title: "Grundinformationen",
          description: "Grundlegende Benutzerinformationen aktualisieren",
        },
        contactInfo: {
          title: "Kontaktinformationen",
          description: "Kontaktdaten aktualisieren",
        },
        profileDetails: {
          title: "Profildetails",
          description: "Zusätzliche Profilinformationen aktualisieren",
        },
        adminSettings: {
          title: "Administrative Einstellungen",
          description: "Administrative Einstellungen aktualisieren",
        },
      },
      email: {
        label: "E-Mail-Adresse",
        description:
          "E-Mail-Adresse des Benutzers für Anmeldung und Kommunikation",
        placeholder: "E-Mail-Adresse eingeben...",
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
        placeholder: "Vorname eingeben...",
      },
      lastName: {
        label: "Nachname",
        description: "Nachname des Benutzers",
        placeholder: "Nachname eingeben...",
      },
      company: {
        label: "Unternehmen",
        description: "Unternehmen oder Organisation des Benutzers",
        placeholder: "Unternehmen eingeben...",
      },
      phone: {
        label: "Telefonnummer",
        description: "Kontakt-Telefonnummer des Benutzers",
        placeholder: "Telefonnummer eingeben...",
      },
      preferredContactMethod: {
        label: "Bevorzugte Kontaktmethode",
        description: "Wie der Benutzer bevorzugt kontaktiert werden möchte",
      },
      bio: {
        label: "Biografie",
        description: "Kurze Beschreibung über den Benutzer",
        placeholder: "Biografie eingeben...",
      },
      website: {
        label: "Website",
        description: "Persönliche oder Unternehmens-Website des Benutzers",
        placeholder: "Website-URL eingeben...",
      },
      jobTitle: {
        label: "Berufsbezeichnung",
        description: "Berufsbezeichnung oder Position des Benutzers",
        placeholder: "Berufsbezeichnung eingeben...",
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
        placeholder: "Lead-ID eingeben...",
      },
      isBanned: {
        label: "Gesperrt",
        description: "Ob der Benutzer von der Plattform gesperrt ist",
      },
      bannedReason: {
        label: "Sperrgrund",
        description: "Grund für die Sperrung des Benutzers",
      },
      response: {
        leadId: {
          content: "Zugehörige Lead-ID",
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
          description: "Melde dich an, um Benutzerkonten zu bearbeiten",
        },
        validation: {
          title: "Validierung fehlgeschlagen",
          description: "Prüfe deine Eingaben und versuche es erneut",
        },
        forbidden: {
          title: "Zugriff verboten",
          description: "Du darfst dieses Benutzerkonto nicht bearbeiten",
        },
        notFound: {
          title: "Benutzer nicht gefunden",
          description:
            "Der zu aktualisierende Benutzer konnte nicht gefunden werden",
          detail: "Kein Benutzer mit der ID {{userId}} vorhanden.",
        },
        conflict: {
          title: "Aktualisierungskonflikt",
          description:
            "Die Benutzerdaten stehen im Konflikt mit vorhandenen Datensätzen",
        },
        server: {
          title: "Serverfehler",
          description:
            "Benutzer kann aufgrund eines Serverfehlers nicht aktualisiert werden",
          detail: "Änderungen konnten nicht gespeichert werden: {{error}}",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description:
            "Ein unerwarteter Fehler ist beim Aktualisieren des Benutzers aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung zum Server kann nicht hergestellt werden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Deine ungespeicherten Änderungen gehen verloren",
        },
      },
      success: {
        title: "Benutzerkonto aktualisiert",
        description: "Benutzerdaten gespeichert",
      },
    },
    delete: {
      title: "Benutzer löschen",
      titleShort: "Benutzer löschen",
      description: "Benutzerkonto dauerhaft löschen",
      container: {
        title: "Benutzer löschen",
        description: "Benutzer dauerhaft aus dem System entfernen",
      },
      id: {
        label: "Benutzer-ID",
        description: "Eindeutige Kennung für den zu löschenden Benutzer",
        placeholder: "Benutzer-ID eingeben...",
        helpText: "WARNUNG: Diese Aktion kann nicht rückgängig gemacht werden",
      },
      submitButton: {
        label: "Konto löschen",
        loadingText: "Wird gelöscht...",
      },
      response: {
        deletionResult: {
          title: "Löschungsergebnis",
          description: "Ergebnis des Löschvorgangs",
          success: {
            content: "Konto gelöscht",
          },
          message: {
            content: "Löschungsnachricht",
          },
          deletedAt: {
            content: "Gelöscht am",
          },
        },
        success: {
          content: "Konto gelöscht",
        },
        message: {
          content: "Löschungsnachricht",
        },
      },
      errors: {
        unauthorized: {
          title: "Nicht autorisierter Zugriff",
          description: "Melde dich an, um Benutzerkonten zu löschen",
        },
        validation: {
          title: "Validierung fehlgeschlagen",
          description: "Ungültige Benutzer-ID für Löschung angegeben",
        },
        forbidden: {
          title: "Zugriff verboten",
          description: "Du darfst keine Benutzerkonten löschen",
        },
        notFound: {
          title: "Benutzer nicht gefunden",
          description: "Der zu löschende Benutzer konnte nicht gefunden werden",
          detail: "Kein Benutzer mit der ID {{userId}} vorhanden.",
        },
        server: {
          title: "Serverfehler",
          description:
            "Benutzer kann aufgrund eines Serverfehlers nicht gelöscht werden",
          detail: "Benutzer konnte nicht gelöscht werden: {{error}}",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description:
            "Ein unerwarteter Fehler ist beim Löschen des Benutzers aufgetreten",
        },
        conflict: {
          title: "Konfliktfehler",
          description:
            "Benutzer kann aufgrund bestehender Abhängigkeiten nicht gelöscht werden",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung zum Server kann nicht hergestellt werden",
        },
        unsavedChanges: {
          title: "Ungespeicherte Änderungen",
          description: "Deine ungespeicherten Änderungen gehen verloren",
        },
      },
      success: {
        title: "Benutzerkonto gelöscht",
        description: "Benutzerkonto gelöscht",
      },
    },
    widget: {
      recordAnswer:
        "Für dieses Konto stehen {{count}} Guthabenpunkte zur Verfügung.",
      recordAnswerFull:
        "{{status}}, {{verification}}, {{plan}}, dabei seit {{joined}}. {{credits}} bezahlte oder Bonuspunkte verfügbar ({{freeAllowance}} monatliches Gratiskontingent zählt separat).",
      recordAnswerNoFree:
        "{{status}}, {{verification}}, {{plan}}, dabei seit {{joined}}. {{credits}} bezahlte oder Bonuspunkte verfügbar.",
      planFree: "Gratis-Tarif",
      planNamed: "Tarif {{plan}}",
      lifetimePaid: "Gezahlt",
      paymentsCountHint: "{{count}} Zahlungen",
      noPaymentsYet: "Noch keine Zahlungen",
      threadsCountHint: "{{count}} Chats",
      timelineTitle: "Verlauf",
      timelineCreated: "Konto erstellt",
      timelineEmailVerified: "E-Mail bestätigt",
      timelineEmailUnverified: "E-Mail noch nicht bestätigt",
      inlineEmailVerified: "E-Mail bestätigt",
      inlineEmailUnverified: "E-Mail noch nicht bestätigt",
      timelineSubscriptionStarted: "Abo gestartet",
      timelineLastPayment: "Letzte Zahlung",
      timelineLastCreditActivity: "Letzte Guthabenbewegung",
      timelineViewCredits: "Guthabenverlauf öffnen",
      timelineViewPayments: "Zahlungen öffnen",
      recordTimeline: "Kontoverlauf",
      userProfile: "Benutzerprofil",
      active: "Aktiv",
      inactive: "Inaktiv",
      leadId: "Lead-ID",
      viewLead: "Lead anzeigen",
      created: "Beigetreten",
      lastUpdated: "Zuletzt aktualisiert",
      relatedRecords: "Verknüpfte Daten",
      relatedPayments: "Käufe ansehen",
      relatedThreadActivity: "Chataktivität",
      confirmBan: "Willst du den Kontozugriff für {{name}} sperren?",
      confirmUnban: "Willst du den Kontozugriff für {{name}} wieder freigeben?",
      editAccountNamed: "Konto von {{name}} bearbeiten",
      saveAccount: "Änderungen speichern",
      fullProfile: "Vollständiges Profil öffnen",
      referrals: "Empfehlungen",
      subscription: "Abonnement",
      creditHistory: "Guthabenverlauf",
      identifiers: "Technische Details",
      engagementTitle: "Guthabenpunkte und Aktivität",
      balance: "Guthaben",
      freeAllowance: "Monatliches Gratisguthaben",
      lifetimeSpend: "Verbraucht",
      earned: "Empfehlungserträge",
      earnedPending: "Ausstehend:",
      referred: "Empfehlungen",
      favorites: "Favoriten",
      skills: "Skills",
      newsletter: "Newsletter",
      newsletterConfirmed: "Bestätigt",
      newsletterConsent: "Zugestimmt",
      newsletterNone: "Keiner",
      deleteUser: "Benutzer löschen",
      userDeletedSuccessfully: "Benutzerkonto gelöscht",
      deletedAt: "Gelöscht am",
      dangerZone: "Gefahrenbereich",
      deleteAccountHint: "Das Konto von {{name}} dauerhaft löschen.",
      cancelDeletion: "Abbrechen",
      confirmDeletion: "Löschen bestätigen",
      confirmDeletionMessage:
        "Das Konto wird dauerhaft gelöscht. Die Löschung lässt sich nicht rückgängig machen.",
      titleReferralCodes: "Referral-Codes und Statistiken",
      titleSubscription: "Abonnement anzeigen",
      copyLeadId: "Lead-ID kopieren",
      noEarnings: "Noch keine",
      earningUnitsUnavailable: "Aufschlüsselung der Erträge nicht verfügbar",
      titleCopyUserId: "Benutzer-ID kopieren",
      creditsAmount: "{{count}} Guthabenpunkte",
      freeAllowanceHint: "Zusätzlich {{count}}/Monat gratis (separat)",
      moreActions: "Mehr",
      editAccount: "Konto bearbeiten",
      deleteAccount: "Konto löschen",
      deleteDialogTitle: "Konto von {{name}} löschen?",
      accountTitle: "Konto",
      publicName: "Öffentlicher Name",
      roles: "Rollen",
      savedItems: "Gespeichert",
      savedItemsValue: "{{favorites}} Favoriten, {{skills}} Skills",
      userId: "Benutzer-ID",
      stripeCustomer: "Stripe-Kunde",
    },
    getCrm: {
      get: {
        title: "CRM-Profil des Benutzers abrufen",
        titleShort: "CRM-Profil",
        description: "Rechnungsfelder und Notizanzahl eines Benutzers abrufen",
        fields: {
          userId: {
            label: "Benutzer-ID",
            description: "Der abzufragende Benutzer",
            placeholder: "Benutzer-UUID",
          },
        },
        errors: {
          validation: {
            title: "Validierungsfehler",
            description: "Ungültige Benutzer-ID",
          },
          unauthorized: {
            title: "Nicht autorisiert",
            description: "Melde dich an",
          },
          forbidden: {
            title: "Zugriff verweigert",
            description:
              "Du hast keinen Zugriff auf die CRM-Daten dieses Benutzers",
          },
          notFound: {
            title: "Nicht gefunden",
            description: "Benutzer nicht gefunden",
          },
          conflict: {
            title: "Konflikt",
            description: "Ein Konflikt ist aufgetreten",
          },
          network: {
            title: "Netzwerkfehler",
            description: "Netzwerkanfrage fehlgeschlagen",
          },
          unsavedChanges: {
            title: "Nicht gespeicherte Änderungen",
            description: "Es gibt nicht gespeicherte Änderungen",
          },
          internal: {
            title: "Interner Fehler",
            description: "Serverfehler. Versuche es erneut.",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description: "Ein unerwarteter Fehler ist aufgetreten",
          },
        },
        success: {
          title: "CRM-Profil geladen",
          description: "Benutzer-CRM-Daten abgerufen",
        },
        widget: {
          addNote: "Notiz hinzufügen",
          viewNotes: "Notizen ansehen",
        },
        response: {
          id: "Benutzer-ID",
          email: "E-Mail",
          privateName: "Name",
          companyBillingName: "Unternehmen / Rechnungsname",
          vatNumber: "USt-IdNr.",
          taxId: "Steuer-ID",
          phone: "Telefon",
          addressLine1: "Adresszeile 1",
          addressLine2: "Adresszeile 2",
          city: "Stadt",
          region: "Region",
          postalCode: "Postleitzahl",
          billingCountry: "Land",
          defaultCurrency: "Standardwährung",
          paymentTermsDays: "Zahlungsziel (Tage)",
          notesCount: "Gesamtnotizen",
        },
      },
      tag: "CRM",
    },
    notesCreate: {
      post: {
        title: "Benutzernotiz erstellen",
        titleShort: "Notiz erstellen",
        description:
          "CRM-Notiz, Gesprächsprotokoll, E-Mail, Meeting oder Aufgabe für einen Benutzer hinzufügen",
        fields: {
          userId: {
            label: "Benutzer",
            description: "Der Benutzer, auf den sich diese Notiz bezieht",
            placeholder: "Benutzer auswählen",
          },
          type: {
            label: "Aktivitätstyp",
            description: "Wähle die Art des Kontakts",
            placeholder: "Typ auswählen",
          },
          content: {
            label: "Inhalt",
            description: "Details der Aktivität",
            placeholder: "Was ist passiert...",
          },
          isPrivate: {
            label: "Privat",
            description: "Nur du siehst deine privaten Notizen",
          },
        },
        errors: {
          validation: {
            title: "Validierungsfehler",
            description: "Prüfe deine Eingaben und versuche es erneut",
          },
          unauthorized: {
            title: "Nicht autorisiert",
            description: "Melde dich an",
          },
          forbidden: {
            title: "Zugriff verweigert",
            description: "Du hast keinen Zugriff auf dieses Benutzerkonto",
          },
          notFound: {
            title: "Nicht gefunden",
            description: "Benutzer nicht gefunden",
          },
          conflict: {
            title: "Konflikt",
            description: "Ein Konflikt ist aufgetreten",
          },
          network: {
            title: "Netzwerkfehler",
            description: "Netzwerkanfrage fehlgeschlagen",
          },
          unsavedChanges: {
            title: "Nicht gespeicherte Änderungen",
            description: "Es gibt nicht gespeicherte Änderungen",
          },
          internal: {
            title: "Interner Fehler",
            description: "Serverfehler. Versuche es erneut.",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description: "Ein unerwarteter Fehler ist aufgetreten",
          },
        },
        success: {
          title: "Notiz erstellt",
          description: "Die Notiz wurde gespeichert",
        },
        widget: {
          created: "Notiz erstellt",
          noteId: "Notiz-ID",
          backToNotes: "Zurück zu Notizen",
        },
        response: {
          id: "Notiz-ID",
          userId: "Benutzer-ID",
          authorUserId: "Autor-ID",
          type: "Typ",
          content: "Inhalt",
          isPrivate: "Privat",
          createdAt: "Erstellt am",
          updatedAt: "Aktualisiert am",
        },
      },
      tag: "CRM",
    },
    notesList: {
      get: {
        title: "Benutzernotizen auflisten",
        titleShort: "Benutzernotizen",
        description:
          "CRM-Notizen für einen Benutzer anzeigen, gefiltert nach Typ und Sichtbarkeit",
        fields: {
          userId: {
            label: "Benutzer-ID",
            description: "Notizen welches Benutzers auflisten",
            placeholder: "Benutzer-UUID",
          },
          type: {
            label: "Typ",
            description: "Nach Aktivitätstyp filtern",
            placeholder: "Alle Typen",
          },
          isPrivate: {
            label: "Nur private",
            description: "Zeige nur deine privaten Notizen",
          },
        },
        errors: {
          validation: {
            title: "Validierungsfehler",
            description: "Prüfe die Filter und versuche es erneut",
          },
          unauthorized: {
            title: "Nicht autorisiert",
            description: "Melde dich an",
          },
          forbidden: {
            title: "Zugriff verweigert",
            description: "Du hast keinen Zugriff auf diese Notizen",
          },
          notFound: {
            title: "Nicht gefunden",
            description: "Benutzer nicht gefunden",
          },
          conflict: {
            title: "Konflikt",
            description: "Ein Konflikt ist aufgetreten",
          },
          network: {
            title: "Netzwerkfehler",
            description: "Netzwerkanfrage fehlgeschlagen",
          },
          unsavedChanges: {
            title: "Nicht gespeicherte Änderungen",
            description: "Es gibt nicht gespeicherte Änderungen",
          },
          internal: {
            title: "Interner Fehler",
            description: "Serverfehler. Versuche es erneut.",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description: "Ein unerwarteter Fehler ist aufgetreten",
          },
        },
        success: {
          title: "Notizen geladen",
          description: "Notizen geladen",
        },
        widget: {
          addNote: "Notiz hinzufügen",
          total: "Gesamt",
          empty: "Noch keine Notizen",
          delete: "Löschen",
          private: "Privat",
          ago: "vor",
        },
        response: {
          notes: "Notizen",
          total: "Gesamt",
          note: {
            id: "Notiz-ID",
            userId: "Benutzer-ID",
            authorUserId: "Autor-ID",
            type: "Typ",
            content: "Inhalt",
            isPrivate: "Privat",
            createdAt: "Erstellt am",
            updatedAt: "Aktualisiert am",
          },
        },
      },
      tag: "CRM",
    },
    noteDelete: {
      post: {
        title: "Benutzernotiz löschen",
        titleShort: "Notiz löschen",
        description:
          "CRM-Notiz löschen. Nur der Autor oder ein Administrator kann dies tun.",
        fields: {
          noteId: {
            label: "Notiz-ID",
            description: "Die zu löschende Notiz",
            placeholder: "Notiz-UUID",
          },
        },
        errors: {
          validation: {
            title: "Validierungsfehler",
            description: "Ungültige Notiz-ID",
          },
          unauthorized: {
            title: "Nicht autorisiert",
            description: "Melde dich an",
          },
          forbidden: {
            title: "Zugriff verweigert",
            description:
              "Nur der Autor oder ein Administrator kann diese Notiz löschen",
          },
          notFound: {
            title: "Nicht gefunden",
            description: "Notiz nicht gefunden",
          },
          conflict: {
            title: "Konflikt",
            description: "Ein Konflikt ist aufgetreten",
          },
          network: {
            title: "Netzwerkfehler",
            description: "Netzwerkanfrage fehlgeschlagen",
          },
          unsavedChanges: {
            title: "Nicht gespeicherte Änderungen",
            description: "Es gibt nicht gespeicherte Änderungen",
          },
          internal: {
            title: "Interner Fehler",
            description: "Serverfehler. Versuche es erneut.",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description: "Ein unerwarteter Fehler ist aufgetreten",
          },
        },
        success: {
          title: "Notiz gelöscht",
          description: "Die Notiz wurde dauerhaft entfernt",
        },
        widget: {
          warning: "Diese Notiz wird unwiderruflich gelöscht.",
          deleted: "Notiz gelöscht.",
          backToNotes: "Zurück zu Notizen",
        },
        response: {
          deleted: "Gelöscht",
        },
      },
      tag: "CRM",
    },
  },
};
