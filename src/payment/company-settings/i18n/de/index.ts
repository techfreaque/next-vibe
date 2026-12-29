import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    settings: "einstellungen",
  },
  settings: {
    stripeAccountLabelHint: "Eine Notiz für Sie. Kunden sehen sie nicht.",
    invalidBic: "Der BIC {{value}} stimmt nicht. Er hat 8 oder 11 Zeichen.",
    invalidIban:
      "Die IBAN {{value}} stimmt nicht. Vergleichen Sie sie mit Ihrem Kontoauszug.",
    noBankHint:
      "Kunden sehen nicht, wohin sie überweisen sollen. Tragen Sie Kontoinhaber und IBAN ein.",
    noBankTitle: "Auf Ihren Rechnungen steht kein Bankkonto",
    title: "Zahlungseinstellungen",
    titleShort: "Einstellungen",
    description:
      "Wohin Ihre Kunden das Geld überweisen und ob sie online bezahlen können.",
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
      "Wählen Sie ein Unternehmen, um seine Zahlungseinstellungen zu sehen",
    retry: "Erneut versuchen",
    noBankAction: "Bankkonto eintragen",
  },
  fields: {
    companyId: "Firma",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Prüfen Sie Daten, Beträge und Pflichtfelder.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Verbindung prüfen und erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um Zahlungseinstellungen zu verwalten.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Ihre Unternehmensrolle erlaubt diese Aktion nicht.",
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
      description: "Ihre Änderungen befinden sich noch im Formular.",
    },
    conflict: {
      title: "Aktion blockiert",
      description: "Prüfen Sie den Status der Rechnung oder Einstellungen.",
    },
  },
};
