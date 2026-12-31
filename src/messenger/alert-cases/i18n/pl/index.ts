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
    normal: "zwykle: {{value}}",
    cause: "Najbardziej prawdopodobna przyczyna",
    steps: "Co zrobić",
    done: "Już zrobione: {{step}}",
    undo: "Jak cofnąć: {{how}}",
    ifNothing: "Jeśli nikt nic nie zrobi",
    next: "Następny mail",
    nextOpen:
      "Tylko gdy będzie gorzej, pojawi się nowa przyczyna albo sprawa się rozwiąże.",
    nextSolved: "Żaden. Sprawa jest zamknięta.",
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
