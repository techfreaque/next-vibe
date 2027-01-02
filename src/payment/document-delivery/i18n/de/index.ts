import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    pdf: "pdf",
    email: "email",
  },
  pdf: {
    invoiceTitle: "Rechnungs-PDF",
    invoiceDescription:
      "PDF/A-3-Rechnung mit Pflichtangaben, Zahlungs-QR-Code und eingebettetem ZUGFeRD-XML herunterladen.",
    estimateTitle: "Angebots-PDF",
    estimateDescription: "Angebot als PDF herunterladen.",
    success: "PDF erstellt",
    downloadAction: "PDF herunterladen",
    zugferdBadge: "ZUGFeRD / Factur-X EN 16931 eingebettet",
    qrBadgeEpc: "EPC / GiroCode SEPA-QR enthalten",
    qrBadgePayBySquare: "PAY by square QR enthalten",
    filename: "Dateiname",
    documentNumber: "Belegnummer",
    paymentUrl: "Online-Zahlungslink",
    qrSection: "Zahlungs-QR-Code",
    back: "Zurück",
  },
  deliver: {
    notSent: "E-Mail nicht gesendet",
    retryAction: "Erneut senden",
    checkOriginal:
      "Wir können nicht bestätigen, dass der Mailserver diese E-Mail angenommen hat. Prüfe den ersten Versand, bevor du eine weitere Kopie sendest.",
    retryUnavailable: "Du kannst diese E-Mail gerade nicht erneut senden.",
    logTitle: "E-Mail-Versandprotokoll",
    logDescription:
      "Versendete Rechnungs-E-Mails prüfen und den PDF-Anhang erneut über den Plattform-Mailer senden.",
    logSuccess: "Versandprotokoll geladen",
    sendTitle: "Rechnung per E-Mail senden",
    sendCreditTitle: "Gutschrift per E-Mail senden",
    sendCreditDescription:
      "Dein Kunde bekommt die Gutschrift als PDF im Anhang.",
    sendCreditSuccess: "Gutschrift gesendet",
    sendDescription: "Der Kunde bekommt die Rechnung als PDF im Anhang.",
    sendEInvoice:
      "Der Kunde bekommt eine E-Rechnung (ZUGFeRD): ein PDF, das auch sein Programm lesen kann.",
    sendSuccess: "E-Mail mit PDF-Anhang gesendet",
    recipientEmail: "Empfänger-E-Mail",
    recipientName: "Empfängername",
    customMessage: "Persönliche Nachricht (optional)",
    isResend: "Erneut senden",
    sendAction: "E-Mail mit PDF senden",
    resendAction: "PDF erneut senden",
    emptyLog: "Noch keine E-Mails gesendet",
    emptyLogHint: "Sende das PDF oben. Der Versand erscheint dann hier.",
    sentAt: "Gesendet am",
    sender: "Absender",
    status: "Status",
    attachment: "Anhang",
    statusSent: "Gesendet",
    statusFailed: "Fehlgeschlagen",
    resendBadge: "Erneut gesendet",
    subjectInvoice: "Rechnung {{number}} von {{company}}",
    subjectCreditNote: "Gutschrift {{number}} von {{company}}",
    subjectEstimate: "Angebot {{number}} von {{company}}",
    bodyIntro: "Im Anhang findest du {{document}} als PDF.",
    bodyPayOnline: "Online bezahlen:",
    bodyViewLink: "Beleg ansehen:",
    theaBlocked:
      "ERP-E-Mails müssen über das Plattform-Konto hi@ gesendet werden, niemals über thea@.",
    mailerUnavailable:
      "Der E-Mail-Versand der Plattform ist nicht eingerichtet. Prüfe das Standard-SMTP-Konto.",
    providerIssued:
      "Stripe hat die Rechnung zu dieser Zahlung bereits ausgestellt ({{number}}). Dieser Beleg dient nur der Buchhaltung und wird nicht versendet.",
    recipientNotCustomer:
      "{{email}} gehört nicht zu diesem Kunden. Belege gehen nur an die E-Mail-Adressen, die beim Kunden hinterlegt sind.",
    dailyLimitReached:
      "Dein Unternehmen hat heute schon {{limit}} Belege per E-Mail verschickt. Ab Mitternacht (UTC) kannst du wieder Belege versenden.",
  },
  fields: {
    invoiceId: "Rechnung",
    estimateId: "Angebot",
    documentType: "Belegart",
    pdfBase64: "PDF-Daten",
    contentType: "Inhaltstyp",
    hasZugferd: "ZUGFeRD eingebettet",
    eInvoice: "Geht als E-Rechnung raus",
    qrKind: "QR-Format",
    qrSvg: "QR-Vorschau",
    deliveries: "Sendungen",
    deliveryId: "Sendung",
    messageId: "Nachrichten-ID",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Gib einen gültigen Beleg und eine E-Mail-Adresse an.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Verbindung prüfen und erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melde dich an, um Belege als PDF zu öffnen und per E-Mail zu verschicken.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Beleg nicht gefunden",
      description:
        "Die angeforderte Rechnung, Gutschrift oder das Angebot existiert nicht.",
    },
    server: {
      title: "Belegversand fehlgeschlagen",
      description:
        "PDF konnte nicht erstellt oder E-Mail nicht gesendet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Deine Änderungen stehen noch im Formular.",
    },
    conflict: {
      title: "Beleg nicht bereit",
      description: "Stelle den Beleg aus, bevor du ihn per E-Mail verschickst.",
    },
  },
};
