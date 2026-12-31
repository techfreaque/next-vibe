import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "Verkäufe je Währung",
  },
  category: "Verkauf",
  tags: {
    sales: "Verkauf",
    register: "Verkaufsjournal",
  },
  enums: {
    channel: {
      website: "Website",
      pos: "Ladenkasse",
      invoice: "Rechnung",
    },
    kind: {
      sale: "Verkauf",
      refund: "Erstattung",
    },
  },
  list: {
    title: "Alle Verkäufe",
    titleShort: "Alle Verkäufe",
    description:
      "Sieh alle Verkäufe und Erstattungen in einer Liste. Zahlungen über die Website, Rechnungen und Ladenkasse erscheinen mit dem Datum des Geldeingangs.",
    fields: {
      companyId: {
        label: "Unternehmen",
        description:
          "Wähle das Unternehmen, dessen Verkäufe du sehen möchtest.",
      },
      search: {
        label: "Suche",
        description: "Nummer oder Kundenname.",
        placeholder: "Nummer oder Kunde",
      },
      channel: {
        label: "Kanal",
        description: "Wo der Verkauf stattfand.",
        placeholder: "Alle Kanäle",
      },
      kind: {
        label: "Art",
        description: "Verkäufe oder Erstattungen.",
        placeholder: "Verkäufe und Erstattungen",
      },
      from: { label: "Von", description: "Erster Tag (Rechnungsdatum)." },
      to: { label: "Bis", description: "Letzter Tag (Rechnungsdatum)." },
      page: { label: "Seite", description: "Seitennummer." },
      pageSize: { label: "Pro Seite", description: "Zeilen pro Seite." },
    },
    response: {
      total: "Anzahl Verkäufe",
      currentPage: "Seite",
      pageSizeApplied: "Pro Seite",
      pageCount: "Seiten",
      selectedCompanyId: "Unternehmen",
      sales: "Verkäufe",
      id: "ID",
      source: "Beleg",
      day: "Datum",
      number: "Nummer",
      customerName: "Kunde",
      channel: "Kanal",
      provider: "Zahlungsanbieter",
      kind: "Art",
      currency: "Währung",
      amount: "Betrag",
      pageTotals: "Summe dieser Seite",
      totals: "Summen je Währung",
    },
    widget: {
      loading: "Verkäufe werden geladen...",
      empty: "Keine Verkäufe in diesem Zeitraum.",
      emptyHint:
        "Zahlungen über die Website, Rechnungen und Kassenverkäufe erscheinen hier am Tag der Zahlung.",
      noMatch: "Kein Verkauf passt zu diesen Filtern.",
      count: "{{shown}} von {{total}} Verkäufen",
      previous: "Zurück",
      next: "Weiter",
      pageOf: "Seite {{page}} von {{pages}}",
      noCustomer: "Ohne Kunde",
      presetThisYear: "Dieses Jahr",
      presetRefunds: "Erstattungen",
      presetWebsite: "Website",
      all: "Alle",
    },
    errors: {
      validation: {
        title: "Eingabe prüfen",
        description: "Ein Filterwert ist ungültig.",
      },
      unauthorized: {
        title: "Melde dich zuerst an",
        description: "Melde dich an, um deine Verkäufe zu sehen.",
      },
      forbidden: {
        title: "Kein Zugriff auf dieses Unternehmen",
        description: "Du bist kein Mitglied dieses Unternehmens.",
      },
      conflict: {
        title: "Daten geändert",
        description:
          "Die Daten haben sich beim Laden geändert. Lade die Liste neu.",
      },
      server: {
        title: "Verkäufe nicht geladen",
        description:
          "Der Server konnte die Verkäufe nicht laden. Versuche es erneut.",
      },
      unknown: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Die Verkäufe ließen sich nicht laden. Versuche es erneut.",
      },
      network: {
        title: "Keine Verbindung",
        description: "Prüfe deine Internetverbindung und versuche es erneut.",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen gibt es nicht oder es wurde entfernt.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen.",
      },
    },
    success: {
      title: "Verkäufe geladen",
      description: "Alle Verkäufe und Erstattungen des Zeitraums.",
    },
  },
};
