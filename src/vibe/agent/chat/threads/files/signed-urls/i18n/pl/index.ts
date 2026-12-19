import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    files: "Pliki",
  },
  post: {
    title: "Podpisane linki do plików",
    description:
      "Krótkotrwałe linki do plików z czatu dla odtwarzaczy i pobierania, które nie przekazują Twojego logowania.",
    container: {
      title: "Podpisane linki do plików",
      description:
        "Krótkotrwałe linki do plików z czatu dla odtwarzaczy i pobierania, które nie przekazują Twojego logowania.",
    },
    paths: {
      label: "Ścieżki plików",
      description: "Ścieżki plików z czatu widocznych na stronie.",
    },
    response: {
      urls: "Podpisane linki",
    },
    success: {
      title: "Linki gotowe",
      description: "Każdy link działa przez 6 godzin.",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe żądanie",
        description: "Wyślij od 1 do 50 ścieżek plików.",
      },
      network: {
        title: "Utracono połączenie",
        description: "Sprawdź połączenie i spróbuj ponownie.",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Odśwież stronę i spróbuj ponownie.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz otworzyć tych plików.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Tych plików już nie ma.",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się utworzyć linków. Spróbuj ponownie.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Odśwież stronę i spróbuj ponownie.",
      },
    },
  },
};
