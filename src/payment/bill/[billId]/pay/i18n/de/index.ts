import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "zahlung", bill: "rechnung", ap: "kreditorenbuchhaltung" },
  enums: {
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
    title: "Zahlung erfassen",
    titleShort: "Zahlung erfassen",
    description:
      "Freigegebene Eingangsrechnung ganz oder teilweise bezahlen. Kleine Differenzen ausbuchen oder Überzahlungen als Anzahlung behalten.",
    billId: {
      label: "Rechnung",
      description: "Die zu bezahlende Rechnung",
    },
    errors: {
      requestKeyConflict:
        "Dieser Anfrageschlüssel gehört bereits zu einer anderen Anfrage.",
      missingRate:
        "Für den {{date}} fehlt der Wechselkurs von {{from}} zu {{to}}. Hinterlege ihn bei den Wechselkursen oder trage ihn direkt bei der Zahlung ein.",
      fxIncomplete:
        "Bei einer Zahlung in Fremdwährung Währung und gezahlten Betrag angeben. Der Kurs ist optional.",
      amountMismatch:
        "Der Betrag passt nicht zur Zahlung bei diesem Kurs. Ausgeglichen werden {{amount}} {{currency}}.",
      bankCurrency:
        "Das Bankkonto wird in {{bankCurrency}} geführt. Für die Zahlung ist {{paymentCurrency}} ausgewählt. Wähle das passende Konto oder ändere die Währung.",
      amountPrecision:
        "Gib einen positiven Betrag mit höchstens vier Nachkommastellen ein.",
      changedMeanwhile:
        "Der offene Betrag dieser Rechnung hat sich gerade geändert. Lade den Zahlungslauf neu und prüfe ihn.",
      alreadySettled: "Diese Rechnung hat keinen offenen Betrag mehr.",
      overpayment: "Die Zahlung übersteigt den offenen Betrag der Rechnung.",
      writeOffIncomplete:
        "Wähle ein Konto für die Ausbuchung und gib einen Grund an.",
      writeOffWithAdvance:
        "Eine Zahlung kann eine Differenz ausbuchen oder eine Überzahlung behalten, nicht beides.",
      writeOffNothingLeft:
        "Es gibt nichts auszubuchen: Die Zahlung deckt den offenen Betrag.",
      writeOffLimit:
        "Die Differenz liegt über 5 % des Belegbetrags. Erfasse eine Teilzahlung.",
      discountAccount:
        "Konto {{code}} für erhaltene Skonti ist abgeschaltet. Schalte es im Kontenplan ein und erfasse die Zahlung noch einmal.",
      writeOffAccount:
        "Wähle für die Ausbuchung ein aktives, bebuchbares Konto dieser Firma. Bank-, Kassen-, Forderungs-, Verbindlichkeits- und Anzahlungskonten sind nicht zulässig.",
      advanceAccount:
        "Diese Firma hat kein aktives Konto für geleistete Anzahlungen. Lege ein Konto vom Typ „Geleistete Anzahlungen“ an.",
      approvalPosting:
        "Vor der Zahlung muss die Freigabebuchung für diese Rechnung vorliegen.",
      paymentAccount:
        "Wähle ein aktives Bank- oder Kassenkonto dieses Unternehmens oder sein Konto für Privateinlagen.",
      paymentPosting:
        "Prüfe Zahlungsdatum, Unternehmenswährung und Buchungskonten.",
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
          "Nur freigegebene Rechnungen mit offenem Betrag können bezahlt werden.",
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
      description: "Für diese Rechnung ist nichts mehr offen.",
    },
    response: {
      amountPaid: "Bisher bezahlt",
      openAmount: "Noch offen",
      discount: "Skonto genutzt",
      discountMissed: "Skonto nicht genutzt",
      discountUntil: "Skonto bis",
      writtenOff: "Ausgebucht",
      advance: "Lieferantenanzahlung",
      status: "Status",
      paidAt: "Bezahlt am",
    },
    widget: {
      openBill: "Diese Rechnung öffnen",
      pickAccount: "Konto auswählen",
      special: "Anderer Betrag oder andere Währung bezahlt?",
      reviewPayment: "Zahlung erfassen",
      bookingSummary: "Für {{bill}} wird eine Zahlung von {{amount}} gebucht.",
      fxSection: "Fremdwährung",
      fxHint:
        "Fülle das Feld nur aus, wenn du in einer anderen Währung als der Rechnungswährung bezahlt hast.",
      convertedAmount: "Gleicht {{amount}} der Rechnung aus",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Für diesen Tag fehlt der Wechselkurs. Trage ihn hier ein.",
      discountTaken: "{{amount}} Skonto abgezogen.",
      discountOffer: "{{amount}} bis {{date}} zahlen",
      partialRecorded: "Teilzahlung erfasst. {{amount}} sind noch offen.",
      openAmount: "{{amount}} offen",
      difference: "Differenz",
      back: "Zurück",
      details: "Zahlungsdetails",
      loadingBill: "Rechnung wird geladen…",
      retry: "Erneut versuchen",
      submit: "Zahlung erfassen",
      paid: "{{amount}} an {{supplier}} sind als bezahlt eingetragen.",
      paymentRecorded: "Zahlung erfasst",
    },
  },
  accountNodeId: {
    label: "Bezahlt aus",
    description:
      "Ein Bank- oder Kassenkonto des Unternehmens oder das Privatgeld des Inhabers, wenn er selbst bezahlt hat. Ohne Auswahl wird das Standardkonto für Zahlungen verwendet.",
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
  reference: {
    label: "Verwendungszweck",
    description:
      "Der Text der Überweisung. Er steht in der Buchung, damit du die Zahlung wiederfindest.",
    placeholder: "Optional",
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
      "Falls du in einer anderen Währung bezahlt hast, trage sie hier ein. Ohne Angabe gilt die Rechnungswährung.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Betrag in Zahlungswährung",
    description:
      "Betrag, der in der Zahlungswährung von deinem Konto abgebucht wurde.",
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
      "Wenn du die Anfrage wiederholst, verwende denselben Schlüssel. So wird nur einmal gebucht. Nimm für die nächste Buchung einen neuen Schlüssel.",
  },
};
