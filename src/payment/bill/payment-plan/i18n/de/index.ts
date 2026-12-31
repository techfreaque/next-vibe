import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Geplant",
      held: "Zurückgestellt",
      inBatch: "Im Zahlungslauf",
      awaitingBank: "Bezahlt, wartet auf den Bankabgleich",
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
    payDue: "Fällige Rechnungen bezahlen",
    noDueDate: "Keine Fälligkeit hinterlegt",
    batchAmountHint:
      "Hier siehst du den aktuellen Planbetrag. Den gespeicherten Betrag findest du im Zahlungslauf.",
    title: "Zahlungsplan",
    titleShort: "Zahlungsplan",
    description:
      "Wann welche offene Lieferantenrechnung bezahlt wird und mit welchem Betrag. Skonto wird am letzten Skontotag gezahlt, alles andere zur Fälligkeit.",
    success: "Zahlungsplan geladen",
    release: "Zahlungslauf erstellen",
    batches: "Zahlungsläufe",
    empty: "Nichts zu bezahlen",
    emptyMessage:
      "Es sind keine erfassten oder freigegebenen Lieferantenrechnungen offen.",
    addIban: "Bankkonto eintragen",
    dueBy: "Zu zahlen bis {{date}}",
  },
  schedule: {
    title: "Zahlung ändern",
    titleShort: "Ändern",
    description:
      "Zahltag verschieben, nur einen Teil zahlen oder die Rechnung zurückstellen. Leere Felder bleiben unverändert.",
    success: "Gespeichert",
    submit: "Speichern",
    noIban: "Für diesen Lieferanten fehlt das Bankkonto",
    noIbanHint:
      "Die Rechnung bleibt aus allen Zahlungsläufen ausgeschlossen, bis du die Angabe ergänzt. Danach gilt sie für alle Rechnungen dieses Lieferanten.",
  },
  release: {
    noPayingAccountHint:
      "Trage die IBAN einmal ein. Danach nutzt sie jeder Zahlungslauf.",
    noPayingAccount: "Für dein Unternehmen ist kein Bankkonto hinterlegt",
    paidEarly: "Geplant für {{date}}, geht mit diesem Lauf früher raus",
    plannedFor: "Geplant für {{date}}",
    title: "Zahlungslauf erstellen",
    titleShort: "Zahlungslauf",
    description:
      "Die angehakten Rechnungen kommen in einen Zahlungslauf. Sobald er freigegeben ist, kannst du die Bankdatei exportieren.",
    success: "Zahlungslauf erstellt",
    submit: "Zahlungslauf erstellen",
    created:
      "Rechnungen: {{count}} · {{amount}}, Ausführung am {{date}}. Der Zahlungslauf wartet jetzt auf Freigabe.",
    openBatch: "Zahlungslauf öffnen",
    reasons: {
      alreadyPaid: "laut Beleg schon bezahlt",
      held: "zurückgestellt",
      notApproved: "noch nicht freigegeben",
      noIban: "Bankkonto fehlt",
    },
    solve: {
      notApproved: "Rechnung öffnen",
    },
    summary: "Rechnungen: {{count}} · {{amount}}",
    nothing: "Bis zu diesem Tag lässt sich keine Rechnung zahlen",
    nothingHint:
      "Die Rechnung muss freigegeben und bis zu diesem Tag geplant sein, und der Lieferant braucht ein Bankkonto.",
    leftOut: "Nicht dabei: {{count}}",
  },
  fields: {
    payingAccount: "Bezahlt von Konto",
    untilDay: "Bis {{date}}",
    companyId: "Unternehmen",
    until: "Planen bis",
    untilHint:
      "Zeigt Rechnungen, die bis zu diesem Tag zu zahlen sind. Leer bedeutet vier Wochen voraus.",
    totals: "Summen",
    days: "Angezeigte Rechnungen je Zahlungstag",
    bills: "Rechnungen",
    billId: "Rechnung",
    plannedDate: "Zahlen am",
    plannedDateHint: "Tag, an dem die Zahlung rausgeht.",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Zahlbetrag",
    plannedAmountHint: "Für eine Teilzahlung. Leer zahlt den offenen Betrag.",
    onHold: "Zurückstellen",
    onHoldHint:
      "Eine zurückgestellte Rechnung bleibt aus allen Zahlungsläufen ausgeschlossen, bis du sie freigibst.",
    holdReason: "Grund",
    note: "Notiz",
    reset: "Wieder automatisch",
    resetHint:
      "Verwirf deine Änderungen. Der Plan richtet sich dann wieder nach der Fälligkeit oder der Skontofrist.",
    payDate: "Zahlen am",
    payDateHint:
      "Tag, an dem die Bank das Geld überweist. Zeigt alle Rechnungen, die bis dahin geplant sind.",
    currency: "Währung",
    currencyHint:
      "Ein Zahlungslauf je Währung. Leer heißt Unternehmenswährung.",
    batchNumber: "Zahlungslauf",
    billCount: "Rechnungen",
    executionDate: "Ausführungsdatum",
    skipped: "Nicht aufgenommen",
    overdue: "Überfällig, auch in Zahlungsläufen",
    isOverdue: "Überfällig",
    isOverdueHint:
      "Jede offene Rechnung nach ihrer Fälligkeit, auch im Zahlungslauf oder zurückgestellt.",
    leftOut: "Nicht eingerechnet: {{reason}}",
    discounts: "Noch mögliches Skonto",
    amount: "Betrag",
    supplier: "Lieferant",
    billNumber: "Rechnungsnummer",
    dueDate: "Fällig",
    open: "Noch offen",
    dateSource: "Warum dieser Tag",
    status: "Status",
    blocked: "Noch nicht zahlbar",
    blockedHint:
      "Rechnungen, die zurückgestellt oder nicht freigegeben sind oder bei denen das Bankkonto fehlt.",
    billIdsHint:
      "Nur diese Rechnungen, egal wann sie geplant sind. Leer nimmt alles, was bis zum Zahltag geplant ist.",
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
      description: "Melde dich an, um fortzufahren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Um den Zahlungsplan zu ändern, brauchst du in diesem Unternehmen die Rolle Buchhaltung, Admin oder Inhaber.",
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
      description: "Du hast deine Änderungen noch nicht gespeichert.",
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
      "Diese Rechnung ist schon im Zahlungslauf {{batchNumber}}. Storniere den Lauf, bevor du sie änderst.",
    dateInPast: "Der Zahltag liegt in der Vergangenheit.",
    amountAboveOpen: "Der Betrag ist höher als der offene Rest ({{open}}).",
    nothingToPay:
      "Bis {{date}} sind keine freigegebenen Rechnungen in {{currency}} geplant.",
  },
};
