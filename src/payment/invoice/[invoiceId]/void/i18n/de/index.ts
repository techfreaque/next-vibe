import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
    ar: "forderungen",
  },
  post: {
    title: "Rechnung stornieren",
    titleShort: "Rechnung stornieren",
    description:
      "Du kannst einen Entwurf oder eine offene Rechnung stornieren. Eine bezahlte Rechnung kannst du nicht stornieren. Gibt es schon einen Eintrag in der Buchhaltung, wird er rückgängig gemacht.",
    form: {
      title: "Rechnung stornieren",
      description: "Diese Aktion kann nicht rückgängig gemacht werden.",
    },
    response: {
      success: "Rechnung storniert",
      message: "Statusmeldung",
    },
    errors: {
      openingItem:
        "Diese Rechnung stammt aus der Eröffnungsbilanz. Mach den Import rückgängig oder gleiche die Rechnung per Gutschrift oder Ausbuchung bei der Zahlung aus.",
      appliedPayments:
        "Eine Rechnung mit zugeordneten Zahlungen oder Gutschriften kann nicht storniert werden.",
      reversalPosting:
        "Prüfe die Originalbuchung und die offene Buchungsperiode, bevor du die Rechnung stornierst.",
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Parameter",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler",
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
        description: "Rechnung nicht gefunden",
      },
      conflict: {
        title: "Stornierung nicht möglich",
        description: "Bezahlte Rechnungen können nicht storniert werden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Rechnung erfolgreich storniert",
    },
  },
  invoiceId: {
    label: "Rechnungs-ID",
    description: "ID der zu stornierenden Rechnung",
    placeholder: "Rechnungs-ID eingeben",
  },
  widget: {
    customerAfter:
      "Dein Kunde bekommt keine E-Mail und keinen neuen Beleg. Ein geteilter Link zeigt die Rechnung als storniert an. Hast du schon eine Kopie verschickt, sag deinem Kunden, dass er sie nicht mehr bezahlen muss.",
    invoice: "Rechnung",
    total: "Rechnungsbetrag",
    customer: "Kunde",
    openInvoice: "Rechnung öffnen",
    retry: "Erneut versuchen",
    loading: "Rechnung wird geladen …",
    unavailable: "Rechnung nicht verfügbar",
    reversal:
      "Die Rechnung wird ungültig. Der offene Betrag fällt weg und der Eintrag in deiner Buchhaltung wird rückgängig gemacht.",
    cancelOnly: "Die Rechnung wird storniert.",
    ineligible:
      "Nur Entwürfe und unbezahlte Rechnungen ohne Zuordnungen können storniert werden.",
    back: "Zurück",
    submit: "Rechnung stornieren",
    warning:
      "Diese Aktion kann nicht rückgängig gemacht werden. Die Rechnung wird dauerhaft storniert.",
    confirm: "Rechnung stornieren",
    voided: "Rechnung storniert",
    backToList: "Zurück zur Liste",
  },
};
