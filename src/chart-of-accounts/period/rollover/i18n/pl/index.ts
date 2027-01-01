import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Otwórz kolejne okresy",
    titleShort: "Następne okresy",
    description:
      "Otwiera następny okres księgowy, zanim skończy się bieżący, więc na przełomie roku żadne księgowanie nie przepada.",
    tag: "Okres",
    submit: "Otwórz teraz",
    fields: {
      dryRun: {
        label: "Próba",
        description: "Tylko pokaż, co zostałoby otwarte",
      },
    },
    response: {
      company: "Firma",
      period: "Okres",
      startDate: "Od",
      endDate: "Do",
      failedCount: "Firmy z błędem",
      dryRun: "Próba",
      none: "Każda firma ma już następny okres albo jeszcze nie przyszedł na niego czas.",
    },
    errors: {
      unauthorized: {
        title: "Brak logowania",
        description: "Zaloguj się jako administrator, aby to uruchomić",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Tylko administratorzy mogą to uruchomić",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się otworzyć kolejnych okresów",
      },
      unknown: { title: "Nieznany błąd", description: "Coś poszło nie tak" },
    },
    success: {
      title: "Okresy sprawdzone",
      description: "Nadchodzące okresy są otwarte",
    },
  },
  task: {
    name: "Otwieranie kolejnych okresów księgowych",
    description:
      "Codziennie: otwiera następny okres księgowy, zanim skończy się bieżący",
  },
};
