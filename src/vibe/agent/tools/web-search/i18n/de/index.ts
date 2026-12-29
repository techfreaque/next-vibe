import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Information",
  enums: {
    provider: {
      AUTO: "Automatisch (empfohlen)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Im Web suchen",
    titleShort: "Websuche",
    dynamicTitle: "Suche: {{query}}",
    description:
      "Durchsucht das Internet nach aktuellen Informationen, Nachrichten, Fakten oder Ereignissen. Hinweise zu den Suchmaschinen stehen am Parameter provider; ohne Angabe wählt Auto und weicht bei Ausfall auf die nächste aus. Bei umstrittenen oder politisch aufgeladenen Fragen diverse auf true setzen, dann werden zwei unabhängige Indizes (Brave und Mojeek) zusammengeführt.",
    form: {
      title: "Websuche",
      description: "Durchsuche das Web mit deinem bevorzugten Anbieter",
    },
    submitButton: {
      label: "Suchen",
      loadingText: "Suche läuft...",
    },
    backButton: {
      label: "Zurück",
    },
    fields: {
      query: {
        title: "Suchanfrage",
        description:
          "Klare und spezifische Suchanfrage. Verwende Schlüsselwörter statt Fragen.",
        placeholder: "Suchanfrage eingeben...",
      },
      provider: {
        title: "Suchanbieter",
        description:
          "Suchmaschine. Ohne Angabe gilt Auto, außer die Frage verlangt eine bestimmte. Brave: breit und aktuell, stark bei Nachrichten, aktuellen Ereignissen und Mainstream-Quellen. Mojeek: komplett unabhängiger britischer Index, keine Personalisierung, weniger SEO-Müll, gut für Nischen- und Gegenstimmen. Yep: großer unabhängiger Ahrefs-Crawl, stark bei bestimmten Seiten, Produkten und Long-Tail. Kagi: eine zusammengefasste Schnellantwort. Die in den Einstellungen gespeicherte Suchmaschine des Nutzers hat Vorrang vor deiner Wahl.",
        options: {
          auto: "Automatisch (empfohlen)",
          brave: "Brave-Suche",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Vielfältige Quellen",
        description:
          "Fragt zwei unabhängige Indizes parallel ab (Brave und Mojeek, Yep als Ersatz), führt die Treffer zusammen und entfernt Doppelte. Für umstrittene oder politisch aufgeladene Fragen. Kostet eine Suche pro Suchmaschine.",
      },
      maxResults: {
        title: "Max. Ergebnisse",
        description: "Anzahl der Ergebnisse (1-10). Nicht bei Kagi.",
      },
      includeNews: {
        title: "Nachrichten einbeziehen",
        description:
          "Nachrichtenergebnisse für aktuelle Ereignisse einbeziehen. Nur Brave.",
      },
      freshness: {
        title: "Aktualität",
        description: "Ergebnisse nach Aktualität filtern. Nicht bei Kagi.",
        options: {
          day: "Letzter Tag",
          week: "Letzte Woche",
          month: "Letzter Monat",
          year: "Letztes Jahr",
        },
      },
    },
    response: {
      provider: {
        title: "Anbieter",
        description: "Welcher Suchanbieter verwendet wurde",
      },
      output: {
        title: "KI-Antwort",
        description: "KI-generierte Zusammenfassung (nur Kagi)",
        merged: "Treffer aus {{engines}} zusammengeführt.",
        notWaitedFor:
          "{{engines}} hat noch nicht geantwortet, die Treffer von dort fehlen hier.",
      },
      results: {
        title: "Ergebnisse",
        description: "Websuchergebnisse",
        result: "Ergebnis",
        item: {
          title: "Suchergebnis",
          description: "Einzelnes Suchergebnis",
          url: "URL",
          snippet: "Snippet",
          age: "Alter",
          source: "Quelle",
        },
      },
    },
    widget: {
      aiDefaultLabel: "KI-Standard:",
      switchTo: "Wechseln zu",
      separatorDot: "·",
      via: "über {{provider}}",
      braveBanner: "Deine KI sucht gerade mit einer anderen Suchmaschine",
      kagiBanner: "Deine KI sucht gerade mit einer anderen Suchmaschine",
      useBrave: "Brave nutzen",
      mojeekBanner: "Deine KI sucht gerade mit einer anderen Suchmaschine",
      yepBanner: "Deine KI sucht gerade mit einer anderen Suchmaschine",
      useMojeek: "Mojeek nutzen",
      useYep: "Yep nutzen",
      useKagi: "Kagi nutzen",
    },
    errors: {
      queryEmpty: {
        title: "Suchanfrage ist erforderlich",
        description: "Bitte gib eine Suchanfrage ein",
      },
      queryTooLong: {
        title: "Suchanfrage ist zu lang (max. {{maxLength}} Zeichen)",
        description: "Die Anfrage darf maximal 400 Zeichen lang sein",
      },
      noProvider: {
        title: "Kein Suchanbieter verfügbar",
        description:
          "Keine Such-API-Schlüssel konfiguriert. Richte Brave Search oder Kagi in deiner .env-Datei ein.",
      },
      noProviderAdmin: {
        title:
          "Kein Suchanbieter konfiguriert. Füge BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY oder KAGI_API_KEY in deine .env-Datei ein.",
        description:
          "Brave Search: https://api.search.brave.com/app/keys — Kagi: https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "Websuche ist gerade nicht verfügbar.",
        description:
          "Der Administrator hat noch keinen Suchanbieter eingerichtet.",
      },
      providerUnavailable: {
        title: "Suchanbieter nicht verfügbar",
        description:
          "Der gewählte Suchanbieter ist nicht konfiguriert. Wähle einen anderen oder nutze Auto.",
      },
      timeout: {
        title: "Suchanfrage hat Zeitüberschreitung",
        description: "Die Suche hat zu lange gedauert",
      },
      searchFailed: {
        title: "Suche fehlgeschlagen",
        description: "Bei der Suche ist ein Fehler aufgetreten",
      },
      validation: {
        title: "Ungültige Suche",
        description: "Überprüfe deine Suchparameter und versuche es erneut",
      },
      internal: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Die Suche konnte nicht abgeschlossen werden. Bitte versuche es erneut",
      },
    },
    success: {
      title: "Suche erfolgreich",
      description: "Die Websuche wurde erfolgreich abgeschlossen",
    },
  },
  tags: {
    search: "Suche",
    web: "Web",
    internet: "Internet",
  },
};
