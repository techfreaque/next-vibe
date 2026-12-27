import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    music: "Muzyka",
    generation: "Generowanie",
    ai: "AI",
  },
  post: {
    title: "Generuj muzykę",
    titleShort: "Generuj muzykę",
    dynamicTitle: "Muzyka: {{prompt}}",
    description:
      "Wygeneruj muzykę z opisu tekstowego przy użyciu AI. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    form: {
      title: "Generowanie muzyki",
      description: "Wpisz opis, aby wygenerować muzykę",
    },
    prompt: {
      label: "Opis",
      description: "Opisz muzykę, którą chcesz wygenerować",
      placeholder: "Energetyczna muzyka elektroniczna z chwytliwą melodią...",
    },
    model: {
      label: "Model",
      description:
        "Model generowania muzyki. Pozostaw puste, by użyć domyślnego modelu użytkownika.",
    },
    duration: {
      label: "Czas trwania",
      description: "Długość wygenerowanego klipu audio",
      short: "Krótki (~8 sek.)",
      medium: "Średni (~20 sek.)",
      long: "Długi (~30 sek.)",
    },
    inputMediaUrl: {
      label: "URL referencyjnego audio",
      description:
        "Audio źródłowe do transferu stylu lub remiksu. Model użyje go jako punktu wyjścia.",
      placeholder: "https://przyklad.pl/audio.mp3",
    },
    download: "Pobierz",
    separator: "·",
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      text: "Generuj muzykę",
      label: "Generuj muzykę",
      loadingText: "Generowanie...",
    },
    response: {
      audioUrl: "URL wygenerowanego audio",
      creditCost: "Użyte kredyty",
      durationSeconds: "Czas trwania w sekundach",
      jobId: "ID zadania asynchronicznego",
    },
    errors: {
      promptTooLong:
        "{{model}} przyjmuje prompty do {{limit}} znaków. Twój ma {{length}}. Skróć go albo wybierz model z wyższym limitem.",
      modelNoReferenceAudio:
        "{{model}} nie korzysta z nagrania referencyjnego. Usuń je albo wybierz model, który to potrafi: {{models}}.",
      referenceUnavailable:
        "Dźwięk referencyjny jest niedostępny. Został usunięty albo należy do czatu, do którego nie masz dostępu. Użyj dźwięku z tego czatu albo wgraj go ponownie.",
      validation_failed: {
        title: "Błąd walidacji",
        description: "Sprawdź swój opis i ustawienia",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z usługą generowania muzyki",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się, aby generować muzykę",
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
        description: "Wystąpił nieoczekiwany błąd podczas generowania muzyki",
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
        description: "Wystąpił konflikt podczas generowania muzyki",
      },
      pickedModelUnavailable:
        "{{model}} nie może teraz tworzyć muzyki, bo żaden dostawca go teraz nie obsługuje. Te modele to potrafią: {{models}}. Wybierz jeden i spróbuj ponownie.",
      noModelConfigured:
        "Brak skonfigurowanego modelu muzycznego. Ustaw model muzyczny w ustawieniach ulubionych.",
      notAnAudioModel:
        "Wybrany model nie obsługuje generowania muzyki. Wybierz model muzyczny.",
      notConfigured:
        "{{label}} nie jest skonfigurowany. Dodaj {{envKey}} do pliku .env. Pobierz klucz pod adresem {{url}}",
      providerUnsupported: "{{label}} nie jest jeszcze obsługiwany",
      insufficientCredits:
        "Niewystarczające kredyty. Saldo: {{balance}}, wymagane: {{minimum}}",
      balanceCheckFailed: "Nie udało się sprawdzić salda kredytów",
      unsupportedDuration:
        "Model {{model}} nie obsługuje czasu trwania {{duration}}. Obsługiwane czasy: {{supported}}",
      generationFailed: "Generowanie muzyki nie powiodło się",
      providerError:
        "Generowanie muzyki nie powiodło się: {{error}}. Nie pobrano kredytów.",
      contentRejected:
        "Filtr treści dostawcy muzyki odrzucił ten prompt: {{error}}. Ten model odrzuci ten sam prompt ponownie, więc nie wysyłaj go bez zmian. Modele z łagodniejszym filtrem: {{models}}. Zaproponuj jeden z nich albo przeredaguj prompt. Nie pobrano kredytów.",
      contentRejectedNoAlternative:
        "Filtr treści dostawcy muzyki odrzucił ten prompt: {{error}}. Ten model odrzuci ten sam prompt ponownie, więc nie wysyłaj go bez zmian. Przeredaguj prompt. Nie pobrano kredytów.",
      providerAccountUnavailable:
        "Ten model jest teraz niedostępny z powodu problemu po naszej stronie. Wybierz inny model albo spróbuj później. Nie pobraliśmy żadnych kredytów.",
      providerOutage:
        "Błąd usługi przerwał generowanie muzyki: {{error}}. Nie pobrano kredytów.",
      moderationFlag: "Dostawca oznaczył treść.",
      noAudioUrl: "Dostawca nie zwrócił URL audio",
      creditsFailed: "Nie udało się odjąć kredytów za generowanie muzyki",
      apiKeyNotConfigured: "Klucz API nie jest skonfigurowany",
      externalServiceError: "Błąd zewnętrznej usługi: {{message}}",
      requestAborted: "Żądanie zostało przerwane",
      requestTimedOut: "Przekroczono czas oczekiwania na generowanie muzyki",
      requestFailed: "Żądanie nie powiodło się: {{message}}",
      pollFailed: "Odpytywanie nie powiodło się ze statusem {{status}}",
    },
    success: {
      title: "Muzyka wygenerowana",
      description: "Twoja muzyka została pomyślnie wygenerowana",
    },
  },
  models: {
    names: {
      MUSICGEN_STEREO: "MusicGen Stereo",
      MUSIC_GEN: "ModelsLab Music Gen",
      ELEVENLABS_MUSIC: "ElevenLabs Music",
      CASSETTE_MUSIC: "CassetteAI Music",
      SONAUTO_SONG: "Sonauto Song",
      LYRIA_3: "Lyria 3",
      LYRIA_3_PRO_PREVIEW: "Lyria 3 Pro Podgląd",
      LYRIA_3_CLIP_PREVIEW: "Lyria 3 Klip Podgląd",
    },
  },
};
