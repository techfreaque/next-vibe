import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (Verbraucher und Unternehmen)",
      b2b: "B2B (nur Unternehmen)",
    },
    mandateStatus: {
      active: "Aktiv",
      revoked: "Widerrufen",
      expired: "Verfallen",
    },
    sequence: {
      first: "Erstlastschrift",
      recurring: "Folgelastschrift",
    },
    itemStatus: {
      submitted: "Wartet auf Geldeingang",
      returned: "Zurückgegeben",
    },
    mandateAction: {
      save: "Mandat speichern",
      revoke: "Mandat widerrufen",
    },
    skip: {
      noMandate: "Kein aktives Mandat",
      mandateExpired: "Mandat verfallen: 36 Monate nicht genutzt",
      notEur: "Nicht in Euro",
      preNotification:
        "Rechnung zu neu: Die Vorabankündigung muss den Kunden rechtzeitig erreichen",
      alreadySubmitted: "Bereits in einem Lastschrifteinzug",
      nothingOpen: "Nichts offen",
    },
  },
  tags: {
    directDebit: "lastschrift",
    sepa: "SEPA",
  },
  overview: {
    title: "Lastschrift",
    titleShort: "Lastschrift",
    description:
      "Offene Rechnungen von Kunden mit unterschriebenem SEPA-Lastschriftmandat einziehen. Hier die Einzugsdatei erstellen und bei der Bank hochladen. Der Zahlungseingang wird gebucht, sobald die Kontoauszugszeile zugeordnet ist.",
    success: "Lastschrift geladen",
    addMandate: "Mandat anlegen",
    notAvailableTitle: "Lastschrift nicht verfügbar",
    setupTitle: "Einrichtung fehlt",
    setupMessage:
      "Die Bank nimmt eine Einzugsdatei nur mit Ihrer Gläubiger-ID und Ihrem Bankkonto an.",
    rules:
      "Kunden {{notice}} Tage vorher informieren. Vorlauf der Bank in Geschäftstagen: {{lead}}. Ein Mandat verfällt nach {{months}} Monaten ohne Nutzung.",
    markReturned: "Als Rücklastschrift erfassen",
    enterCreditorId: "Gläubiger-ID eintragen",
    enterIban: "Bankkonto eintragen",
    empty: "Noch keine Einzugsdateien",
    emptyHint:
      "Ihr Kunde unterschreibt ein Mandat, Sie tragen es hier ein. Danach zieht eine einzige Datei alle fälligen Rechnungen ein.",
    readyFor: "Bereit zum Einzug am {{date}}",
    nothingReady: "Zurzeit nichts",
    setupOthers:
      "Gläubiger-ID oder Bankkonto fehlt. Beides kann ein Inhaber oder Administrator des Unternehmens eintragen.",
  },
  mandate: {
    title: "SEPA-Lastschriftmandat",
    titleShort: "Mandat",
    description:
      "Die unterschriebene Erlaubnis des Kunden, von seinem Konto einzuziehen. Bewahren Sie das unterschriebene Formular auf: Die Bank kann es anfordern.",
    success: "Mandat gespeichert",
    submit: "Mandat speichern",
    revokeTitle: "Mandat widerrufen",
    revokeDescription:
      "Unter diesem Mandat wird nichts mehr eingezogen. Offene Rechnungen bleiben offen.",
    revokeSubmit: "Widerrufen",
    errors: {
      notFound: "Dieses Mandat gibt es nicht.",
      pickMandate: "Wählen Sie das Mandat, das widerrufen werden soll.",
      notActive: "Dieses Mandat ist nicht mehr aktiv.",
      pickCustomer: "Wählen Sie den Kunden, der das Mandat unterschrieben hat.",
      customerNotFound: "Diesen Kunden gibt es in diesem Unternehmen nicht.",
      badIban:
        "Die IBAN fehlt oder ist falsch. Tragen Sie sie hier oder im Kontakt des Kunden ein.",
      badBic:
        "Die BIC ist ungültig. Lassen Sie das Feld leer, wenn Sie sie nicht kennen.",
      signedInFuture:
        "Das Unterschriftsdatum darf nicht in der Zukunft liegen.",
      referenceTaken:
        "Die Mandatsreferenz {{reference}} ist schon vergeben. Jedes Mandat braucht eine eigene.",
      alreadyActive:
        "Für diesen Kunden gibt es schon ein aktives Mandat in diesem Verfahren. Ändern oder widerrufen Sie stattdessen dieses.",
    },
    more: "Referenz, Kontoinhaber und Notiz",
    loaded: "Mandat geladen",
    recordDescription:
      "Ein Mandat mit Bankdaten, Status und allem, was damit eingezogen wurde.",
    change: "Ändern",
    changeTitle: "Mandat ändern",
    signAgain: "Neues Mandat anlegen",
    lapsedTitle: "Dieses Mandat ist verfallen",
    lapsedHint:
      "Damit wurde zu lange nichts eingezogen. Lassen Sie den Kunden ein neues unterschreiben.",
    revokedOn: "Widerrufen am {{date}}",
    nothingCollected: "Noch nichts eingezogen",
    nothingCollectedHint:
      "Die fälligen Rechnungen des Kunden kommen in die nächste Einzugsdatei.",
  },
  settings: {
    title: "Gläubiger-Identifikationsnummer",
    titleShort: "Gläubiger-ID",
    description:
      "Ihre Gläubiger-ID von der Bundesbank bzw. der zuständigen nationalen Stelle. Sie steht in jeder Einzugsdatei.",
    success: "Gespeichert",
    submit: "Speichern",
    ibanFrom: "Eingezogen wird auf {{iban}} aus den Zahlungseinstellungen.",
    noIban:
      "Noch keine Firmen-IBAN. Tragen Sie sie in den Zahlungseinstellungen ein, dann lassen sich Einzugsdateien erstellen.",
    errors: {
      badCreditorId:
        "Diese Gläubiger-ID ist ungültig. Sie beginnt mit dem Ländercode und zwei Prüfziffern, zum Beispiel DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Einzugsdatei",
    titleShort: "Einzug",
    description:
      "Nimmt alle offenen Rechnungen von Kunden mit aktivem Mandat, die bis zum Einzugsdatum fällig sind. Zuerst die Vorschau prüfen, dann die Vorschau ausschalten und die Datei erstellen.",
    success: "Erledigt",
    submit: "Berechnen",
    download: "Datei herunterladen",
    copy: "XML kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    created: "Einzug {{number}} erstellt",
    previewTitle: "Vorschau: noch keine Datei erstellt",
    summary: "Rechnungen: {{count}}, {{total}}",
    errors: {
      tooEarly:
        "Die Bank braucht die Datei früher. Frühestmögliches Einzugsdatum: {{date}}.",
      noCreditorId: "Hinterlegen Sie zuerst Ihre Gläubiger-ID.",
      noCompanyIban:
        "Die Firmen-IBAN oder BIC in den Zahlungseinstellungen fehlt oder ist falsch.",
      nothingToCollect: "Am {{date}} lässt sich nichts einziehen.",
      notFound: "Diese Einzugsdatei gibt es nicht.",
    },
    create: "Einzugsdatei erstellen",
    uploadHint:
      "Laden Sie sie herunter und im Online-Banking wieder hoch. Vorher fließt kein Geld.",
    nothing: "An diesem Tag kann keine Rechnung eingezogen werden",
    nothingHint:
      "Der Kunde braucht ein aktives Mandat, und die Rechnung muss am Einzugstag fällig sein.",
    leftOut: "Nicht dabei: {{count}}",
    intro:
      "Wählen Sie Tag und Rechnungen. Die Datei geht an Ihre Bank, die das Geld bei Ihren Kunden einzieht.",
    loaded: "Einzugsdatei geladen",
    recordDescription:
      "Eine Einzugsdatei mit ihren Rechnungen. Für die Bank herunterladen und Rücklastschriften erfassen.",
    uploadTitle: "Diese Datei geht an Ihre Bank",
    moneyReceived: "Geld eingegangen",
  },
  returned: {
    title: "Rücklastschrift",
    titleShort: "Rücklastschrift",
    description:
      "Die Bank hat eine Lastschrift zurückgegeben. Wählen Sie den Grund vom Kontoauszug.",
    success: "Rücklastschrift erfasst",
    submit: "Rücklastschrift erfassen",
    done: "Rücklastschrift für {{invoice}} erfasst",
    mandateRevoked:
      "Das Mandat wurde widerrufen: Bitten Sie den Kunden um neue Bankdaten.",
    invoiceOpenAgain: "Die Rechnung kann in den nächsten Einzug.",
    revokeReason: "Von der Bank zurückgegeben ({{code}})",
    errors: {
      notFound: "Diese Einzugsposition gibt es nicht.",
      alreadyReturned:
        "Diese Lastschrift ist bereits als Rücklastschrift erfasst.",
    },
    question: "Was sagt die Bank?",
    endsMandate:
      "Mit diesem Grund endet das Mandat. Der Kunde muss ein neues unterschreiben.",
    pickTitle: "Welche Rechnung kam zurück?",
    pickHint:
      "Öffnen Sie die Einzugsdatei und klicken Sie neben der Rechnung auf „Als Rücklastschrift erfassen“.",
    stillPaid:
      "Die Rechnung gilt noch als bezahlt. Machen Sie die Zahlung dort rückgängig, dann lässt sie sich wieder einziehen.",
    reasons: {
      am04: "Konto nicht gedeckt",
      md06: "Kunde hat das Geld zurückgeholt",
      ms02: "Kunde hat widersprochen",
      ac04: "Konto aufgelöst",
      md01: "Kein gültiges Mandat",
      ac01: "IBAN falsch",
      ac06: "Konto gesperrt",
      ac13: "Privatkonto, für B2B nicht zugelassen",
      md07: "Kontoinhaber verstorben",
      ms03: "Bank nennt keinen Grund",
      sl01: "Bank des Kunden sperrt Ihre Lastschriften",
    },
  },
  fields: {
    companyId: "Unternehmen",
    collectionDate: "Einzugsdatum",
    collectionDateHint:
      "Tag der Belastung (JJJJ-MM-TT). Leer bedeutet frühestmöglicher Tag.",
    datePlaceholder: "2026-12-31",
    rules: "Regeln",
    creditorId: "Gläubiger-ID",
    creditorIdHint:
      "Ländercode, Prüfziffern, Geschäftsbereichskennung und nationale Kennung.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Einzug auf",
    candidates: "Rechnungen zu diesem Datum",
    collections: "Einzugsdateien",
    items: "Eingezogene Rechnungen",
    action: "Aktion",
    mandateId: "Mandat",
    mandateIdHint: "Leer legt ein neues Mandat an.",
    partnerId: "Kunde",
    partnerIdHint: "Der Kontakt, der das Mandat unterschrieben hat.",
    scheme: "Verfahren",
    schemeHint:
      "CORE funktioniert für alle. B2B nur für Unternehmen, ohne Erstattungsanspruch.",
    reference: "Mandatsreferenz",
    referenceHint:
      "Steht auf dem unterschriebenen Formular. Leer erzeugt eine.",
    signedOn: "Unterschrieben am",
    signedOnHint:
      "Datum auf dem unterschriebenen Formular (JJJJ-MM-TT). Leer bedeutet heute.",
    iban: "IBAN",
    ibanHint: "Leer übernimmt die IBAN aus dem Kontakt des Kunden.",
    bic: "BIC",
    debtorName: "Kontoinhaber",
    debtorNameHint: "Leer übernimmt den Namen des Kunden.",
    revokeReason: "Grund",
    note: "Notiz",
    mandate: "Mandat",
    excludeInvoices: "Auslassen",
    excludeInvoicesHint:
      "Rechnungsnummern, die nicht eingezogen werden, mit Komma getrennt.",
    preview: "Nur Vorschau",
    previewHint: "Zeigt die Rechnungen, ohne die Datei zu erstellen.",
    collectionNumber: "Einzug",
    total: "Summe",
    itemCount: "Rechnungen",
    included: "In der Datei",
    skipped: "Ausgelassen",
    fileName: "Datei",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Einzugsposition",
    itemIdHint: "Die eingezogene Rechnung, die die Bank zurückgegeben hat.",
    reasonCode: "Rückgabecode",
    reasonCodeHint:
      "Vier Zeichen vom Kontoauszug, falls dort ein anderer Grund steht.",
    reasonCodePlaceholder: "AM04",
    status: "Status",
    invoiceNumber: "Rechnung",
    dueDate: "Fällig",
    amount: "Betrag",
    mandateRevoked: "Mandat widerrufen",
    lastCollection: "Letzter Einzug",
    sequence: "Lastschriftart",
    createdAt: "Erstellt am",
    currency: "Währung",
    returnedCount: "Rücklastschriften",
    revokedOn: "Widerrufen am",
    withReturns: "Mit Rücklastschriften",
    withReturnsHint: "Nur Dateien, aus denen die Bank etwas zurückgegeben hat.",
    collectionIdHint: "Die Einzugsdatei, in der die Rechnung steht.",
    invoicePaid: "Rechnung bezahlt",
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
      description: "Melden Sie sich an, um fortzufahren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Für Lastschriften brauchen Sie in diesem Unternehmen die Rolle Buchhaltung, Admin oder Inhaber.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Dieses Unternehmen gibt es nicht.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description: "Es wurde nichts gespeichert. Bitte erneut versuchen.",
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
        "Der Datensatz hat sich geändert. Neu laden und erneut versuchen.",
    },
    notAvailable:
      "SEPA-Lastschrift ist für Unternehmen in {{country}} nicht verfügbar. Nötig sind ein Unternehmen in einem SEPA-Land und Rechnungen in Euro.",
    noCountry:
      "Für dieses Unternehmen ist noch kein Land hinterlegt. Tragen Sie es in den Unternehmensdaten ein: Die Lastschrift gibt es in jedem SEPA-Land.",
  },
  mandates: {
    title: "Mandate",
    description:
      "Die Kunden, bei denen Sie vom Konto einziehen dürfen, und ob die Erlaubnis noch gilt.",
    success: "Mandate geladen",
    empty: "Noch keine Mandate",
    emptyHint:
      "Lassen Sie den Kunden das Mandatsformular unterschreiben und tragen Sie Datum und IBAN hier ein.",
  },
};
