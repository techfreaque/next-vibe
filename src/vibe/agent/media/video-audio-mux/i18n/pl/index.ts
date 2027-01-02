import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Połącz wideo + audio",
    titleShort: "Wideo + Audio",
    description:
      "Dodaj do filmu muzykę lub głos albo podmień dźwięk. Za darmo.",
    aiDescription:
      "Łączy klip wideo ze ścieżką audio w jeden plik MP4 (H.264 + 48 kHz stereo AAC z faststart). Idealne do dodania muzyki lub lektora do niemych klipów albo podmiany/miksowania dźwięku. Przekaż inputVideoUrl i audioUrl własnych plików. Opcjonalnie audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4) i audioFit (trim/loop). Maks. 30 minut. Za darmo, bez AI. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    inputVideoUrl: {
      label: "Wideo",
      description: "Link do twojego klipu wideo: pliku z czatów lub studia.",
      placeholder: "/api/pl-PL/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link do ścieżki audio (muzyka, lektor lub efekt dźwiękowy).",
      placeholder: "/api/pl-PL/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Tryb audio",
      description:
        "Zastąp usuwa istniejący dźwięk wideo. Miksuj łączy nowe audio z istniejącym dźwiękiem.",
      options: {
        replace: "Zastąp dźwięk wideo (domyślnie)",
        mix: "Miksuj z dźwiękiem wideo",
      },
    },
    audioFit: {
      label: "Dopasuj audio do wideo",
      description:
        "Przytnij skraca dłuższe audio (lub dopełnia ciszą). Zapętl powtarza krótkie audio do końca wideo.",
      options: {
        trim: "Przytnij / dopełnij do długości wideo (domyślnie)",
        loop: "Zapętl audio na całe wideo",
      },
    },
    audioVolume: {
      label: "Głośność dodanego audio",
      description:
        "Mnożnik głośności dodanej ścieżki audio (0 do 4, domyślnie 1.0, np. 0.3 dla muzyki w tle).",
    },
    videoAudioVolume: {
      label: "Głośność oryginalnego audio",
      description:
        "Mnożnik głośności oryginalnego dźwięku wideo podczas miksowania (0 do 4, domyślnie 1.0).",
    },
    backButton: {
      label: "Wróć",
    },
    submitButton: {
      label: "Połącz wideo i audio",
      loadingText: "Łączenie...",
    },
    response: {
      videoUrl: "Połączone wideo",
      durationSeconds: "Długość w sekundach",
      width: "Szerokość",
      height: "Wysokość",
      appliedAudioMode: "Tryb audio",
      mixedExistingAudio: "Zmiksowano z oryginalnym dźwiękiem",
      reencodedVideo: "Przekodowano wideo",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź pliki",
        description: "Podaj link do wideo, link do audio i poprawne opcje.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby łączyć wideo z audio.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono pliku",
        description:
          "Plik wideo lub audio nie istnieje albo nie należy do ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas łączenia wideo i audio.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się połączyć wideo i audio.",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Inne żądanie zmieniło ten zasób w tym samym czasie.",
      },
      videoUnavailable:
        "Nie udało się otworzyć wideo. Użyj dokładnego URL pliku wideo utworzonego lub wgranego tutaj.",
      audioUnavailable:
        "Nie udało się otworzyć audio. Użyj dokładnego URL pliku audio utworzonego lub wgranego tutaj.",
      notVideo: "Plik wideo nie jest czytelnym klipem wideo. Użyj MP4.",
      notAudio: "Plik audio nie ma czytelnej ścieżki dźwiękowej.",
      videoTooLarge: "Wideo jest większe niż {{limit}} MB.",
      audioTooLarge: "Audio jest większe niż {{limit}} MB.",
      tooLong: "Wideo trwa {{minutes}} minut. Limit to {{limit}} minut.",
      ffmpegMissing:
        "Łączenie wideo z audio nie jest jeszcze skonfigurowane na tym serwerze (brak ffmpeg).",
      muxFailed: "Nie udało się połączyć wideo i audio. Spróbuj ponownie.",
      storeFailed: "Nie udało się zapisać połączonego wideo. Spróbuj ponownie.",
    },
    success: {
      title: "Wideo gotowe",
      description: "Twoje wideo i audio zostały połączone.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Za darmo",
    download: "Pobierz",
    working: "Łączenie wideo i audio...",
    replaced: "Dodano ścieżkę audio (AAC)",
    mixed: "Zmiksowano z oryginalnym dźwiękiem (AAC)",
  },
};
