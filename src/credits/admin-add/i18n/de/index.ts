import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Gib eine ganze Zahl von 1 bis 10.000 ein.",
  invalidSelection: "Die Auswahl hat sich geändert. Prüfe sie erneut.",
  unavailable: "Die Aktion konnte nicht geprüft werden. Versuche es erneut.",
  reviewAmountLabel: "Betrag",
  reviewAmountValue: "+{{amount}} Credits",
  reviewBalanceLabel: "Guthaben",
  reviewBalanceTransition:
    "{{before}} → {{after}} Credits · Bonus-Credits verfallen nicht",
  reviewBalanceNoExpiry: "Bonus-Credits verfallen nicht",
};
