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
      write: "Edycja",
      revert: "Cofnięcie",
      restore: "Przywrócenie",
      create: "Utworzenie",
      delete: "Usunięcie",
      move: "Przeniesienie",
      protect: "Ochrona",
      pin: "Teraz to zasada",
      unpin: "Już nie jest zasadą",
    },
  },
  fields: {
    onlyChange: {
      label: "Tylko jedna zmiana",
      description:
        "changeId zmiany, którą chcesz zobaczyć. Zostaw puste, aby zobaczyć ostatnie zmiany",
    },
    changeId: {
      label: "Zmiana",
      description:
        "Zostaw puste, aby cofnąć ostatnią zmianę z tego czatu. Do innych podaj changeId z cortex-changes",
    },
    limit: {
      label: "Ile",
      description: "Ile wpisów pokazać, od najnowszych",
    },
    everything: {
      label: "Wszystko",
      description: "Usuń na zawsze wszystko, co jest w koszu",
    },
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
    title: { content: "Nazwa" },
    changeId: { content: "Zmiana" },
    chatTitle: { content: "Czat" },
    taskName: { content: "Zadanie" },
    fileCount: { content: "Pliki" },
    previousPath: { content: "Wcześniej" },
    reason: { content: "Powód" },
    undoId: { content: "Cofnij to cofnięcie" },
    deletedAt: { content: "Usunięto" },
    deletedTotal: { text: "W koszu" },
    erased: { text: "Usunięte na zawsze" },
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
    firstChange: { content: "Pierwsze zmienione słowa" },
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
    changeNotFound:
      "Tej zmiany nie ma już w historii. cortex-changes pokaże, co można cofnąć.",
    notInTrash: "Tego pliku nie ma w koszu.",
    chooseTrash:
      "Podaj revisionId jednego usuniętego pliku albo everything true, żeby opróżnić kosz.",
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
      "Pokazuje zapisane wersje jednego pliku w Cortex, od najnowszej. Każdy wpis to jedna zmiana: kiedy nastąpiła, kto ją zrobił (AI czy użytkownik), jakim narzędziem (edit, write, revert, restore), ile linii dodała i usunęła oraz czy odpowiada obecnej treści. cortex-revision pokazuje jedną wersję i jej różnice względem obecnego pliku, a cortex-restore ją przywraca. Dla każdego pliku trzymamy 100 ostatnich zmian.",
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
  changes: {
    title: "Ostatnie zmiany",
    titleShort: "Zmiany",
    description:
      "Pokazuje, co ostatnio zmieniło się w plikach użytkownika, od najnowszych, po jednym wpisie na prośbę: wszystko, co asystent zrobił po jednej wiadomości, z czatem i tym, co stało się z każdym plikiem (utworzony, zmieniony, przeniesiony, usunięty). Żeby cofnąć całą prośbę, podaj jej changeId w cortex-undo. Wersje jednego pliku pokazuje cortex-history.",
    status: { loading: "Wczytuję zmiany...", done: "Zmiany" },
    submitButton: { label: "Pokaż zmiany", loadingText: "Wczytuję..." },
    success: {
      title: "Zmiany wczytane",
      description: "Co ostatnio się zmieniło",
    },
  },
  undo: {
    title: "Cofnij całą prośbę",
    titleShort: "Cofnij",
    description:
      "Cofa wszystko, co jedna prośba zmieniła w plikach użytkownika: zmienione pliki odzyskują dawny tekst, usunięte wracają, przeniesione trafiają na swoje miejsce, a nowe do kosza. Plik zmieniony później ponownie zostaje bez zmian i jest wymieniony z powodem. Ochrona się nie zmienia. To cofnięcie też można cofnąć zwróconym undoId. Bez changeId cofa ostatnią zmianę z tego czatu, a changeId pozostałych znajdziesz w cortex-changes.",
    status: { loading: "Cofam...", done: "Cofnięte" },
    submitButton: { label: "Cofnij zmiany", loadingText: "Cofam..." },
    success: {
      title: "Cofnięte",
      description: "Pliki są znowu takie jak wcześniej",
    },
    changedSince:
      "Ten plik zmienił się później jeszcze raz, więc zostaje, jaki jest. Pojedynczą wersję przywrócisz przez cortex-history.",
  },
  trash: {
    title: "Kosz",
    titleShort: "Kosz",
    description:
      "Pokazuje usunięte pliki użytkownika, od najnowszych. Tekst zostaje tutaj, dopóki użytkownik nie usunie go na zawsze. Żeby przywrócić plik, wywołaj cortex-restore z jego revisionId i beforeChange true.",
    status: { loading: "Wczytuję kosz...", done: "Kosz" },
    submitButton: { label: "Pokaż kosz", loadingText: "Wczytuję..." },
    success: { title: "Kosz wczytany", description: "Usunięte pliki" },
  },
  trashDelete: {
    title: "Usuń na zawsze",
    titleShort: "Usuń na zawsze",
    description:
      "Usuwa na zawsze jeden plik z kosza albo całą jego zawartość, razem ze wszystkimi zapisanymi wersjami. Tego nie da się cofnąć.",
    status: { loading: "Usuwam...", done: "Usunięte na zawsze" },
    submitButton: { label: "Usuń na zawsze", loadingText: "Usuwam..." },
    success: {
      title: "Usunięte na zawsze",
      description: "Plików i ich wersji już nie ma",
    },
  },
  widget: {
    askedUndo: "Te pliki wrócą do poprzedniego stanu.",
    noChangesTitle: "Nie ma jeszcze zmian",
    noChangesMessage:
      "Gdy Ty albo asystent zmienicie plik, zobaczysz to tutaj.",
    oneChange: "Zmienione poza czatem",
    moreFiles: "i jeszcze {{count}}",
    undoChange: "Cofnij",
    undoFiles: "Cofnij we wszystkich plikach ({{count}})",
    undoUndo: "Przywróć te zmiany",
    undoneFiles: "Znowu jak wcześniej",
    nothingToUndo: "Nie ma czego cofać. Pliki są już takie jak wcześniej.",
    leftFiles: "Zostawione bez zmian",
    confirmUndoTitle: "Cofnąć wszystko z tej prośby?",
    confirmUndoDescription:
      "Wszystkie zmienione pliki będą znowu takie jak wcześniej. Te, które zmieniły się później ponownie, zostaną bez zmian. To też możesz cofnąć.",
    cancel: "Anuluj",
    deleteForGood: "Usuń na zawsze",
    emptyTrash: "Opróżnij kosz",
    confirmEraseTitle: "Usunąć ten plik na zawsze?",
    confirmEraseDescription:
      "{{path}} i wszystkie jego wersje znikną. Nie da się ich odzyskać.",
    confirmEmptyTitle: "Opróżnić kosz?",
    confirmEmptyDescription:
      "Wszystkie usunięte pliki i ich wersje znikną. Nie da się ich odzyskać.",
    trashEmptyTitle: "Kosz jest pusty",
    trashEmptyMessage:
      "Usunięte pliki zostają tutaj, dopóki nie usuniesz ich na zawsze.",
    versionTitle: "Wersja z {{date}}",
    emptyTitle: "Brak zapisanych wersji",
    emptyMessage:
      "Tu widać każdą zmianę tego pliku. Zachowujemy ostatnie {{perFile}} zmian na plik.",
    fileGone: "Tego pliku już nie ma. Przywrócenie wersji utworzy go na nowo.",
    current: "Aktualna",
    renamed: "Zmiana nazwy",
    byAi: "Zmienione przez AI",
    byUser: "Zmienione przez Ciebie",
    byBackground: "Zmienione przez AI z własnej inicjatywy",
    earlierChanges: "Wcześniejsze zmiany tego pliku: {{count}}",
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
    failedTitle: "{{name}}: nie udało się wczytać",
    failedText: "Twoje pliki są bezpieczne.",
    retry: "Spróbuj ponownie",
  },
};
