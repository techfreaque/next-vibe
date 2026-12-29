import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    settings: "einstellungen",
  },
  settings: {
    stripeAccountLabelHint: "Eine Notiz für dich. Kunden sehen sie nicht.",
    invalidBic: "Der BIC {{value}} stimmt nicht. Er hat 8 oder 11 Zeichen.",
    invalidIban:
      "Die IBAN {{value}} ist ungültig. Vergleiche sie mit deinem Kontoauszug.",
    noBankHint:
      "Kunden sehen nicht, wohin sie überweisen sollen. Trage Kontoinhaber und IBAN ein.",
    noBankTitle: "Auf deinen Rechnungen stehen keine Bankdaten",
    title: "Zahlungseinstellungen",
    titleShort: "Einstellungen",
    description:
      "Hier legst du fest, wohin deine Kunden überweisen und ob sie online bezahlen können.",
    saveTitle: "Zahlungseinstellungen ändern",
    saveSuccess: "Gespeichert",
    loadSuccess: "Zahlungseinstellungen geladen",
    bankSection: "Überweisung",
    bankAccountHolder: "Kontoinhaber",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Online bezahlen",
    stripeEnabled: "Zahlungslink auf jede Rechnung setzen",
    stripeAccountLabel: "Name des Zahlungskontos",
    stripeClearingAccountId: "Buchungskonto für Online-Zahlungen",
    autoBookStripePayments: "Online-Zahlungen von selbst buchen",
    onlinePaymentProvider: "Zahlungsanbieter",
    onlinePaymentsPaused:
      "Es ist kein Zahlungsanbieter verbunden, deshalb haben Rechnungen keinen Zahlungslink. Kunden zahlen per Überweisung.",
    recurringSection: "Wiederkehrende Rechnungen",
    recurringInvoicesEnabled:
      "Wiederkehrende Rechnungen am Termin von selbst schreiben",
    saveAction: "Speichern",
    editAction: "Ändern",
    notConfigured: "Nicht angegeben",
    enabledLabel: "An",
    disabledLabel: "Aus",
    back: "Zurück",
    openRecurring: "Alle ansehen",
    pickCompany:
      "Wähle ein Unternehmen, um seine Zahlungseinstellungen zu sehen",
    retry: "Erneut versuchen",
    noBankAction: "Bankkonto eintragen",
  },
  fields: {
    companyId: "Firma",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Prüfe Daten, Beträge und Pflichtfelder.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Verbindung prüfen und erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Zahlungseinstellungen zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Eintrag nicht gefunden",
      description: "Firma, Rechnung oder Zeitplan existiert nicht.",
    },
    server: {
      title: "Vorgang fehlgeschlagen",
      description: "Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Deine Änderungen stehen noch im Formular.",
    },
    conflict: {
      title: "Aktion blockiert",
      description: "Prüfe den Status der Rechnung oder die Einstellungen.",
    },
  },
};
