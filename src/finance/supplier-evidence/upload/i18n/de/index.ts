import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lieferantenrechnung hochladen",
  titleShort: "Rechnung hochladen",
  description:
    "Wähle ein PDF oder ein Foto der Rechnung. Prüfe die Angaben, bevor du den Entwurf speicherst.",
  tags: {
    finance: "Finanzen",
    suppliers: "Lieferanten",
  },
  success: {
    title: "Rechnung ausgelesen",
    description: "Prüfe die Felder und die passende Zahlung.",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, das die Rechnung erhalten hat.",
    },
    vendorId: {
      label: "Lieferant",
      description: "Der Lieferant, der die Rechnung geschickt hat.",
    },
    file: {
      label: "Rechnungsdatei",
      description:
        "PDF, JPG oder PNG. Bei PDFs mit Text werden einige Felder ausgefüllt. Übertrage die Angaben aus einem Foto selbst.",
    },
    filename: {
      label: "Dateiname",
      description: "Unter diesem Namen wird das Original abgelegt.",
    },
    debitAccountId: {
      label: "Buchen auf Konto",
      description:
        "Aufwandskonto für diese Rechnung oder bei Aufladungen das Konto für Vorauszahlungsguthaben. Leer nimmt das Konto aus dem Mailabsender des Lieferanten.",
    },
    dryRun: {
      label: "Nur auslesen, nicht speichern",
      description:
        "Zeigt das Ergebnis und die passende Zahlung, ohne eine Rechnung zu speichern.",
    },
    reference: {
      label: "Rechnungsnummer",
      description: "Korrigiere sie, falls falsch gelesen.",
    },
    date: {
      label: "Rechnungsdatum",
      description: "Das Datum auf der Rechnung.",
    },
    currency: {
      label: "Währung",
      description: "Währung der Rechnung.",
    },
    grossAmount: {
      label: "Bruttobetrag",
      description:
        "Der Rechnungsbetrag inklusive Steuer, mit Punkt als Dezimaltrenner, z. B. 119.00.",
    },
    taxAmount: {
      label: "Steuer",
      description: "Die ausgewiesene Steuer. 0, wenn keine ausgewiesen ist.",
    },
    bankDraftBillId: {
      label: "Zahlung schon gebucht",
      description:
        "Eine aus der Bankzahlung angelegte Rechnung, die noch auf diesen Beleg wartet.",
    },
  },
  response: {
    extracted: "Aus dem PDF gelesen",
    outcome: "Ergebnis",
    issue: "Problem beim Auslesen",
    missing: "Fehlt noch",
    billId: "Rechnung",
    archivedOriginalId: "Abgelegtes Original",
    bankMatches: "Passende Bankzahlungen",
  },
  enums: {
    outcome: {
      preview: "Vorschau",
      created: "Rechnungsentwurf gespeichert",
      linked: "Mit der Bankzahlung verknüpft",
      existing: "Schon erfasst",
      needsFields: "Angaben fehlen",
    },
    issue: {
      missingFields: "Nicht alle Angaben ließen sich lesen. Ergänze den Rest.",
      conflictingDocuments:
        "Das PDF enthält widersprüchliche Beträge oder mehrere Belege.",
      unreadable: "Übertrage oder prüfe die Angaben anhand des Originals.",
      incomplete: "Das PDF hat mehr als fünf Seiten. Prüfe die Beträge.",
    },
    missing: {
      reference: "Rechnungsnummer",
      date: "Rechnungsdatum",
      currency: "Währung",
      grossAmount: "Bruttobetrag",
      taxAmount: "Steuer",
      debitAccountId: "Konto",
    },
    matchKind: {
      exact: "Gleicher Betrag",
      fx: "Gleicher Betrag nach Währungsumrechnung",
      bankDraft: "Aus der Bank gebucht, wartet auf diese Rechnung",
    },
  },
  widget: {
    dropHint:
      "Zieh ein PDF, JPG oder PNG hierher. Aus PDFs mit Text werden Datum und Beträge ausgelesen. Bei Fotos trägst du beides von Hand ein.",
    otherFile: "Andere Datei wählen",
    choose: "Rechnung auswählen",
    submitPreview: "Rechnung auslesen",
    submitSave: "Rechnungsentwurf speichern",
    noMatches:
      "Noch keine offene Bankzahlung dieses Lieferanten passt zu Betrag und Datum.",
    openBill: "Rechnung öffnen",
    openBankLine: "Zahlung abgleichen",
    daysAfter: "{{days}} Tage nach der Rechnung",
    daysBefore: "{{days}} Tage vor der Rechnung",
    sameDay: "Am Rechnungstag",
    back: "Zurück",
    missingHint: "Ergänze die fehlenden Angaben und lies erneut aus.",
    readTitle: "Was auf der Rechnung steht",
    paymentTitle: "Bankzahlung",
  },
  errors: {
    validation: {
      title: "Rechnung prüfen",
      description: "Mindestens ein Feld fehlt oder ist ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description: "Der Server ist nicht erreichbar. Versuch es noch einmal.",
    },
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich an, um Lieferantenrechnungen hochzuladen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Dafür musst du die Belege dieses Unternehmens verwalten dürfen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Lieferant, Konto oder Rechnung gibt es in diesem Unternehmen nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Rechnung konnte nicht verarbeitet werden. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Widerspricht einer Rechnung",
      description:
        "Eine Rechnung mit dieser Nummer gibt es schon mit anderen Beträgen, oder eine Bankzahlung wartet auf sie. Wähle diese Zahlung.",
    },
    notPdf: "Wähle ein PDF, JPG oder PNG der Rechnung.",
    tooLarge: "Das PDF ist größer als 2 MB.",
    vendorNotFound:
      "Dieser Lieferant existiert nicht oder gehört zu einem anderen Unternehmen.",
    accountUnusable:
      "Wähle ein aktives Aufwandskonto oder für Aufladungen ein Konto für Vorauszahlungsguthaben.",
  },
  billDescription: "Lieferantenrechnung als PDF hochgeladen",
};
