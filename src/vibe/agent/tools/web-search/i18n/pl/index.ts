import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informacja",
  enums: {
    provider: {
      AUTO: "Automatycznie (zalecane)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Wyszukaj w sieci",
    titleShort: "Szukaj w sieci",
    dynamicTitle: "Szukaj: {{query}}",
    description:
      "Przeszukuje internet w poszukiwaniu aktualnych informacji, wiadomości, faktów lub wydarzeń. Wskazówki o wyszukiwarkach są przy parametrze provider; bez wyboru działa Auto, które przełącza się na kolejną wyszukiwarkę przy awarii. Przy kontrowersyjnych lub politycznie naładowanych pytaniach ustaw diverse na true, by połączyć dwa niezależne indeksy (Brave i Mojeek).",
    form: {
      title: "Wyszukiwanie w sieci",
      description: "Szukaj w sieci za pomocą preferowanego dostawcy",
    },
    submitButton: {
      label: "Szukaj",
      loadingText: "Wyszukiwanie...",
    },
    backButton: {
      label: "Wstecz",
    },
    fields: {
      query: {
        title: "Zapytanie",
        description:
          "Jasne i konkretne zapytanie. Używaj słów kluczowych zamiast pytań.",
        placeholder: "Wpisz zapytanie...",
      },
      provider: {
        title: "Dostawca wyszukiwania",
        description:
          "Wyszukiwarka. Bez wyboru działa Auto, chyba że pytanie wymaga konkretnej. Brave: szeroki i świeży indeks, najlepszy do newsów, bieżących wydarzeń i głównego nurtu. Mojeek: w pełni niezależny brytyjski indeks, bez personalizacji, mniej spamu SEO, dobry do niszowych i niepopularnych źródeł. Yep: duży niezależny crawl Ahrefs, mocny w konkretnych stronach, produktach i długim ogonie. Kagi: jedna streszczona szybka odpowiedź. Wyszukiwarka zapisana w ustawieniach użytkownika zawsze ma pierwszeństwo przed Twoim wyborem.",
        options: {
          auto: "Automatycznie (zalecane)",
          brave: "Brave Search",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Różnorodne źródła",
        description:
          "Pyta równolegle dwa niezależne indeksy (Brave i Mojeek, Yep jako zapas), łączy wyniki i usuwa duplikaty. Do kontrowersyjnych lub politycznie naładowanych pytań. Kosztuje jedno wyszukiwanie na wyszukiwarkę.",
      },
      maxResults: {
        title: "Maks. wyniki",
        description: "Liczba wyników do zwrócenia (1-10). Nie dla Kagi.",
      },
      includeNews: {
        title: "Uwzględnij wiadomości",
        description:
          "Uwzględnij wyniki wiadomości dla bieżących wydarzeń. Tylko Brave.",
      },
      freshness: {
        title: "Świeżość",
        description: "Filtruj wyniki według aktualności. Nie dla Kagi.",
        options: {
          day: "Ostatni dzień",
          week: "Ostatni tydzień",
          month: "Ostatni miesiąc",
          year: "Ostatni rok",
        },
      },
    },
    response: {
      provider: {
        title: "Dostawca",
        description: "Który dostawca wyszukiwania został użyty",
      },
      output: {
        title: "Odpowiedź AI",
        description: "Podsumowanie wygenerowane przez AI (tylko Kagi)",
        merged: "Połączone wyniki z {{engines}}.",
        notWaitedFor:
          "{{engines}} jeszcze nie odpowiada, więc brakuje tu wyników z tego źródła.",
      },
      results: {
        title: "Wyniki",
        description: "Wyniki wyszukiwania w sieci",
        result: "Wynik",
        item: {
          title: "Wynik wyszukiwania",
          description: "Pojedynczy wynik wyszukiwania",
          url: "URL",
          snippet: "Fragment",
          age: "Wiek",
          source: "Źródło",
        },
      },
    },
    widget: {
      aiDefaultLabel: "Domyślne AI:",
      switchTo: "Przełącz na",
      separatorDot: "·",
      via: "przez {{provider}}",
      braveBanner: "Twoje AI szuka teraz przez inną wyszukiwarkę",
      kagiBanner: "Twoje AI szuka teraz przez inną wyszukiwarkę",
      useBrave: "Użyj Brave",
      mojeekBanner: "Twoje AI szuka teraz przez inną wyszukiwarkę",
      yepBanner: "Twoje AI szuka teraz przez inną wyszukiwarkę",
      useMojeek: "Użyj Mojeek",
      useYep: "Użyj Yep",
      useKagi: "Użyj Kagi",
    },
    errors: {
      queryEmpty: {
        title: "Zapytanie jest wymagane",
        description: "Podaj zapytanie wyszukiwania",
      },
      queryTooLong: {
        title: "Zapytanie jest zbyt długie (maks. {{maxLength}} znaków)",
        description: "Zapytanie może mieć maksymalnie 400 znaków",
      },
      noProvider: {
        title: "Brak dostępnego dostawcy",
        description:
          "Brak skonfigurowanych kluczy API. Skonfiguruj Brave Search lub Kagi w pliku .env.",
      },
      noProviderAdmin: {
        title:
          "Brak skonfigurowanego dostawcy. Dodaj BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY lub KAGI_API_KEY do pliku .env.",
        description:
          "Brave Search: https://api.search.brave.com/app/keys — Kagi: https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "Wyszukiwanie w sieci jest teraz niedostępne.",
        description:
          "Administrator nie skonfigurował jeszcze dostawcy wyszukiwania.",
      },
      providerUnavailable: {
        title: "Dostawca niedostępny",
        description:
          "Wybrany dostawca nie jest skonfigurowany. Wybierz innego lub użyj trybu auto.",
      },
      timeout: {
        title: "Upłynął limit czasu",
        description: "Wyszukiwanie trwało zbyt długo",
      },
      searchFailed: {
        title: "Wyszukiwanie nie powiodło się",
        description: "Wystąpił błąd podczas wyszukiwania",
      },
      validation: {
        title: "Nieprawidłowe wyszukiwanie",
        description: "Sprawdź parametry wyszukiwania i spróbuj ponownie",
      },
      internal: {
        title: "Coś poszło nie tak",
        description: "Nie udało się ukończyć wyszukiwania. Spróbuj ponownie",
      },
    },
    success: {
      title: "Wyszukiwanie zakończone",
      description: "Wyszukiwanie w sieci zakończyło się pomyślnie",
    },
  },
  tags: {
    search: "Wyszukiwanie",
    web: "Sieć",
    internet: "Internet",
  },
};
