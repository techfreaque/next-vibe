import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Regole di pagamento di Whop",
  description:
    "Controlla quando Whop blocca un pagamento, richiede 3D Secure o trattiene un pagamento per una verifica.",
  preAuthorizationOnly: "Solo regole prima dell’autorizzazione",
  cardReviewOnly: "Solo la regola di verifica dei pagamenti con carta idonei",
  tag: "Rischio pagamenti",
  apply: "Applica su Whop",
  applyHelp:
    "Spento: mostra cosa cambierebbe. Acceso: crea o aggiorna le regole.",
  submit: "Controlla le regole",
  environment: "Ambiente Whop",
  applied: "Applicato",
  watchedEmails: "Account sotto osservazione (carta salvata)",
  rules: "Regole",
  rule: {
    name: "Regola",
    action: "Azione",
    conditions: "Condizioni",
    change: "Modifica",
    status: "Stato su Whop",
    ruleId: "ID regola",
    error: "Errore",
  },
  change: {
    create: "Crea",
    replace: "Aggiorna",
    unchanged: "Aggiornata",
  },
  yes: "Sì",
  no: "No",
  done: "Regole controllate.",
  hold: "Pagamento in verifica",
  decision: {
    capture: "Incassa",
    void: "Annulla",
    review: "Sospendi per revisione",
  },
  reason: {
    highRiskOffer: "Rifiutato prima dell’addebito: rischio elevato",
    score: "Punteggio di rischio",
    checkoutPolicy: "Politica di pagamento con carta",
    scoringFailed: "Valutazione del rischio non riuscita",
    noCheckout: "Checkout non trovato",
  },
  outcome: {
    pending: "In attesa di Whop",
    held: "In attesa di revisione manuale",
    captured: "Incassato",
    voided: "Annullato, nessun addebito",
    capturedBeforeVoid: "Incassato prima del nostro annullamento",
    releasedBeforeCapture: "Sbloccato prima dell’incasso",
  },
  errors: {
    decision: "Impossibile decidere sul pagamento trattenuto: {{error}}",
    unauthorized: "Accedi come amministratore.",
    forbidden: "Accesso riservato agli amministratori.",
    notFound: "Account Whop non trovato.",
    validation: "Controlla la richiesta.",
    conflict: "È in corso un’altra modifica delle regole. Riprova.",
    server: "Impossibile controllare le regole Whop.",
    network: "Errore di rete. Riprova.",
    unsaved: "Modifiche non salvate.",
    unknown: "Qualcosa è andato storto.",
  },
  email: {
    declined:
      "Abbiamo rifiutato il pagamento di {{amount}} prima di addebitarlo sulla tua carta.",
    paymentOptions: "Vedi le opzioni di pagamento",
    subject:
      "Il tuo pagamento è stato annullato. Non ti abbiamo addebitato nulla.",
    cancelled:
      "Non siamo riusciti a verificare il pagamento con carta di {{amount}}, quindi l’abbiamo annullato prima di qualsiasi addebito. La tua carta non è stata addebitata.",
    free: "Puoi continuare a usare il piano gratuito.",
    options:
      "Per avere comunque l’abbonamento: verifica ora la tua identità e riprova con la carta. Oppure paga subito in cripto.",
    verifyButton: "Verifica la mia identità",
    cryptoButton: "Paga in cripto",
  },
};
