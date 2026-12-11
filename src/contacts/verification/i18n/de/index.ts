import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "compliance",
    contacts: "kontakte",
    verification: "prüfung",
  },
  enums: {
    checkKind: {
      vies: "EU-USt-IdNr. (VIES)",
      vatRegistration: "Umsatzsteuer-Status",
      bankAccount: "Veröffentlichte Bankverbindung",
      legalEntity: "Unternehmensregister",
      financialStatements: "Hinterlegte Jahresabschlüsse",
      taxDebtor: "Liste der Steuerschuldner",
      insolvency: "Insolvenzregister",
    },
    status: {
      verified: "Bestätigt",
      notRegistered: "Nicht registriert",
      warning: "Warnung",
      unavailable: "Register nicht erreichbar",
      notConfigured: "Für dieses Land nicht verfügbar",
      missingIdentifier: "Kennung fehlt",
    },
    provider: {
      euVies: "EU-VIES",
      czAdis: "CZ-Umsatzsteuerregister (ADIS)",
      czAres: "CZ-Unternehmensregister (ARES)",
      czIsir: "CZ-Insolvenzregister (ISIR)",
      skRpo: "SK-Register juristischer Personen (RPO)",
      skRuz: "SK-Register der Jahresabschlüsse (RÚZ)",
      skFsDebtors: "SK-Steuerschuldnerliste (Finanzverwaltung)",
      none: "Keine Quelle",
    },
    notConfiguredReason: {
      country:
        "Für dieses Land ist noch kein kostenloses öffentliches Register angebunden.",
      keyRequired:
        "Das Register verlangt einen registrierten Zugangsschlüssel, der nicht eingerichtet ist.",
      noFreeSource:
        "Für diese Prüfung gibt es in diesem Land kein kostenloses öffentliches Register.",
    },
  },
  fields: {
    companyId: "Unternehmen",
    partnerId: "Kontakt",
    checkKinds: "Prüfungen",
    checkKind: "Prüfung",
    status: "Ergebnis",
    provider: "Register",
    subject: "Geprüfte Kennung",
    checkedAt: "Geprüft am",
    sourceDate: "Registerstand",
    partnerName: "Kontakt",
    country: "Land",
    results: "Ergebnisse",
    checked: "Durchgeführte Prüfungen",
    stored: "Gespeicherte Ergebnisse",
    vendorsOnly: "Nur Lieferanten",
    olderThanDays: "Ergebnisse älter als (Tage) neu prüfen",
    limit: "Kontakte pro Lauf",
    partnersChecked: "Geprüfte Kontakte",
    partnersRemaining: "Noch fällige Kontakte",
    onlyLatest: "Nur letztes Ergebnis",
    stale: "Neue Prüfung fällig",
    total: "Gesamt",
    items: "Prüfergebnisse",
    warnings: "Warnungen",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Name laut Register",
    registryAddress: "Anschrift laut Register",
    registeredSince: "Eingetragen seit",
    terminatedOn: "Aufgelöst am",
    legalForm: "Rechtsform",
    nameMatches: "Name stimmt mit dem Kontakt überein",
    unreliablePayer: "Unzuverlässiger Umsatzsteuerzahler",
    publishedIbans: "Veröffentlichte Bankkonten",
    partnerIban: "Bankkonto im Kontakt",
    debtAmount: "Gelistete Steuerschuld",
    lastStatementPeriodEnd: "Letzter Abschluss für den Zeitraum bis",
    lastStatementFiledOn: "Hinterlegt am",
    statementCount: "Hinterlegte Abschlüsse",
    proceedings: "Insolvenzverfahren",
    activeProceedings: "Offene Verfahren",
    consultationNumber: "VIES-Abfragenummer",
    errorCode: "Antwort des Registers",
    attribution: "Quelle und Lizenz",
    notConfiguredReason: "Warum keine Prüfung lief",
    yes: "Ja",
    no: "Nein",
    none: "Keine",
  },
  warnings: {
    unpublishedIban:
      "Das Bankkonto dieses Kontakts steht nicht auf der veröffentlichten Liste. Zahlen Sie darauf, haften Sie unter Umständen für die Umsatzsteuer des Lieferanten.",
    unreliablePayer:
      "Das Finanzamt führt diesen Lieferanten als unzuverlässigen Umsatzsteuerzahler.",
    terminated: "Laut Register ist dieses Unternehmen aufgelöst.",
    debtorListed:
      "Dieser Kontakt steht auf der veröffentlichten Liste der Steuerschuldner.",
    activeInsolvency: "Das Insolvenzregister zeigt ein offenes Verfahren.",
    noRecentStatement:
      "Für die letzten zwei Jahre wurde kein Jahresabschluss hinterlegt.",
    nameMismatch:
      "Der Name im Register weicht vom Kontaktnamen ab. Prüfen Sie, ob es das richtige Unternehmen ist.",
  },
  check: {
    title: "Kontakt in öffentlichen Registern prüfen",
    titleShort: "Kontakt prüfen",
    description:
      "Prüft einen Kunden oder Lieferanten in den kostenlosen öffentlichen Registern seines Landes: EU-USt-IdNr., Umsatzsteuer-Status, veröffentlichte Bankkonten, Unternehmensregister, hinterlegte Abschlüsse, Steuerschuldner und Insolvenz. Jedes Ergebnis wird mit Datum gespeichert.",
    success: "Kontakt geprüft",
    action: "Prüfung starten",
    empty: "Noch keine Prüfung gelaufen.",
  },
  list: {
    title: "Registerprüfung der Kontakte",
    titleShort: "Prüfergebnisse",
    description:
      "Letzte Registerergebnisse Ihrer Kunden und Lieferanten, Warnungen zuerst.",
    success: "Ergebnisse geladen",
    empty:
      "Noch kein Kontakt geprüft. Öffnen Sie einen Kontakt und starten Sie die Prüfung.",
    pickCompany:
      "Wählen Sie ein Unternehmen, um seine Prüfergebnisse zu sehen.",
    recheckAction: "Lieferanten neu prüfen",
    verifyAction: "Kontakt prüfen",
    allStatuses: "Alle Ergebnisse",
    allKinds: "Alle Prüfungen",
  },
  recheck: {
    title: "Lieferanten in öffentlichen Registern neu prüfen",
    titleShort: "Lieferanten neu prüfen",
    description:
      "Prüft Kontakte erneut, deren letztes Ergebnis fehlt oder älter als die Grenze ist. Am besten vor jedem Zahlungslauf.",
    success: "Neue Prüfung abgeschlossen",
    action: "Jetzt neu prüfen",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfen Sie die Felder und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um Kontakte zu prüfen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Sie haben keine Berechtigung für die Kontakte dieses Unternehmens.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Der Kontakt wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten wurden zwischenzeitlich geändert. Laden Sie neu und versuchen Sie es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Prüfung ist unerwartet fehlgeschlagen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Speichern oder verwerfen Sie Ihre Änderungen, bevor Sie die Seite verlassen.",
    },
    partnerNotFound: "Der Kontakt wurde in diesem Unternehmen nicht gefunden.",
  },
};
