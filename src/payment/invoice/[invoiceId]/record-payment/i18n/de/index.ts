import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  enums: {
    manualPaymentMethod: {
      cash: "Bargeld",
      bankTransfer: "Banküberweisung",
      other: "Sonstiges",
    },
  },
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
  },
  post: {
    title: "Zahlung eintragen",
    titleShort: "Zahlung eintragen",
    description: "Trag ein, wie viel Geld du für diese Rechnung bekommen hast.",
    form: {
      title: "Zahlung eintragen",
      description: "Zahlungsdetails zur Rechnung eingeben",
    },
    response: {
      success: "Zahlung erfasst",
      message: "Statusmeldung",
    },
    errors: {
      missingRate:
        "Für den {{date}} fehlt der Wechselkurs von {{from}} zu {{to}}. Hinterlege ihn bei den Wechselkursen oder trage ihn direkt bei der Zahlung ein.",
      fxIncomplete:
        "Bei einer Zahlung in Fremdwährung Währung und gezahlten Betrag angeben. Der Kurs ist optional.",
      amountMismatch:
        "Der Betrag passt nicht zur Zahlung bei diesem Kurs. Ausgeglichen werden {{amount}} {{currency}}.",
      bankCurrency:
        "Das Bankkonto wird in {{bankCurrency}} geführt. Für die Zahlung ist {{paymentCurrency}} ausgewählt. Wähle das passende Konto oder ändere die Währung.",
      amountRequired: "Gib den eingegangenen Betrag ein.",
      writeOffIncomplete:
        "Wähle ein Konto für die Ausbuchung und gib einen Grund an.",
      writeOffWithAdvance:
        "Eine Zahlung kann eine Differenz ausbuchen oder eine Überzahlung behalten, nicht beides.",
      writeOffNothingLeft:
        "Es gibt nichts auszubuchen: Die Zahlung deckt den offenen Betrag.",
      writeOffLimit:
        "Die Differenz liegt über 5 % des Belegbetrags. Erfasse eine Teilzahlung.",
      writeOffAccount:
        "Wähle für die Ausbuchung ein aktives, bebuchbares Konto dieser Firma. Bank-, Kassen-, Forderungs-, Verbindlichkeits- und Anzahlungskonten sind nicht zulässig.",
      advanceAccount:
        "Diese Firma hat kein aktives Konto für erhaltene Anzahlungen. Lege ein Konto vom Typ „Erhaltene Anzahlungen“ an.",
      ledgerRequired:
        "Ausbuchungen und Anzahlungen gehen nur bei Rechnungen, die zu einer Firmenbuchhaltung gehören.",
      advanceCustomer:
        "Auf dieser Rechnung fehlt der Kunde. Verknüpfe zuerst einen Kontakt, damit du die Überzahlung vormerken kannst.",
      receiptKeyConflict:
        "Dieser Zahlungsschlüssel gehört bereits zu einer anderen Zahlung.",
      paymentPrecision:
        "Gib einen positiven Betrag mit höchstens zwei Nachkommastellen ein.",
      paymentStatus:
        "Zahlungen können für offene Rechnungen mit einem positiven Betrag erfasst werden.",
      overpayment: "Die Zahlung übersteigt den offenen Rechnungsbetrag.",
      fullPayment:
        "Gib den gesamten offenen Betrag ein, wenn der Rechnung kein Unternehmen zugeordnet ist.",
      issuancePosting:
        "Vor der Zahlung muss eine Forderung in Höhe des Rechnungsbetrags gebucht sein.",
      paymentAccount:
        "Wähle ein aktives Bank- oder Kassenkonto dieses Unternehmens.",
      paymentPosting:
        "Prüfe Zahlungsdatum, Unternehmenswährung und Buchungskonten.",
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Zahlungsparameter",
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
        title: "Zahlungsberechtigung erforderlich",
        description:
          "Um eine Zahlung zu erfassen, brauchst du Verwaltungsrechte für diese Rechnung.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Rechnung nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Rechnung ist bereits bezahlt oder storniert",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Manuelle Zahlung erfasst",
    },
  },
  invoiceId: {
    label: "Rechnungs-ID",
    description: "ID der Rechnung, gegen die die Zahlung verbucht wird",
    placeholder: "Rechnungs-ID eingeben",
  },
  amount: {
    label: "Bezahlter Betrag",
    description: "Bei einer Teilzahlung gib nur ein, was du erhalten hast.",
    placeholder: "0,00",
  },
  method: {
    label: "Zahlungsmethode",
    description: "Wie die Zahlung eingegangen ist",
    placeholder: "Methode auswählen",
  },
  paidAt: {
    label: "Zahlungsdatum",
    description: "Wann die Zahlung eingegangen ist",
    placeholder: "Datum auswählen",
  },
  receiptKey: {
    label: "Zahlungsschlüssel",
    description:
      "Nimm bei einem erneuten Versuch denselben Schlüssel. Verwende für eine weitere Zahlung einen neuen.",
  },
  accountNodeId: {
    label: "Zahlungskonto",
    description:
      "Wähle das Bank- oder Kassenkonto, auf dem die Zahlung eingegangen ist.",
    placeholder: "Konto auswählen",
  },
  widget: {
    paymentDetails: "Zahlungsweg, Datum und Konto",
    remainingAfterPayment: "Nach dieser Zahlung sind noch {{amount}} offen.",
    defaultAccount:
      "Wenn du hier nichts auswählst, erscheint der Zahlungseingang auf „{{name}}“.",
    fxSection: "Fremdwährung",
    fxHint:
      "Nur ausfüllen, wenn das Geld in einer anderen Währung als die Rechnung eingegangen ist.",
    convertedAmount: "Gleicht {{amount}} der Rechnung aus",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "Für diesen Tag fehlt der Wechselkurs. Trage ihn hier ein.",
    difference: "Restbetrag oder Überzahlung behandeln",
    backToInvoices: "Zur Rechnungsliste",
    retryInvoice: "Erneut versuchen",
    loadingInvoice: "Rechnungszugriff wird geprüft…",
    details: "Zahlungsdetails",
    back: "Zurück",
    submit: "Zahlung eintragen",
    received: "{{amount}} von {{customer}} sind verbucht.",
    paymentRecorded: "Die Zahlung ist verbucht.",
    viewInvoice: "Rechnung ansehen",
    useFullAmount: "{{amount}} ganz übernehmen",
    amountDue: "{{amount}} offen",
    notOpenTitle: "Diese Rechnung ist nicht offen",
    notOpenMessage:
      "Du kannst nur Zahlungen zu ausgestellten, offenen Rechnungen erfassen. Stelle die Rechnung zuerst aus oder öffne die richtige Rechnung.",
  },
  writeOffAccountId: {
    label: "Konto für den Restbetrag",
    description:
      "Konto für die Differenz, zum Beispiel Bankspesen oder gewährtes Skonto. Leer lassen, wenn der Rest offen bleiben soll.",
  },
  writeOffReason: {
    label: "Warum bleibt kein Rest offen?",
    description:
      "Steht bei der Zahlung in der Buchhaltung, zum Beispiel Bankgebühr oder 2 % Rabatt für schnelle Zahlung.",
    placeholder: "Bankspesen",
  },
  overpaymentAsAdvance: {
    label: "Überzahlung als Kundenanzahlung behalten",
    description:
      "Der Betrag über dem offenen Saldo wird als erhaltene Anzahlung gebucht. Du kannst sie mit der nächsten Rechnung dieses Kunden verrechnen.",
  },
  paymentCurrency: {
    label: "Zahlungswährung",
    description:
      "Währung, in der das Geld eingegangen ist, falls sie von der Rechnung abweicht. Leer lassen für die Rechnungswährung.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Betrag in Zahlungswährung",
    description:
      "Betrag, der deinem Konto in der Zahlungswährung gutgeschrieben wurde.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Wechselkurs",
    description:
      "Wert einer Einheit der Zahlungswährung in Rechnungswährung. Leer lassen, um den hinterlegten Kurs vom Zahlungstag zu nutzen.",
    placeholder: "1,10",
  },
};
