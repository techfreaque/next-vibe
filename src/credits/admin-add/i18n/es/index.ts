import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Introduce un número entero entre 1 y 10.000.",
  invalidSelection: "La selección ha cambiado. Revísala de nuevo.",
  unavailable: "No se pudo comprobar esta acción. Inténtalo de nuevo.",
  reviewAmountLabel: "Cantidad",
  reviewAmountValue: "+{{amount}} créditos",
  reviewBalanceLabel: "Saldo",
  reviewBalanceTransition:
    "{{before}} → {{after}} créditos · Los créditos de bonificación no caducan",
  reviewBalanceNoExpiry: "Los créditos de bonificación no caducan",
};
