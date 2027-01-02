// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pl";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obraz",
    generation: "Generowanie",
    ai: "AI",
  },
  post: {
    refusalRetry: {
      action: "Spróbuj z modelem bez cenzury",
      running: "{{model}} generuje obraz...",
      usedModel: "Użyty model: {{model}}",
      cancel: "Anuluj",
    },
    title: "Generuj obraz",
    titleShort: "Generuj obraz",
    dynamicTitle: "Obraz: {{prompt}}",
    description:
      "Wygeneruj nowy obraz z opisu, edytuj jeden dostarczony obraz przy użyciu zgodnego modelu albo wykadruj przesłany obraz za pomocą crop_image.",
    form: {
      title: "Generowanie obrazu",
      description: "Wpisz opis, aby wygenerować obraz",
    },
    prompt: {
      label: "Opis",
      description: "Opisz obraz, który chcesz wygenerować",
      placeholder: "Zachód słońca nad górskim jeziorem, fotorealistyczny...",
    },
    model: {
      label: "Model",
      description:
        "Model generowania obrazów. Pozostaw puste, by użyć domyślnego modelu użytkownika.",
    },
    approxCost: "~kredyty",
    size: {
      label: "Rozmiar",
      description: "Wybierz wymiary wyjściowego obrazu",
      square1024: "Kwadrat (1024×1024)",
      landscape1792: "Poziomy (1792×1024)",
      portrait1792: "Pionowy (1024×1792)",
    },
    quality: {
      label: "Jakość",
      description: "Wybierz jakość wyjściowego obrazu",
      standard: "Standardowa",
      hd: "HD",
    },
    aspectRatio: {
      label: "Proporcje obrazu",
      description:
        'Proporcje obrazu: 16:9 lub 21:9 poziomo, 9:16 pionowo, 4:3, 3:4, 3:2, 2:3, 1:1. Zostaw puste, aby użyć zapisanego domyślnego ustawienia Studio; "auto" nie wysyła proporcji i decyduje model. Każdy model dostaje najbliższe proporcje, jakie obsługuje; wynik podaje prawdziwą szerokość, wysokość i proporcje. Qwen Edit przy edycji obrazu referencyjnego zawsze zachowuje jego proporcje i pomija to pole, więc zostaw je wtedy puste.',
    },
    inputMediaUrl: {
      label: "URL obrazu referencyjnego",
      description:
        "Opcjonalny bezpośredni adres URL pliku obrazu (PNG, JPEG, WebP lub GIF), ścieżka załącznika z czatu albo ścieżka przesłanego pliku w Cortex do edycji lub zmiany stylu istniejącego obrazu. Podaj bezpośredni plik obrazu, a nie link do strony internetowej. Skopiuj pełny adres URL lub pełną ścieżkę dosłownie: sama nazwa pliku nie jest linkiem. Zostaw puste przy generowaniu z samego tekstu i nigdy nie wymyślaj przykładowego adresu URL. Działa tylko z modelami obsługującymi obraz wejściowy.",
      placeholder: "https://przyklad.pl/obraz.jpg",
    },
    download: "Pobierz",
    slowProvider:
      "{{vendor}} działa teraz wolniej niż zwykle. Twój obraz wciąż czeka tam w kolejce i pojawi się tutaj, gdy tylko będzie gotowy.",
    dimensionSeparator: "×",
    backButton: {
      label: "Wstecz",
    },
    format: {
      label: "Format",
      square: "Kwadrat",
      landscape: "Poziomo",
      portrait: "Pionowo",
      wide: "Szeroki",
    },
    moreOptions: "Więcej opcji",
    availableBalance: "Saldo: {{count}} kredytów",
    enterPromptReason: "Wpisz opis, aby wygenerować obraz.",
    submitButton: {
      text: "Generuj obraz",
      label: "Generuj obraz",
      withCost: "Generuj obraz · {{cost}}",
      loadingText: "Generowanie...",
    },
    response: {
      imageUrl: "URL wygenerowanego obrazu",
      creditCost: "Użyte kredyty",
      jobId: "ID zadania asynchronicznego",
      width: "Szerokość (px)",
      height: "Wysokość (px)",
      outputAspectRatio: "Proporcje",
      slowProvider: "Wolny dostawca",
    },
    errors: {
      unknownModelId:
        "Identyfikator modelu obrazu jest nieznany. Wywołaj models z modelType=image i skopiuj dokładną wartość pola id wybranego modelu do model. Do edycji obrazu dodaj inputType=image, a zobaczysz tylko modele, które przyjmują obraz. Jeśli nie wybrano zgodnego modelu, poproś użytkownika o wybór przed ponowną próbą.",
      closestModelIds: "Podobne identyfikatory: {{ids}}.",
      promptTooLong:
        "{{model}} przyjmuje prompty do {{limit}} znaków. Twój ma {{length}}. Skróć go albo wybierz model z wyższym limitem.",
      venicePromptTooLong:
        "Skróć opis obrazu dla Venice do {{limit}} znaków. Obecnie ma {{length}}.",
      referenceAspectRatio:
        "Obraz referencyjny to pasek {{shape}} ({{width}}×{{height}} px). {{model}} przyjmuje tylko proporcje od {{min}} do {{max}}. Przytnij go albo wybierz mniej skrajny obraz.",
      referenceTooSmall:
        "Obraz referencyjny ma tylko {{width}}×{{height}} px. {{model}} potrzebuje co najmniej {{minSide}} px na bok. Użyj większego obrazu.",
      referenceTooFewPixels:
        "Obraz referencyjny ma tylko {{width}}×{{height}} px. {{model}} potrzebuje łącznie co najmniej {{minPixels}} pikseli. Użyj większego obrazu.",
      referenceTooLarge:
        "Obraz referencyjny ma {{width}}×{{height}} px, czyli więcej niż {{maxMegapixels}} megapikseli, które przyjmuje {{model}}. Zmniejsz go albo użyj mniejszego obrazu.",
      providerRejectedInput:
        "Dostawca obrazów odrzucił jedno z danych wejściowych tego żądania jako nieprawidłowe (HTTP {{status}}). Nic nie zostało pobrane. Użyj innego obrazu referencyjnego albo innego modelu.",
      referenceNotImage:
        "Link z {{host}} otwiera stronę, a nie plik obrazu. Użyj bezpośredniego linku do obrazu (prawy klik na obraz, kopiuj adres obrazu) albo wgraj plik.",
      referenceUnreachable:
        "Link do obrazu z {{host}} się nie ładuje (HTTP {{status}}). Sprawdź link albo wgraj obraz. Nie pobraliśmy żadnej opłaty.",
      referenceUnavailable:
        "Obraz referencyjny jest niedostępny. Został usunięty albo należy do czatu, do którego nie masz dostępu. Użyj obrazu z tego czatu albo wgraj go ponownie.",
      referenceFileTooLarge:
        "Obraz referencyjny ma {{sizeMb}} MB. {{model}}, dostawca tego modelu, przyjmuje pliki referencyjne do {{maxMb}} MB. Nic nie zostało pobrane. Zapisz go jako JPEG albo użyj mniejszego obrazu.",
      referenceUnreadable:
        "{{model}} nie odczyta tego obrazu referencyjnego. Nie pobraliśmy żadnej opłaty. Zapisz go jako PNG albo JPEG i wgraj ponownie albo wybierz inny model.",
      validation_failed: {
        title: "Błąd walidacji",
        description: "Sprawdź swój opis i ustawienia",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z usługą generowania obrazów",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się, aby generować obrazy",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do korzystania z tej funkcji",
      },
      not_found: {
        title: "Nie znaleziono",
        description: "Wybrany model nie został znaleziony",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Wystąpił nieoczekiwany błąd podczas generowania obrazu",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Zapisz zmiany przed generowaniem",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt podczas generowania obrazu",
      },
      notAnImageModel:
        "Wybrany model nie obsługuje generowania obrazów. Wybierz model obrazu.",
      notConfigured:
        "{{label}} nie jest skonfigurowany. Dodaj {{envKey}} do pliku .env. Pobierz klucz pod adresem {{url}}",
      providerUnavailable:
        "{{label}} jest teraz niedostępny. Wybierz inny model na {{url}}",
      insufficientCredits:
        "Niewystarczające kredyty. Saldo: {{balance}}, wymagane: {{minimum}}",
      balanceCheckFailed: "Nie udało się sprawdzić salda kredytów",
      unsupportedSize:
        "Model {{model}} nie obsługuje rozmiaru {{size}}. Obsługiwane rozmiary: {{supported}}",
      unsupportedQuality:
        "Model {{model}} nie obsługuje jakości {{quality}}. Obsługiwane jakości: {{supported}}",
      unsupportedAspectRatio:
        "Model {{model}} nie obsługuje proporcji {{aspectRatio}}. Obsługiwane proporcje: {{supported}}",
      modelNoReferenceImage:
        "{{model}} nie przyjmuje obrazów referencyjnych. Wybierz model, którego chcesz użyć ze swoim obrazem: {{models}}.",
      noImageReferenceModel:
        "{{model}} nie przyjmuje obrazów referencyjnych. Żaden dostępny tutaj model nie może ich użyć.",
      referenceEditPrice: "{{credits}} kred. przy ustawieniach domyślnych",
      referenceEditEstimate:
        "około {{credits}} kred., zależnie od liczby użytych tokenów",
      generationFailed: "Generowanie obrazu nie powiodło się",
      generationFailedWithReason:
        "Generowanie obrazu nie powiodło się: {{error}}",
      contentRejected:
        "Filtr treści dostawcy obrazów odrzucił ten prompt: {{error}}. Ten model odrzuci ten sam prompt ponownie, więc nie wysyłaj go bez zmian. Powodem może być też dołączony plik referencyjny, a wtedy sama zmiana promptu nie pomoże. Modele z luźniejszymi zasadami treści: {{models}}. Zaproponuj jeden z nich albo przeredaguj prompt. Nie pobrano kredytów.",
      contentRejectedNoAlternative:
        "Filtr treści dostawcy obrazów odrzucił ten prompt: {{error}}. Ten model odrzuci ten sam prompt ponownie, więc nie wysyłaj go bez zmian. Powodem może być też dołączony plik referencyjny, a wtedy sama zmiana promptu nie pomoże. Przeredaguj prompt raz. Po drugiej odmowie zmień plik referencyjny albo model, zamiast próbować dalej. Nie pobrano kredytów.",
      providerPromptRejected:
        "Dostawca obrazów odrzucił ten opis. Zmień go lub wybierz inny model. Nie pobraliśmy kredytów.",
      modelRefusedWithAlternatives:
        "Model {{model}} odrzucił tę prośbę ze względu na swoją politykę treści. Nie pobraliśmy kredytów. Modele bez cenzury, które to obsłużą: {{models}}.",
      modelRefused:
        "Model {{model}} odrzucił tę prośbę ze względu na swoją politykę treści. Zmień opis lub wybierz inny model. Nie pobraliśmy kredytów.",
      providerUsagePolicyRestricted:
        "Dostawca obrazów ograniczył dostęp do tego modelu zgodnie ze swoimi zasadami użytkowania. Nie pobrano żadnych kredytów.",
      providerRequestBlocked:
        "Dostawca obrazów blokuje żądania z Twojego konta do {{until}}. Blokadę nałożył dostawca, nie my. Do tego czasu wybierz inny model obrazów. Nie pobraliśmy kredytów.",
      providerAccountUnavailable:
        "Ten model jest teraz niedostępny z powodu problemu po naszej stronie. Wybierz inny model albo spróbuj później. Nie pobraliśmy żadnych kredytów.",
      providerOutage:
        "Dostawca obrazów ma teraz awarię lub jest przeciążony: {{error}}. To awaria, nie odmowa. Spróbuj ponownie za minutę albo wybierz inny model. Nie pobrano kredytów.",
      providerError: "Błąd dostawcy: {{error}}",
      noImageUrl: "Dostawca nie zwrócił URL obrazu",
      noImageGenerated:
        "Model nie zwrócił żadnego obrazu. Zwykle oznacza to, że prompt został odrzucony (na przykład broń, prawdziwe osoby lub chronione postacie) albo żądanie nie jest obsługiwane przez ten model. Przeformułuj prompt lub wybierz inny model graficzny. Uwaga: modele text-to-image, takie jak ten, nie korzystają z obrazów referencyjnych. Za tę próbę nie pobrano kredytów.",
      blankImage:
        "Model zwrócił całkowicie czarny obraz, więc go odrzuciliśmy. Nie pobraliśmy za to kredytów. Spróbuj ponownie albo wybierz inny model graficzny.",
      blankImageEdit:
        "{{model}} zwrócił całkowicie czarny obraz, więc go odrzuciliśmy. Nie pobraliśmy za to kredytów. Powtórzenie tej samej edycji może znowu dać czarny obraz. Te modele edytują obrazy u innego dostawcy: {{models}}. Wybierz jeden z nich albo zmień polecenie.",
      creditsFailed: "Nie udało się odjąć kredytów za generowanie obrazu",
      apiKeyNotConfigured: "Klucz API nie jest skonfigurowany",
      externalServiceError: "Błąd zewnętrznej usługi: {{message}}",
      requestAborted: "Żądanie zostało przerwane",
      requestTimedOut: "Przekroczono czas oczekiwania na generowanie obrazu",
      requestFailed: "Żądanie nie powiodło się: {{message}}",
      pollFailed: "Odpytywanie nie powiodło się ze statusem {{status}}",
      nonJsonResponse:
        "Dostawca zwrócił odpowiedź spoza formatu JSON (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "Obraz wygenerowany",
      description: "Twój obraz został pomyślnie wygenerowany",
    },
  },
  models: modelTranslations,
};
