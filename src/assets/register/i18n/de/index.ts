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
      titleShort: "GWG",
      description:
        "Anlagen bis zur GWG-Grenze: sofort als Aufwand buchen und für Inventur und Verantwortung im Verzeichnis halten.",
      success: "GWG geladen",
      show: "Anzeigen",
      empty: "Keine geringwertigen Anlagen",
      emptyMessage:
        "Keine Anlage in dieser Währung liegt unter der Grenze. Erfassen Sie eine neue Anlage oder heben Sie die Grenze an.",
      sourceCompany: "Ihre Bilanzierungsrichtlinie",
      sourceProfile:
        "Landesvorgabe (Entwurf, mit der Steuerberatung abstimmen)",
      sourceNone: "Nicht festgelegt",
      noThreshold:
        "Für dieses Unternehmen gibt es noch keine GWG-Grenze. Legen Sie eine fest, um Anlagen einzuordnen.",
      otherCurrency:
        "Anlagen in anderer Währung, nicht mit der Grenze verglichen: {{count}}",
      expense: "Als Aufwand buchen",
      setPolicy: "Grenze festlegen",
    },
    policy: {
      title: "GWG-Grenze",
      titleShort: "Grenze festlegen",
      description:
        "Ihre Bilanzierungsrichtlinie: Anlagen bis zu diesem Betrag werden beim Kauf als Aufwand gebucht und außerhalb der Bilanz weitergeführt.",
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
      show: "Anzeigen",
      empty: "Noch keine Umsetzungen",
      emptyMessage: "Setzen Sie eine Anlage um, damit ihre Historie beginnt.",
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
      show: "Anzeigen",
      empty: "Noch keine Inventur",
      emptyMessage:
        "Starten Sie eine Inventur, um das Verzeichnis mit dem Bestand vor Ort abzugleichen.",
      newCount: "Inventur starten",
      open: "Öffnen",
    },
    create: {
      title: "Anlageninventur starten",
      titleShort: "Inventur starten",
      description:
        "Listet alle Anlagen des Verzeichnisses zum Stichtag auf (oder nur einen Standort bzw. eine Abteilung), damit Sie sie vor Ort abhaken können.",
      success: "Inventur gestartet",
      submit: "Inventur starten",
    },
    detail: {
      title: "Anlageninventur",
      titleShort: "Inventur",
      description:
        "Haken Sie jede Anlage ab und geben Sie die Inventur frei, wenn alle Positionen erledigt sind.",
      success: "Inventur geladen",
      record: "Erfassen",
      addFind: "Gegenstand ohne Inventarnummer erfassen",
      approve: "Inventur freigeben",
      retire: "Ausbuchen",
      allCounted:
        "Alle Positionen sind gezählt. Geben Sie die Inventur frei, um die Umsetzungen zu übernehmen.",
      pendingLeft: "Noch offene Positionen: {{count}}",
      missingHint:
        "Fehlende Anlagen bleiben im Verzeichnis, bis Sie sie mit Begründung ausbuchen.",
      approvedOn: "Freigegeben am {{date}}",
    },
    record: {
      title: "Inventurergebnis erfassen",
      titleShort: "Erfassen",
      description:
        "Was haben Sie bei dieser Anlage vorgefunden? Für einen Gegenstand, der nicht im Verzeichnis steht, lassen Sie die Position leer und beschreiben ihn.",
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
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melden Sie sich an, um mit dem Anlagenverzeichnis zu arbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Dafür brauchen Sie in diesem Unternehmen die Rolle Buchhaltung, Admin oder Inhaber.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diese Anlage oder Inventur gibt es in diesem Unternehmen nicht.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Das Anlagenverzeichnis konnte nicht aktualisiert werden. Bitte erneut versuchen.",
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
        "Der Datensatz hat sich geändert oder ist im falschen Status. Neu laden und erneut versuchen.",
    },
    noThreshold:
      "Legen Sie zuerst eine GWG-Grenze für dieses Unternehmen fest.",
    aboveThreshold: "Diese Anlage kostet mehr als die GWG-Grenze.",
    currencyMismatch:
      "Die Anlage läuft in einer anderen Währung als die GWG-Grenze.",
    notAcquired:
      "Nur Anlagen, die noch nicht in Betrieb genommen sind, können als GWG gebucht werden.",
    alreadyPosted:
      "Für diese Anlage gibt es bereits eine Aktivierung oder andere Buchung.",
    periodClosed: "Das Buchungsdatum liegt in einer abgeschlossenen Periode.",
    accountsInvalid:
      "Wählen Sie zwei verschiedene, aktive und bebuchbare Konten dieses Unternehmens.",
    journalPostFailed: "Die Buchung konnte nicht erstellt werden.",
    retired: "Ausgebuchte Anlagen können nicht umgesetzt werden.",
    nothingChanged: "Ändern Sie mindestens Standort, Person oder Abteilung.",
    dateBeforeAcquired: "Das Datum liegt vor der Anschaffung.",
    dateBeforeLastTransfer:
      "Das Datum liegt vor der letzten Umsetzung der Anlage.",
    dateInFuture: "Das Datum darf nicht in der Zukunft liegen.",
    departmentInvalid: "Wählen Sie eine aktive Abteilung dieses Unternehmens.",
    employeeInvalid:
      "Wählen Sie einen aktiven Mitarbeiter dieses Unternehmens.",
    countClosed: "Diese Inventur ist bereits freigegeben.",
    pendingLines: "Zählen Sie vor der Freigabe alle Positionen.",
    lineInvalid: "Wählen Sie eine Position dieser Inventur.",
    descriptionRequired: "Beschreiben Sie den gefundenen Gegenstand.",
    observedLocationRequired: "Geben Sie an, wo die Anlage gefunden wurde.",
    unregisteredNoLine:
      "Ein Gegenstand, der nicht im Verzeichnis steht, hat keine Position: Lassen Sie die Position leer.",
    noAssetsInScope: "Keine Anlage im Verzeichnis passt zu dieser Inventur.",
  },
};
