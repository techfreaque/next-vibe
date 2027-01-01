import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "In attesa del pagamento",
    description:
      "Completa il pagamento nella scheda di Whop. Il risultato apparirà qui automaticamente.",
    open: "Apri il pagamento su Whop",
    failed: "Pagamento rifiutato",
    closed: "Questo ordine è chiuso",
  },
  errors: {
    notConfigured:
      "Il pagamento con carta tramite Whop non è ancora configurato.",
    productNotFound:
      "Questo prodotto non si può acquistare con carta in questo momento.",
    userNotFound: "Account non trovato.",
    checkoutFailed: "Impossibile aprire il pagamento con carta: {{error}}",
    webhookInvalidSignature: "La firma del webhook Whop non è valida.",
    webhookInvalidPayload: "Impossibile leggere il webhook Whop: {{error}}",
    membershipFailed: "Impossibile caricare l'abbonamento Whop: {{error}}",
    cancelFailed:
      "Non è stato possibile disdire il tuo piano, quindi si rinnova ancora. Riprova tra un minuto o scrivici e lo disdiciamo noi.",
    catalogFailed: "Impossibile sincronizzare il catalogo Whop: {{error}}",
  },
};
