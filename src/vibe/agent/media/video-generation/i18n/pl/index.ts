import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    generation: "Generowanie",
    ai: "AI",
  },
  post: {
    capabilities: {
      textOnly: "Tylko tekst",
      startFrame: "Obraz startowy",
      startEndFrame: "Obraz startowy i końcowy",
      startFrameRequired: "Wymaga obrazu startowego",
      guideImages: "Obrazy pomocnicze",
      sourceVideo: "Edytuje wideo",
      audio: "Ścieżka dźwiękowa",
      maxSeconds: "Do {{seconds}} s",
      uncensored: "Bez cenzury",
      open: "Lekka moderacja",
      mainstream: "Moderowany",
      removeFrames: "Usuń obrazy",
      textOnlyWithImage:
        "{{model}} przyjmuje tylko tekst. Usuń obraz albo wybierz model z obrazem startowym.",
      noEndFrameWithImage:
        "{{model}} nie przyjmuje obrazu końcowego. Usuń go albo wybierz model z obrazem startowym i końcowym.",
    },
    title: "Generuj wideo",
    titleShort: "Generuj wideo",
    dynamicTitle: "Wideo: {{prompt}}",
    description:
      "Użyj dokładnego id zwróconego przez models (modelType=video). Pomiń model, aby użyć zapisanego modelu domyślnego. Wygeneruj wideo z opisu tekstowego przy użyciu AI. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    form: {
      title: "Generowanie wideo",
      description: "Wpisz opis, aby wygenerować wideo",
    },
    prompt: {
      label: "Opis",
      description: "Opisz wideo, które chcesz wygenerować",
      placeholder:
        "Kinematograficzne ujęcie górskiego jeziora o zachodzie słońca...",
    },
    model: {
      label: "Model",
      description:
        "Model generowania wideo. Pozostaw puste, by użyć domyślnego modelu użytkownika.",
    },
    duration: {
      label: "Czas trwania",
      description: "Długość wygenerowanego klipu wideo",
      short: "Krótki (~5 sek.)",
      medium: "Średni (~10 sek.)",
      long: "Długi (~15 sek.)",
    },
    aspectRatio: {
      label: "Proporcje obrazu",
      description:
        'Proporcje wyjściowego wideo. Zostaw puste dla zapisanego domyślnego ustawienia Studio; "auto" nie wysyła proporcji i decyduje model.',
    },
    resolution: {
      label: "Rozdzielczość",
      description: "Rozdzielczość wyjściowego wideo",
    },
    frameReferences: {
      label: "Referencje klatek",
      description:
        "Każda pozycja ma postać { url, role }. Podawaj bezpośrednie adresy URL plików multimedialnych, ścieżki załączników z czatu albo ścieżki przesłanych plików w Cortex, a nie linki do stron internetowych. Skopiuj pełny adres URL lub ścieżkę dokładnie znak po znaku: sama nazwa pliku nie jest linkiem. Użyj adresu obrazu i roli 'first' dla pierwszej klatki lub 'last' dla ostatniej. Sprawdź supportedFrameImages wybranego modelu w models (modelType=video). Obraz, plik audio lub film może służyć za materiał referencyjny z rolą 'reference' lub bez roli. W przypadku dźwięku lub filmu pole inputs modelu musi zawierać odpowiednio 'audio' lub 'video'.",
      placeholder: "https://przyklad.pl/pierwsza-klatka.jpg",
    },
    negativePrompt: {
      label: "Prompt negatywny",
      description: "Opisz, czego nie chcesz w filmie.",
      placeholder: "rozmazane, niska jakość, zniekształcone...",
    },

    download: "Pobierz",
    generatingNote: "Generowanie wideo może zająć 1–3 minuty",
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      text: "Generuj wideo",
      label: "Generuj wideo",
      loadingText: "Generowanie...",
    },
    response: {
      videoUrl: "URL wygenerowanego wideo",
      creditCost: "Użyte kredyty",
      durationSeconds: "Czas trwania w sekundach",
      jobId: "ID zadania asynchronicznego",
    },
    errors: {
      promptTooLong:
        "{{model}} przyjmuje prompty do {{limit}} znaków. Twój ma {{length}}. Skróć go albo wybierz model z wyższym limitem.",
      referenceNotImage:
        "Link z {{host}} otwiera stronę, a nie plik obrazu. Użyj bezpośredniego linku do obrazu (prawy klik na obraz, kopiuj adres obrazu) albo wgraj plik.",
      referenceUnreachable:
        "Link do obrazu z {{host}} się nie ładuje (HTTP {{status}}). Sprawdź link albo wgraj obraz. Nic nie pobraliśmy.",
      modelDiscontinued:
        "Dostawca wycofał {{model}} i ten model już nie generuje. Wybierz inny model wideo. Nic nie pobraliśmy.",
      referenceStagingFailed:
        "Dostawca wideo nie przyjął obrazu wejściowego. Spróbuj ponownie albo wybierz inny model wideo. Nic nie pobraliśmy.",
      referenceUnavailable:
        "Obraz wejściowy jest niedostępny. Został usunięty albo należy do czatu, do którego nie masz dostępu. Użyj obrazu z tego czatu albo wgraj go ponownie.",
      validation_failed: {
        title: "Błąd walidacji",
        description: "Sprawdź swój opis i ustawienia",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z usługą generowania wideo",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się, aby generować wideo",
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
        description: "Wystąpił nieoczekiwany błąd podczas generowania wideo",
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
        description: "Wystąpił konflikt podczas generowania wideo",
      },
      notAVideoModel:
        "Wybrany model nie obsługuje generowania wideo. Wybierz model wideo.",
      notConfigured:
        "{{label}} nie jest skonfigurowany. Dodaj {{envKey}} do pliku .env. Pobierz klucz pod adresem {{url}}",
      providerUnsupported: "{{label}} nie jest jeszcze obsługiwany",
      pickedModelUnavailable:
        "{{model}} nie może teraz tworzyć wideo, bo żaden dostawca go teraz nie obsługuje. Te modele to potrafią: {{models}}. Wybierz jeden i spróbuj ponownie.",
      modelUnavailable: "Ten model jest chwilowo niedostępny. Wybierz inny.",
      insufficientCredits:
        "Niewystarczające kredyty. Saldo: {{balance}}, wymagane: {{minimum}}",
      balanceCheckFailed: "Nie udało się sprawdzić salda kredytów",
      unsupportedDuration:
        "Model {{model}} nie obsługuje czasu trwania {{duration}}. Obsługiwane czasy: {{supported}}",
      unsupportedAspectRatio:
        "Model {{model}} nie obsługuje proporcji {{aspectRatio}}. Obsługiwane proporcje: {{supported}}",
      unsupportedResolution:
        "Model {{model}} nie obsługuje rozdzielczości {{resolution}}. Obsługiwane rozdzielczości: {{supported}}",
      generationFailed: "Generowanie wideo nie powiodło się: {{error}}",
      providerError: "Błąd dostawcy: {{error}}",
      noVideoUrl: "Dostawca nie zwrócił URL wideo",
      generationFailedUnknown:
        "Generowanie wideo nie powiodło się – dostawca nie podał powodu",
      providerErrorUnknown: "Dostawca zgłosił błąd bez żadnego komunikatu",
      nonJsonResponse:
        "Dostawca wideo zwrócił odpowiedź spoza JSON (HTTP {{status}}): {{body}}",
      providerHttpError: "Dostawca wideo zwrócił HTTP {{status}}: {{body}}",
      jobFailedStatus: "Zadanie wideo zakończyło się ze statusem: {{status}}",
      requestAborted: "Generowanie wideo zostało przerwane",
      requestTimedOut: "Przekroczono czas oczekiwania na generowanie wideo",
      providerPolicyRefused:
        "Dostawca wideo odrzucił prośbę ze względu na swoje zasady dotyczące treści. Nie pobrano kredytów.",
      providerPolicyRefusedTool:
        "Dostawca wideo odrzucił prośbę ze względu na swoje zasady dotyczące treści. Nie pobrano kredytów. Powiedz użytkownikowi, dlaczego film nie powstał. Przed kolejną próbą poczekaj, aż wskaże, co zmienić.",
      contentRejected:
        "Filtr treści dostawcy wideo odrzucił ten prompt: {{error}}. Ten model odrzuci ten sam prompt ponownie, więc nie wysyłaj go bez zmian. Modele z łagodniejszym filtrem: {{models}}. Zaproponuj jeden z nich albo przeredaguj prompt. Nie pobrano kredytów.",
      contentRejectedNoAlternative:
        "Filtr treści dostawcy wideo odrzucił ten prompt: {{error}}. Ten model odrzuci ten sam prompt ponownie, więc nie wysyłaj go bez zmian. Przeredaguj prompt. Nie pobrano kredytów.",
      providerAccountUnavailable:
        "Ten model jest teraz niedostępny z powodu problemu po naszej stronie. Wybierz inny model albo spróbuj później. Nie pobraliśmy żadnych kredytów.",
      providerOutage:
        "Dostawca wideo ma teraz awarię lub jest przeciążony: {{error}}. To awaria, nie odmowa. Spróbuj ponownie za minutę albo wybierz inny model. Nie pobrano kredytów.",
      consentRequired:
        "Dostawca wideo wymaga zgody na użycie prawdziwej twarzy z obrazu: {{error}}. Użyj obrazu bez twarzy prawdziwej osoby albo wybierz inny model wideo. Nie pobrano kredytów.",
      storageFailed:
        "Wideo powstało, ale nie udało się go zapisać. Nie pobrano kredytów. Spróbuj ponownie.",
      creditsFailed: "Nie udało się odjąć kredytów za generowanie wideo",
      referenceImagesUnsupported:
        "{{model}} przyjmuje jeden obraz i zaczyna od niego film. Wyślij jeden obraz albo wybierz model wideo, który obsłuży kilka. Nic nie pobraliśmy.",
      audioReferenceUnsupported:
        "{{model}} nie przyjmuje plików audio jako materiału referencyjnego. Sprawdź inputs w models (modelType=video) i wybierz model z obsługą 'audio' lub usuń plik audio. Nie pobraliśmy opłaty.",
      videoReferenceUnsupported:
        "{{model}} nie przyjmuje filmów jako materiału referencyjnego. Sprawdź inputs w models (modelType=video) i wybierz model z obsługą 'video' lub usuń film referencyjny. Nie pobraliśmy opłaty.",
      imageRequiredForModel:
        "{{model}} animuje obraz. Dodaj obraz startowy i wygeneruj ponownie.",
      inputMediaRequired:
        "Ten model wymaga URL obrazu wejściowego. Wklej link do obrazu, który chcesz animować.",
      imageInputUnsupported:
        "Model wideo {{model}} odrzucił obraz wejściowy. Wybierz model, który przyjmuje obraz startowy (parametr model w generate_video pokazuje, co przyjmuje każdy model), albo pomiń obraz.",
      modelTextOnly:
        "{{model}} przyjmuje tylko tekst, bez obrazu startowego. Modele z obrazem startowym: {{models}}. Usuń obraz albo wybierz jeden z nich. Nic nie zostało pobrane.",
      modelNoEndFrame:
        "{{model}} przyjmuje obraz startowy, ale nie końcowy. Modele z obrazem startowym i końcowym: {{models}}. Usuń obraz końcowy albo wybierz jeden z nich. Nic nie zostało pobrane.",
    },
    success: {
      title: "Wideo wygenerowane",
      description: "Twoje wideo zostało pomyślnie wygenerowane",
    },
  },
};
