import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rimborso di protezione",
  description:
    "Rimborsa tutti i pagamenti di un account o quelli selezionati. Chiudi gli abbonamenti interessati e rimuovi i crediti residui di quegli acquisti.",
  account: "ID account",
  payments: "ID dei pagamenti",
  resume: "ID del caso da riprendere",
  validation:
    "Indica un account, un elenco di pagamenti o un caso da riprendere.",
  confirm: "Conferma rimborso",
  case: "Caso di rimborso",
  complete: "Rimborso completato",
  pending: "Alcune operazioni sono ancora in sospeso",
  mailSent: "Email al cliente inviata",
  mailPending: "Email al cliente in attesa",
  mailUnconfirmed: "Consegna dell’email al cliente non confermata",
  email: {
    subject: "Abbiamo rimborsato il tuo pagamento con carta",
    refunded:
      "Verifichiamo ogni pagamento con carta per tutelare i titolari dalle frodi. Non siamo riusciti a confermare che questo pagamento sia stato fatto dal titolare, quindi ti abbiamo rimborsato l’intero importo di {{amount}}.",
    refundedAndEnded:
      "Verifichiamo ogni pagamento con carta per tutelare i titolari dalle frodi. Non siamo riusciti a confermare che questo pagamento sia stato fatto dal titolare. Ti abbiamo quindi rimborsato l’intero importo di {{amount}} e chiuso l’abbonamento pagato con la carta.",
    options:
      "Non è un’accusa. Se la carta è tua, dal tuo account puoi chiedere un riesame e verificare la tua identità. Puoi pagare subito in criptovaluta e continuare a usare il piano gratuito.",
    crypto: "Paga in criptovaluta",
    appeal: "Chiedi un riesame con un documento",
  },
};
