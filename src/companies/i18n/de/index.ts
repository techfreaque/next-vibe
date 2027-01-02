import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Unternehmen",
  tags: {
    companies: "Unternehmen",
    create: "Erstellen",
    list: "Liste",
    get: "Abrufen",
    update: "Bearbeiten",
    members: "Mitglieder",
    invite: "Einladen",
    management: "Verwaltung",
  },
  endpointCategories: {
    companies: "Unternehmen",
    companyManagement: "Unternehmensverwaltung",
    companyMembers: "Unternehmensmitglieder",
  },
  roleHelp: {
    compare: "Alle Rollen vergleichen",
    owner: "Darf alles, ändert Rollen und ernennt weitere Inhaber.",
    admin:
      "Leitet das Unternehmen mit dir: Einstellungen, Zugänge und Freigaben, dazu alles, was die Rollen darunter dürfen.",
    accountant:
      "Führt die Bücher: Rechnungen, Eingangsrechnungen, Bank und Buchhaltung, dazu die tägliche Arbeit eines Mitglieds.",
    member:
      "Erledigt die tägliche Arbeit: Kontakte, Verkauf, Einkauf, Lager und Kasse. Darf auch die Bücher ansehen.",
    viewer:
      "Sieht Bücher, Einkauf, Lager und Verkaufschancen und kann das Unternehmensprofil öffnen. Darf nichts ändern.",
    booksViewer:
      "Sieht die Buchhaltung und Berichte wie Bilanz und Gewinn- und Verlustrechnung. Darf nichts ändern und das Unternehmensprofil nicht öffnen.",
  },
  enums: {
    companyType: {
      b2b: "Verkauf an Unternehmen",
      b2c: "Verkauf an Privatkunden",
      individual: "Einzelperson",
    },
    companyMemberRole: {
      booksViewer: "Nur Bücher ansehen",
      owner: "Inhaber",
      admin: "Administrator",
      member: "Mitglied",
      accountant: "Buchhalter",
      viewer: "Bücher und Betrieb ansehen",
    },
  },

  auth: {
    errors: {
      noAccess: {
        title:
          "Du hast keinen Zugriff auf dieses Unternehmen, oder deine Rolle darin erlaubt das nicht. Wähle eines deiner eigenen Unternehmen aus der Unternehmensliste.",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Du hast keine Berechtigung für diese Aktion",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen existiert nicht",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
      },
      patchNotFound: {
        title: "Unternehmen nicht gefunden",
        description: "Zu aktualisierendes Unternehmen nicht gefunden",
      },
      patchServer: {
        title: "Serverfehler",
        description: "Unternehmen konnte nicht aktualisiert werden",
      },
    },
  },

  updateRole: {
    patch: {
      title: "Rolle ändern",
      titleShort: "Zugang ändern",
      description: "Mitgliederrolle ändern. Nur für Inhaber.",
      companyId: { label: "Unternehmens-ID", description: "Unternehmen" },
      memberId: {
        label: "Mitglieds-ID",
        description: "Das zu aktualisierende Mitglied",
      },
      role: {
        label: "Neue Rolle",
        description: "Dem Mitglied zuzuweisende Rolle",
        placeholder: "Rolle auswählen",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Eingabe",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Rollen zu ändern",
        },
        forbidden: {
          title: "Nur Inhaber",
          description: "Nur der Inhaber kann Mitgliederrollen ändern",
        },
        conflict: { title: "Konflikt", description: "Datenkonflikt" },
        server: {
          title: "Serverfehler",
          description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung prüfen und erneut versuchen",
        },
        notFound: {
          title: "Mitglied nicht gefunden",
          description: "Dieses Mitglied existiert nicht im Unternehmen",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Rolle aktualisiert",
        description: "Mitgliederrolle erfolgreich geändert",
      },
      response: {
        memberId: "Mitglieds-ID",
        role: "Neue Rolle",
      },
      widget: {
        back: "Zurück zu Mitgliedern",
        successLabel: "Zugang geändert",
        title: "Zugang ändern",
      },
    },
  },

  removeMember: {
    post: {
      title: "Zugang entziehen",
      titleShort: "Zugang entziehen",
      description:
        "Mitglied aus dem Unternehmen entfernen. Der letzte Inhaber kann nicht entfernt werden.",
      companyId: { label: "Unternehmens-ID", description: "Unternehmen" },
      memberId: {
        label: "Mitglieds-ID",
        description: "Das zu entfernende Mitglied",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Eingabe",
        },
        unauthorized: {
          title: "Nicht angemeldet",
          description: "Melde dich an, um Mitglieder zu entfernen",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description:
            "Inhaber- oder Administratorrolle erforderlich. Der letzte Inhaber kann nicht entfernt werden.",
        },
        conflict: {
          title: "Letzter Inhaber",
          description:
            "Der letzte Inhaber des Unternehmens kann nicht entfernt werden",
        },
        server: {
          title: "Serverfehler",
          description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Verbindung prüfen und erneut versuchen",
        },
        notFound: {
          title: "Mitglied nicht gefunden",
          description: "Dieses Mitglied existiert nicht im Unternehmen",
        },
        unsavedChanges: {
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast ungespeicherte Änderungen",
        },
      },
      success: {
        title: "Mitglied entfernt",
        description:
          "Die Person hat keinen Zugang mehr zu diesem Unternehmen. In der Liste siehst du, wer noch Zugang hat.",
      },
      response: {
        removedMemberId: "Entfernte Mitglieds-ID",
      },
      widget: {
        currentAccess: "Bisheriger Zugang",
        revokedHint:
          "{{person}} hat keinen Zugang „{{role}}“ mehr. In der Teamliste siehst du, wer noch Zugang hat.",
        back: "Zur Teamliste",
        successLabel: "Zugang entzogen",
        confirmTitle: "Zugang zum Unternehmen entziehen?",
        confirmDescription:
          "Wenn du bestätigst, verliert die Person sofort den Zugang zu diesem Unternehmen. Du kannst ihr später erneut Zugang geben.",
        confirmButton: "Zugang entziehen",
        cancelButton: "Abbrechen",
      },
    },
  },
};
