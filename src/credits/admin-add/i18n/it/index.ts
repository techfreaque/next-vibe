import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Inserisci un numero intero da 1 a 10.000.",
  invalidSelection: "La selezione è cambiata. Verificala di nuovo.",
  unavailable: "Impossibile verificare l'azione. Riprova.",
  reviewAmountLabel: "Importo",
  reviewAmountValue: "+{{amount}} crediti",
  reviewBalanceLabel: "Saldo",
  reviewBalanceTransition:
    "{{before}} → {{after}} crediti · I crediti bonus non scadono",
  reviewBalanceNoExpiry: "I crediti bonus non scadono",
};
