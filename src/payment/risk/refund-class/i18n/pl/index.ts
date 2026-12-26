import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Oznacz zwrot jako ochronny",
  description:
    "Zwroty wykonane w panelu operatora płatności liczą się jako ochrona przed oszustwem, a nie zwroty dla klientów.",
  payments: "ID płatności",
  reason: "Powód wewnętrzny",
  save: "Oznacz jako ochronny",
  saved: "Zwroty oznaczone jako ochronne.",
  marked: "Nowo oznaczone",
  alreadyMarked: "Już oznaczone",
  errors: {
    forbidden: "Wymagany dostęp administratora.",
    missing: "Brak zrealizowanego zwrotu dla tych płatności.",
    validation:
      "Podaj od 1 do 50 ID płatności oddzielonych spacją lub przecinkiem oraz powód.",
    failed: "Nie udało się oznaczyć zwrotów.",
  },
};
