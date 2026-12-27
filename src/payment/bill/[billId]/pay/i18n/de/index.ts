import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "zahlung", bill: "rechnung", ap: "kreditorenbuchhaltung" },
  enums: {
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
    title: "Rechnung bezahlen",
    titleShort: "Rechnung zahlen",
    description:
      "Genehmigte Eingangsrechnung ganz oder teilweise bezahlen. Kleine Differenzen ausbuchen oder Überzahlungen als Anzahlung behalten.",
    billId: {
      label: "Rechnung",
      description: "Die zu bezahlende Rechnung",
    },
    errors: {
      requestKeyConflict:
        "Dieser Anfrageschlüssel gehört bereits zu einer anderen Anfrage.",
      missingRate:
        "Kein Wechselkurs {{from}} zu {{to}} für den {{date}}. Hinterlegen Sie ihn bei den Wechselkursen oder tragen Sie den Kurs bei der Zahlung ein.",
      fxIncomplete:
        "Bei einer Zahlung in Fremdwährung Währung und gezahlten Betrag angeben. Der Kurs ist optional.",
      amountMismatch:
        "Der Betrag passt nicht zur Zahlung bei diesem Kurs. Ausgeglichen werden {{amount}} {{currency}}.",
      bankCurrency:
        "Dieses Bankkonto wird in {{bankCurrency}} geführt, nicht in {{paymentCurrency}}. Wählen Sie das passende Konto oder die passende Währung.",
      amountPrecision:
        "Geben Sie einen positiven Betrag mit höchstens vier Nachkommastellen ein.",
      alreadySettled: "Diese Rechnung hat keinen offenen Betrag mehr.",
      overpayment: "Die Zahlung übersteigt den offenen Betrag der Rechnung.",
      writeOffIncomplete:
        "Wählen Sie ein Ausbuchungskonto und geben Sie einen Grund an.",
      writeOffWithAdvance:
        "Eine Zahlung kann eine Differenz ausbuchen oder eine Überzahlung behalten, nicht beides.",
      writeOffNothingLeft:
        "Es gibt nichts auszubuchen: Die Zahlung deckt den offenen Betrag.",
      writeOffLimit:
        "Die Differenz liegt über 5 % des Belegbetrags. Erfassen Sie stattdessen eine Teilzahlung.",
      writeOffAccount:
        "Wählen Sie ein aktives, bebuchbares Konto dieser Firma für die Ausbuchung. Bank-, Kassen-, Forderungs-, Verbindlichkeits- und Anzahlungskonten sind nicht zulässig.",
      advanceAccount:
        "Diese Firma hat kein aktives Konto für geleistete Anzahlungen. Legen Sie eines mit dem Typ Geleistete Anzahlungen an.",
      approvalPosting:
        "Vor der Zahlung muss die Freigabebuchung für diese Rechnung vorliegen.",
      paymentAccount:
        "Wählen Sie ein aktives Bank- oder Kassenkonto dieses Unternehmens.",
      paymentPosting:
        "Prüfen Sie Zahlungsdatum, Unternehmenswährung und Buchungskonten.",
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Eingabe",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Rechnungen zu bezahlen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Buchhaltungs- oder Adminrolle erforderlich",
      },
      conflict: {
        title: "Rechnung kann nicht bezahlt werden",
        description:
          "Nur genehmigte Rechnungen mit offenem Betrag können bezahlt werden.",
      },
      server: {
        title: "Serverfehler",
        description: "Zahlung konnte nicht erfasst werden",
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
      title: "Rechnung bezahlt",
      description: "Zahlung im Hauptbuch gebucht",
    },
    response: {
      amountPaid: "Bisher bezahlt",
      openAmount: "Noch offen",
      writtenOff: "Ausgebucht",
      advance: "Lieferantenanzahlung",
      status: "Status",
      paidAt: "Bezahlt am",
    },
    widget: {
      pickAccount: "Konto auswählen",
      special: "Anderer Betrag oder andere Währung bezahlt?",
      reviewPayment: "Rechnung bezahlen",
      bookingSummary: "Für {{bill}} wird eine Zahlung von {{amount}} gebucht.",
      fxSection: "Fremdwährung",
      fxHint:
        "Nur ausfüllen, wenn Sie in einer anderen Währung als die Rechnung bezahlt haben.",
      convertedAmount: "Gleicht {{amount}} der Rechnung aus",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing:
        "Für diesen Tag ist kein Kurs hinterlegt. Tragen Sie den Kurs ein.",
      partialRecorded: "Teilzahlung erfasst. {{amount}} sind noch offen.",
      openAmount: "{{amount}} offen",
      difference: "Differenz",
      back: "Zurück",
      details: "Zahlungsdetails",
      loadingBill: "Rechnung wird geladen…",
      retry: "Erneut versuchen",
      submit: "Zahlung erfassen",
      paymentRecorded: "Zahlung erfasst",
    },
  },
  accountNodeId: {
    label: "Bank- oder Kassenkonto",
    description: "Ohne Auswahl wird das Standardkonto für Zahlungen verwendet.",
  },
  paidAt: {
    label: "Zahlungsdatum",
    description: "Datum der Zahlung",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Gezahlter Betrag",
    description: "Leer lassen, um den gesamten offenen Betrag zu zahlen.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Ausbuchungskonto",
    description:
      "Konto für die Differenz, zum Beispiel Bankspesen oder gewährtes Skonto. Leer lassen, wenn der Rest offen bleiben soll.",
  },
  writeOffReason: {
    label: "Grund der Ausbuchung",
    description:
      "Steht im Buchungssatz, zum Beispiel Bankspesen oder 2 % Skonto.",
    placeholder: "Bankspesen",
  },
  overpaymentAsAdvance: {
    label: "Überzahlung als Lieferantenanzahlung behalten",
    description:
      "Bucht den Betrag über dem offenen Saldo als geleistete Anzahlung, die mit der nächsten Rechnung dieses Lieferanten verrechnet wird.",
  },
  paymentCurrency: {
    label: "Zahlungswährung",
    description:
      "Währung, in der Sie bezahlt haben, falls sie von der Rechnung abweicht. Leer lassen für die Rechnungswährung.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Betrag in Zahlungswährung",
    description:
      "Betrag, mit dem Ihr Konto in der Zahlungswährung belastet wurde.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Wechselkurs",
    description:
      "Wert einer Einheit der Zahlungswährung in Rechnungswährung. Leer lassen, um den hinterlegten Kurs vom Zahlungstag zu nutzen.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Anfrageschlüssel",
    description:
      "Mit demselben Schlüssel wiederholen Sie die Anfrage, ohne doppelt zu buchen. Für die nächste Buchung einen neuen Schlüssel verwenden.",
  },
};
