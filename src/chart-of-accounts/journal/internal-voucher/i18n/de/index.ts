import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "buchungsjournal",
    voucher: "interner-beleg",
  },
  list: {
    title: "Interne Belege",
    titleShort: "Interne Belege",
    description:
      "Finde interne Buchungsbelege und öffne die zugehörigen Journaleinträge.",
    success: "Interne Belege geladen",
    empty: "Für dieses Unternehmen wurden noch keine internen Belege gebucht.",
    createAction: "Neuer interner Beleg",
    openJournal: "Journaleintrag öffnen",
    back: "Zurück",
    postedLabel: "Gebuchte Belege",
  },
  create: {
    title: "Internen Beleg buchen",
    titleShort: "Neuer Beleg",
    description:
      "Erstelle einen internen Beleg von Hand oder aus einer Vorlage und buche ihn gleich.",
    success: "Interner Beleg gebucht",
    replayNotice:
      "Idempotente Wiederholung: bestehender Beleg {{voucherNumber}} zurückgegeben.",
    postedNotice:
      "Beleg {{voucherNumber}} gebucht und mit Journaleintrag {{entryNumber}} verknüpft.",
    submitAction: "Internen Beleg buchen",
    templateSection: "Optionale Vorlage",
    selectTemplate: "Buchungsvorlage auswählen",
    noTemplate: "Manuelle Buchung (ohne Vorlage)",
    loadTemplate: "Vorlagenzeilen laden",
    voucherSection: "Belegdaten",
    linesSection: "Ausgeglichene Buchungszeilen",
    previewSection: "Saldovorschau",
    addLine: "Zeile hinzufügen",
    removeLine: "Entfernen",
    totalDebit: "Summe Soll",
    totalCredit: "Summe Haben",
    balanced: "Ausgeglichen",
    unbalanced: "Unausgeglichen ({{diff}})",
    openJournal: "Journaleintrag anzeigen",
    backToList: "Alle internen Belege",
    readOnlyNotice: "Du kannst das Hauptbuch dieses Unternehmens ansehen.",
    debitSide: "Soll",
    creditSide: "Haben",
    selectAccount: "Konto auswählen",
  },
  voucherType: {
    GENERAL: "Allgemein",
    ACCRUAL: "Abgrenzung (Rückstellung/Antizipation)",
    DEFERRAL: "Rechnungsabgrenzung",
    PROVISION: "Rückstellung",
    ESTIMATED_ITEM: "Schätzposten",
    ADJUSTMENT: "Korrekturbuchung",
  },
  voucherStatus: {
    POSTED: "Gebucht",
    REVERSED: "Storniert",
  },
  fields: {
    companyId: "Unternehmen",
    voucherId: "Beleg-ID",
    templateId: "Buchungsvorlage",
    voucherType: "Belegart",
    accountingDate: "Buchungsdatum",
    currency: "Währung",
    description: "Beschreibung",
    evidenceReference: "Belegreferenz",
    memo: "Notiz",
    idempotencyKey: "Idempotenzschlüssel",
    lines: "Buchungszeilen",
    accountId: "Konto",
    accountCode: "Kontonummer",
    accountName: "Kontobezeichnung",
    side: "Seite",
    amount: "Betrag",
    lineDescription: "Zeilenbeschreibung",
    voucherNumber: "Belegnummer",
    journalEntryId: "Journaleintrag-ID",
    journalEntryNumber: "Journaleintrag",
    periodId: "Buchungsperiode",
    status: "Status",
    total: "Gesamt",
    page: "Seite",
    pageSize: "Seitengröße",
    totalDebit: "Summe Soll",
    totalCredit: "Summe Haben",
    createdAt: "Erstellt am",
    idempotentReplay: "Idempotente Wiederholung",
    vouchers: "Interne Belege",
  },
  placeholders: {
    evidenceReference: "z. B. BEL-2026-014 / Vermerk Nr. 12",
    description: "Beschreib die Umbuchung oder den internen Beleg",
    memo: "Optionale interne Prüfnotiz",
    idempotencyKey: "Optionaler eindeutiger Schlüssel gegen Doppelbuchungen",
    lineDescription: "Zeilennotiz",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um interne Belege zu öffnen.",
    },
    validation: {
      title: "Ungültige Belegdaten",
      description:
        "Prüfe die Eingaben, die Konten und ob Soll und Haben übereinstimmen.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast für diese Aktion keine Berechtigung in diesem Unternehmen.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Der angeforderte Beleg oder die Vorlage wurde nicht gefunden.",
    },
    conflict: {
      title: "Buchungskonflikt",
      description:
        "Der Beleg kann nicht in eine geschlossene oder gesperrte Periode gebucht werden.",
    },
    server: {
      title: "Serverfehler",
      description: "Der interne Beleg konnte derzeit nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bei der Verarbeitung des internen Belegs ist ein Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Verbindung wurde bei der Verarbeitung unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast ungespeicherte Änderungen in diesem Formular.",
    },
    periodClosed:
      "Keine offene Buchungsperiode deckt das ausgewählte Buchungsdatum ab.",
    invalidDate: "Gib ein gültiges Datum ein (JJJJ-MM-TT).",
    invalidEvidence: "Gib eine Belegreferenz mit 1 bis 200 Zeichen ein.",
    missingDescription:
      "Schreib eine Beschreibung oder wähle eine Vorlage, die eine Beschreibung enthält.",
    missingLines:
      "Erfasse mindestens zwei Zeilen, bei denen Soll und Haben übereinstimmen, oder wähle eine Vorlage.",
    unbalancedLines:
      "Die Summen von Soll und Haben müssen exakt gleich und positiv sein.",
    invalidAccount:
      "Jede Zeile muss ein aktives, bebuchbares Konto dieses Unternehmens angeben.",
    currencyMismatch:
      "Alle Buchungszeilen müssen die Buchungswährung des Unternehmens verwenden.",
    templateNotFound:
      "Die ausgewählte Buchungsvorlage wurde für dieses Unternehmen nicht gefunden.",
  },
};
