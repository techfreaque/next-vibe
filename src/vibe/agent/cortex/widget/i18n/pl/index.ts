import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Korteks",
  backToChat: "Wróć do czatu",
  description:
    "Trwała pamięć twojej AI. Pliki, dokumenty, wątki, umiejętności: przeglądaj, edytuj, usuwaj.",
  openFullPage: "Otwórz pełną stronę",
  signIn: {
    title: "Twoja AI pamięta. Gdy już cię pozna.",
    description:
      "Korteks to pamięć twojej AI we wszystkich czatach. Zaloguj się, żeby zobaczyć, co wie i nią pokierować.",
    logIn: "Zaloguj się",
    signUp: "Załóż darmowe konto",
  },
  modal: {
    title: "Korteks",
    description: "Przeglądaj i zarządzaj trwałą pamięcią swojej AI.",
  },
  workspace: {
    explorer: "Eksplorator",
    searchTab: "Szukaj",
    filterPlaceholder: "Filtruj po nazwie pliku",
    refresh: "Odśwież",
    loading: "Ładowanie",
    emptyFolder: "Pusty folder",
    loadFailed: "Nie udało się wczytać folderu",
    retry: "Spróbuj ponownie",
    noFilterMatch:
      "Żaden wczytany plik nie pasuje. Otwórz więcej folderów albo przeszukaj treść.",
    showTree: "Pokaż drzewo plików",
    hideTree: "Ukryj drzewo plików",
    quickOpen: "Przejdź do pliku",
    quickOpenPlaceholder: "Wpisz nazwę pliku",
    quickOpenEmpty: "Nie znaleziono pliku",
    quickOpenOpenFiles: "Otwarte pliki",
    quickOpenFiles: "Pliki",
    quickOpenSearch: 'Szukaj w treści: "{{query}}"',
    emptyTitle: "Brak otwartego pliku",
    emptyMessage:
      "Wybierz plik z drzewa albo wciśnij {{shortcut}}, żeby od razu do niego przejść.",
    newFile: "Nowy plik",
    newFileTitle: "Ścieżka nowego pliku",
    newFileMessage:
      "Wspomnienia ({{memories}}) to to, co twoja AI wie o tobie i wykorzystuje w każdej rozmowie. Dokumenty ({{documents}}) to twoje notatki i pliki projektów. Podaj ścieżkę w jednym z tych folderów.",
    newFileInvalid:
      "Ścieżka musi wskazywać plik w {{memories}} lub {{documents}}.",
    newFileFailed: "Nie udało się utworzyć pliku: {{message}}",
    newFileCreate: "Utwórz",
    cancel: "Anuluj",
    delete: "Usuń",
    deleteTitle: "Usunąć {{name}}?",
    deleteMessage:
      "Plik trafi do kosza, a twoja AI przestanie go widzieć. Możesz go stamtąd przywrócić.",
    deleteFailed: "Nie udało się usunąć: {{message}}",
    emptyGuide:
      "Wspomnienia to to, co AI pamięta o tobie w każdej rozmowie. Dokumenty to twoje notatki i pliki projektów. Wątki, skille, przesłane pliki i pozostałe foldery powstają z twoich rozmów i są tu tylko do odczytu. Utwórz plik w {{memories}} lub {{documents}}, żeby dodać własne treści.",
    save: "Zapisz",
    saving: "Zapisywanie",
    saveFailed: "Nie zapisano: {{message}}",
    readOnly: "Tylko do odczytu",
    readOnlyHint:
      "Powstaje z twoich czatów, umiejętności albo zadań. Zmień go tam.",
    unsaved: "Niezapisane zmiany",
    closeTab: "Zamknij {{name}}",
    discardTitle: "Odrzucić zmiany w {{name}}?",
    discardMessage: "Stracisz wszystko od ostatniego zapisu.",
    discard: "Odrzuć",
    keepEditing: "Edytuj dalej",
    stats: "{{lines}} wierszy, {{size}}",
    history: "Historia",
    closeHistory: "Zamknij historię",
    restoreDiff: "Co przywrócenie zmieni w obecnym pliku",
    changeDiff: "Co zrobiła ta zmiana",
    noDiff: "Brak różnic",
    diffTruncated: "Długi diff, skrócony.",
    unsavedBeforeRestore:
      "Zapisz albo odrzuć zmiany, zanim przywrócisz wersję.",
    searchPlaceholder: "Szukaj w nazwach i treści",
    searchHint:
      "Naciśnij Enter, aby szukać nazw plików oraz tekstu w dokumentach i w przesłanych plikach w obsługiwanych formatach.",
    searchNoResults: "Brak wyników",
    searchFailed: "Wyszukiwanie nie powiodło się: {{message}}",
    fileFailed: "Nie udało się otworzyć pliku",
  },
};
