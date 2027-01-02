import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  patch: {
    title: "Edytuj plik",
    titleShort: "Edytuj plik",
    description:
      "Zmienia fragment istniejącego pliku: find to tekst, który jest tam teraz, replace to tekst, który go zastąpi. Do utworzenia pliku lub zastąpienia całej jego zawartości użyj cortex-write.",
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
          "Dokładny tekst z tego pliku, skopiowany tak, jak pokazuje go cortex-read, i na tyle długi, by pasował tylko w jednym miejscu. Podglądy plików w instrukcjach są skrócone i połączone znakiem ·, więc nigdy nie pasują",
      },
      replace: {
        label: "Zamień",
        description:
          "Tekst, który znajdzie się w tym miejscu. Pusty usuwa fragment. Aby coś wstawić, powtórz tekst z find i dopisz do niego nowy",
      },
      replaceAll: {
        label: "Zmień wszędzie",
        description:
          "Tylko gdy tekst ma się zmienić wszędzie, na przykład imię. W przeciwnym razie tekst, który występuje kilka razy, zostanie odrzucony, a miejsca zostaną pokazane",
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
          "Nic nie zostało zmienione: {{path}} nie istnieje, a w {{roots}} żaden plik nie nazywa się {{name}}.\n\nŻeby go utworzyć, wywołaj {{writeTool}} z tą ścieżką i całą treścią. Żeby znaleźć istniejący plik, wywołaj {{listTool}}.",
        existingFiles:
          "Pliki znajdujące się w pobliżu. Aby edytować jeden z nich, skopiuj jego dokładną ścieżkę.\n{{files}}",
        findPath:
          "Nic nie zostało zmienione: plik nie istnieje.\n\nZnajdź go za pomocą {{listTool}} i spróbuj ponownie z pełną ścieżką.",
        candidates:
          "Nic nie zostało zmienione: {{path}} nie istnieje.\n\nPliki o tej samej nazwie w innych miejscach: {{candidates}}. Jeśli chodzi o jeden z nich, edytuj go, podając pełną ścieżkę. Żeby utworzyć {{path}}, wywołaj {{writeTool}} z całą treścią.",
      },
      findNotFoundFile:
        "Nie znaleziono tekstu: „{{snippet}}” w {{path}}. Nic nie zostało zmienione. Obecna treść pliku:\n{{text}}\nSkopiuj stąd do find tekst, który chcesz zmienić.",
      findNotFoundClosest:
        "Nie znaleziono tekstu: „{{snippet}}” w {{path}}. Nic nie zostało zmienione. Najbardziej podobne miejsce w pliku:\n{{closest}}\nSkopiuj stąd do find tekst, który chcesz zmienić.",
      findMany:
        "Liczba wystąpień tego tekstu w {{path}}: {{count}}. Nic nie zostało zmienione. Skopiuj do find więcej tekstu wokół właściwego miejsca, żeby pasował tylko tam, albo wyślij replaceAll true, aby zmienić wszystkie. Miejsca:\n{{places}}",
      tooLarge:
        "{{path}} jest za duży, żeby edytować go tutaj. Nic nie zmieniono. Zmień plik poleceniem, na przykład sed.",
      notText:
        "{{path}} nie jest tekstem UTF-8 i edycja by go uszkodziła. Nic nie zmieniono. Zmień go poleceniem.",
      findNotFound:
        'Nie znaleziono tekstu: "{{snippet}}" w {{path}}. Nic nie zostało zmienione. Odczytaj plik przez cortex-read i spróbuj ponownie z dokładnym tekstem.',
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
