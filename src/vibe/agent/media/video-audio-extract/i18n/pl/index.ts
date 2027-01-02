import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Wyodrębnij dźwięk z wideo",
    titleShort: "Wyodrębnij dźwięk",
    dynamicTitle: "Dźwięk jako {{format}}",
    description: "Zapisz dźwięk z filmu jako plik audio. Za darmo.",
    aiDescription:
      "Zapisuje ścieżkę dźwiękową wideo jako plik audio. Ścieżkę AAC (.m4a) lub MP3 (.mp3) kopiuje bez utraty jakości; każdy inny kodek przekodowuje do AAC .m4a 192 kb/s. Ustaw format na mp3, gdy plik trafi do concat_audio (łączy tylko MP3), albo na m4a, żeby zawsze dostać AAC. Przekaż inputVideoUrl: dokładny URL wideo utworzonego lub wgranego tutaj (albo publiczny link https; cudze pliki są odrzucane). Gdy wideo nie ma ścieżki dźwiękowej, dostajesz jasny komunikat. Do 2 godzin dźwięku, 500 MB wideo. Za darmo, bez AI. Zwraca audioUrl, durationSeconds, codec, sourceCodec i reencoded. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    inputVideoUrl: {
      label: "Wideo",
      description:
        "Link do twojego wideo: klip utworzony lub wgrany w czatach albo w studiu.",
      placeholder: "/api/pl-PL/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Format audio",
      description:
        "Zachowaj oryginalną ścieżkę albo zawsze zapisuj MP3 lub M4A (AAC).",
      options: {
        auto: "Oryginał (AAC lub MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Wyodrębnij dźwięk",
      loadingText: "Wyodrębnianie...",
    },
    response: {
      audioUrl: "Plik audio",
      durationSeconds: "Długość w sekundach",
      codec: "Kodek",
      sourceCodec: "Kodek źródła",
      reencoded: "Przekodowano",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź link do wideo",
        description: "Podaj link do wideo utworzonego lub wgranego tutaj.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, żeby wyodrębnić dźwięk.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono wideo",
        description: "Wideo nie istnieje albo nie należy do ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak przy wyodrębnianiu dźwięku.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się wyodrębnić dźwięku.",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Inne żądanie zmieniło to w tym samym czasie.",
      },
      videoUnavailable:
        "Nie udało się otworzyć wideo. Użyj dokładnego videoUrl klipu utworzonego lub wgranego tutaj.",
      notVideo:
        "Tego pliku nie da się odczytać jako wideo. Użyj MP4 lub innego klipu wideo.",
      noAudioTrack:
        "To wideo nie ma ścieżki dźwiękowej, więc nie ma czego wyodrębnić.",
      tooLong:
        "Ścieżka dźwiękowa trwa {{minutes}} min. Limit to {{limit}} min.",
      tooLarge: "Wideo jest większe niż {{limit}} MB.",
      ffmpegMissing:
        "Wyodrębnianie dźwięku nie jest jeszcze skonfigurowane na tym serwerze (brak ffmpeg).",
      extractFailed: "Nie udało się wyodrębnić dźwięku. Spróbuj ponownie.",
      storeFailed: "Nie udało się zapisać pliku audio. Spróbuj ponownie.",
    },
    success: {
      title: "Dźwięk wyodrębniony",
      description: "Twój plik audio jest gotowy.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Za darmo",
    download: "Pobierz",
    extracting: "Wyodrębniam ścieżkę dźwiękową...",
    copied: "Oryginalna ścieżka, bez utraty jakości",
    reencoded: "Przekodowano z {{codec}}",
  },
};
