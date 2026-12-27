import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Sprawdź wszystkie pliki",
    titleShort: "Sprawdź pliki",
    description: "Sprawdza każdy plik w folderze albo w całym Cortex. Serwer podaje pliki, zapisuje wynik do każdego i liczy. Przeczytaj plik w całości, wyślij wynik i powtarzaj, aż nic nie zostanie.",
    tags: { cortex: "Cortex" },
    status: { loading: "Sprawdzanie...", done: "Sprawdzone" },
    fields: {
      path: { label: "Folder", description: "Folder do sprawdzenia. / obejmuje wspomnienia, dokumenty, umiejętności, ulubione i zadania." },
      findings: { label: "Wyniki", description: "Jeden wpis na plik przeczytany w całości: ścieżka i wynik." },
      findingsFrom: { label: "Wyniki od numeru", description: "Odczytaj zapisane wyniki od tej pozycji." },
      restart: { label: "Zacznij od nowa", description: "Odrzuć wcześniejsze wyniki i sprawdź wszystko jeszcze raz." },
    },
    state: { complete: "Wszystkie pliki sprawdzone ({{total}}).", open: "Sprawdzone pliki: {{done}} z {{total}}. Zostało: {{open}}." },
    rejected: { partly: "Przeczytany tylko częściowo. Najpierw przeczytaj resztę.", changed: "Plik zmienił się po przeczytaniu. Przeczytaj go ponownie.", unread: "Jeszcze nieprzeczytany w tym czacie.", missing: "W tym folderze nie ma takiego pliku." },
    response: {
      filesDone: { content: "Sprawdzone" },
      filesTotal: { content: "Pliki" },
      complete: { text: "Wszystko sprawdzone" },
      note: { content: "Stan" },
      file: { content: "Plik" },
      read: { text: "Przeczytany" },
      reason: { content: "Powód" },
      finding: { content: "Wynik" },
    },
    errors: {
      onlyInChat: "Pliki można sprawdzać tylko w czacie.",
      notCounted: "Ten folder nie jest liczony. Wybierz /, /memories, /documents, /skills, /favorites lub /tasks.",
      validation: { title: "Nieprawidłowe żądanie", description: "Sprawdź folder i wyniki" },
      network: { title: "Brak połączenia", description: "Wyniki nie zostały zapisane. Sprawdź połączenie." },
      unauthorized: { title: "Najpierw się zaloguj", description: "Zaloguj się, aby sprawdzić swoje pliki" },
      forbidden: { title: "Brak dostępu", description: "Nie możesz sprawdzić tych plików" },
      notFound: { title: "Nie znaleziono", description: "Nie ma takiego folderu" },
      server: { title: "Nie zapisano", description: "Serwer nie mógł zapisać wyników" },
      unknown: { title: "Nie zapisano", description: "Wystąpił nieoczekiwany błąd" },
      unsavedChanges: { title: "Niezapisane zmiany", description: "Najpierw zapisz lub odrzuć zmiany" },
      conflict: { title: "Konflikt", description: "Spróbuj ponownie" },
    },
    success: { title: "Zapisano", description: "Wyniki zostają w tym czacie" },
  },
};
