import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Wpisz liczbę całkowitą od 1 do 10 000.",
  invalidSelection: "Wybór się zmienił. Sprawdź go ponownie.",
  unavailable: "Nie udało się sprawdzić działania. Spróbuj ponownie.",
  reviewAmountLabel: "Kwota",
  reviewAmountValue: "+{{amount}} kredytów",
  reviewBalanceLabel: "Saldo",
  reviewBalanceTransition:
    "{{before}} → {{after}} kredytów · Kredyty bonusowe nie wygasają",
  reviewBalanceNoExpiry: "Kredyty bonusowe nie wygasają",
};
