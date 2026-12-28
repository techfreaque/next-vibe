import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "Erstattung über {{amount}} bestätigt.",
    disputed: "Für {{amount}} wurde eine Rückbuchung gemeldet.",
    action: "Was zu tun ist",
    disputeNext: "Prüfe die Rückbuchung und die Frist für eine Antwort.",
    noticeNext: "Prüfe, ob die Person die Mitteilung erhalten hat.",
    done: "Die Erstattung ist verbucht. Es ist nichts weiter zu tun.",
    trigger: "Auslöser",
    provider: "Anbieter",
    amount: "Betrag",
    fees: "Einbehaltene ursprüngliche Bearbeitungsgebühren",
    disputeFees: "Gebühren für Kartenwarnung und Zahlungsanfechtung",
    providerReason: "Grund laut Anbieter",
    risk: "Risiko",
    signals: "Signale",
    hold: "Grund für die Entscheidung zur Zahlungssperre",
    customerMail: "Kundenmail",
    reference: "Referenz",
    payment: "Zahlung",
    case: "Fall",
    dossier: "Fallakte",
    unavailable: "nicht verfügbar",
    none: "keine erfasst",
    issuerDispute: "Zahlungsanfechtung durch den Kartenanbieter",
    manual: "Schutzrückerstattung durch die Verwaltung",
    blockedCard:
      "automatische Rückerstattung nach Zuordnung zu einem Konto mit gesperrter Karte",
    riskRule: "automatische Rückerstattung nach der Risikoregel",
    issuerAlert: "automatische Rückerstattung nach einer Kartenwarnung",
    automatic: "automatische Rückerstattung durch den Zahlungsanbieter",
    admin: "Rückerstattung durch die Verwaltung",
    duplicate:
      "automatische Rückerstattung einer doppelten Zahlung nach Kartenwechsel",
    standard: "Rückerstattung durch den Zahlungsanbieter",
    flagged:
      "Automatische Rückerstattung: Der Kartenanbieter oder die Kundschaft im Konfliktlösungscenter hat {{payment}} gemeldet",
    thisPayment: "diese Zahlung",
    otherPayment: "die Zahlung {{id}} desselben Kundenkontos",
    sent: "gesendet",
    pending: "ausstehend",
    unconfirmed: "nicht bestätigt",
    providerUnknown: "Zustellung durch Anbieter unbekannt",
    notSent: "nicht gesendet",
  },
  title: "Stripe-Erstattung prüfen",
  titleShort: "Erstattung",
  description:
    "Zahlung suchen und vor der Erstattung Teilbetrag oder Restbetrag prüfen.",
  category: "Zahlungsrückerstattungen",

  tags: {
    refund: "rückerstattung",
    transaction: "transaktion",
  },

  success: {
    created: "Rückerstattung erfolgreich verarbeitet",
  },

  reason: {
    requestedByCustomer: "Vom Kunden angefordert",
  },

  form: {
    title: "Rückerstattungsformular",
    description: "Rückerstattungsdetails eingeben",
    fields: {
      transactionId: {
        label: "Transaktions-ID",
        description: "ID der zu erstattenden Transaktion",
        placeholder: "Transaktions-ID eingeben",
      },
      amount: {
        label: "Rückerstattungsbetrag",
        description: "Optionaler Teilbetrag in der Währung der Transaktion",
        placeholder: "Betrag eingeben",
      },
      reason: {
        label: "Rückerstattungsgrund",
        description: "Grund für die Rückerstattung",
        placeholder: "Grund eingeben",
      },
      confirmationId: {
        label: "Bestätigungs-ID",
        description:
          "Mit derselben ID kannst du eine Anfrage ohne Antwort wiederholen: Erstattet wird nur einmal.",
      },
      metadata: {
        label: "Metadaten",
        description: "Zusätzliche Rückerstattungsmetadaten",
        placeholder: "Metadaten als JSON eingeben",
      },
    },
  },

  widget: {
    transactionDetails: "Gespeicherte Transaktion",
    customerEmail: "Kunden-E-Mail",
    customerId: "Kunden-ID",
    originalAmount: "Ursprünglicher Zahlbetrag",
    chooseTransaction: "Zahlung suchen",
    enterTransaction:
      "Öffne eine Zahlung in der Transaktionsliste, um den Betrag und die Erstattung zu prüfen.",
    transactionDate: "Belastet am",
    lookupLoading: "Gespeicherte Transaktion wird geladen",
    transactionMissing: "Transaktion nicht gefunden",
    lookupFailed: "Transaktion konnte nicht geladen werden",
    retryLookup: "Erneut suchen",
    amountExceedsCharge: "Gib höchstens den ursprünglichen Zahlbetrag ein.",
    confirmRemaining: "Stripe erstattet den Restbetrag in {{currency}}.",
    confirmAmount: "Teilrückerstattung: {{amount}} ({{currency}}).",
    title: "Stripe-Erstattung prüfen",
    amountHelp:
      "Geben Sie für eine Teilerstattung den Betrag ein. Für den gesamten Restbetrag wählen Sie „Erstattung des Restbetrags prüfen“.",
    review: "Teilerstattung prüfen",
    reviewRemaining: "Erstattung des Restbetrags prüfen",
    reasonRequired: "Geben Sie einen Grund für die Erstattung an.",
    validPartialAmount:
      "Geben Sie einen positiven Betrag mit höchstens zwei Nachkommastellen ein.",
    confirmTitle: "Stripe-Erstattung bestätigen",
    confirmDescription:
      "Stripe erstattet die Zahlung für {{email}}. Dabei wird Geld zurückgezahlt.",
    confirm: "Erstattung auslösen",
    cancel: "Abbrechen",
  },

  post: {
    title: "Rückerstattung verarbeiten",
    description: "Eine Zahlungsrückerstattung verarbeiten",
    response: {
      success: "Rückerstattung erfolgreich verarbeitet",
      message: "Statusmeldung",
      refund: {
        title: "Rückerstattungsdetails",
        description: "Verarbeitete Rückerstattungsinformationen",
        id: "Rückerstattungs-ID",
        userId: "Benutzer-ID",
        transactionId: "Transaktions-ID",
        stripeRefundId: "Stripe-Rückerstattungs-ID",
        amount: "Rückerstattungsbetrag",
        currency: "Währung",
        status: "Rückerstattungsstatus",
        reason: "Rückerstattungsgrund",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Rückerstattungsparameter",
        ineligible:
          "Für diese Transaktion ist keine Stripe-Erstattung verfügbar.",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verweigert",
      },
      notFound: {
        detail: "Keine Transaktion mit der ID {{transactionId}} gefunden",
        title: "Nicht gefunden",
        description: "Transaktion nicht gefunden",
      },
      server: {
        detail: "Rückerstattung konnte nicht verarbeitet werden: {{error}}",
        noPaymentIntent:
          "Zu dieser Transaktion existiert keine verknüpfte Stripe-Zahlung - eine Rückerstattung ist nicht möglich",
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindungsfehler",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Konflikt",
        description: "Rückerstattungskonflikt erkannt",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Rückerstattung erfolgreich verarbeitet",
    },
  },
};
