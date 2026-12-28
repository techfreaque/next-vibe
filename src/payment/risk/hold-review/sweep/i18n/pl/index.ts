import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "Blokada na karcie na {{amount}}: {{state}}.",
    state: "Blokada na karcie: {{state}}.",
    failed: "Nie udało się potwierdzić decyzji",
    age: "Czas trwania blokady",
    risk: "Ocena ryzyka",
    account: "Konto",
    plan: "Plan",
    why: "Powód",
    needs: "Wymagana interwencja",
    review:
      "Sprawdź ryzyko płatności i ustal, czy Whop pobrał środki, czy nadal je blokuje.",
    done: "Dalsze działania zbędne",
    voidNext: "Blokada została zwolniona. Nie ma środków do zwrotu.",
    handled: "Blokada została rozpatrzona.",
  },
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
