import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
    ar: "forderungen",
    creditNote: "gutschrift",
  },
  post: {
    title: "Gutschrift erstellen",
    titleShort: "Gutschrift erstellen",
    description:
      "Zieh einen Betrag von einer ausgestellten Rechnung ab. Die Umsatzsteuer wird mit angepasst.",
    form: {
      title: "Gutschrift erstellen",
      description: "Gutschrift gegen eine bestehende Rechnung ausstellen",
    },
    response: {
      success: "Gutschrift erstellt",
      message: "Statusmeldung",
      creditNote: {
        title: "Gutschrift",
        subtitle: "Details der erstellten Gutschrift",
        id: "Gutschrift-ID",
        invoiceId: "Ursprüngliche Rechnungs-ID",
        companyId: "Unternehmens-ID",
        currency: "Währung",
        status: "Status",
        amount: "Betrag",
        reason: "Grund",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
      },
    },
    errors: {
      invalidCorrection:
        "Gib einen anderen Preis ein. Die Differenz muss mindestens einen Cent betragen.",
      alreadyCorrected:
        "Dieser Preis wurde schon korrigiert. Öffne die Gutschrift, um die Korrektur zu sehen.",
      creditLines:
        "Verwende positive Mengen und die Umsatzsteuersätze der ursprünglichen Rechnung.",
      creditLimit:
        "Das ist mehr, als du auf dieser Rechnung noch gutschreiben kannst.",
      originalPosting:
        "Kläre vor der Gutschrift, wie die ursprüngliche Rechnung gebucht wurde.",
      posting:
        "Prüfe die Unternehmenswährung, die offene Buchungsperiode und die ursprünglichen Buchungskonten.",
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
        title: "Gutschrift nicht möglich",
        description:
          "Gutschriften können nur für offene oder bezahlte Rechnungen ausgestellt werden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description:
        "Die Gutschrift ist erstellt und in der Buchhaltung erfasst.",
    },
    widget: {
      correctionHint: "Gib den richtigen Preis ein.",
      correctPrice: "Rechnungspreis korrigieren",
      chooseLine: "Bei welchem Artikel stimmt der Preis nicht?",
      newPrice: "Richtiger Einzelpreis ohne Umsatzsteuer",
      openAfter: "Nach der Korrektur noch offen {{amount}}",
      sentNote: "Gutschrift gesendet",
      resendNote: "Erneut senden",
      prepareSupplement: "Zusatzrechnung vorbereiten",
      openAfterSupplement:
        "Wenn du die Zusatzrechnung ausstellst, schuldet dir der Kunde insgesamt {{amount}}.",
      supplementHint:
        "Stell die zusätzlichen {{amount}} separat in Rechnung. Was du schon als Zahlung erfasst hast, bleibt auf der ursprünglichen Rechnung.",
      supplementLine: "{{item}} (Preisdifferenz zu {{reference}})",
      sendNote: "Gutschrift senden",
      readFailed: "Die gewählte Rechnung konnte nicht geladen werden.",
      retryRead: "Rechnung erneut laden",
      number: "Gutschriftnummer",
      amountLabel: "{{label}} · {{amount}}",
      available: "Höchstens möglich",
      dismiss: "Schließen",
      namedSource: "Ursprungsrechnung {{reference}}",
      sourceInvoice: "Ursprungsrechnung",
      changeInvoice: "Rechnung wechseln",
      openNamedNote: "Gutschrift {{reference}} öffnen",
      openNote: "Gutschrift öffnen",
      itemsHint:
        "Ändere Menge oder Preis auf das, was du gutschreibst. Du prüfst alles noch einmal, bevor du die Gutschrift ausstellst.",
      remainsAfter: "Korrigierter Rechnungsbetrag {{amount}}",
      settleCredit: "Zurückzahlen oder behalten",
      reviewCredit: "Gutschrift prüfen",
      backToItems: "Zurück zu den Positionen",
      reviewStep: "Positionen der Gutschrift",
      openNamedSource: "Rechnung {{reference}} öffnen",
      openSource: "Ursprungsrechnung öffnen",
      chooseInvoice: "Ausgestellte Rechnung auswählen",
      modes: {
        amount: "Einen Betrag",
        items: "Einzelne Positionen",
        full: "Gesamte Rechnung",
      },
      amountQuestion: "Wie viel war zu viel?",
      amountHint: "Mit Umsatzsteuer. Sie wird gleich mit korrigiert.",
      amountLimit:
        "Höchstens {{amount}} sind möglich. Gib einen kleineren Betrag ein.",
      amountLine: "Preiskorrektur zu {{reference}}",
      partial: "Einzelne Positionen",
      creditTotal: "Diesen Betrag ziehst du vom Rechnungsbetrag ab",
      unavailable: "Für diese Rechnung ist keine Gutschrift möglich.",
      issue: "Gutschrift ausstellen",
      issued: "Gutschrift ausgestellt",
      back: "Zurück",
      submit: "Gutschrift erstellen",
    },
  },
  invoiceId: {
    label: "Rechnungs-ID",
    description: "Die zu gutschreibende Rechnung",
    placeholder: "Rechnungs-ID eingeben",
  },
  companyId: {
    label: "Unternehmens-ID",
    description: "Unternehmen, das die Gutschrift ausstellt",
    placeholder: "Unternehmens-ID eingeben",
  },
  reason: {
    label: "Grund",
    description: "Warum diese Gutschrift ausgestellt wird",
    placeholder: "Grund für die Gutschrift beschreiben",
  },
  lineItems: {
    label: "Positionen",
    description:
      "Optionale Teilgutschrift-Positionen. Ohne Angabe wird eine Vollgutschrift angewendet.",
    placeholder: "",
  },
};
