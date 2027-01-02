import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  get: {
    title: "Czytaj plik",
    titleShort: "Odczytaj plik",
    description:
      "Otwórz dowolny ze swoich plików: notatki, czaty, wspomnienia, skille lub zadania.",
    aiDescription:
      "Otwórz dowolny plik - notatki, wątki, wspomnienia, skille czy zadania. Linki do pobrania: zawsze podawaj każdy jako link markdown [nazwa pliku](url), nigdy w backtickach ani w bloku kodu. Link działa w przeglądarce zalogowanego użytkownika (logowanie cookie), po kliknięciu lub w nowej karcie; nie jest przeznaczony dla narzędzi fetch ani innych sesji.",
    dynamicTitle: "Odczytano: {{path}}",
    status: {
      loading: "Odczytywanie...",
      done: "Załadowano",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Ścieżka",
        description:
          "Który plik. Polskie katalogi główne: /wspomnienia/, /dokumenty/. Przykład: /dokumenty/notatki/pomysly.md. Zawsze pełna ścieżka do pliku od katalogu głównego, nigdy folder (do folderów użyj cortex-list) ani sama nazwa pliku.",
      },
      startLine: {
        label: "Wiersz początkowy",
        description:
          "Od tego wiersza rozpocznie się odczyt. Wiersze liczymy od 1.",
      },
      startByte: {
        label: "Bajt początkowy",
        description:
          "Użyj bajtu początkowego podanego na poprzedniej stronie, aby wznowić czytanie w środku wiersza.",
      },
      maxLines: {
        label: "Max linii",
        description:
          "Maksymalna liczba wierszy. Zostaw puste pole, aby wyświetlić cały krótki plik.",
      },
      endLine: {
        label: "Ostatnia linia",
        description: "Czytaj do tej linii włącznie. Zamiast maxLines.",
      },
      query: {
        label: "Szukaj w pliku",
        description:
          "Pokazuje tylko fragmenty pasujące do tego tekstu lub regex.",
      },
      download: {
        label: "Pobierz",
        description: "Zwraca sam plik zamiast go wyświetlać",
      },
    },
    submitButton: {
      label: "Czytaj",
      loadingText: "Czytanie...",
    },
    download: {
      label: "Pobierz plik",
    },
    missingDownload: {
      title: "Nie znaleziono pliku",
      description: "Pliku {{path}} nie ma.",
      filesHeading: "Pliki w folderze {{folder}}:",
      noFiles: "Folder {{folder}} nie zawiera plików.",
      openCortex: "Otwórz Cortex",
    },
    emptyFile: "Ten plik jest pusty.",
    query: {
      matched:
        'Tylko fragmenty pasujące do "{{query}}", najlepsze na początku. Pomiń query, żeby przeczytać plik.',
      noMatch: 'Nic nie pasuje do "{{query}}". Oto plik bez wyszukiwania.',
    },
    resolvedByName:
      "Pod {{requested}} nie ma pliku. Jedyny plik o tej nazwie to {{path}} i to on jest tutaj. Od teraz używaj tej pełnej ścieżki.",
    partial: {
      tooLarge:
        "Plik jest większy niż to, co widać: to tylko jego początek. Dalsze części odczytasz poleceniem, na przykład sed -n albo tail.",
      notText:
        "Ten plik nie jest tekstem UTF-8: część znaków wyświetla się błędnie. Nie można go tutaj edytować.",
    },
    response: {
      coverage: { content: "Przeczytane w tej rozmowie" },
      path: { content: "Ścieżka" },
      content: { content: "Treść" },
      size: { text: "Rozmiar" },
      truncated: { text: "Skrócono" },
      page: { content: "Granice strony", next: "Czytaj dalej" },
      totalLines: { text: "Wiersze" },
      readonly: { text: "Tylko odczyt" },
      pinned: { text: "Przypięty" },
      pinFits: { text: "Mieści się w prompcie" },
      nodeType: { text: "Typ" },
      updatedAt: { content: "Zaktualizowano" },
      lastChange: { content: "Ostatnia zmiana" },
      link: { content: "Link do notatek" },
      links: { content: "Połączone pliki" },
      usedIn: { content: "Używany w" },
      downloadUrl: { content: "Link do pobrania" },
      note: { content: "Uwaga" },
    },
    archive: {
      missingFile: "BRAKUJACE-PLIKI.txt",
      missing:
        "Tych plików nie udało się odczytać, więc nie ma ich w tym archiwum zip:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} jest przed startLine {{startLine}}. Wyślij endLine równe startLine lub dalsze albo użyj maxLines.",
      isDirectory:
        "{{path}} to folder. Wyświetl jego pliki przez cortex-list i otwórz jeden z nich.",
      pathEncoding:
        "Skopiuj ścieżkę pliku z cortex-list. Zachowaj spacje i pomiń kody URL, takie jak %20.",
      isDirectoryNoList:
        "{{path}} to folder. Otwórz jeden z jego plików, podając pełną ścieżkę.",
      pathEncodingNoList:
        "Użyj ścieżki pliku dokładnie tak, jak jest zapisana: zachowaj spacje i usuń kody URL, takie jak %20.",
      validation: { title: "Błędne dane", description: "Sprawdź ścieżkę" },
      network: { title: "Offline", description: "Brak połączenia z serwerem" },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz tego czytać",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nic pod tą ścieżką",
        noMatch:
          "Pod {{path}} nie ma pliku ani żadnego pliku o nazwie {{name}}. Wywołaj cortex-list ze ścieżką {{folder}}, żeby zobaczyć, co tam jest, a potem odczytaj dokładną ścieżkę.",
        noMatchNoList:
          "Pod {{path}} nie ma pliku ani żadnego pliku o nazwie {{name}}. Poproś o dokładną ścieżkę lub kopię pliku.",
        nearbyFiles:
          "Nie ma pliku pod ścieżką {{path}}. Pliki znajdujące się w pobliżu. Jeśli któryś jest tym, którego szukasz, odczytaj go, używając jego dokładnej ścieżki:\n{{files}}",
        candidates:
          "Pod {{path}} nie ma pliku. Pliki o nazwie {{name}}: {{candidates}}. Odczytaj ponownie, podając pełną ścieżkę właściwego pliku.",
      },
      server: { title: "Błąd serwera", description: "Coś poszło nie tak" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: { title: "Konflikt", description: "Wersje się nie zgadzają" },
    },
    success: {
      title: "Wczytano",
      description: "Plik załadowany",
    },
  },
};
