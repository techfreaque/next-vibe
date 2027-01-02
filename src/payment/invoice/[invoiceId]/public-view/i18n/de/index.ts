import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Position",
    section: "Abschnitt",
    unit: "Einheit",
  },
  category: "Zahlungen",
  tags: { payment: "zahlung", invoice: "rechnung" },
  get: {
    title: "Rechnung anzeigen",
    titleShort: "Rechnung anzeigen",
    description: "Öffentliche Rechnungsansicht über sicheren Token-Link",
    form: {
      title: "Rechnung",
      description: "Rechnungsdetails anzeigen",
    },
    response: {
      id: "Rechnungs-ID",
      invoiceNumber: "Rechnungsnummer",
      currency: "Währung",
      status: "Status",
      amount: "Betrag",
      dueDate: "Fälligkeitsdatum",
      notes: "Notizen",
      createdAt: "Ausstellungsdatum",
      companyName: "Unternehmen",
      companyEmail: "Unternehmens-E-Mail",
      paymentUrl: "Online-Zahlungslink",
      bankIban: "IBAN",
      bankBic: "BIC",
      qrKind: "QR-Zahlungsstandard",
      qrSvg: "Zahlungs-QR-Code",
      lineId: "Positions-ID",
      lineDescription: "Beschreibung",
      productId: "Produkt",
      quantity: "Menge",
      unitPrice: "Einzelpreis",
      taxRate: "Steuersatz",
      taxAmount: "Steuer",
      lineTotal: "Zeilensumme",
      sortOrder: "Reihenfolge",
      lineCreatedAt: "Erstellt",
      lineUpdatedAt: "Aktualisiert",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Ungültiger Link",
        description: "Der Rechnungslink ist ungültig",
      },
      server: { title: "Serverfehler", description: "Interner Serverfehler" },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Unbekannter Fehler aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Ungültiger oder abgelaufener Rechnungslink",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Rechnung nicht gefunden",
      },
      conflict: { title: "Konflikt", description: "Rechnungsstatus-Konflikt" },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Nicht gespeicherte Änderungen",
      },
    },
    success: { title: "Rechnung", description: "Deine Rechnungsdetails" },
  },
  invoiceId: {
    label: "Rechnungs-ID",
    description: "Die anzuzeigende Rechnung",
  },
  token: {
    label: "Zugriffstoken",
    description: "Zugangscode aus deiner Rechnungs-E-Mail",
  },
  widget: {
    submit: "Rechnung anzeigen",
    payOnline: "Online bezahlen",
    noLongerValid: "Diese Rechnung ist nicht mehr gültig",
    noLongerValidHint:
      "Der Absender hat die Rechnung storniert. Bitte bezahle sie nicht. Wende dich bei Fragen an das Unternehmen, das sie geschickt hat.",
    bankTransfer: "Überweisung",
    scanToPay: "Mit der Banking-App scannen",
    epcQr: "SEPA GiroCode (EPC)",
    payBySquareQr: "PAY by square",
  },
};
