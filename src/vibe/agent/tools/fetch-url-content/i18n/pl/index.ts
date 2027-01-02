import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  category: "Informacja",
  get: {
    title: "Pobierz Zawartość URL",
    titleShort: "Pobierz URL",
    description:
      "Przeczytaj stronę jako zwykły tekst albo zapisz plik z sieci w swoich dokumentach.",
    aiDescription:
      "Odczytaj treść w formacie Markdown lub pobierz oryginalny plik metodą GET ze znanego adresu HTTP lub HTTPS (nie obsługuje pól method, headers ani body). Aby znaleźć stronę, użyj najpierw web-search, a potem podaj znaleziony adres URL. Opcjonalny filtr działa w obrębie wybranej strony. Po zalogowaniu możesz zamiast tego pobrać plik z danymi (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, do 50 MB). Podaj saveTo ze ścieżką Cortexu, np. /documents/data/ (zachowuje nazwę pliku) lub /documents/data/shops.csv: surowy plik zostanie zapisany bez zmian. Linki do pobrania: zawsze podawaj każdy jako link markdown [nazwa pliku](url), nigdy w backtickach ani w bloku kodu. Link działa w przeglądarce zalogowanego użytkownika (logowanie cookie), po kliknięciu lub w nowej karcie; nie jest przeznaczony dla narzędzi fetch ani innych sesji.",
    form: {
      title: "Parametry Pobierania URL",
      description:
        "Skonfiguruj adres URL, z którego ma zostać pobrana zawartość",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "Pełny adres URL zaczynający się od http:// lub https://. Link do pliku z tego czatu zaczyna się od /api/: skopiuj go dokładnie tak i nie dopisuj domeny. Adresy prywatne i lokalne (np. localhost albo IP w sieci LAN) są niedostępne. Aby wykonać czynność w tej aplikacji, znajdź odpowiednie narzędzie za pomocą tool-help.",
        placeholder: "https://przyklad.pl",
      },
      query: {
        title: "Filtr treści strony (opcjonalny)",
        description:
          "Filtr regex stosowany po pobraniu url (wymaga url; do wyszukiwania w sieci bez adresu URL użyj web-search). Zwracane są tylko akapity pasujące do wzorca, posortowane według liczby dopasowań, do limitu znaków. Pominięcie zwraca pełną stronę (obciętą środkowo przy dużych stronach). Składnia: regex JS - 'uwierzytelnianie', '(login|rejestracja)', 'class\\s+\\w+'. Nieprawidłowy regex wraca do dopasowania dosłownego.",
        placeholder: "uwierzytelnianie",
      },
      saveTo: {
        title: "Zapisz jako plik (opcjonalnie)",
        description:
          "Ścieżka Cortexu, pod którą zapisać surowy plik zamiast czytać go jako tekst, np. /documents/data/ lub /documents/data/shops.csv. Do 50 MB. Zapisywanie plików wymaga zalogowania. Aby przeczytać stronę bez logowania, pomiń saveTo.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "Zapisano {{path}} ({{size}} bajtów, {{mimeType}}).",
      savedToChat: "Zapisano plik ({{size}} bajtów, {{mimeType}}): {{url}}.",
      processHint: "Przetwórz go przez {{processor}}.",
      processUrlHint: "Przekaż ten URL do {{processor}} w files.",
    },
    response: {
      message: {
        title: "Wiadomość",
        description: "Status operacji pobierania",
      },
      content: {
        title: "Zawartość",
        description: "Wyodrębniona zawartość w formacie markdown",
      },
      truncated: {
        title: "Skrócono",
        description: "Czy zawartość została skrócona ze względu na rozmiar",
      },
      truncatedNote: {
        title: "Informacja o skróceniu",
        description: "Szczegóły skrócenia i jak uzyskać więcej treści",
      },
      url: {
        title: "Zobacz oryginał",
        description: "Pobrany adres URL",
      },
      statusCode: {
        title: "Kod Statusu",
        description: "Kod statusu HTTP odpowiedzi",
      },
      timeElapsed: {
        title: "Czas Wykonania (ms)",
        description: "Czas potrzebny na pobranie zawartości w milisekundach",
      },
      savedPath: {
        title: "Zapisano w",
        description: "Ścieżka Cortexu zapisanego pliku",
      },
      downloadUrl: {
        title: "Pobierz plik",
        description: "Link do zapisanego pliku",
      },
      savedBytes: {
        title: "Rozmiar (bajty)",
        description: "Rozmiar zapisanego pliku",
      },
      savedMimeType: {
        title: "Typ pliku",
        description: "Typ zawartości zapisanego pliku",
      },
    },
    errors: {
      mediaTooLarge:
        "Ten adres to plik ({{mimeType}}) o rozmiarze {{size}} MB, a nie strona. Plików powyżej {{limit}} MB nie da się tu otworzyć. Weź krótszy fragment albo mniejszą wersję.",
      saveTo: {
        needsAccount:
          "Zapisywanie plików wymaga darmowego konta. Załóż je i zapytaj jeszcze raz.",
        notWritable:
          "Zapisuj pliki w /documents/, na przykład /documents/data/ lub /documents/data/shops.csv.",
        tooLargeMedia:
          "Plik jest większy niż {{limit}} MB, a tyle da się tu najwyżej zapisać. Audio i wideo do {{mediaLimit}} MB nie trzeba zapisywać: podaj ten link bezpośrednio do {{tools}}.",
        tooLarge:
          "Plik ma więcej niż {{limit}} MB, a większych nie da się tu zapisać. Ten sam adres znów się nie uda: użyj mniejszego wycinka albo linku do przefiltrowanych danych lub pobierz plik samodzielnie z jego adresu.",
        notPublic: "Pobierać można tylko z publicznych adresów http(s).",
        robots:
          "Plik robots.txt tej witryny blokuje automatyczne pobieranie tego pliku. Wybierz publiczne źródło, które zezwala na automatyczny dostęp, albo załącz kopię, którą możesz udostępnić.",
        httpStatus:
          "Strona zwróciła HTTP {{status}} dla tego pliku. Sprawdź link albo użyj innego źródła.",
        empty:
          "Witryna zwróciła pusty plik. Sprawdź link do pobrania lub skorzystaj z innego źródła.",
        failed:
          "Nie udało się pobrać pliku. Sprawdź link albo spróbuj później.",
        storeFailed:
          "Plik został pobrany, ale nie udało się go zapisać. Spróbuj ponownie.",
      },
      ownApiUrl:
        "Ten adres URL prowadzi do punktu końcowego API tej aplikacji. Użyj {{tool}}, aby znaleźć narzędzie do wykonania danej czynności i wywołać je z podanymi parametrami.",
      ownInstanceUrl:
        "Ta strona należy do aplikacji i pokazuje dane konta, więc nie da się jej pobrać jak zwykłej strony. Znajdź odpowiednie narzędzie przez {{tool}} (cortex-read dla plików). Publiczne strony aplikacji, takie jak pomoc, dokumentacja, cennik i blog, można pobrać po adresie URL bez parametrów.",
      privateCortexFile:
        "Ten link prowadzi do prywatnego pliku w Cortex. Aby go odczytać, użyj {{tool}} ze ścieżką {{path}}.",
      privateStorageFile:
        "Pod tym linkiem nie ma żadnego Twojego pliku, więc nie da się go pobrać. Nie składaj i nie zgaduj linków: skopiuj go dokładnie z tego czatu albo z wyniku narzędzia. Dla dokumentu z Cortex podaj jego ścieżkę w {{reader}}.",
      privateStorageFileNoTools:
        "Pod tym linkiem nie ma żadnego Twojego pliku, więc nie da się go pobrać. Nie składaj i nie zgaduj linków. Pracuj na tym, co użytkownik udostępnił w tym czacie.",
      ownStorageFileUnreadable:
        "Plik jest w Twoim magazynie, ale teraz nie dało się go odczytać. Spróbuj ponownie za chwilę.",
      privateThread:
        "Ten link otwiera czat. Podaj identyfikator czatu w {{tool}}, aby przeczytać wiadomości, do których ma dostęp Twoje konto.",
      validation: {
        title: "Błąd Walidacji",
        description: "Adres URL jest nieprawidłowy lub brakujący",
      },
      internal: {
        title: "Błąd Pobierania",
        description: "Wystąpił błąd podczas pobierania adresu URL",
        detail: "Błąd pobierania: {{message}}",
      },
      hostedRestricted:
        "W usłudze online można pobierać tylko publiczne strony. Jeśli masz uprawnienia, otwórz tę stronę w przeglądarce [własnej instancji]({{url}}).",
      hostedBrowserHint:
        "Spróbuj otworzyć tę stronę w przeglądarce [własnej instancji]({{url}}).",
      robotsDisallowed:
        "Plik robots.txt tej witryny blokuje automatyczne pobieranie tego adresu URL. Wybierz publiczne źródło, które zezwala na automatyczny dostęp, albo załącz kopię, którą możesz udostępnić.",
      robotsUnavailable:
        "Nie udało się odczytać pliku robots.txt tej witryny, więc nie wysłano żądania pobrania strony. Spróbuj ponownie później lub wybierz inne publiczne źródło.",
      robotsConnectionReset:
        "Witryna zerwała połączenie, zanim udało się odczytać jej plik robots.txt, więc strony nie pobrano. Tak serwisy odprawiają automaty i ponowna próba raczej nic nie da. Skorzystaj z innego publicznego źródła.",
      directFileOverReadCap:
        "Pod tym adresem jest plik większy niż {{limit}} MB, za duży, by czytać go jak stronę. Kolejna próba odczytu skończy się tak samo: pobierz go przez saveTo ze ścieżką w Cortex (do {{saveLimit}} MB).",
      directUnsupportedContent:
        "Ten URL zwraca plik, którego czytnik stron nie może przetworzyć. Aby go pobrać, podaj ścieżkę Cortexu w saveTo.",
      scraperUnavailable:
        "Nie udało się pobrać strony. Spróbuj później lub skorzystaj z innego źródła.",
      target: {
        emptyBody:
          "Ten adres URL zwrócił pustą odpowiedź. Użyj linku prowadzącego bezpośrednio do strony, którą chcesz przeczytać.",
        noContent:
          "Pod tym adresem nie ma treści do odczytania (HTTP 204). Użyj bezpośredniego linku do strony, którą chcesz przeczytać.",
        httpStatus:
          "Witryna zwróciła kod HTTP {{status}}. Spróbuj ponownie później lub wybierz inne źródło.",
        network: {
          timeout:
            "Witryna nie odpowiedziała na czas. Spróbuj ponownie później lub wybierz inne źródło.",
          dns: "Pod tym adresem nie znaleziono żadnej witryny. Nie zgaduj innego: wyszukaj witrynę albo sprawdź pisownię linku.",
          tls: "Nie udało się połączyć bezpiecznie z witryną. Sprawdź link lub wybierz inne źródło.",
          reset:
            "Połączenie z witryną zostało przerwane. Spróbuj ponownie później lub wybierz inne źródło.",
        },
        badRequest:
          "Witryna odrzuciła żądanie (HTTP 400). Sprawdź link i jego parametry.",
        browserVerification:
          "Witryna blokuje automatyczne czytniki weryfikacją, więc tej strony nie da się odczytać. Ponowienie żądania nic nie zmieni. Użyj zamiast tego wyniku wyszukiwania lub innego publicznego źródła.",
        authenticationRequired:
          "Witryna wymaga zalogowania (HTTP 401). Ponowienie żądania nic nie zmieni. Użyj zamiast tego publicznego linku, wyniku wyszukiwania lub innego źródła.",
        accessDenied:
          "Witryna odmówiła dostępu (HTTP 403). Ponowienie żądania nic nie zmieni. Użyj zamiast tego wyniku wyszukiwania lub innego publicznego źródła.",
        notFound:
          "Pod tym adresem nie ma strony (HTTP 404). Nie zgaduj innego adresu: wyszukaj stronę albo użyj linku z wyników wyszukiwania.",
        methodNotAllowed:
          "Witryna odrzuciła żądanie GET (HTTP 405). Użyj linku, który otwiera treść bezpośrednio w przeglądarce.",
      },
      notConfigured: {
        title:
          "Brak klucza API {{label}}. Dodaj {{envKey}}=<twój-klucz> do pliku .env. Klucz pobierzesz na {{url}}",
        description: "Skonfiguruj {{label}}, aby pobierać strony",
      },
      timeout: {
        title: "Przekroczono czas",
        description: "Pobieranie URL przekroczyło limit czasu",
        detail:
          "Pobieranie {{url}} przekroczyło limit czasu. Strona może być zbyt wolna lub niedostępna.",
      },
    },
    success: {
      title: "Pobieranie Zakończone Sukcesem",
      description: "Zawartość URL została pomyślnie pobrana",
      detail: "Pobrano {{url}}",
      mediaFile:
        "Ten adres to plik ({{mimeType}}), a nie strona. Przekaż go do {{tool}}, aby zobaczyć lub usłyszeć zawartość.",
    },
  },
  tags: {
    scraping: "Scraping",
    web: "Internet",
    content: "Zawartość",
  },
  cleanup: {
    post: {
      title: "Czyszczenie Cache URL",
      titleShort: "Wyczyść cache",
      description: "Usuń stare pliki cache URL starsze niż 7 dni",
      container: {
        title: "Wyniki czyszczenia",
        description: "Podsumowanie usuniętych plików cache",
      },
      response: {
        deletedCount: "Usunięte pliki",
        totalScanned: "Łącznie przeskanowano",
        retentionDays: "Dni przechowywania",
      },
      success: {
        title: "Cache wyczyszczony",
        description: "Stare pliki cache URL zostały usunięte",
      },
    },
    errors: {
      server: {
        title: "Błąd czyszczenia",
        description: "Wystąpił błąd podczas czyszczenia cache URL",
      },
    },
    name: "Czyszczenie pamięci podręcznej adresów URL",
    description:
      "Co tydzień usuwa nieaktualne pliki z pamięci podręcznej adresów URL.",
  },
};
