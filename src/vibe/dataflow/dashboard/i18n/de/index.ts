import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "dashboard",
  },
  view: {
    period: "Zeitraum",
    periodOwn: "Eigener Zeitraum je Block",
    periods: {
      today: "Heute",
      "this-month": "Dieser Monat",
      "last-month": "Letzter Monat",
      "this-quarter": "Dieses Quartal",
      "this-year": "Dieses Jahr",
      "last-year": "Letztes Jahr",
      "last-30-days": "Letzte 30 Tage",
      "last-12-months": "Letzte 12 Monate",
    },
    readAt: "Stand: {{time}}",
    empty: "Noch nichts vorhanden",
    failed: "Diese Zahlen konnten nicht geladen werden.",
    target: "von {{target}}",
    size: "Beginn",
    states: {
      ok: "In Ordnung",
      warning: "Bitte ansehen",
      critical: "Jetzt handeln",
      unknown: "Unbekannt",
    },
    noBlocks: "Diese Übersicht ist leer",
    noBlocksHint: "Fügen Sie die Zahlen hinzu, die Sie jeden Tag sehen wollen.",
  },
  edit: {
    start: "Anpassen",
    done: "Fertig",
    add: "Block hinzufügen",
    addTitle: "Welche Zahl wollen Sie sehen?",
    search: "Zahlen suchen",
    noFigures: "Keine Zahl passt zu Ihrer Suche.",
    undo: "Rückgängig",
    reset: "Zurücksetzen",
    resetHint: "Zurück zur Ansicht vor Ihren Änderungen",
    resetCompany: "Standard für die ganze Firma",
    share: "Für die ganze Firma übernehmen",
    shared: "Alle in der Firma sehen jetzt diese Ansicht.",
    companyLayout: "Sie sehen die Ansicht Ihrer Firma.",
    defaultLayout: "Sie sehen die Standardansicht.",
    ownLayout: "Sie sehen Ihre eigene Ansicht.",
    drag: "Zum Verschieben ziehen",
    earlier: "{{name}} nach vorn",
    later: "{{name}} nach hinten",
    remove: "{{name}} entfernen",
    settings: "Einstellungen für {{name}}",
    display: "Anzeigen als",
    width: "Breite",
    heading: "Überschrift",
    period: "Zeitraum",
    topRows: "Zeilen",
    allRows: "Alle Zeilen",
    limit: "Warnen, wenn der Wert",
    noLimit: "Nie",
    above: "über … liegt",
    below: "unter … liegt",
    limitValue: "Grenzwert",
    smooth: "Berechnen",
    smoothNone: "Unverändert",
    indicators: {
      average: "Durchschnitt der letzten 3",
      sum: "Summe der letzten 3",
      trend: "Trend der letzten 3",
    },
    widths: {
      "3": "Ein Viertel",
      "4": "Ein Drittel",
      "6": "Halb",
      "8": "Zwei Drittel",
      "12": "Ganze Breite",
    },
    displays: {
      tile: "Zahl",
      progress: "Fortschritt",
      alert: "Hinweis",
      bar: "Balken",
      line: "Linie",
      area: "Fläche",
      stacked: "Gestapelte Balken",
      ranking: "Rangliste",
      share: "Anteile",
      funnel: "Trichter",
      heatmap: "Heatmap",
      list: "Liste",
      table: "Tabelle",
    },
  },
  save: {
    title: "Übersicht anpassen",
    titleShort: "Ansicht speichern",
    description:
      "Legen Sie fest, welche Zahlen eine Übersicht zeigt, in welcher Reihenfolge und Größe. Für sich oder für die ganze Firma.",
    fields: {
      dashboard: {
        label: "Übersicht",
        description:
          "Werkzeugname der Übersicht, zum Beispiel sales-dashboard.",
      },
      companyId: {
        label: "Firma",
        description: "Die Firma, zu der die Ansicht gehört.",
      },
      forCompany: {
        label: "Für die ganze Firma",
        description: "Alle ohne eigene Ansicht sehen diese.",
      },
      blocks: {
        label: "Blöcke",
        description:
          "Die Blöcke der Reihe nach: Quelle, Anzeige und Breite. Leer lassen, um zur vorherigen Ansicht zurückzukehren.",
      },
      origin: {
        label: "Verwendete Ansicht",
      },
    },
    errors: {
      validation: {
        title: "Dieser Block passt nicht",
        description:
          "Ein Block nennt eine Zahl, die es hier nicht gibt, oder eine Anzeige, die nicht zu ihr passt.",
      },
      unauthorized: {
        title: "Bitte anmelden",
        description: "Melden Sie sich an, um Ihre Übersicht zu ändern.",
      },
      forbidden: {
        title: "Nur für Firmenadministratoren",
        description:
          "Nur Inhaber und Administratoren der Firma ändern die Ansicht für alle.",
      },
      notFound: {
        title: "Übersicht nicht gefunden",
        description:
          "Es gibt keine Übersicht mit diesem Namen, die Sie ändern können.",
      },
      conflict: {
        title: "Ansicht geändert",
        description:
          "Die Ansicht wurde inzwischen geändert. Laden Sie die Seite neu.",
      },
      network: {
        title: "Keine Verbindung",
        description:
          "Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.",
      },
      server: {
        title: "Ansicht nicht gespeichert",
        description:
          "Der Server konnte Ihre Ansicht nicht speichern. Versuchen Sie es erneut.",
      },
      unknown: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Ihre Ansicht wurde nicht gespeichert. Versuchen Sie es erneut.",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
      },
    },
    success: {
      title: "Ansicht gespeichert",
      description: "Die Übersicht zeigt Ihre Blöcke.",
    },
  },
};
