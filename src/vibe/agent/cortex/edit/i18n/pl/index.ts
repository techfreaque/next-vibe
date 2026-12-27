import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  patch: {
    title: "Edytuj plik",
    titleShort: "Edytuj plik",
    description:
      "Zmień fragment istniejącego pliku. Zawsze podaj path. Aby zamienić tekst, podaj razem find i replace. Aby zastąpić zakres wierszy, podaj startLine, endLine i newContent. Do utworzenia pliku lub zastąpienia całej jego zawartości użyj cortex-write.",
    dynamicTitle: "Edytowano: {{path}}",
    plannedTitle: "Edytuj {{path}}",
    status: {
      loading: "Edytowanie...",
      done: "Edytowano",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Ścieżka",
        description: "Który plik edytować",
      },
      find: {
        label: "Znajdź",
        description:
          "Dokładny tekst z tego pliku, skopiowany tak, jak pokazuje go cortex-read. Podglądy plików w instrukcjach są skrócone i połączone znakiem ·, więc nigdy nie pasują. Każde wystąpienie zostanie zastąpione (bez flagi replace_all)",
      },
      replace: {
        label: "Zamień",
        description: "Zamień na to",
      },
      startLine: {
        label: "Od linii",
        description:
          "Pierwsza linia do zastąpienia. Zawsze wysyłaj z nią endLine; ten sam numer zastępuje jedną linię.",
      },
      endLine: {
        label: "Do linii",
        description:
          "Ostatnia linia do zastąpienia, włącznie. Wymagana razem ze startLine; ten sam numer co startLine zastępuje jedną linię.",
      },
      newContent: {
        label: "Nowa treść",
        description:
          "Tekst, który zastąpi wybrane wiersze. Razem z newContent podaj startLine i endLine. Aby zastąpić cały plik, użyj cortex-write.",
      },
    },
    submitButton: {
      label: "Zastosuj",
      loadingText: "Stosowanie...",
    },
    response: {
      path: { content: "Ścieżka" },
      size: { text: "Rozmiar" },
      replacements: { text: "Zmiany" },
      updatedAt: { content: "Zaktualizowano" },
      revisionId: { content: "Wersja" },
      diff: { content: "Co się zmieniło" },
      pinned: { text: "Przypięty" },
      pinFits: { text: "Mieści się w prompcie" },
      note: { content: "Uwaga o przypięciu" },
    },
    errors: {
      validation: {
        title: "Błędne dane",
        description: "Sprawdź ścieżkę i znajdź/zamień",
      },
      network: { title: "Offline", description: "Brak połączenia z serwerem" },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz tego edytować",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Plik nie istnieje",
        noSuchName:
          "W {{roots}} nie ma pliku o nazwie {{name}}. Żeby go utworzyć, wywołaj {{writeTool}} ze ścieżką {{path}}. Żeby znaleźć istniejący plik, wywołaj {{listTool}}.",
        existingFiles:
          "W tym folderze są między innymi poniższe pliki. Aby edytować jeden z nich, skopiuj jego dokładną ścieżkę.\n{{files}}",
        findPath:
          "Nie znaleziono pliku. Znajdź go za pomocą {{listTool}} i spróbuj ponownie z pełną ścieżką.",
        candidates:
          "Pod {{path}} nie ma pliku. Pliki o nazwie {{name}}: {{candidates}}. Edytuj ponownie, podając pełną ścieżkę właściwego pliku.",
      },
      findNotFoundClosest:
        "Nie znaleziono tekstu: „{{snippet}}” w {{path}}. Najbardziej podobne wiersze pliku:\n{{closest}}\nSpróbuj ponownie z dokładnym tekstem z tych wierszy albo zastąp je przez startLine {{startLine}} i endLine {{endLine}}.",
      findNotFound:
        'Nie znaleziono tekstu: "{{snippet}}" w {{path}}. Odczytaj plik przez cortex-read i spróbuj ponownie z dokładnym tekstem.',
      lineRangeOutOfBounds:
        "Zakres linii {{startLine}}-{{endLine}} wykracza poza plik. Plik ma {{lineCount}} linii.",
      missingEditStrategy:
        "Podaj find + replace albo startLine + endLine + newContent. Otrzymano: {{provided}}. Aby zastąpić cały plik, użyj {{writeTool}}.",
      noParamsProvided: "nic",
      server: { title: "Błąd serwera", description: "Coś poszło nie tak" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: {
        title: "Konflikt",
        description: "Plik się zmienił podczas edycji",
      },
    },
    success: {
      title: "Zapisano",
      description: "Zmiany zapisane",
    },
  },
};
