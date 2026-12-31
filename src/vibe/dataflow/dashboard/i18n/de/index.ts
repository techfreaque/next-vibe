import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "dashboard",
  },
  view: {
    period: "Zeitraum",
    periodOwn: "Standardzeiträume",
    periods: {
      today: "Heute",
      "this-month": "Dieser Monat",
      "last-month": "Letzter Monat",
      "this-quarter": "Dieses Quartal",
      "last-quarter": "Letztes Quartal",
      "this-year": "Dieses Jahr",
      "last-year": "Letztes Jahr",
      "last-7-days": "Letzte 7 Tage",
      "last-30-days": "Letzte 30 Tage",
      "last-12-months": "Letzte 12 Monate",
    },
    readAt: "Stand: {{time}}",
    allRows: "Alle {{count}} anzeigen",
    firstRows: "Die ersten {{count}} anzeigen",
    fewerRows: "Weniger anzeigen",
    sortBy: "Nach {{column}} sortieren",
    more: "Weitere Zahlen zeigen",
    less: "Weniger Zahlen zeigen",
    empty: "Noch nichts vorhanden",
    comparedWith: {
      previous: "Verglichen mit dem Zeitraum davor",
      "last-year": "Verglichen mit dem Vorjahr",
    },
    target: "von {{target}}",
    size: "Beginn",
    states: {
      ok: "In Ordnung",
      warning: "Bitte ansehen",
      critical: "Jetzt handeln",
      unknown: "Unbekannt",
    },
    noBlocks: "Diese Übersicht ist leer",
    noBlocksHint: "Füge die Zahlen hinzu, die du jeden Tag sehen willst.",
  },
  edit: {
    start: "Anpassen",
    done: "Fertig",
    add: "Block hinzufügen",
    addTitle: "Welche Zahl möchtest du sehen?",
    search: "Zahlen suchen",
    noFigures: "Keine Zahl passt zu deiner Suche.",
    undo: "Rückgängig",
    reset: "Zurücksetzen",
    resetHint: "Zurück zur Ansicht vor deinen Änderungen",
    resetCompany: "Standard für die ganze Firma",
    share: "Für die ganze Firma übernehmen",
    shared: "Alle in der Firma sehen jetzt diese Ansicht.",
    companyLayout: "Du siehst die Ansicht deiner Firma.",
    defaultLayout: "Du siehst die Standardansicht.",
    ownLayout: "Du siehst deine eigene Ansicht.",
    drag: "Zum Verschieben ziehen",
    earlier: "{{name}} nach vorn",
    later: "{{name}} nach hinten",
    remove: "{{name}} entfernen",
    settings: "Einstellungen für {{name}}",
    place: "Platz",
    placeFirst: "Immer sichtbar",
    placeMore: "Unter „Weitere Zahlen zeigen“",
    display: "Anzeigen als",
    width: "Breite",
    heading: "Überschrift",
    period: "Zeitraum",
    dashboardPeriod: "Zeitraum des Dashboards",
    topRows: "Zeilen",
    allRows: "Alle Zeilen",
    compare: "Vergleichen mit",
    compareNone: "Keinem Zeitraum",
    comparisons: {
      previous: "Dem Zeitraum davor",
      "last-year": "Dem gleichen Zeitraum im Vorjahr",
    },
    windowSize: "Anzahl der Werte",
    limitColumn: "Zeilen markieren nach",
    noColumn: "Keiner Spalte",
    limit: "Warnen, wenn der Wert",
    noLimit: "Nie",
    above: "über … liegt",
    below: "unter … liegt",
    limitValue: "Grenzwert",
    smooth: "Berechnen",
    smoothNone: "Unverändert",
    indicators: {
      average: "Durchschnitt der letzten {{count}}",
      sum: "Summe der letzten {{count}}",
      trend: "Trend der letzten {{count}}",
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
      "Lege fest, welche Zahlen die Übersicht zeigt, in welcher Reihenfolge und Größe. Speichere die Ansicht für dich oder für die ganze Firma.",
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
          "Die Blöcke der Reihe nach: Quelle, Anzeige und Breite. Lass das Feld leer, um zur vorherigen Ansicht zurückzukehren.",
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
        description: "Melde dich an, um deine Übersicht zu ändern.",
      },
      forbidden: {
        title: "Nur für Firmenadministratoren",
        description:
          "Nur Inhaber und Administratoren der Firma ändern die Ansicht für alle.",
      },
      notFound: {
        title: "Übersicht nicht gefunden",
        description:
          "Es gibt keine Übersicht mit diesem Namen, die du ändern kannst.",
      },
      conflict: {
        title: "Ansicht geändert",
        description:
          "Die Ansicht wurde inzwischen geändert. Lade die Seite neu.",
      },
      network: {
        title: "Keine Verbindung",
        description: "Prüfe deine Internetverbindung und versuche es erneut.",
      },
      server: {
        title: "Ansicht nicht gespeichert",
        description:
          "Der Server konnte deine Ansicht nicht speichern. Versuche es erneut.",
      },
      unknown: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Deine Ansicht wurde nicht gespeichert. Versuche es erneut.",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen.",
      },
    },
    success: {
      title: "Ansicht gespeichert",
      description: "Die Übersicht zeigt deine Blöcke.",
    },
  },
};
