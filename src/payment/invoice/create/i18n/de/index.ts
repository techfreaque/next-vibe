import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
    ar: "forderungen",
  },
  post: {
    title: "Neue Rechnung",
    titleShort: "Neue Rechnung",
    description: "Bereite eine Rechnung für deinen Kunden vor.",
    form: {
      title: "Neue Rechnung",
      description: "Rechnungsdaten eingeben",
    },
    response: {
      success: "Rechnung erstellt",
      message: "Statusmeldung",
      invoice: {
        title: "Rechnung",
        subtitle: "Erstellte Rechnung",
        id: "Rechnungs-ID",
        companyId: "Firmen-ID",
        customerId: "Kunden-ID",
        invoiceSequenceNumber: "Rechnungsnummer",
        currency: "Währung",
        status: "Status",
        dueDate: "Fälligkeitsdatum",
        notes: "Hinweise",
        amount: "Betrag",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
      },
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Rechnungsparameter",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Muss Admin oder Buchhalter dieser Firma sein",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Firma nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Rechnung erstellt",
      description: "Rechnung im Entwurfsstatus erstellt",
    },
    widget: {
      issueOnly: "Ohne E-Mail ausstellen",
      issuedNumber: "Rechnung {{number}} ausgestellt",
      issuedWithoutEmail:
        "{{amount}} sind noch offen. Es wurde keine E-Mail verschickt.",
      taxHelp:
        "Trag die Preise ohne Umsatzsteuer ein. Im Gesamtbetrag ist die Steuer enthalten.",
      sendNow: "Rechnung ausstellen",
      customerMissing: "Wähle, wer die Rechnung bekommt.",
      closeDefaults: "Fertig",
      changeDefaults: "Ändern",
      suppliedOn: "geliefert am {{date}}",
      suppliedToday: "heute geliefert",
      ownDate: "Eigenes Datum",
      termsCustomerNamed: "Mit dem Kunden vereinbart: {{name}}",
      termsCustomer: "Mit dem Kunden vereinbart: {{days}} Tage",
      termsStandard: "{{days}} Tage",
      draftNext:
        "Der Gesamtbetrag ist {{amount}}. Du kannst die Rechnung jetzt prüfen, ausstellen oder senden.",
      draftSaved: "Rechnungsentwurf gespeichert",
      draftSavedNumber: "Rechnungsentwurf Nr. {{number}} gespeichert",
      draftHint:
        "Speichere einen Entwurf, damit du ihn vor dem Ausstellen prüfen kannst.",
      items: "Positionen",
      itemsDescription:
        "Die Positionen sind im Entwurf optional. Gib den Steuersatz als Dezimalzahl von 0 bis 1 ein.",
      itemsTotalError:
        "Der Gesamtbetrag ist für eine einzelne Rechnung zu hoch.",
      customerSelected: "Kunde ausgewählt",
      clearCustomer: "Kundenauswahl aufheben",
      back: "Zurück",
      submit: "Entwurf speichern",
      saving: "Entwurf wird gespeichert…",
      retrySave: "Entwurf erneut speichern",
      saveFailed: "Rechnungsentwurf konnte nicht gespeichert werden",
      saveFailedHint:
        "Deine Eingaben stehen noch im Formular. Prüfe sie und speichere den Entwurf erneut.",
      viewButton: "Rechnung anzeigen",
    },
  },
  update: {
    title: "Entwurf bearbeiten",
    titleShort: "Bearbeiten",
    description:
      "Ändere Kunde, Termine, Positionen oder Notizen, bevor du die Rechnung verschickst.",
    submit: "Änderungen speichern",
    notFound: "Diese Rechnung gibt es nicht.",
    onlyDrafts:
      "Die Rechnung ist bereits ausgestellt. Storniere sie oder erstelle eine Gutschrift.",
    invoiceId: {
      label: "Rechnung",
      description: "Der Entwurf, den du ändern willst",
    },
    linesDescription:
      "Die vollständige Liste der Positionen. Mit ID wird eine Position geändert, ohne ID ergänzt, fehlende werden entfernt.",
    success: {
      title: "Entwurf gespeichert",
      description: "Deine Änderungen stehen jetzt in der Rechnung.",
    },
  },
  companyId: {
    label: "Unternehmen",
    description: "Die Firma, die diese Rechnung ausstellt",
    placeholder: "Firmen-ID eingeben",
  },
  partnerId: {
    label: "Kunde",
    description:
      "Wähle den Kunden aus deinen Kontakten. Name, E-Mail-Adresse und Zahlungsziel werden übernommen.",
  },
  paymentTermsId: {
    label: "Zahlbar in",
    description:
      "Raten und Skonto. Leer lassen, dann gelten die Zahlungsbedingungen des Kunden.",
  },
  customerId: {
    label: "Kundenkonto (online angemeldet)",
    description: "Suche den Kunden anhand seines Namens.",
    placeholder: "Kunden-ID eingeben",
  },
  dueDate: {
    label: "Zahlen bis",
    description:
      "Leer lassen: Dann gelten die Zahlungsbedingungen des Kunden, sonst 30 Tage.",
    placeholder: "Datum auswählen",
  },
  currency: {
    code: "{{code}}",
    label: "Währung",
    description: "Rechnungswährung",
    placeholder: "Unternehmenswährung",
  },
  notes: {
    label: "Hinweise",
    description: "Optionale Hinweise auf der Rechnung",
    placeholder: "z.B. Zahlungsziel: 30 Tage",
  },
  supplyDate: {
    label: "Leistungsdatum",
    description:
      "Tag der Lieferung oder Leistung. Standard ist das Rechnungsdatum.",
  },
  vatTreatment: {
    label: "Umsatzsteuer-Behandlung",
    description:
      "Inländische Umsatzsteuer, Reverse-Charge oder eine Befreiung. Reverse-Charge und EU-Umsätze brauchen die Umsatzsteuer-Identifikationsnummer des Kunden.",
    options: {
      DOMESTIC: "Verkauf im Inland mit Umsatzsteuer",
      REVERSE_CHARGE_DOMESTIC: "Reverse-Charge im Inland",
      EU_SERVICES_REVERSE_CHARGE:
        "Leistung an ein EU-Unternehmen (Reverse-Charge)",
      EU_GOODS_EXEMPT: "Lieferung an ein EU-Unternehmen (steuerfrei)",
      EU_TRIANGULAR:
        "Innergemeinschaftliches Dreiecksgeschäft (mittlerer Unternehmer)",
      EXPORT_EXEMPT: "Ausfuhr außerhalb der EU (steuerfrei)",
      SERVICES_OUTSIDE_EU:
        "Dienstleistung an Kunden außerhalb der EU (hier nicht steuerbar)",
      EXEMPT: "Steuerfreier Umsatz",
    },
  },
};
