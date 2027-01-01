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
  },
  schedule: {
    title: "Zahlung ändern",
    titleShort: "Ändern",
    description:
      "Zahltag verschieben, nur einen Teil zahlen oder die Rechnung zurückstellen. Leere Felder bleiben unverändert.",
    success: "Gespeichert",
    submit: "Speichern",
  },
  release: {
    noPayingAccountHint:
      "Trage die IBAN einmal ein. Danach nutzt sie jeder Zahlungslauf.",
    noPayingAccount: "Für dein Unternehmen ist kein Bankkonto hinterlegt",
    paidEarly: "Geplant für {{date}}, geht mit diesem Lauf früher raus",
    plannedFor: "Geplant für {{date}}",
    nothing: "Bis zu diesem Tag lässt sich keine Rechnung zahlen",
    nothingHint:
      "Die Rechnung muss freigegeben und bis zu diesem Tag geplant sein, und der Lieferant braucht ein Bankkonto.",
  },
  sums: {
    open: "Du schuldest deinen Lieferanten",
    due: "Davon bis {{date}} fällig und noch in keinem Lauf",
    inBatch: "Davon schon in einem Zahlungslauf",
    held: "Davon zurückgestellt",
    awaitingBank: "Davon laut Beleg bezahlt, Bankbuchung fehlt noch",
    later: "Davon erst später geplant",
    discounts: "Skonto, das du sparst",
    overdue: "Überfällig, oben schon enthalten",
    openShort: "Du schuldest deinen Lieferanten {{amount}}",
    blocked: "Davon vorher etwas klären",
    asOf: "Stand {{date}}",
  },
  fields: {
    acceptWarning: "Warnung, die so stimmt",
    acceptWarningHint:
      "Notiert, dass du diese Warnung zur Rechnung geprüft hast und sie so stimmt.",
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
    currency: "Währung",
    batchNumber: "Zahlungslauf",
    billCount: "Rechnungen",
    executionDate: "Ausführungsdatum",
    isOverdue: "Überfällig",
    isOverdueHint:
      "Jede offene Rechnung nach ihrer Fälligkeit, auch im Zahlungslauf oder zurückgestellt.",
    amount: "Betrag",
    supplier: "Lieferant",
    billNumber: "Rechnungsnummer",
    dueDate: "Fällig",
    open: "Noch offen",
    dateSource: "Warum dieser Tag",
    status: "Status",
    blocked: "Vorher klären",
    blockedHint:
      "Rechnungen, die erst bezahlt werden können, wenn etwas geklärt ist: nicht freigegeben, oder Bankkonto oder Betrag stimmen nicht. Zurückgestellte Rechnungen und die in einem Zahlungslauf zählen hier nicht.",
    changedRunHint:
      "Ein Lauf, den du gerade änderst: Seine Rechnungen gelten als frei.",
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
      "Diese Rechnung ist schon im Zahlungslauf {{batchNumber}}. Nimm sie dort heraus, um sie zu ändern.",
    dateInPast: "Der Zahltag liegt in der Vergangenheit.",
    amountAboveOpen: "Der Betrag ist höher als der offene Rest ({{open}}).",
  },
  account: {
    title: "Bankkonto des Lieferanten",
    titleShort: "Bankkonto",
    description:
      "Auf dieses Konto gehen deine Zahlungen an den Lieferanten. Es gilt für alle seine Rechnungen.",
    iban: "IBAN des Lieferanten",
    ibanHint: "Sie steht auf der Rechnung des Lieferanten.",
    bic: "BIC (optional)",
    bicHint: "Für Konten in Europa nicht nötig.",
    confirmShared: "Ja, beide Lieferanten nutzen dieses Konto",
    confirmSharedHint:
      "Zum Beispiel zwei Firmen einer Gruppe. Für sie fragen wir dann nicht mehr.",
    sharedRefused:
      "{{names}} hat dasselbe Bankkonto. Korrigiere die IBAN oder bestätige unten, dass beide es nutzen.",
    otherWrong:
      "Ist es bei {{names}} falsch? Dann korrigiere es dort im Kontakt.",
    save: "Bankkonto speichern",
    success: "Bankkonto gespeichert",
    badIban: "Diese IBAN ist ungültig. Prüfe sie auf Tippfehler.",
    badBic: "Dieser BIC ist ungültig. Lass ihn leer, wenn du unsicher bist.",
  },
};
