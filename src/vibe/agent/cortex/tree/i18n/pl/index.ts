import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  get: {
    title: "Drzewo",
    titleShort: "Drzewo plików",
    description:
      "Cała struktura folderów na jeden rzut oka. Dla ścieżek /ssh/: maszyny i ich punkty montowania — do nawigacji użyj cortex-list lub cortex-exec.",
    dynamicTitle: "Drzewo: {{path}}",
    status: {
      loading: "Skanowanie...",
      done: "Zeskanowano",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Ścieżka",
        description: "Zacznij stąd (domyślnie: korzeń)",
      },
      depth: {
        label: "Głębokość",
        description: "Ile poziomów w głąb",
      },
    },
    submitButton: {
      label: "Pokaż drzewo",
      loadingText: "Ładowanie...",
    },
    response: {
      coverage: { content: "Przeczytane w tej rozmowie" },
      tree: { content: "Drzewo" },
      totalFiles: { text: "Pliki" },
      totalDirs: { text: "Foldery" },
      complete: {
        text: "Kompletna lista",
        partial: "Widać tylko najnowsze pliki",
      },
    },
    errors: {
      validation: {
        title: "Błędne dane",
        description: "Sprawdź ścieżkę i głębokość",
      },
      network: { title: "Offline", description: "Brak połączenia z serwerem" },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: { title: "Brak dostępu", description: "Nie widzisz tego" },
      notFound: { title: "Nie znaleziono", description: "Folder nie istnieje" },
      server: { title: "Błąd serwera", description: "Coś poszło nie tak" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: { title: "Konflikt", description: "Spróbuj ponownie" },
    },
    success: {
      title: "Drzewo",
      description: "Oto struktura",
    },
  },
};
