import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Geplant",
      overdue: "Überfällig",
      held: "Zurückgestellt",
      inBatch: "Im Zahlungslauf",
    },
    dateSource: {
      dueDate: "Fälligkeit",
      discount: "Skontofrist",
      manual: "Manuell gesetzt",
      billDate: "Rechnungsdatum",
    },
  },
  tags: {
    bills: "Lieferantenrechnungen",
    paymentPlan: "Zahlungsplan",
  },
  plan: {
    title: "Zahlungsplan",
    titleShort: "Plan",
    description:
      "Wann welche offene Lieferantenrechnung bezahlt wird und mit welchem Betrag. Skonto wird am letzten Skontotag gezahlt, alles andere zur Fälligkeit.",
    success: "Zahlungsplan geladen",
    show: "Plan anzeigen",
    release: "Zahlungslauf erstellen",
    batches: "Zahlungsläufe",
    empty: "Nichts zu bezahlen",
    emptyMessage:
      "Es sind keine erfassten oder freigegebenen Lieferantenrechnungen offen.",
    notApproved: "noch nicht freigegeben",
    change: "Ändern",
    hold: "Zurückstellen",
    unhold: "Freigeben",
  },
  schedule: {
    title: "Zahlung ändern",
    titleShort: "Zahlung",
    description:
      "Zahltag verschieben, nur einen Teil zahlen oder die Rechnung zurückstellen. Leere Felder bleiben unverändert.",
    success: "Gespeichert",
    submit: "Speichern",
  },
  release: {
    title: "Zahlungslauf erstellen",
    titleShort: "Zahlungslauf",
    description:
      "Nimmt alle freigegebenen Rechnungen, die bis zum Zahltag geplant sind, in einen Zahlungslauf. Eine zweite Person gibt ihn frei, bevor die Bankdatei exportiert werden kann.",
    success: "Zahlungslauf erstellt",
    submit: "Zahlungslauf erstellen",
    created:
      "{{count}} Rechnungen, {{amount}}, Ausführung am {{date}}. Er wartet jetzt auf Freigabe.",
    openBatch: "Zahlungslauf öffnen",
    skippedTitle: "{{count}} Rechnungen nicht aufgenommen",
    reasons: {
      held: "zurückgestellt",
      notApproved: "noch nicht freigegeben",
      noIban: "keine Bankverbindung (IBAN) auf der Rechnung",
    },
  },
  fields: {
    companyId: "Unternehmen",
    until: "Planen bis",
    untilHint:
      "Zeigt Rechnungen, die bis zu diesem Tag zu zahlen sind (JJJJ-MM-TT). Leer bedeutet vier Wochen voraus.",
    totals: "Summen",
    days: "Zahlungen pro Tag",
    bills: "Rechnungen",
    billId: "Rechnung",
    plannedDate: "Zahlen am",
    plannedDateHint: "Tag, an dem die Zahlung rausgeht (JJJJ-MM-TT).",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Zahlbetrag",
    plannedAmountHint: "Für eine Teilzahlung. Leer zahlt den offenen Betrag.",
    onHold: "Zurückstellen",
    onHoldHint:
      "Eine zurückgestellte Rechnung bleibt aus allen Zahlungsläufen draußen, bis Sie sie freigeben.",
    holdReason: "Grund",
    note: "Notiz",
    reset: "Wieder automatisch",
    resetHint:
      "Verwirft Ihre Änderungen; der Plan nimmt wieder Fälligkeit oder Skontofrist.",
    payDate: "Alles zahlen, was geplant ist bis",
    payDateHint:
      "Alle freigegebenen Rechnungen mit Zahltag an oder vor diesem Tag (JJJJ-MM-TT).",
    currency: "Währung",
    currencyHint:
      "Ein Zahlungslauf je Währung. Leer heißt Unternehmenswährung.",
    batchNumber: "Zahlungslauf",
    billCount: "Rechnungen",
    executionDate: "Ausführungsdatum",
    skipped: "Nicht aufgenommen",
    due: "Zu zahlen",
    overdue: "Davon überfällig",
    discounts: "Noch mögliches Skonto",
    amount: "Betrag",
    supplier: "Lieferant",
    billNumber: "Rechnungsnummer",
    dueDate: "Fällig",
    dateSource: "Warum dieser Tag",
    status: "Status",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Bitte melden Sie sich an, um fortzufahren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Um den Zahlungsplan zu ändern, brauchen Sie in diesem Unternehmen die Rolle Buchhaltung, Admin oder Inhaber.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diese Rechnung oder dieses Unternehmen gibt es nicht.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Die Änderung wurde nicht gespeichert. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben Änderungen, die noch nicht gespeichert sind.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Datensatz hat sich geändert oder hat den falschen Status. Neu laden und erneut versuchen.",
    },
    untilInPast: "Das Planende liegt in der Vergangenheit.",
    billNotFound: "Diese Rechnung gibt es nicht.",
    billNotOpen:
      "Diese Rechnung ist bezahlt, storniert oder noch ein Entwurf und steht deshalb nicht im Plan.",
    billInBatch:
      "Diese Rechnung steckt schon im Zahlungslauf {{batchNumber}}. Stornieren Sie den Lauf, um sie zu ändern.",
    dateInPast: "Der Zahltag liegt in der Vergangenheit.",
    amountAboveOpen: "Der Betrag ist höher als der offene Rest ({{open}}).",
    nothingToPay:
      "Bis {{date}} sind keine freigegebenen Rechnungen in {{currency}} geplant.",
  },
};
