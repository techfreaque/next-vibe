import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Podgląd zmiany w pliku",
    titleShort: "Podgląd",
    description:
      "Pokazuje, co edycja, nowa treść, usunięcie lub przeniesienie zmieni w pliku Cortex. Niczego nie zmienia.",
    tags: { cortex: "Cortex" },
    status: { loading: "Wczytuję podgląd...", done: "Podgląd gotowy" },
    fields: {
      change: { label: "Zmiana" },
      path: { label: "Ścieżka" },
      to: { label: "Nowa ścieżka" },
      find: { label: "Tekst do zamiany" },
      replace: { label: "Nowy tekst" },
      replaceAll: { label: "Zmień wszędzie" },
      content: { label: "Nowa treść pliku" },
      recursive: { label: "Razem z zawartością folderu" },
      instanceId: { label: "Instancja" },
      threadId: { label: "Czat" },
    },
    response: {
      path: { content: "Ścieżka" },
      files: { content: "Pliki" },
      fileCount: { content: "Liczba plików" },
      isNew: { content: "Nowy plik" },
      diff: { content: "Zmiany" },
      instance: { content: "Instancja" },
      problem: { content: "Dlaczego nic się nie zmieni" },
    },
    modes: {
      edit: "Edycja",
      write: "Zapis",
      delete: "Usunięcie",
      move: "Przeniesienie",
    },
    submit: "Pokaż podgląd",
    widget: {
      onInstance: "Na {{instance}}",
      newFile: "Nowy plik",
      unchanged: "Tekst zostaje bez zmian.",
      deleteCount: "Pliki do usunięcia: {{count}}",
      moveCount: "Pliki do przeniesienia: {{count}}",
      showAll: "Pokaż wszystko ({{count}})",
      showLess: "Pokaż mniej",
      more: "Poza listą zostało: {{count}}.",
      adjust: "Popraw",
      hide: "Ukryj pola",
      failed:
        "Nie udało się wczytać podglądu. Pola poniżej pokazują, o co poproszono.",
    },
    problems: {
      unreachable:
        "Plik jest na {{instance}}, a ta instancja nie przekazała jego treści. Zmiany nie widać tutaj. Jeśli ją zatwierdzisz, i tak zostanie tam wykonana.",
      missing: "Tego pliku nie ma. Zatwierdzenie niczego nie zmieni.",
      noMatch:
        "W pliku nie ma tekstu do zamiany. Zatwierdzenie niczego nie zmieni.",
      notUnique:
        "Tekst do zastąpienia występuje w pliku kilka razy. Zatwierdzenie niczego nie zmieni.",
      needsRecursive:
        "To folder, a jego zawartość nie została uwzględniona. Zatwierdzenie niczego nie usunie.",
      targetTaken:
        "W nowym miejscu już coś jest. Zatwierdzenie niczego nie przeniesie.",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nie udało się wczytać podglądu.",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się wczytać podglądu.",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Nie udało się wczytać podglądu.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie udało się wczytać podglądu.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie udało się wczytać podglądu.",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się wczytać podglądu.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Nie udało się wczytać podglądu.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Nie udało się wczytać podglądu.",
      },
      conflict: {
        title: "Konflikt",
        description: "Nie udało się wczytać podglądu.",
      },
    },
    success: {
      title: "Podgląd gotowy",
      description: "Nic nie zostało zmienione",
    },
  },
};
