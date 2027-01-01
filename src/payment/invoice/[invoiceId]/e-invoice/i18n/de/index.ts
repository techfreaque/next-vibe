import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-Rechnung",
  titleShort: "E-Rechnung",
  description:
    "Exportiere eine ausgestellte Rechnung oder Gutschrift als Peppol-BIS-Billing-3.0-Datei (UBL, EN 16931).",
  invoiceId: {
    label: "Rechnung",
    description: "Die ausgestellte Rechnung oder Gutschrift für den Export",
  },
  buyerReference: {
    label: "Käuferreferenz",
    description:
      "Trage die Referenz des Empfängers ein. Bei deutschen Behörden ist das die Leitweg-ID.",
  },
  response: {
    invoiceNumber: "Belegnummer",
    isCreditNote: "Gutschrift",
    fileName: "Dateiname",
    ready: "Versandbereit",
    missingFields: "Fehlende Angaben",
    xml: "XML",
  },
  sandbox: {
    unavailable:
      "Der Peppol-Testlauf ist für Unternehmensrechnungen verfügbar.",
    recipientUnavailable: "Der Testempfänger wurde nicht gefunden.",
    rejected: "Die Testumgebung hat den Beleg abgelehnt.",
    failed: "Der Peppol-Testlauf konnte nicht abgeschlossen werden.",
    run: "Peppol-Testlauf starten",
    description:
      "Die Datenprüfung entspricht dem Export. Empfängersuche und Zustellung werden lokal simuliert. Für die rechtswirksame Zustellung brauchst du einen Peppol-Anbieter.",
    received: "In der Testumgebung empfangen",
    validationFailed: "Prüfung im Testlauf fehlgeschlagen",
    receipt: "Testbeleg {{receiptId}}",
    recipient: "Lokaler Testempfänger {{recipient}}",
    sha256: "SHA-256 der empfangenen XML-Datei {{sha256}}",
  },
  widget: {
    suggested: {
      xrechnung:
        "Dieser Kunde ist eine Behörde mit Leitweg-ID: Senden Sie die XRechnung.",
      zugferd:
        "Deutscher Kunde: Senden Sie die Rechnung als PDF. Die E-Rechnung steckt darin (ZUGFeRD).",
      peppol:
        "Kunde im Ausland oder ohne deutsche Anschrift: Senden Sie die XML-Datei unten.",
    },
    xrechnungMore: "XRechnung für deutsche Behörden braucht zusätzlich",
    editCustomer: "Kunden bearbeiten",
    editCompany: "Unternehmen bearbeiten",
    groupInvoice: "Rechnung",
    groupCustomer: "Kunde",
    groupCompany: "Dein Unternehmen",
    frozenHint:
      "Eine ausgestellte Rechnung lässt sich nicht mehr ändern. Ergänze die Angaben für künftige Rechnungen. Braucht der Kunde diese Rechnung als E-Rechnung, storniere sie und stelle sie neu aus.",
    missingFrozen: "Diese Rechnung wurde ohne diese Angaben ausgestellt",
    peppol: "Peppol-XML herunterladen",
    slovak: "eFaktúra-XML herunterladen",
    xrechnung: "XRechnung als XML",
    sendHint:
      "Sende die heruntergeladene XML-Datei über deinen E-Rechnungsanbieter.",
    back: "Zurück",
    submit: "E-Rechnung erstellen",
    invoice: "Rechnung {{number}}",
    creditNote: "Gutschrift {{number}}",
    ready: "Bereit. Alle Pflichtangaben nach EN 16931 sind vorhanden.",
    missing: "Ergänze diese Angaben, bevor du die Datei verschickst:",
    download: "XML herunterladen",
    copy: "XML kopieren",
    copied: "XML kopiert",
    copyFailed: "XML konnte nicht kopiert werden",
    preview: "XML anzeigen",
    disclaimer: "Wir liefern Werkzeuge, keine Steuerberatung.",
  },
  fields: {
    bt10: "Käuferreferenz",
    bt35: "Straße des Rechnungsausstellers",
    bt37: "Ort des Rechnungsausstellers",
    bt38: "Postleitzahl des Rechnungsausstellers",
    bt42: "Telefon des Rechnungsausstellers",
    bt43: "E-Mail des Rechnungsausstellers",
    bt50: "Straße des Empfängers",
    bt52: "Ort des Empfängers",
    bt53: "Postleitzahl des Empfängers",
    bt1: "Belegnummer",
    bt2: "Ausstellungsdatum",
    bt5: "Währung",
    bt9: "Fälligkeitsdatum",
    bt27: "Name deines Unternehmens",
    bt31: "Deine USt-IdNr.",
    bt34: "Deine elektronische Adresse (USt-IdNr., Steuernummer oder Registernummer)",
    bt40: "Land deines Unternehmens",
    bt44: "Name des Kunden",
    bt48: "USt-IdNr. des Kunden",
    bt49: "Elektronische Adresse des Kunden (USt-IdNr., Steuernummer oder Registernummer)",
    bt55: "Kundenadresse mit Land",
    bt153: "Eine Bezeichnung auf jeder Position",
    bg25: "Mindestens eine Position",
  },
  errors: {
    validation: {
      title: "Ungültige Anfrage",
      description: "Prüfe die Rechnungsreferenz.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die E-Rechnung konnte nicht geladen werden.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um E-Rechnungen zu exportieren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Du hast keinen Zugriff auf diesen Beleg.",
    },
    notFound: {
      title: "Beleg nicht gefunden",
      description: "Diese Rechnung existiert nicht.",
    },
    server: {
      title: "Export fehlgeschlagen",
      description:
        "Die E-Rechnung konnte nicht erstellt werden. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas ist schiefgelaufen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere zuerst deine Änderungen.",
    },
    conflict: {
      title: "Noch nicht ausgestellt",
      description:
        "Stelle die Rechnung aus, bevor du sie als E-Rechnung exportierst.",
    },
  },
  success: {
    title: "E-Rechnung erstellt",
    description: "Die Peppol-Datei ist bereit.",
  },
  tags: { payment: "Zahlung", invoice: "Rechnung", eInvoice: "E-Rechnung" },
};
