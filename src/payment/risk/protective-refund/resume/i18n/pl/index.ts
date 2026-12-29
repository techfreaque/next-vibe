import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Automatyczne zwroty ochronne",
    titleShort: "Auto-zwroty",
    description:
      "Sprawdza pakiety kredytów kupione do nowego planu 24 godziny po zakupie: przy zużyciu poniżej 10% kredytów z planu i pakietu uruchamia zwrot ochronny. Ponawia też zwroty odrzucone przez operatora z powodu niskiego salda i kończy te, które zostały przerwane. Kredyty zostają do potwierdzenia zwrotu, a klient dostaje wiadomość, gdy wszystko jest zwrócone.",
    tag: "Płatności",
    submit: "Uruchom teraz",
    fields: {
      limit: {
        label: "Maks. spraw",
        description: "Górny limit spraw na jedno uruchomienie",
      },
    },
    response: {
      packsChecked: "Sprawdzone pakiety",
      packsRefunded: "Zwrócone pakiety",
      packsDropped: "Odrzucone pakiety",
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
    name: "Automatyczne zwroty ochronne",
    description:
      "Co 30 minut: rozstrzyga pakiety do nieużywanych planów 24 godziny po zakupie i ponawia zwroty przerwane lub odrzucone z powodu niskiego salda",
  },
};
