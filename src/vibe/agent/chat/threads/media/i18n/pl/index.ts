import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pliki z rozmowy",
  description:
    "Znajdź obrazy, filmy, nagrania i efekty dźwiękowe wygenerowane w tej rozmowie. Na górze są najnowsze pliki. Aby pobrać starsze, przekaż nextCursor w polu cursor.",
  threadId: "ID rozmowy",
  threadIdDescription:
    "Zostaw puste dla tej rozmowy. Podaj ID innej rozmowy, do której masz dostęp, żeby zobaczyć jej pliki.",
  type: "Typ pliku",
  cursor: "Kursor strony",
  limit: "Pliki na stronę",
  rootFolderId: "Folder główny",
  url: "Adres pliku",
  model: "Model",
  promptSummary: "Skrót polecenia",
  messageId: "ID wiadomości",
  createdAt: "Utworzono",
  credits: "Kredyty",
  empty: "Brak wygenerowanych plików dla tego wyboru.",
  older: "Starsze pliki",
  open: "Otwórz plik",
  success: "Wczytano pliki",
  validation: "Sprawdź ID rozmowy i ustawienia strony.",
  unauthorized: "Zaloguj się, aby otworzyć tę rozmowę.",
  forbidden: "Nie masz dostępu do tej rozmowy.",
  notFound: "Nie znaleziono rozmowy.",
  server: "Nie udało się wczytać wygenerowanych plików.",
  network: "Sprawdź połączenie i spróbuj ponownie.",
  image: "Obrazy",
  video: "Filmy",
  audio: "Nagrania",
  sound: "Efekty dźwiękowe",
};
