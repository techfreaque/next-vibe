import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "AI",
      user: "Użytkownik",
      background: "Zadanie w tle",
      sync: "Synchronizacja",
    },
    operation: {
      edit: "Edycja",
      write: "Zapis",
      revert: "Cofnięcie",
      restore: "Przywrócenie",
      create: "Utworzenie",
      delete: "Usunięcie",
      move: "Przeniesienie",
      protect: "Ochrona",
      pin: "Przypięcie",
      unpin: "Odpięcie",
    },
  },
  fields: {
    path: {
      label: "Plik",
      description: "Ścieżka pliku w Cortex, np. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Wersja",
      description: "revisionId jednego wpisu z cortex-history",
    },
    beforeChange: {
      label: "Wersja sprzed tej zmiany",
      description:
        "Przywraca treść sprzed tej zmiany zamiast treści zaraz po niej",
    },
  },
  response: {
    path: { content: "Plik" },
    fileExists: { text: "Plik istnieje" },
    total: { text: "Wersje" },
    revisions: { content: "Wersje" },
    revisionId: { content: "Wersja" },
    createdAt: { content: "Zmieniono" },
    source: { content: "Kto zmienił" },
    operation: { content: "Narzędzie" },
    added: { content: "Dodane linie" },
    removed: { content: "Usunięte linie" },
    size: { content: "Rozmiar" },
    isCurrent: { text: "Aktualna wersja" },
    content: { content: "Treść tej wersji" },
    changeDiff: { content: "Co zmieniła ta zmiana" },
    currentDiff: { content: "Co zmieni przywrócenie" },
    changed: { text: "Przywrócono" },
    newRevisionId: { content: "Wersja do cofnięcia" },
    updatedAt: { content: "Zaktualizowano" },
  },
  errors: {
    validation: {
      title: "Błędne dane",
      description:
        "Podaj ścieżkę pliku w Cortex albo revisionId z cortex-history",
    },
    network: { title: "Brak połączenia", description: "Serwer nie odpowiada" },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Najpierw się zaloguj",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie możesz zmieniać tego pliku",
    },
    notFound: {
      title: "Nie ma takiej wersji",
      description: "Ta wersja nie jest już przechowywana",
    },
    revisionNotFound:
      "Ta wersja nie jest już przechowywana. Dla każdego pliku trzymamy tylko {{perFile}} ostatnich zmian. Sprawdź w cortex-history, co zostało.",
    server: {
      title: "Błąd serwera",
      description: "Nie udało się wczytać historii",
    },
    unknown: { title: "Błąd", description: "Coś poszło nie tak" },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Plik zmienił się w trakcie przywracania. Spróbuj jeszcze raz.",
    },
  },
  list: {
    title: "Historia pliku",
    titleShort: "Historia",
    description:
      "Pokazuje zapisane wersje jednego pliku w Cortex, od najnowszej. Każdy wpis to jedna zmiana: kiedy nastąpiła, kto ją zrobił (AI czy użytkownik), jakim narzędziem (edit, write, revert, restore), ile linii dodała i usunęła oraz czy odpowiada obecnej treści. cortex-revision pokazuje jedną wersję i jej różnice względem obecnego pliku, a cortex-restore ją przywraca. Dla każdego pliku trzymamy 20 ostatnich zmian.",
    dynamicTitle: "Historia {{path}}",
    status: {
      loading: "Wczytywanie historii...",
      done: "Historia",
    },
    submitButton: {
      label: "Pokaż historię",
      loadingText: "Wczytywanie...",
    },
    success: {
      title: "Historia wczytana",
      description: "Zapisane wersje pliku",
    },
  },
  view: {
    title: "Wersja pliku",
    titleShort: "Wersja",
    description:
      "Pokazuje jedną zapisaną wersję pliku w Cortex: pełną treść, co zrobiła ta zmiana (różnice przed i po) oraz czym różni się od obecnego pliku (currentDiff to dokładnie to, co zastosowałby cortex-restore). revisionId weź z cortex-history.",
    dynamicTitle: "Wersja {{path}}",
    status: {
      loading: "Wczytywanie wersji...",
      done: "Wersja",
    },
    submitButton: {
      label: "Pokaż wersję",
      loadingText: "Wczytywanie...",
    },
    success: {
      title: "Wersja wczytana",
      description: "Zapisana wersja z różnicami",
    },
  },
  restore: {
    title: "Przywróć wersję pliku",
    titleShort: "Przywróć wersję",
    description:
      "Przywraca zapisaną wersję pliku w Cortex: treść zaraz po tej zmianie staje się obecną treścią pliku. Ustaw beforeChange na true, aby przywrócić treść sprzed tej zmiany; to cofa ją razem ze wszystkim, co przyszło później. Usunięty plik zostanie utworzony na nowo. Przywrócenie zapisuje się jako nowa wersja, więc da się je cofnąć: wywołaj ponownie ze zwróconym newRevisionId i beforeChange: true. revisionId weź z cortex-history.",
    dynamicTitle: "Przywrócono {{path}}",
    status: {
      loading: "Przywracanie...",
      done: "Przywrócono",
    },
    submitButton: {
      label: "Przywróć",
      loadingText: "Przywracanie...",
    },
    success: {
      title: "Wersja przywrócona",
      description: "Plik ma teraz przywróconą treść",
    },
  },
  widget: {
    versionTitle: "Wersja z {{date}}",
    emptyTitle: "Brak zapisanych wersji",
    emptyMessage:
      "Tu widać każdą zmianę tego pliku. Zachowujemy ostatnie {{perFile}} zmian na plik.",
    fileGone: "Tego pliku już nie ma. Przywrócenie wersji utworzy go na nowo.",
    current: "Aktualna",
    byAi: "Zmienione przez AI",
    byUser: "Zmienione przez Ciebie",
    byBackground: "Zmienione przez zadanie w tle",
    bySync: "Zsynchronizowane z innego urządzenia",
    view: "Zobacz",
    restore: "Przywróć",
    restoreBefore: "Przywróć wersję sprzed tej zmiany",
    restoring: "Przywracanie...",
    restored: "Przywrócono. Poprzednia treść jest zapisana jako nowa wersja.",
    alreadyCurrent: "Nie ma czego przywracać. Plik ma już dokładnie tę treść.",
    undo: "Cofnij przywrócenie",
    undone: "Przywrócenie cofnięte.",
    sameAsCurrent: "Ta wersja jest taka sama jak obecny plik.",
    showContent: "Pokaż treść",
    hideContent: "Ukryj treść",
    emptyContent: "Pusty plik",
    confirmTitle: "Przywrócić tę wersję?",
    confirmDescription:
      "{{path}} dostanie treść z {{date}}. Obecna treść zostanie zachowana jako wersja, więc możesz to cofnąć.",
    confirmBeforeTitle: "Przywrócić wersję sprzed tej zmiany?",
    confirmBeforeDescription:
      "{{path}} wróci do stanu sprzed zmiany z {{date}}. Obecna treść zostanie zachowana jako wersja, więc możesz to cofnąć.",
    confirmCancel: "Zostaw obecny plik",
    confirmProceed: "Przywróć",
  },
};
