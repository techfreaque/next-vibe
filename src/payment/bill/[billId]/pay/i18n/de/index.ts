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
};
