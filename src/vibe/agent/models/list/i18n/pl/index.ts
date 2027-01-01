import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    models: "Modele",
  },
  endpointCategories: {
    ai: "AI",
  },
  enums: {
    modelType: {
      text: "Tekst",
      image: "Obraz",
      video: "Wideo",
      audio: "Audio",
    },
    content: {
      mainstream: "Główny nurt",
      open: "Otwarty",
      uncensored: "Bez cenzury",
    },
    intelligence: {
      quick: "Szybki",
      smart: "Inteligentny",
      brilliant: "Genialny",
    },
  },
  get: {
    title: "Katalog modeli",
    titleShort: "Katalog modeli",
    description:
      "Przeglądaj wszystkie modele AI. Filtruj według typu (text/image/video/audio), poziomu treści, inteligencji. Dla modeli wideo: supportedDurations = obsługiwane długości klipu w sekundach, supportedAspectRatios = obsługiwane proporcje, supportedFrameImages = akceptowane ramki (first_frame = obraz-do-wideo, last_frame = animacja do obrazu końcowego), allowedPassthroughParameters = dodatkowe opcje (np. negative_prompt, cfg_scale), generateAudio = model generuje audio w wideo. Przekaż id modelu jako parametr model w generate_video. Model AI dostaje listę podzieloną na strony: podpowiedź podaje, ile ich jest, a page pokazuje następne.",
    dynamicTitle: "{{count}} modeli",
    dynamicTitleNone: "Nie znaleziono modelu",
    searchWords: {
      imageEditing: "edycja edytować edytor retusz zmiana zdjęcie obrazów",
    },
    hints: {
      page: "Modele od {{from}} do {{to}} z {{count}}. Po kolejne ustaw page na {{next}} albo zawęź wyszukiwanie.",
      lastPage: "Modele od {{from}} do {{to}} z {{count}}. To ostatnia strona.",
      none: "Żaden model nie pasuje do „{{query}}” (sprawdzono: {{count}}). Wpisz jedno słowo, np. nazwę lub producenta, albo szukaj bez słów: typ Obraz z wejściem Obraz pokaże wszystkie modele do edycji obrazów.",
      noneInFilters:
        "Żaden model nie spełnia wszystkich tych filtrów naraz. Usuń jeden z nich.",
      closest:
        "Żaden model nie pasuje do wszystkich słów z „{{query}}”. Te pasują najlepiej.",
    },

    fields: {
      query: {
        label: "Szukaj",
        description:
          "Słowa z nazwy modelu, producenta lub tego, co potrafi, np. 'gemini', 'coding', 'uncensored', 'edycja obrazów', 'image-to-video'. Szukamy wszystkich słów i pokazujemy najlepsze trafienia. Zostaw puste, żeby listować tylko według typu i danych wejściowych.",
        placeholder: "np. GPT, Gemini, programowanie…",
      },
      modelType: {
        label: "Typ",
        description:
          "Filtruj według typu modelu: text, image, video lub audio. Pozostaw puste dla wszystkich typów.",
        placeholder: "Wszystkie typy",
      },
      inputType: {
        label: "Dane wejściowe",
        description:
          "Tylko modele, które przyjmują taki rodzaj danych. Typ Obraz razem z wejściem Obraz pokazuje modele, które potrafią edytować gotowy obraz.",
        placeholder: "Dowolne dane wejściowe",
      },
      contentLevel: {
        label: "Poziom treści",
        description:
          "Filtruj według polityki treści. Mainstream = standardowe filtry bezpieczeństwa. Open = mniej ograniczeń. Uncensored = zero cenzury ze strony platformy.",
        placeholder: "Wszystkie poziomy",
      },
      intelligence: {
        label: "Inteligencja",
        description:
          "Minimalny poziom inteligencji. Quick = szybki. Smart = zrównoważony. Brilliant = głębokie rozumowanie.",
        placeholder: "Wszystkie poziomy",
      },
      page: {
        label: "Strona",
        description:
          "Która strona listy ma wrócić, licząc od 1. Puste pole to pierwsza strona.",
      },
    },

    response: {
      models: "Modele",
      totalCount: "Łącznie",
      matchedCount: "Dopasowane",
      currentPage: "Strona",
      totalPages: "Stron",
      hint: "Wskazówka",
      model: {
        id: "ID modelu",
        name: "Nazwa",
        provider: "Dostawca",
        type: "Typ",
        engine: "Silnik głosu",
        description: "Opis",
        contextWindow: "Kontekst",
        parameterCount: "Parametry",
        intelligence: "Inteligencja",
        content: "Treść",
        price: "Cena (kredyty)",
        priceUnit: "Podstawa ceny",
        supportsTools: "Narzędzia",
        utilities: "Możliwości",
        inputs: "Wejścia",
        outputs: "Wyjścia",
        supportedDurations: "Czasy trwania (s)",
        supportedAspectRatios: "Proporcje obrazu",
        supportedResolutions: "Rozdzielczości",
        supportedFrameImages: "Typy klatek",
        generateAudio: "Generuje audio",
        supportedSizes: "Dokładne rozmiary",
        allowedPassthroughParameters: "Dodatkowe parametry",
      },
    },

    priceUnit: {
      characters: "za {{amount}} znaków ({{per1k}} kredytów za 1000 znaków)",
      audioSeconds: "za {{amount}} sekund nagrania",
      image: "za obraz",
      clip: "za klip",
      clipSeconds: "za klip {{seconds}}-sekundowy",
      request: "za zapytanie",
      message:
        "za odpowiedź, zwykła cena (długie czaty i narzędzia kosztują więcej)",
    },
    errors: {
      server: {
        title: "Błąd serwera",
        description: "Nie udało się pobrać listy modeli.",
      },
      network: {
        title: "Błąd sieci",
        description: "Połączenie sieciowe nieudane.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd.",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry filtra.",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Musisz być zalogowany.",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono modeli.",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt żądania.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany.",
      },
    },

    success: {
      title: "Modele załadowane",
      description: "Lista modeli AI pobrana pomyślnie.",
    },

    browser: {
      subtitle:
        "Wszystkie modele na platformie z ceną, oknem kontekstu i poziomem treści.",
      adminSubtitle:
        "Aktualne modele z ceną. Głosy jednego silnika mają wspólną kartę, starsze wersje znajdziesz w zatwierdzonych modelach.",
      voices: "Głosy: {{count}}",
      emptyTitle: "Żaden model nie pasuje do tych filtrów",
      emptyHint:
        "Wybierz inny typ lub poziom treści albo wyczyść wyszukiwanie.",
      clearFilters: "Wyczyść filtry",
      toolCalls: "Wywołania narzędzi",
      context: "{{size}} kontekstu",
      supportsTools: "✓ narzędzia",
      noModels: "Żadne modele nie pasują do filtrów.",
      allLabel: "Wszystkie",
      free: "Darmowy",
      credits: "~{{cost}} kr.",
      ctx: "kontekst",
    },
  },
};
