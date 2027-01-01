import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  category: "Benutzer",

  roles: {
    widget: {
      added: "Rolle vergeben: {{role}}",
      removed: "Rolle entzogen: {{role}}",
      removeWarning:
        "Der Nutzer verliert alle Rechte dieser Rolle mit seiner nächsten Anfrage.",
      addHint: "Wirkt ab der nächsten Anfrage des Nutzers.",
    },
    post: {
      title: "Benutzerrolle hinzufügen",
      titleShort: "Rolle hinzufügen",
      description: "Einem bestimmten Benutzerkonto eine Rolle zuweisen",
      container: {
        title: "Rolle hinzufügen",
        description: "Wähle die Rolle, die du dem Benutzer zuweisen willst",
      },
      id: {
        label: "Benutzer",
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
          description: "Gib eine gültige Benutzer-ID ein und wähle eine Rolle",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Nur Administratoren können Benutzerrollen verwalten",
        },
        notFound: {
          title: "Benutzer nicht gefunden",
          description: "Der angegebene Benutzer konnte nicht gefunden werden",
          detail: "Kein Benutzer mit der ID {{userId}} vorhanden.",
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
          detail:
            "Rolle {{role}} konnte Benutzer {{userId}} nicht zugewiesen werden.",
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
      titleShort: "Rolle entfernen",
      description: "Eine Rolle von einem bestimmten Benutzerkonto entziehen",
      container: {
        title: "Rolle entfernen",
        description: "Wähle die Rolle, die du dem Benutzer entziehen willst",
      },
      id: {
        label: "Benutzer",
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
          description: "Gib eine gültige Benutzer-ID ein und wähle eine Rolle",
        },
        forbidden: {
          title: "Zugriff verweigert",
          description: "Nur Administratoren können Benutzerrollen verwalten",
        },
        notFound: {
          title: "Benutzer nicht gefunden",
          description: "Der angegebene Benutzer konnte nicht gefunden werden",
          detail: "Kein Benutzer mit der ID {{userId}} vorhanden.",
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
          detail:
            "Rolle {{role}} konnte Benutzer {{userId}} nicht entzogen werden.",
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
};
