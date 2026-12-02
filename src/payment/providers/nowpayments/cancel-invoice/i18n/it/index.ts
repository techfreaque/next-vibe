import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annulla fattura in criptovaluta",
  action: "Annulla fattura",
  description:
    "La fattura scadrà nell’app. NOWPayments può ancora ricevere fondi tramite il link originale. Se arriva un pagamento dopo l’annullamento, occorre verificare se è possibile rimborsarlo.",
  transactionId: "ID della transazione",
  userId: "ID dell’account",
  success: "Fattura annullata nell’app",
  error: "Impossibile annullare la fattura",
  unavailable:
    "Puoi annullare solo le fatture NOWPayments in sospeso e non ancora pagate.",
  adminRequired: "Solo un amministratore può annullare questa fattura.",
  retry: "Riprova tra poco.",
  refundReview:
    "Pagamento in criptovaluta ricevuto dopo l’annullamento. Verifica con NOWPayments se è possibile rimborsarlo.",
};
