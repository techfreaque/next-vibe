import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rimborso di protezione",
  description:
    "Rimborsa tutti i pagamenti di un account o quelli selezionati. Chiudi gli abbonamenti interessati e rimuovi i crediti residui di quegli acquisti.",
  account: "ID account",
  payments: "ID dei pagamenti",
  reason: "Motivo",
  reasonHint:
    "Perché il denaro torna indietro. Il motivo resta salvato nel caso.",
  reasonMissing: "Scrivi perché il denaro torna indietro.",
  reasons: {
    threeCountries:
      "Carta, indirizzo di fatturazione e IP erano di tre Paesi, senza 3D Secure.",
    newBuyerAccounts:
      "Dopo questo acquisto qualcuno ha provato un’altra carta con un altro profilo Whop.",
    cardTesting:
      "Dopo questo acquisto l’account ha provato diverse altre carte con nomi differenti.",
    unusedPlanPack:
      "È stato comprato un pacchetto di crediti su un piano nuovo quasi inutilizzato.",
    blockedCard:
      "La carta appartiene a un account bloccato per i pagamenti con carta.",
    issuerFlag:
      "La banca o il titolare della carta ha segnalato un pagamento di questo account.",
  },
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
  byHand: {
    title: "Rimborsato a mano",
    description:
      "Registra un rimborso in cripto che hai già inviato dal wallet. Viene contabilizzato, i crediti vengono tolti e il caso si chiude. Da qui non parte denaro.",
    payment: "ID del pagamento",
    amount: "Importo restituito",
    amountHint: "Nella valuta del pagamento.",
    reference: "ID della transazione",
    referenceHint: "L’ID del tuo trasferimento sulla blockchain.",
    submit: "Registra il rimborso",
    saved: "Rimborso registrato",
    recordedBy: "Registrato da",
    errorTitle: "Rimborso non registrato",
    notOpen:
      "Nessun pagamento in cripto in attesa di rimborso precauzionale con questo ID.",
    tooMuch: "L’importo supera quello del pagamento.",
    referenceUsed: "Questo ID appartiene già a un altro rimborso.",
    notSaved:
      "Impossibile registrare il rimborso. Riprova con lo stesso ID della transazione.",
  },
  email: {
    paymentSubject: "Abbiamo rimborsato il tuo pagamento",
    paymentRefunded: "Ti abbiamo restituito {{amount}}.",
    paymentRefundedAndEnded:
      "Ti abbiamo restituito {{amount}} e chiuso l’abbonamento pagato con questo importo.",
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
