import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "Wir warten auf deine Zahlung",
    description:
      "Schließe die Zahlung im Whop-Tab ab. Das Ergebnis erscheint hier automatisch.",
    open: "Whop-Zahlungsseite öffnen",
    failed: "Zahlung abgelehnt",
    closed: "Dieser Checkout ist geschlossen",
  },
  errors: {
    notConfigured: "Kartenzahlung über Whop ist noch nicht eingerichtet.",
    productNotFound: "Dieses Produkt ist gerade nicht per Karte kaufbar.",
    userNotFound: "Konto nicht gefunden.",
    checkoutFailed: "Kartenzahlung konnte nicht geöffnet werden: {{error}}",
    webhookInvalidSignature: "Signatur des Whop-Webhooks ist ungültig.",
    webhookInvalidPayload:
      "Whop-Webhook konnte nicht gelesen werden: {{error}}",
    membershipFailed:
      "Whop-Mitgliedschaft konnte nicht geladen werden: {{error}}",
    cancelFailed:
      "Dein Abo konnte gerade nicht gekündigt werden und läuft weiter. Versuch es in einer Minute noch einmal oder schreib uns, dann kündigen wir es.",
    catalogFailed: "Whop-Katalog konnte nicht abgeglichen werden: {{error}}",
  },
};
