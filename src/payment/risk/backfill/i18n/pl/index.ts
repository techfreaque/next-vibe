import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ryzyko wcześniejszych płatności",
    titleShort: "Ryzyko płatności",
    description:
      "Oceń wcześniejsze płatności kartą przez Whop według aktualnych zasad.",
    tag: "Płatności",
    submit: "Oceń płatności",
    fields: {
      limit: {
        label: "Rozmiar partii",
        description: "Maksymalna liczba płatności na jedno uruchomienie",
      },
    },
    response: {
      rulesVersion: "Wersja zasad",
      scored: "Ocenione w tym przebiegu",
      remaining: "Pozostało",
      low: "Niskie",
      highUnclear: "Weryfikacja tożsamości",
      clear: "Jednoznaczne ryzyko",
    },
    errors: {
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się jako administrator.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Wymagane są uprawnienia administratora.",
      },
      server: {
        title: "Ocena nie powiodła się",
        description: "Nie udało się dokończyć oceny ryzyka płatności.",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Uruchom ocenę ponownie.",
      },
      validation: {
        title: "Nieprawidłowe dane",
        description: "Sprawdź rozmiar partii.",
      },
    },
    success: {
      title: "Ocena zakończona",
      description:
        "Wyniki oceny wcześniejszych płatności są gotowe do sprawdzenia.",
    },
  },
  task: {
    name: "Ryzyko wcześniejszych płatności",
    description:
      "Oceń wcześniejsze płatności kartą przez Whop według aktualnych zasad.",
  },
};
