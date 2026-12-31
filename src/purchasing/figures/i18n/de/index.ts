import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Einkauf",
  },
  get: {
    title: "Einkaufszahlen",
    titleShort: "Zahlen",
    description:
      "Zahlungen an Lieferanten, offene Bestellungen und Lieferungen als Zahlen für Dashboards.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Unternehmen für die Übersicht",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      paidToSuppliers: {
        label: "An Lieferanten bezahlt",
        description: "Bankzahlungen, die einem Lieferanten zugeordnet sind",
      },
      paymentsWithoutBill: {
        label: "Zahlungen ohne Beleg",
        description:
          "Bankzahlungen an Lieferanten, zu denen keine Rechnung vorliegt",
      },
      topSuppliers: {
        label: "Größte Lieferanten",
      },
      draftOrders: {
        label: "Bestellungen im Entwurf",
      },
      confirmedOrders: {
        label: "Bestätigte Bestellungen",
      },
      ordersToReceive: {
        label: "Lieferung ausstehend",
        description:
          "Gesendete oder bestätigte Bestellungen, deren Ware noch nicht vollständig da ist",
      },
      lateDeliveries: {
        label: "Verspätete Lieferungen von Lieferanten",
      },
      activeSuppliers: {
        label: "Aktive Lieferanten",
      },
      openOrderValue: {
        label: "Noch zu liefern (mit Steuer)",
        description:
          "Was aus gesendeten und bestätigten Bestellungen noch geliefert werden muss",
      },
      upcomingDeliveries: {
        label: "Anstehende Lieferungen",
      },
      supplierPerformanceRanking: "Lieferantenbewertung",
      supplierPerformanceByMonth: "Lieferantenleistung je Monat",
      supplierReliability: {
        label: "Zuverlässigkeit der Lieferanten",
        description:
          "Pünktliche und vollständige Lieferungen der letzten 12 Monate, die schwächsten zuerst",
      },
    },
    payments: {
      one: "1 Zahlung",
      many: "{{count}} Zahlungen",
    },
    dueSoon: {
      one: "1 in den nächsten 7 Tagen fällig",
      many: "{{count}} in den nächsten 7 Tagen fällig",
    },
    columns: {
      supplier: "Lieferant",
      bills: "Rechnungen",
      withoutBill: "Ohne Beleg",
      paid: "Bezahlt",
      billed: "Berechnet",
      order: "Bestellung",
      expected: "Erwartet",
      total: "Noch zu liefern (mit Steuer)",
    },
    late: "Überfällig",
    links: {
      orders: "Alle Bestellungen",
      suppliers: "Lieferanten",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindungsfehler",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Muss Mitglied dieser Firma sein",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Firma nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Übersichtsdaten geladen",
    },
  },
};
