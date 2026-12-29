import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Lieferantensteuer prüfen",
    useSupplierVat: "Ausgewiesene Lieferantensteuer zugrunde legen",
    help: "Wähle die Steuer laut Lieferantenrechnung oder die aus der Bankzahlung berechnete Steuerschuldnerschaft des Leistungsempfängers. Die Prüfung berechtigt dich nicht, die Umsatzsteuer abzuziehen.",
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
  approveNow: "Gleich freigeben",
  approveNowHelp:
    "Bucht den Entwurf in einem Schritt, statt nur den Eingang festzuhalten.",
  receiveOnly: "Nur als eingegangen markieren",
  receiveBill: "Als eingegangen markieren",
  supplierDocument: {
    confirmMissing: "Bestätigen, dass kein Lieferantenbeleg vorliegt",
    confirmSeparate:
      "Bestätigen, dass es sich um eine separate Belastung handelt",
    missingHelp:
      "Prüfe den Bankbeleg. Bei der Freigabe wird der Bruttobetrag gebucht. Du ziehst dabei keine Umsatzsteuer ab.",
    required:
      "Verknüpfe den Lieferantenbeleg oder bestätige, dass er fehlt. Wenn du auf Basis des Bankbelegs freigibst, muss der Bruttobetrag belegt sein und es darf keine Umsatzsteuer gebucht werden.",
    possibleDuplicate:
      "Ein Bankentwurf oder Lieferantenbeleg enthält ähnliche Daten. Verknüpfe den Beleg oder bestätige die separate Belastung.",
  },
  threeWayMatch: {
    accept: "Preisabweichung zur Bestellung akzeptieren",
    acceptHelp:
      "Der Rechnungspreis weicht um mehr als 2% vom Bestellpreis ab. Kläre das zuerst mit dem Lieferanten.",
    foreignLine:
      'Position "{{line}}" verweist auf eine Bestellposition eines anderen Unternehmens oder in anderer Währung.',
    quantity:
      'Position "{{line}}" berechnet mehr, als eingegangen und noch nicht berechnet ist. Erst den Wareneingang buchen oder die Menge senken.',
    price:
      "Position „{{line}}“ weicht um mehr als 2% vom Bestellpreis ab. Bestätige die Abweichung, um die Rechnung freizugeben.",
    missingRate:
      "Für die Rechnungswährung fehlt zum Rechnungsdatum ein Wechselkurs. Kurs erfassen und erneut freigeben.",
    priceDifferenceLine: "Preisabweichung: {{line}}",
  },
  reverseCharge: {
    automatic:
      "Für diesen Lieferanten sind 19 % Umsatzsteuer hinterlegt, die du selbst abführen musst. Prüfe den Meldezeitpunkt und gegebenenfalls den Betrag in EUR.",
    eurBase:
      "Bemessungsgrundlage in EUR (Kurs nach § 16 Abs. 6 UStG für Leistung oder Anzahlung)",
    taxDate:
      "Maßgebliches Datum nach § 13b, falls abweichend vom Rechnungsdatum",
    review:
      "Prüfe das Land des Lieferanten. Wenn auf dem Beleg Steuer steht, trage die geprüfte Bemessungsgrundlage und den Steuersatz ein.",
    title: "Umsatzsteuer selbst abführen (optional)",
    base: "Bemessungsgrundlage in Belegwährung",
    rate: "Umsatzsteuersatz (%)",
    help: "Gib bei einer empfangenen Rechnung beide Werte nur an, wenn die Steuerschuldnerschaft des deutschen Kleinunternehmers geklärt ist. Der Betrag wird als Aufwand und Umsatzsteuerverbindlichkeit gebucht.",
    invalid:
      "Gib bei einer empfangenen Rechnung eines deutschen Kleinunternehmers die bestätigte Bemessungsgrundlage und den Steuersatz an.",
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
      APPROVED: "Freigegeben",
      PAID: "Bezahlt",
      DISPUTED: "Strittig",
      VOIDED: "Storniert",
    },
  },
  post: {
    title: "Rechnung freigeben",
    titleShort: "Rechnung freigeben",
    description:
      "Prüfe die Rechnung des Lieferanten und gib sie zur Zahlung frei.",
    billId: {
      label: "Rechnungs-ID",
      description: "Die freizugebende Rechnung",
    },
    errors: {
      existingPosting:
        "Kläre die bestehende Buchung für diese Rechnung, bevor du sie freigibst.",
      lineTotalsReview:
        "Die Summe der Positionen weicht vom erfassten Netto-, Steuer- oder Bruttobetrag ab. Prüfe vor der Freigabe den Originalbeleg.",
      billLines:
        "Füge Rechnungspositionen mit einem positiven Gesamtbetrag hinzu und verwende aktive Aufwandskonten dieses Unternehmens.",
      posting:
        "Prüfe die Rechnungsbeträge, die Unternehmenswährung, die Buchungsperiode und die Buchungskonten.",
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Rechnungs-ID",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Rechnungen freizugeben",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Buchhaltungs- oder Adminrolle erforderlich",
      },
      conflict: {
        title: "Bereits freigegeben",
        description: "Rechnung ist bereits freigegeben oder bezahlt",
      },
      server: {
        title: "Serverfehler",
        description: "Rechnung konnte nicht freigegeben werden",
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
      title: "Rechnung freigegeben",
      description: "Du kannst jetzt die Zahlung erfassen.",
    },
    response: {
      status: "Neuer Status",
      journalEntryId: "Buchungssatz-ID",
    },
    widget: {
      back: "Zurück",
      submit: "Rechnung freigeben",
      confirmTitle: "Rechnung freigeben?",
      confirmDescription:
        "Nach der Freigabe steht die Rechnung zur Zahlung bereit. Du erfasst die Überweisung danach separat.",
      confirmButton: "Ja, freigeben",
      cancelButton: "Abbrechen",
      approved: "Rechnungsstatus aktualisiert",
    },
  },
};
