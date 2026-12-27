import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Whop-Zahlungsregeln",
  description:
    "Prüfe, wie Whop Zahlungen ablehnt, per 3D Secure bestätigt oder zur Prüfung zurückhält.",
  preAuthorizationOnly: "Nur Regeln vor der Autorisierung",
  cardReviewOnly: "Nur die Prüfregel für geeignete Kartenzahlungen",
  tag: "Zahlungsrisiko",
  apply: "Bei Whop anwenden",
  applyHelp:
    "Aus: nur zeigen, was sich ändert. An: Regeln anlegen oder aktualisieren.",
  submit: "Regeln prüfen",
  environment: "Whop-Umgebung",
  applied: "Angewendet",
  watchedEmails: "Konten unter Beobachtung (gespeicherte Karte)",
  rules: "Regeln",
  rule: {
    name: "Regel",
    action: "Aktion",
    conditions: "Bedingungen",
    change: "Änderung",
    status: "Status bei Whop",
    ruleId: "Regel-ID",
    error: "Fehler",
  },
  change: {
    create: "Anlegen",
    replace: "Aktualisieren",
    unchanged: "Aktuell",
  },
  yes: "Ja",
  no: "Nein",
  done: "Regeln geprüft.",
  hold: "Prüfsperre",
  decision: {
    capture: "Einziehen",
    void: "Stornieren",
    review: "Zur Prüfung halten",
  },
  reason: {
    highRiskOffer: "Vor der Zahlung abgelehnt: hohes Risiko",
    score: "Risikobewertung",
    checkoutPolicy: "Richtlinie für Kartenzahlungen",
    scoringFailed: "Risikobewertung fehlgeschlagen",
    noCheckout: "Checkout nicht gefunden",
  },
  outcome: {
    pending: "Wartet auf Whop",
    held: "Wartet auf manuelle Prüfung",
    captured: "Eingezogen",
    voided: "Storniert, nichts abgebucht",
    capturedBeforeVoid: "Vor unserer Stornierung eingezogen",
    releasedBeforeCapture: "Vor dem Einzug freigegeben",
  },
  errors: {
    decision:
      "Über die zurückgehaltene Zahlung konnte nicht entschieden werden: {{error}}",
    unauthorized: "Melde dich als Administrator an.",
    forbidden: "Nur für Administratoren.",
    notFound: "Whop-Konto nicht gefunden.",
    validation: "Prüfe die Anfrage.",
    conflict:
      "Eine andere Regeländerung läuft gerade. Versuch es gleich nochmal.",
    server: "Die Whop-Regeln konnten nicht geprüft werden.",
    network: "Netzwerkfehler. Versuch es nochmal.",
    unsaved: "Ungespeicherte Änderungen.",
    unknown: "Etwas ist schiefgelaufen.",
  },
  email: {
    declined:
      "Wir haben die Zahlung über {{amount}} vor der Belastung deiner Karte abgelehnt.",
    paymentOptions: "Zahlungsoptionen ansehen",
    subject: "Deine Zahlung wurde storniert. Es wurde nichts abgebucht.",
    cancelled:
      "Wir konnten die Kartenzahlung über {{amount}} nicht bestätigen und haben sie storniert, bevor Geld geflossen ist. Deine Karte wurde nicht belastet.",
    free: "Den kostenlosen Tarif kannst du weiter nutzen.",
    options:
      "So kommst du trotzdem zum Abo: Bestätige jetzt deinen Ausweis und versuche es danach noch einmal mit der Karte. Oder zahle direkt mit Krypto.",
    verifyButton: "Jetzt Ausweis prüfen",
    cryptoButton: "Mit Krypto zahlen",
  },
};
