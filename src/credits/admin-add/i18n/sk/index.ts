import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Zadajte celé číslo od 1 do 10 000.",
  invalidSelection: "Výber sa zmenil. Skontrolujte ho znova.",
  unavailable: "Akciu sa nepodarilo overiť. Skúste znova.",
  reviewAmountLabel: "Suma",
  reviewAmountValue: "+{{amount}} kreditov",
  reviewBalanceLabel: "Zostatok",
  reviewBalanceTransition:
    "{{before}} → {{after}} kreditov · Bonusové kredity nevypršia",
  reviewBalanceNoExpiry: "Bonusové kredity nevypršia",
};
