import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ponów zwroty czekające na saldo",
    titleShort: "Ponów zwroty",
    description:
      "Wysyła ponownie zwroty ochronne, które operator odrzucił z powodu zbyt niskiego salda sprzedawcy. Kredyty zostają do potwierdzenia zwrotu, a klient dostaje wiadomość, gdy cała sprawa jest zwrócona.",
    tag: "Płatności",
    submit: "Uruchom teraz",
    fields: {
      limit: {
        label: "Maks. spraw",
        description: "Górny limit spraw na jedno uruchomienie",
      },
    },
    response: {
      waitingCount: "Sprawy w kolejce",
      completedCount: "Zwrócone w całości",
      stillWaitingCount: "Nadal czeka",
      noticesSent: "Wysłane wiadomości",
    },
    errors: {
      unauthorized: {
        title: "Brak logowania",
        description: "Zaloguj się jako administrator",
      },
      forbidden: {
        title: "Brak uprawnień",
        description: "Tylko administratorzy mogą ponawiać zwroty",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się ponowić zwrotów",
      },
      unknown: { title: "Nieznany błąd", description: "Coś poszło nie tak" },
      validation: { title: "Błędne dane", description: "Sprawdź limit" },
    },
    success: {
      title: "Gotowe",
      description: "Czekające zwroty trafiły ponownie do operatora",
    },
  },
  task: {
    name: "Ponów zwroty czekające na saldo",
    description:
      "Co 30 minut: ponownie wysyła zwroty ochronne odrzucone z powodu niskiego salda",
  },
};
