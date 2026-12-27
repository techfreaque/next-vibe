import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Sprawdź wszystkie pliki",
    titleShort: "Sprawdź pliki",
    description:
      "Sprawdź każdy plik w folderze albo w całym Cortexie. Serwer przekazuje treść plików partiami, zapisuje wynik do każdego pliku i liczy je. Odeślij wyniki, a dostaniesz następną partię, aż nic nie zostanie.",
    tags: { cortex: "Cortex" },
    status: { loading: "Sprawdzanie...", done: "Sprawdzone" },
    fields: {
      path: {
        label: "Folder",
        description:
          "Folder do sprawdzenia. / obejmuje wspomnienia, dokumenty, skille, ulubione i zadania. Zostaw puste, aby dokończyć otwarte sprawdzanie.",
      },
      findings: {
        label: "Wyniki",
        description:
          'Jeden wpis na każdy sprawdzony plik. status: "finding" z opisem uwagi albo "clean", gdy nie ma o czym pisać.',
      },
      findingsFrom: {
        label: "Wyniki od numeru",
        description: "Odczytaj zapisane wyniki od tej pozycji.",
      },
      restart: {
        label: "Zacznij od nowa",
        description:
          "Odrzuć wcześniejsze wyniki i sprawdź wszystko jeszcze raz.",
      },
    },
    state: {
      complete: "Wszystkie pliki sprawdzone ({{total}}).",
      open: "Sprawdzone pliki: {{done}} z {{total}}. Zostało: {{open}}.",
    },
    view: {
      complete: "Sprawdzono wszystkie pliki: {{total}}",
      open: "Sprawdzone pliki: {{done}} z {{total}}",
      findings: "Uwagi",
      findingsOfStep: "Uwagi z tego kroku",
      noFindings: "Bez uwag.",
      notChecked: "Niesprawdzone",
      more: "i jeszcze {{count}}",
    },
    rejected: {
      empty:
        'Uwaga musi mieć tekst. Jeśli nie ma o czym pisać, wyślij status "clean".',
      partly: "Przeczytany tylko częściowo. Najpierw przeczytaj resztę.",
      changed: "Plik zmienił się po przeczytaniu. Przeczytaj go ponownie.",
      unread: "Jeszcze nieprzeczytany w tym czacie.",
      missing: "W tym folderze nie ma takiego pliku.",
      unreadable: "Nie udało się odczytać pliku.",
    },
    next: {
      check:
        'Sprawdź pliki poniżej, a potem wywołaj {{call}}: jeden wpis na każdy plik, status "finding" z twoim tekstem albo status "clean", gdy nie ma o czym pisać. W odpowiedzi dostaniesz następne pliki. Plik z page.next ma ciąg dalszy w kolejnym wywołaniu; wyślij jego wynik, gdy masz już całość.',
      owed: 'Treść tych plików już masz. Brakuje tylko tego: {{call}}, jeden wpis na każdy plik, status "finding" z twoim tekstem albo status "clean", gdy nie ma o czym pisać. Jeśli nie masz już jakiejś treści przed sobą, przeczytaj ją jeszcze raz przez {{read}}.',
      complete:
        "Wszystkie pliki są sprawdzone. Teraz odpowiedz użytkownikowi: co się znalazło i co z tego wynika. Użytkownik może otworzyć to sprawdzenie w czacie i zobaczyć każdą uwagę.",
      unreadable:
        "Pozostałych plików nie da się odczytać. Powiedz użytkownikowi, które to pliki, i odpowiedz na podstawie tego, co masz.",
    },
    response: {
      filesDone: { content: "Sprawdzone" },
      filesTotal: { content: "Pliki" },
      complete: { text: "Wszystko sprawdzone" },
      note: { content: "Stan" },
      next: { content: "Następny krok" },
      content: { content: "Treść" },
      file: { content: "Plik" },
      read: { text: "Przeczytany" },
      reason: { content: "Powód" },
      finding: { content: "Wynik" },
    },
    errors: {
      onlyInChat: "Pliki można sprawdzać tylko w czacie.",
      notCounted:
        "Ten folder nie jest liczony. Wybierz /, /memories, /documents, /skills, /favorites lub /tasks.",
      validation: {
        title: "Nieprawidłowe żądanie",
        description: "Sprawdź folder i wyniki",
      },
      network: {
        title: "Brak połączenia",
        description: "Wyniki nie zostały zapisane. Sprawdź połączenie.",
      },
      unauthorized: {
        title: "Najpierw się zaloguj",
        description: "Zaloguj się, aby sprawdzić swoje pliki",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz sprawdzić tych plików",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie ma takiego folderu",
      },
      server: {
        title: "Nie zapisano",
        description: "Serwer nie mógł zapisać wyników",
      },
      unknown: {
        title: "Nie zapisano",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz lub odrzuć zmiany",
      },
      conflict: { title: "Konflikt", description: "Spróbuj ponownie" },
    },
    success: { title: "Zapisano", description: "Wyniki zostają w tym czacie" },
  },
};
