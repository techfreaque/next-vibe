import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "zahlung", invoice: "rechnung" },
  title: "Kundenguthaben ausgleichen",
  description:
    "Gib einem Kunden zurück, was er über die Rechnung hinaus bezahlt hat, etwa nach einer Gutschrift. Oder behalte es für seine nächste Rechnung.",
  invoiceId: {
    label: "Rechnung",
    description: "Die bezahlte Rechnung, auf der der Kunde ein Guthaben hat",
  },
  use: {
    label: "Was passiert mit dem Geld?",
    description:
      "Zurückzahlen oder für die nächste Rechnung des Kunden behalten",
  },
  enums: {
    use: {
      payBack: "Zurückzahlen",
      nextInvoice: "Für die nächste Rechnung behalten",
    },
  },
  amount: {
    label: "Betrag",
    description: "Leer lassen für das ganze Guthaben",
  },
  date: {
    label: "Zurückgezahlt am",
    description: "Der Tag, an dem das Geld dein Konto verlässt",
  },
  accountNodeId: {
    label: "Vom Konto",
    description: "Leer lassen, dann gilt dein Hauptkonto",
  },
  response: {
    settledAmount: "Ausgeglichener Betrag",
    remainingCredit: "Restguthaben",
    currency: "Währung",
  },
  success: {
    title: "Guthaben ausgeglichen",
    description: "Das Kundenguthaben ist in den Büchern ausgeglichen.",
  },
  widget: {
    owed: "Der Kunde hat {{amount}} zu viel bezahlt.",
    back: "Zurück zur Rechnung",
    payBack: "Rückzahlung buchen",
    keep: "Guthaben behalten",
    paidBack:
      "{{amount}} sind als zurückgezahlt gebucht. Überweise das Geld von deinem Bankkonto, falls das noch nicht passiert ist.",
    kept: "{{amount}} bleiben gutgeschrieben. Du kannst sie mit der nächsten offenen Rechnung des Kunden verrechnen.",
  },
  problems: {
    amount:
      "Gib einen Betrag zwischen einem Cent und dem Guthaben des Kunden ein.",
    date: "Der Tag der Rückzahlung darf nicht in der Zukunft liegen.",
    bankAccount: "Wähle ein aktives Bank- oder Kassenkonto dieser Firma.",
    advanceAccount:
      "Diese Firma hat kein Konto für erhaltene Anzahlungen. Lege eines im Kontenplan an oder zahle das Geld zurück.",
    noCustomer:
      "Auf dieser Rechnung fehlt der Kunde, deshalb kann das Guthaben auf keine nächste Rechnung warten. Zahle es zurück.",
    missingRate:
      "Für diesen Tag fehlt ein Wechselkurs. Trage ihn bei den Wechselkursen ein.",
    posting:
      "Prüfe den Tag, die offene Buchungsperiode und die Konten der Rechnung.",
  },
  errors: {
    validation: {
      title: "Prüfe deine Eingaben",
      description: "Einige Felder sind ungültig",
    },
    network: { title: "Netzwerkfehler", description: "Prüfe deine Verbindung" },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Rechnungen zu verwalten",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Du brauchst die Berechtigung, diese Rechnung zu verwalten",
    },
    notFound: {
      title: "Rechnung nicht gefunden",
      description: "Diese Rechnung gibt es nicht",
    },
    server: {
      title: "Serverfehler",
      description: "Das Guthaben konnte nicht ausgeglichen werden",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist passiert",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast deine Änderungen noch nicht gespeichert",
    },
    conflict: {
      title: "Auf dieser Rechnung hat der Kunde kein Guthaben",
      description:
        "Ausgleichen lässt sich nur, was über die Rechnung hinaus bezahlt wurde",
    },
  },
};
