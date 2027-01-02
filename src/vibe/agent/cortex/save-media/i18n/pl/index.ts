import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Zachowaj media w Cortex",
    titleShort: "Zachowaj w Cortex",
    description:
      "Zachowaj obraz, film lub nagranie na stałe, nawet jeśli usuniesz czat, z którego pochodzi.",
    aiDescription:
      "Zachowuje wygenerowany lub wgrany plik na stałe. /gens/ i /uploads/ to automatyczne kolekcje powiązane z czatami: usunięcie czatu usuwa też jego media. To narzędzie zapisuje niezależną kopię pliku i tworzy plik Cortex, który ją pokazuje (domyślny folder /documents/media/). Późniejsze usunięcie czatu nie rusza kopii. Przekaż source: ścieżkę /gens/ lub /uploads/ z cortex-list albo dokładny URL zapisanego pliku (imageUrl, audioUrl, videoUrl) utworzonego lub wgranego tutaj. Opcjonalnie path: gdzie trafi plik Cortex, w /documents/ lub /memories/, z końcówką .md. Opcjonalnie title. Niedostępne w czatach incognito. Zwraca path, link (wstaw go do notatki, żeby wskazać plik; działa też po przeniesieniu i zmianie nazwy) i mediaUrl (mediaUrl możesz podać innym narzędziom do mediów). Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci. Aby usunąć kopię, użyj jej ścieżki Cortex. Możesz ją wcześniej sprawdzić w cortex-preview z change=delete.",
    dynamicTitle: "Zapisano w {{path}}",
    status: {
      loading: "Zapisuję...",
      done: "Zapisano",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "Plik do zachowania",
        description:
          "Ścieżka /gens/ lub /uploads/ albo URL zapisanego pliku, który należy do Ciebie",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Zapisz jako",
        description:
          "Plik Cortex w /documents/ lub /memories/. Puste: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Tytuł",
        description: "Nagłówek pliku Cortex. Puste: prompt albo nazwa pliku",
      },
    },
    submitButton: {
      label: "Zachowaj w Cortex",
      loadingText: "Zapisuję...",
    },
    response: {
      path: { content: "Ścieżka Cortex" },
      link: { content: "Link do notatek" },
      mediaUrl: { content: "Adres pliku" },
      mimeType: { content: "Typ" },
      size: { text: "Rozmiar" },
    },
    errors: {
      validation: {
        title: "Sprawdź dane",
        description:
          "Podaj ścieżkę /gens/ lub /uploads/ albo URL zapisanego pliku",
      },
      network: { title: "Offline", description: "Brak połączenia z serwerem" },
      unauthorized: {
        title: "Nie jesteś zalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Tego pliku nie da się zapisać w Twoim Cortex",
      },
      notFound: {
        title: "Nie znaleziono pliku",
        description: "Plik nie istnieje albo nie należy do Ciebie",
      },
      server: { title: "Błąd serwera", description: "Zapis się nie udał" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz albo odrzuć zmiany",
      },
      conflict: {
        title: "Nazwa zajęta",
        description: "Plik Cortex o tej ścieżce już istnieje",
      },
      sourceNotFound:
        "Nie znaleziono tego pliku. Użyj ścieżki /gens/ lub /uploads/ z cortex-list albo dokładnego URL zapisanego pliku, który utworzono lub wgrano.",
      incognito:
        "Media z incognito nigdy nie trafiają na Twoje konto. Otwórz plik w zwykłym czacie, żeby go zachować.",
      tooLarge: "Plik ma więcej niż {{limit}} MB.",
      destinationNotWritable:
        "Zapisz plik w /documents/ lub /memories/, na przykład /documents/media/name.md.",
      destinationExists:
        "{{path}} już istnieje. Wybierz inną ścieżkę albo zostaw pole puste.",
      storeFailed: "Nie udało się zapisać kopii. Spróbuj ponownie.",
    },
    success: {
      title: "Zachowano w Cortex",
      description: "Plik zostanie, nawet gdy usuniesz jego czat",
    },
    widget: {
      deleteHint:
        "Aby usunąć kopię, użyj jej ścieżki Cortex. Możesz ją wcześniej sprawdzić w cortex-preview z change=delete.",
      keptHint:
        "Ta kopia jest Twoja: usunięcie czatu, z którego pochodzi, jej nie skasuje.",
      open: "Otwórz w Cortex",
    },
  },
};
