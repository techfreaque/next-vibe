import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
    transactions: "transaktionen",
  },
  defaultItem: "Rechnungsposition",
  success: {
    created: "Rechnung erfolgreich erstellt",
  },
  post: {
    title: "Stripe-Rechnung erstellen",
    titleShort: "Stripe-Rechnung",
    description: "Eine Stripe-Rechnung für einen Kunden erstellen",
    form: {
      title: "Rechnungsdetails",
      description: "Betrag, Währung und Fälligkeitsdatum angeben",
    },
    response: {
      success: "Rechnung erfolgreich erstellt",
      message: "Statusmeldung",
      invoice: {
        title: "Rechnungsdetails",
        description: "Generierte Rechnungsinformationen",
        id: "Rechnungs-ID",
        userId: "Benutzer-ID",
        stripeInvoiceId: "Stripe-Rechnungs-ID",
        invoiceNumber: "Rechnungsnummer",
        amount: "Betrag",
        currency: "Währung",
        status: "Status",
        invoiceUrl: "Rechnungs-URL",
        invoicePdf: "Rechnungs-PDF",
        dueDate: "Fälligkeitsdatum",
        paidAt: "Bezahlt am",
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
        description: "Ungültige Anfrageparameter",
      },
      server: {
        detail: "Rechnung konnte nicht erstellt werden: {{error}}",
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
        description: "Zugriff verboten",
      },
      notFound: {
        noStripeCustomer:
          "Für dein Konto existiert kein Stripe-Kundendatensatz",
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Vorgang erfolgreich abgeschlossen",
    },
    widget: {
      back: "Zurück",
    },
  },
  customerId: {
    label: "Kunde",
    description: "Wähle das Konto, das mit dem Stripe-Kunden verknüpft ist.",
    placeholder: "Kunden suchen",
  },
  amount: {
    label: "Betrag",
    description: "Rechnungsbetrag",
    placeholder: "Betrag eingeben",
  },
  currency: {
    label: "Währung",
    description: "Währungscode",
    placeholder: "Währung auswählen",
    usd: "US-Dollar (USD)",
    eur: "Euro (EUR)",
    pln: "Polnischer Zloty (PLN)",
    gbp: "Britisches Pfund (GBP)",
  },
  description: {
    label: "Beschreibung",
    description: "Rechnungsbeschreibung",
    placeholder: "Beschreibung eingeben",
  },
  dueDate: {
    label: "Fälligkeitsdatum",
    description: "Zahlungsfrist",
    placeholder: "Fälligkeitsdatum auswählen",
  },
  metadata: {
    label: "Metadaten",
    description: "Zusätzliche Metadaten",
    placeholder: "Metadaten als JSON eingeben",
  },
};
