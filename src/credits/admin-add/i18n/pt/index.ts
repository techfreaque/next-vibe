import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Digite um número inteiro de 1 a 10.000.",
  invalidSelection: "A seleção mudou. Revise novamente.",
  unavailable: "Não foi possível verificar esta ação. Tente novamente.",
  reviewAmountLabel: "Valor",
  reviewAmountValue: "+{{amount}} créditos",
  reviewBalanceLabel: "Saldo",
  reviewBalanceTransition:
    "{{before}} → {{after}} créditos · Créditos bônus não expiram",
  reviewBalanceNoExpiry: "Créditos bônus não expiram",
};
