import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "zahlung", bill: "rechnung", ap: "kreditorenbuchhaltung" },
  enums: {
    existingBooking: {
      LINKED: "Beleg zu gebuchter Bankzahlung",
      ON_APPROVAL: "Zahlung bereits gebucht",
      CHOOSE: "Bankzahlung auswählen",
    },
    billStatus: {
      DRAFT: "Entwurf",
      RECEIVED: "Eingegangen",
      APPROVED: "Genehmigt",
      PAID: "Bezahlt",
      DISPUTED: "Strittig",
      VOIDED: "Storniert",
    },
  },
  get: {
    title: "Rechnungsdetails",
    titleShort: "Rechnungsdetails",
    description: "Lieferantenrechnung mit allen Positionen abrufen",
    billId: { label: "Rechnungs-ID", description: "Die abzurufende Rechnung" },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Rechnungs-ID",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Rechnungen anzuzeigen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Kein Mitglied dieses Unternehmens",
      },
      conflict: { title: "Konflikt", description: "Datenkonflikt" },
      server: {
        title: "Serverfehler",
        description: "Rechnung konnte nicht geladen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: { title: "Netzwerkfehler", description: "Verbindung prüfen" },
      notFound: {
        title: "Rechnung nicht gefunden",
        description: "Diese Rechnung existiert nicht",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Rechnung geladen",
      description: "Rechnungsdetails abgerufen",
    },
    response: {
      id: "ID",
      companyId: "Unternehmens-ID",
      supplierName: "Lieferant",
      supplierVatNumber: "USt-IdNr.",
      billNumber: "Rechnungsnummer",
      billDate: "Rechnungsdatum",
      dueDate: "Fälligkeitsdatum",
      currency: "Währung",
      subtotal: "Nettobetrag",
      taxAmount: "MwSt",
      total: "Gesamtbetrag",
      status: "Status",
      notes: "Notizen",
      journalEntryId: "Buchungssatz",
      paidAt: "Bezahlt am",
      amountPaid: "Bisher bezahlt",
      openAmount: "Noch offen",
      createdAt: "Erstellt",
      updatedAt: "Aktualisiert",
      lines: "Positionen",
      lineId: "Positions-ID",
      lineDescription: "Beschreibung",
      quantity: "Menge",
      unitPrice: "Einzelpreis",
      expectedVendorTierUnitPrice:
        "Aktueller Lieferantenstaffelpreis pro Einheit",
      taxRate: "MwSt-Satz",
      lineTaxAmount: "MwSt",
      lineTotal: "Gesamt",
    },
  },
  widget: {
    existingBooking: {
      linked:
        "Am {{date}} bezahlt ({{amount}}). Die Bankzahlung war schon gebucht, die Rechnung hängt dort als Beleg. Nichts wurde doppelt gebucht.",
      onApproval:
        "Am {{date}} bezahlt ({{amount}}) und vom Konto bereits gebucht. Bei der Freigabe wird die Rechnung dieser Buchung als Beleg zugeordnet statt erneut gebucht.",
      choose:
        "Mehrere gebuchte Bankzahlungen passen, die nächste am {{date}} ({{amount}}). Die richtige wählst du bei der Freigabe.",
      journal: "Buchung: {{numbers}}",
    },
    vendorTierDifference:
      "Der Einzelpreis auf der Rechnung ({{bill}}) weicht vom aktuellen Lieferantenstaffelpreis ({{tier}}) ab.",
    lineReviewRequired:
      "Die Positionssummen weichen vom erfassten Rechnungsbetrag ab. Prüfen Sie vor der Bearbeitung oder Freigabe den Originalbeleg.",
    removeAction: "Entfernen",
    removeLine: "{{description}} entfernen",
    grossTotal: "Bruttobetrag",
    taxPending:
      "Die Steuer des Lieferanten ist noch offen. Bestätigen Sie den Betrag anhand des Belegs, bevor Sie die Rechnung als eingegangen markieren oder buchen.",
    confirmSupplierTax: "Lieferantensteuer bestätigen",
    bankDocumentMissing:
      "Der Lieferantenbeleg fehlt. Verknüpfen Sie ihn hier oder bestätigen Sie bei der Freigabe den Bruttobetrag anhand des Bankbelegs.",
    bankDocumentTaxReview:
      "Der Lieferantenbeleg wurde nach der Buchung verknüpft. Prüfen Sie eine steuerliche oder buchhalterische Umbuchung separat. Die ursprüngliche Buchung bleibt bestehen.",
    linkBankDocument: "Lieferantenbeleg verknüpfen",
    inputVat: "Vorsteuerabzug",
    taxIncludedCost: "Umsatzsteuer im Aufwand enthalten",
    reverseCharge: "Steuerschuld aus Reverse Charge",

    markReceived: "Als erhalten markieren",
    back: "Zurück",
    submit: "Rechnung abrufen",
    billNumber: "Rechnung",
    supplier: "Lieferant",
    overdue: "Überfällig",
    billDate: "Rechnungsdatum",
    dueDate: "Fällig",
    paidAt: "Bezahlt",
    journalEntry: "Buchungssatz",
    lineItems: "Positionen",
    description: "Beschreibung",
    qty: "Menge",
    unitPrice: "Einzelpreis",
    tax: "MwSt",
    total: "Gesamt",
    subtotal: "Netto",
    approveBill: "Rechnung genehmigen",
    payBill: "Rechnung bezahlen",
    addLine: "Position hinzufügen",
    accountingEvidence: "Buchungen",
    approvalJournal: "Rechnungsbuchung",
    settlementJournal: "Zahlungsbuchung",
    payments: "Zahlungen",
    reversePayment: "Zahlung stornieren",
    paymentReversed: "storniert",
    applyAdvance: "Anzahlung verrechnen",
    voidBill: "Rechnung stornieren",
    approveConfirmTitle: "Rechnung genehmigen?",
    approveConfirmDescription:
      "Der Rechnungsstatus wird vorgerückt. Nach der Genehmigung wird ein Buchungssatz erstellt. Dies kann nicht rückgängig gemacht werden.",
    approveConfirmProceed: "Ja, genehmigen",
    approveConfirmCancel: "Abbrechen",
    status: {
      draft: "Entwurf",
      received: "Eingegangen",
      approved: "Genehmigt",
      paid: "Bezahlt",
      disputed: "Strittig",
      voided: "Storniert",
    },
  },
};
