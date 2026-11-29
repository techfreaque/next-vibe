import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Wygaszanie oczekujących płatności",
    titleShort: "Wygaś oczekujące",
    description:
      "Oznacz jako wygasłe checkouty, które zbyt długo pozostały nieopłacone, żeby listy płatności i lejki pokazywały prawdziwe liczby.",
    tag: "Płatności",
    container: {
      title: "Wygaszanie oczekujących płatności",
      description:
        "Checkouty, które po terminie wciąż czekają, nigdy nie zostały opłacone",
    },
    fields: {
      olderThanHours: {
        label: "Starsze niż (godziny)",
        description:
          "Oczekujące checkouty otwarte wcześniej niż tyle godzin temu wygasają",
      },
      dryRun: {
        label: "Próbny przebieg",
        description: "Tylko policz, nic nie zmieniaj",
      },
    },
    response: {
      expiredCount: "Wygasłe checkouty",
      dryRun: "Próbny przebieg",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się jako admin, aby to uruchomić",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Tylko admini mogą wygaszać płatności",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się wygasić oczekujących płatności",
      },
      unknown: { title: "Nieznany błąd", description: "Coś poszło nie tak" },
      validation: {
        title: "Nieprawidłowe dane",
        description: "Sprawdź liczbę godzin",
      },
    },
    success: {
      title: "Oczekujące płatności wygaszone",
      description: "Stare checkouty są oznaczone jako wygasłe",
    },
  },
  task: {
    name: "Wygaszanie oczekujących płatności",
    description:
      "Co godzinę: checkouty oczekujące dłużej niż 24 godziny wygasają",
  },
};
