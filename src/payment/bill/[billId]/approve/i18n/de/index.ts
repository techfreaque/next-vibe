import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Lieferantensteuer prüfen",
    useSupplierVat: "Ausgewiesene Lieferantensteuer zugrunde legen",
    help: "Wähle die Steuer laut Lieferantenrechnung oder die aus der Bankzahlung berechnete Steuerschuldnerschaft des Leistungsempfängers. Die Prüfung begründet keinen Vorsteuerabzug.",
    reason: "Begründung zur steuerlichen Behandlung",
    reasonRequired: "Begründe die steuerliche Behandlung.",
    unavailable:
      "Für diese Prüfung muss eine Rechnung mit ausgewiesener Umsatzsteuer mit der gebuchten Bankzahlung verknüpft sein.",
    save: "Steuerprüfung speichern",
    saved: "Steuerprüfung gespeichert.",
  },
  approvalIntent: "Aktion für die Rechnung",
  statusChanged:
    "Der Rechnungsstatus hat sich geändert. Öffne die Rechnung erneut und prüfe den aktuellen Status.",
  receiveBill: "Als eingegangen markieren",
  supplierDocument: {
    confirmMissing: "Bestätigen, dass kein Lieferantenbeleg vorliegt",
    confirmSeparate:
      "Bestätigen, dass es sich um eine separate Belastung handelt",
    missingHelp:
      "Prüfen Sie den Bankbeleg. Bei Freigabe wird der Bruttobetrag ohne Vorsteuerabzug gebucht.",
    required:
      "Verknüpfen Sie den Lieferantenbeleg oder bestätigen Sie, dass er fehlt. Für die Freigabe auf Bankbelegbasis sind der belegte Bruttobetrag und keine Umsatzsteuerbuchung erforderlich.",
    possibleDuplicate:
      "Ein Bankentwurf oder Lieferantenbeleg weist ähnliche Daten auf. Verknüpfen Sie den Beleg oder bestätigen Sie die separate Belastung.",
  },
  threeWayMatch: {
    accept: "Preisabweichung zur Bestellung akzeptieren",
    acceptHelp:
      "Der Rechnungspreis weicht um mehr als 2% vom Bestellpreis ab. Klären Sie das zuerst mit dem Lieferanten.",
    foreignLine:
      'Position "{{line}}" verweist auf eine Bestellposition eines anderen Unternehmens oder in anderer Währung.',
    quantity:
      'Position "{{line}}" berechnet mehr, als eingegangen und noch nicht berechnet ist. Erst den Wareneingang buchen oder die Menge senken.',
    price:
      'Position "{{line}}" weicht um mehr als 2% vom Bestellpreis ab. Bestätigen Sie die Preisabweichung, um freizugeben.',
    missingRate:
      "Für die Rechnungswährung fehlt zum Rechnungsdatum ein Wechselkurs. Kurs erfassen und erneut freigeben.",
    priceDifferenceLine: "Preisabweichung: {{line}}",
  },
  reverseCharge: {
    automatic:
      "Für diesen Lieferanten sind 19 % Reverse Charge hinterlegt. Prüfen Sie Meldezeitpunkt und gegebenenfalls den Betrag in EUR.",
    eurBase:
      "Bemessungsgrundlage in EUR (Kurs nach § 16 Abs. 6 UStG für Leistung oder Anzahlung)",
    taxDate:
      "Maßgebliches Datum nach § 13b, falls abweichend vom Rechnungsdatum",
    review:
      "Prüfen Sie das Land des Lieferanten. Steht Steuer auf dem Beleg, tragen Sie die geprüfte Bemessungsgrundlage und den Steuersatz ein.",
    title: "Reverse Charge (optional)",
    base: "Bemessungsgrundlage in Belegwährung",
    rate: "Umsatzsteuersatz (%)",
    help: "Geben Sie bei einer empfangenen Rechnung beide Werte nur an, wenn die Steuerschuldnerschaft des deutschen Kleinunternehmers geklärt ist. Der Betrag wird als Aufwand und Umsatzsteuerverbindlichkeit gebucht.",
    invalid:
      "Geben Sie bei einer empfangenen Rechnung eines deutschen Kleinunternehmers die bestätigte Bemessungsgrundlage und den Steuersatz an.",
    cost: "Nicht abzugsfähige Umsatzsteuer nach § 13b",
  },
  existingBooking: {
    title: "Zahlung bereits gebucht",
    choice: "Bankzahlung zu dieser Rechnung",
    choiceHelp:
      "Mehrere gebuchte Bankzahlungen passen zu dieser Rechnung. Wähle die richtige aus.",
    chooseRequired:
      "Mehrere gebuchte Bankzahlungen passen. Wähle eine aus und gib die Rechnung erneut frei.",
    choiceUnavailable:
      "Diese Bankzahlung passt nicht mehr zur Rechnung. Lade die Rechnung neu und wähle erneut.",
    onApproval:
      "Am {{date}} bezahlt ({{amount}}) und vom Konto bereits gebucht. Die Freigabe hängt die Rechnung als Beleg an diese Buchung. Doppelt gebucht wird nichts.",
    linkedResult:
      "Rechnung als Beleg an die Bankzahlung vom {{date}} ({{amount}}) angehängt. Keine neue Buchung.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: { payment: "zahlung", bill: "rechnung", ap: "kreditorenbuchhaltung" },
  enums: {
    billSettlement: {
      LEDGER: "Als Lieferantenrechnung gebucht",
      EXISTING_BOOKING: "An Bankbuchung angehängt",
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
  post: {
    title: "Rechnung freigeben",
    titleShort: "Rechnung freigeben",
    description:
      "Ändert den Status einer Eingangsrechnung im Entwurf oder mit Status Erhalten.",
    billId: {
      label: "Rechnungs-ID",
      description: "Die zu genehmigende Rechnung",
    },
    errors: {
      existingPosting:
        "Klären Sie die bestehende Buchung für diese Rechnung vor der Freigabe.",
      lineTotalsReview:
        "Die Positionssummen weichen vom erfassten Netto-, Steuer- oder Bruttobetrag ab. Prüfen Sie vor der Freigabe den Originalbeleg.",
      billLines:
        "Fügen Sie Rechnungspositionen mit einem positiven Gesamtbetrag hinzu und verwenden Sie aktive Aufwandskonten dieses Unternehmens.",
      posting:
        "Prüfen Sie Rechnungsbeträge, Unternehmenswährung, Buchungsperiode und Buchungskonten.",
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Rechnungs-ID",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Rechnungen zu genehmigen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Buchhaltungs- oder Adminrolle erforderlich",
      },
      conflict: {
        title: "Bereits genehmigt",
        description: "Rechnung ist bereits genehmigt oder bezahlt",
      },
      server: {
        title: "Serverfehler",
        description: "Rechnung konnte nicht genehmigt werden",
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
      title: "Rechnung genehmigt",
      description: "Rechnungsstatus erfolgreich aktualisiert",
    },
    response: {
      status: "Neuer Status",
      journalEntryId: "Buchungssatz-ID",
    },
    widget: {
      receiveDescription:
        "Hält fest, dass die Rechnung da ist. Gebucht wird erst mit der Freigabe.",
      back: "Zurück",
      submit: "Rechnung freigeben",
      confirmTitle: "Rechnung freigeben?",
      confirmDescription:
        "Die Rechnung wird als Kosten gebucht und kann danach bezahlt werden. Es wird kein Geld überwiesen.",
      confirmButton: "Ja, genehmigen",
      cancelButton: "Abbrechen",
      approved: "Rechnungsstatus aktualisiert",
    },
  },
};
