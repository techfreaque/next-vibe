import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Alerty",
  description:
    "Co jest teraz nie tak, dlaczego i co z tym zrobić. Rozwiązane sprawy zostają tu z całą historią.",
  empty: "Brak alertów",
  fields: {
    state: "Stan",
    kind: "Temat",
    id: "ID sprawy",
    limit: "Ile",
  },
  enums: {
    kind: {
      freePool: "Darmowe kredyty",
      payment: "Płatności i oszustwa",
      provider: "Dostawcy AI",
      finance: "Sprzedaż i marża",
      system: "Aplikacja i serwery",
      signups: "Rejestracje i nadużycia",
      model: "Modele AI",
      apiAccess: "Zablokowane konta API",
    },
    state: {
      open: "Otwarta",
      solved: "Rozwiązana",
    },
    event: {
      opened: "Początek",
      worse: "Pogorszenie",
      newCause: "Nowa przyczyna",
      solved: "Rozwiązana",
    },
  },
  mail: {
    note: "Notatka",
    normal: "zwykle: {{value}}",
    cause: "Najbardziej prawdopodobna przyczyna",
    causeCounted: "Przyczyna",
    steps: "Co zrobić",
    done: "Już zrobione: {{step}}",
    undo: "Jak cofnąć: {{how}}",
    ifNothing: "Jeśli nikt nic nie zrobi",
    next: "Następny mail",
    nextOpen:
      "Tylko gdy będzie gorzej, pojawi się nowa przyczyna albo sprawa się rozwiąże.",
    nextSolved: "Żaden. Sprawa jest zamknięta.",
  },
  close: {
    title: "Zamknij alert",
    description:
      "Kończy otwarty alert, gdy decyzja zapadła i nic więcej nie trzeba robić. Notatka zostaje w historii i trafia do ostatniego maila.",
    note: "Co postanowiono?",
    notePlaceholder: "Sprawdzone: prawdziwa osoba, płatności zostają.",
    submit: "Zamknij alert",
    done: "Alert zamknięty",
    gone: "Ten alert nie istnieje albo jest już zamknięty.",
  },
  check: {
    title: "Sprawdź otwarte alerty",
    description:
      "Zamyka załatwione alerty i wysyła maile, które nie mogły wyjść.",
    closed: "Zamknięte",
    waiting: "Czekające maile",
  },
  widget: {
    history: "Historia",
    details: "Szczegóły",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Jeden z filtrów ma wartość, która nie istnieje.",
    },
    network: {
      title: "Brak połączenia",
      description: "Nie udało się wczytać alertów. Spróbuj ponownie.",
    },
    access: {
      title: "Brak dostępu",
      description: "Alerty widzą tylko administratorzy.",
    },
    server: {
      title: "Nie udało się wczytać alertów",
      description: "Spróbuj ponownie za chwilę.",
    },
  },
};
