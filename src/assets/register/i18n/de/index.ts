import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Anlagevermögen",
    lowValue: "geringwertige Wirtschaftsgüter",
    transfers: "Anlagenumsetzungen",
    counts: "Anlageninventur",
  },
  enums: {
    countStatus: {
      open: "Inventur läuft",
      approved: "Freigegeben",
    },
    countResult: {
      pending: "Noch nicht gezählt",
      found: "Am Standort",
      moved: "Anderer Standort",
      damaged: "Beschädigt",
      missing: "Fehlt",
      unregistered: "Nicht im Verzeichnis",
    },
    transferSource: {
      transfer: "Umsetzung",
      count: "Inventur",
      edit: "Änderung der Anlagenkarte",
    },
    lowValueState: {
      candidate: "Noch nicht gebucht",
      expensed: "Sofort abgeschrieben",
      capitalized: "Aktiviert",
    },
  },
  fields: {
    companyId: "Unternehmen",
    assetId: "Anlage",
    inventoryNumber: "Inventarnr.",
    name: "Anlage",
    acquisitionCost: "Anschaffungskosten",
    currency: "Währung",
    acquiredOn: "Angeschafft am",
    location: "Standort",
    responsiblePerson: "Verantwortlich",
    department: "Abteilung",
    custodian: "Nutzer",
    state: "Stand",
    expensedOn: "Gebucht am",
    journalEntry: "Buchung",
    threshold: "GWG-Grenze",
    thresholdHelp:
      "Anlagen bis zu diesem Betrag werden sofort als Aufwand gebucht und außerhalb der Bilanz weitergeführt.",
    thresholdSource: "Grenze aus",
    legalBasis: "Rechtsgrundlage",
    eventDate: "Buchungsdatum",
    expenseAccountId: "Aufwandskonto",
    clearingAccountId: "Konto mit dem Kaufbetrag",
    clearingAccountHelp:
      "Meist das Verrechnungskonto für Anlagenzugänge, auf das die Eingangsrechnung gebucht wurde.",
    notes: "Notizen",
    transferDate: "Datum der Umsetzung",
    toLocation: "Neuer Standort",
    toResponsible: "Neue verantwortliche Person",
    toResponsibleHelp:
      "Leer lassen, um den Namen des neuen Nutzers zu übernehmen.",
    toDepartmentId: "Neue Abteilung",
    toEmployeeId: "Neuer Nutzer",
    reason: "Grund",
    source: "Herkunft",
    from: "Von",
    to: "Nach",
    countDate: "Inventurstichtag",
    countNumber: "Inventur",
    scopeLocation: "Nur dieser Standort",
    scopeDepartmentId: "Nur diese Abteilung",
    status: "Status",
    lineId: "Position",
    result: "Ergebnis",
    observedLocation: "Wo gefunden",
    note: "Notiz",
    description: "Beschreibung des Gegenstands",
    expected: "Soll",
    found: "Gefunden",
    moved: "Umgesetzt",
    damaged: "Beschädigt",
    missing: "Fehlt",
    unregistered: "Nicht erfasst",
    pending: "Offen",
    missingCost: "Anschaffungskosten fehlender Anlagen",
    total: "Summe",
    items: "Anlagen",
    transfers: "Umsetzungen",
    counts: "Inventuren",
    lines: "Positionen",
    approvalNote: "Vermerk zur Freigabe",
    approvedBy: "Freigegeben",
  },
  lowValue: {
    list: {
      title: "Geringwertige Wirtschaftsgüter",
      titleShort: "Geringwertige Güter",
      description:
        "Anlagen bis zur GWG-Grenze: sofort als Aufwand buchen und für Inventur und Verantwortung im Verzeichnis halten.",
      success: "Geringwertige Wirtschaftsgüter geladen",
      empty: "Keine geringwertigen Anlagen",
      emptyMessage:
        "Keine Anlage in dieser Währung liegt unter der Grenze. Erfasse eine neue Anlage oder erhöhe die Grenze.",
      sourceCompany: "Deine Bilanzierungsrichtlinie",
      sourceProfile:
        "Landesvorgabe (Entwurf, mit der Steuerberatung abstimmen)",
      sourceNone: "Nicht festgelegt",
      noThreshold:
        "In diesem Unternehmen fehlt die Grenze für geringwertige Wirtschaftsgüter. Lege sie fest, um Anlagen einzuordnen.",
      otherCurrency:
        "Anlagen in anderer Währung, nicht mit der Grenze verglichen: {{count}}",
      expense: "Als Aufwand buchen",
      setPolicy: "Grenze festlegen",
    },
    policy: {
      title: "GWG-Grenze",
      titleShort: "Grenze festlegen",
      description:
        "Für deine Bilanz gilt: Anlagen bis zu diesem Betrag werden beim Kauf als Aufwand gebucht und außerhalb der Bilanz weitergeführt.",
      success: "Grenze gespeichert",
      submit: "Grenze speichern",
    },
    expense: {
      title: "GWG als Aufwand buchen",
      titleShort: "Als Aufwand buchen",
      description:
        "Bucht die vollen Anschaffungskosten in einer Buchung auf ein Aufwandskonto. Die Anlage bleibt für Inventur und Verantwortung im Verzeichnis, wird aber nicht planmäßig abgeschrieben.",
      success: "Als Aufwand gebucht",
      submit: "Aufwand buchen",
      replay: "Bereits früher gebucht",
    },
  },
  transfers: {
    list: {
      title: "Anlagenumsetzungen",
      titleShort: "Umsetzungen",
      description:
        "Wer hatte welche Anlage wo und seit wann: jede Umsetzung zwischen Standorten, Personen und Abteilungen.",
      success: "Umsetzungen geladen",
      empty: "Noch keine Umsetzungen",
      emptyMessage:
        "Trag für eine Anlage einen Wechsel ein, damit er im Verlauf erscheint.",
      newTransfer: "Anlage umsetzen",
    },
    create: {
      title: "Anlage umsetzen",
      titleShort: "Umsetzen",
      description:
        "Übergibt eine Anlage an einen anderen Standort, eine andere Person oder Abteilung. Alte und neue Zuordnung bleiben in der Historie.",
      success: "Anlage umgesetzt",
      submit: "Umsetzen",
    },
  },
  counts: {
    list: {
      title: "Anlageninventur",
      titleShort: "Inventuren",
      description:
        "Körperliche Bestandsaufnahme des Anlagevermögens: was gefunden wurde, was umgezogen ist, was fehlt.",
      success: "Inventuren geladen",
      empty: "Noch keine Inventur",
      emptyMessage:
        "Starte eine Inventur und gleiche das Verzeichnis mit dem Bestand vor Ort ab.",
      newCount: "Inventur starten",
      open: "Öffnen",
    },
    create: {
      title: "Anlageninventur starten",
      titleShort: "Inventur starten",
      description:
        "Die Liste zeigt den Bestand zum Stichtag, auf Wunsch nur für einen Standort oder eine Abteilung. Vor Ort kannst du jede Anlage abhaken.",
      success: "Inventur gestartet",
      submit: "Inventur starten",
    },
    detail: {
      title: "Anlageninventur",
      titleShort: "Inventur",
      description:
        "Hake jede Anlage ab. Gib die Inventur frei, sobald du alle Positionen geprüft hast.",
      success: "Inventur geladen",
      record: "Erfassen",
      addFind: "Gegenstand ohne Inventarnummer erfassen",
      approve: "Inventur freigeben",
      retire: "Ausbuchen",
      allCounted:
        "Alle Positionen sind gezählt. Gib die Inventur frei, um die Änderungen am Standort zu übernehmen.",
      pendingLeft: "Noch offene Positionen: {{count}}",
      missingHint:
        "Fehlende Anlagen bleiben im Verzeichnis, bis du sie mit Begründung ausbuchst.",
      approvedOn: "Freigegeben am {{date}}",
    },
    record: {
      title: "Inventurergebnis erfassen",
      titleShort: "Erfassen",
      description:
        "Was hast du vorgefunden? Wenn der Gegenstand im Verzeichnis fehlt, lass die Position leer und beschreibe den Gegenstand.",
      success: "Ergebnis gespeichert",
      submit: "Ergebnis speichern",
    },
    approve: {
      title: "Anlageninventur freigeben",
      titleShort: "Freigeben",
      description:
        "Schließt die Inventur ab. Anlagen an einem anderen Standort werden dorthin umgesetzt, fehlende zum Ausbuchen aufgelistet.",
      success: "Inventur freigegeben",
      submit: "Freigeben",
      moved: "An den neuen Standort umgesetzt: {{count}}",
      skipped:
        "Übersprungen, weil die Anlage nach Inventurbeginn umgesetzt wurde: {{count}}",
    },
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um mit dem Anlagenverzeichnis zu arbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Dafür brauchst du in diesem Unternehmen die Rolle Buchhaltung, Admin oder Inhaber.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diese Anlage oder Inventur gibt es in diesem Unternehmen nicht.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Das Anlagenverzeichnis konnte nicht aktualisiert werden. Versuch es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast Änderungen, die noch nicht gespeichert sind.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Datensatz hat sich geändert oder ist im falschen Status. Neu laden und erneut versuchen.",
    },
    noThreshold:
      "Lege zuerst die Grenze für geringwertige Wirtschaftsgüter in diesem Unternehmen fest.",
    aboveThreshold: "Diese Anlage kostet mehr als die GWG-Grenze.",
    currencyMismatch:
      "Die Anlage läuft in einer anderen Währung als die GWG-Grenze.",
    notAcquired:
      "Nur Anlagen, die noch nicht in Betrieb genommen sind, können als GWG gebucht werden.",
    alreadyPosted:
      "Für diese Anlage gibt es bereits eine Aktivierung oder andere Buchung.",
    periodClosed: "Das Buchungsdatum liegt in einer abgeschlossenen Periode.",
    accountsInvalid:
      "Wähle zwei verschiedene aktive Konten des Unternehmens, auf die du buchen kannst.",
    journalPostFailed: "Die Buchung konnte nicht erstellt werden.",
    retired: "Ausgebuchte Anlagen können nicht umgesetzt werden.",
    nothingChanged:
      "Ändere mindestens den Standort, die zuständige Person oder die Abteilung.",
    dateBeforeAcquired: "Das Datum liegt vor der Anschaffung.",
    dateBeforeLastTransfer:
      "Das Datum liegt vor der letzten Umsetzung der Anlage.",
    dateInFuture: "Das Datum darf nicht in der Zukunft liegen.",
    departmentInvalid: "Wähle eine aktive Abteilung dieses Unternehmens.",
    employeeInvalid: "Wähle einen aktiven Mitarbeiter dieses Unternehmens.",
    countClosed: "Diese Inventur ist bereits freigegeben.",
    pendingLines: "Zähle alle Positionen, bevor du die Inventur freigibst.",
    lineInvalid: "Wähle eine Position aus dieser Inventur.",
    descriptionRequired: "Beschreibe den gefundenen Gegenstand.",
    observedLocationRequired: "Gib an, wo du die Anlage gefunden hast.",
    unregisteredNoLine:
      "Lass die Position leer, wenn der Gegenstand nicht im Verzeichnis steht.",
    noAssetsInScope: "Keine Anlage im Verzeichnis passt zu dieser Inventur.",
  },
};
