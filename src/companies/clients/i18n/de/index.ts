import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Mandanten",
  },
  get: {
    title: "Mandantenübersicht",
    titleShort: "Mandanten",
    description:
      "Alle Unternehmen, deren Bücher du führst: offene Posten, fällige Steuermeldungen und Abschlussstand. Öffne eine Zeile für die Aufgabenliste des Unternehmens.",
    success: "Mandanten geladen",
    show: "Aktualisieren",
    empty: "Keine Unternehmen gefunden",
    emptyHint:
      "Du siehst die Unternehmen, in denen du Mitglied bist. Lass dich vom Mandanten als Buchhaltung einladen.",
  },
  fields: {
    search: "Suche",
    searchPlaceholder: "Unternehmensname",
    onlyOpen: "Nur mit offenen Posten",
    onlyOpenHint: "Blendet Unternehmen ohne Aufgaben aus.",
    clients: "Offene Arbeit je Mandant",
    totals: "Summen",
  },
  totals: {
    companies: "Betreute Unternehmen",
    withOpenItems: "{{count}} mit offenen Posten",
    taxFilingsDue: "Fällige Steuermeldungen",
    documentsToBook: "Belege und Bankumsätze zu buchen",
    periodsToClose: "Offene Monatsabschlüsse",
  },
  columns: {
    company: "Unternehmen",
    role: "Deine Rolle",
    openItems: "Offene Posten",
    overdueInvoices: "Überfällige Rechnungen",
    billsToPay: "Zu zahlende Rechnungen",
    toBook: "Zu buchen",
    tax: "Steuermeldungen",
    close: "Abschluss",
  },
  tax: {
    none: "Nichts fällig",
    due: "{{count}} fällig, nächste am {{date}}",
    count: "{{count}} fällig",
  },
  close: {
    open: "{{count}} vergangene Monate offen",
    closedThrough: "Abgeschlossen bis {{period}}",
    none: "Noch kein Monat abgeschlossen",
  },
  roles: {
    owner: "Inhaber",
    admin: "Admin",
    accountant: "Buchhaltung",
    member: "Mitglied",
    viewer: "Lesezugriff",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Einige Felder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich an, um deine Mandanten zu sehen.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Du kannst diese Übersicht nicht öffnen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Nichts gefunden.",
    },
    server: {
      title: "Übersicht fehlgeschlagen",
      description:
        "Die Mandantenübersicht konnte nicht geladen werden. Versuch es erneut.",
    },
    unknown: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Inzwischen geändert",
      description:
        "Die Daten haben sich geändert. Lade neu und versuch es erneut.",
    },
  },
};
