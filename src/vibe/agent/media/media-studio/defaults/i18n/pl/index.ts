import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Domyślne",
  },

  get: {
    title: "Domyślne ustawienia Studio",
    titleShort: "Domyślne Studio",
    description:
      "Model i format, od których startuje Studio obrazów i wideo. Działają też, gdy wywołanie generate_image lub generate_video pomija pole. Wartość podana w wywołaniu zawsze wygrywa.",
    response: {
      image: "Obraz",
      video: "Wideo",
      model: "Model",
      aspectRatio: "Proporcje",
      size: "Rozmiar",
      quality: "Jakość",
      duration: "Długość w sekundach",
      resolution: "Rozdzielczość",
    },
    success: {
      title: "Wczytano ustawienia",
      description: "Twoje zapisane ustawienia Studio.",
    },
  },

  post: {
    title: "Zapisz domyślne ustawienia Studio",
    titleShort: "Zapisz domyślne",
    description:
      "Zapisuje model i format, od których startuje narzędzie Studio. Wyślij pełny zestaw dla tego narzędzia: pominięte pole nie ma wartości domyślnej. Czego wybrany model nie obsługuje, zostaje pominięte, nigdy wymuszone.",
    fields: {
      kind: {
        label: "Narzędzie",
        description: "image lub video.",
        image: "Obraz",
        video: "Wideo",
      },
      model: {
        label: "Model",
        description:
          "ID modelu z katalogu obrazów lub wideo, np. qwen-edit. Puste = zwykły wybór.",
      },
      aspectRatio: {
        label: "Proporcje",
        description:
          'Domyślne proporcje, np. 9:16. "auto" = bez proporcji, decyduje model (modele edycji zachowują kształt obrazu źródłowego).',
        auto: "Bez ustawienia (decyduje model)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (wideo)",
      },
      size: {
        label: "Rozmiar",
        description: "Tylko obraz. Dla modeli ze stałymi rozmiarami.",
        square: "Kwadrat 1024",
        landscape: "Poziomo 1792",
        portrait: "Pionowo 1792",
      },
      quality: {
        label: "Jakość",
        description: "Tylko obraz. Dla modeli z ustawieniem jakości.",
        standard: "Standard",
        hd: "HD",
      },
      duration: {
        label: "Długość w sekundach",
        description: "Tylko wideo, np. 5 lub 10.",
      },
      resolution: {
        label: "Rozdzielczość",
        description: "Tylko wideo, np. 720p lub 1080p.",
      },
    },
    submit: "Zapisz domyślne",
    success: {
      title: "Zapisano",
      description: "Studio startuje teraz z tymi ustawieniami.",
    },
    errors: {
      wrongKind: "{{field}} nie dotyczy ustawień typu {{kind}}.",
      unknownModel: "{{model}} to nie jest model typu {{kind}}.",
      ratio: "Proporcje {{ratio}} nie są dostępne dla obrazów.",
    },
  },

  widget: {
    empty: "Brak zapisanych ustawień. Studio startuje ze zwykłym wyborem.",
    notSet: "Brak",
    usual: "Zwykły wybór",
    secondsValue: "{{seconds}} s",
    openStudio: "Otwórz Studio: {{kind}}",
    loading: "Wczytywanie…",
  },

  errors: {
    validation: {
      title: "Nieprawidłowe ustawienia",
      description: "Sprawdź narzędzie, model i format, potem spróbuj ponownie.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby zapisać ustawienia Studio.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Możesz zmieniać tylko własne ustawienia.",
    },
    notFound: {
      title: "Nic nie zapisano",
      description: "Nie ma jeszcze zapisanych ustawień Studio.",
    },
    server: {
      title: "Nie udało się zapisać",
      description: "Nie udało się zapisać ustawień. Spróbuj ponownie.",
    },
    network: {
      title: "Brak połączenia",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unknown: {
      title: "Coś poszło nie tak",
      description: "Spróbuj ponownie.",
    },
    conflict: {
      title: "Zmienione gdzie indziej",
      description:
        "Ustawienia zmieniono w innej karcie. Odśwież i spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
  },
};
