import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Blokady płatności Whop",
  description:
    "Znajdź zablokowane płatności kartą i pobierz środki lub zwolnij blokadę.",
  dryRun: "Tylko podgląd",
  submit: "Sprawdź blokady",
  matched: "Otwarte blokady",
  handled: "Wysłane decyzje",
  overdue: "Zaległe blokady",
  overdueAlert:
    "Autoryzacja płatności kartą w Whop pozostaje otwarta od ponad {{minutes}} minut.",
  error: "Nie udało się sprawdzić blokad Whop.",
};
