import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    trim: "Przycinanie",
    ai: "AI",
  },
  post: {
    title: "Przytnij wideo",
    titleShort: "Przytnij wideo",
    dynamicTitle: "Przytnij {{start}} do {{end}}",
    description: "Przytnij film do fragmentu, którego potrzebujesz. Za darmo.",
    aiDescription:
      "Przycina klip wideo z dokładnością do milisekundy za pomocą startMs i endMs. Kopiuje strumień tylko wtedy, gdy oba cięcia wypadają dokładnie na klatkach kluczowych w MP4 H.264 bez klatek B; w przeciwnym razie przekodowuje co do klatki do CFR H.264 + 48 kHz stereo AAC z faststart. Przekaż inputVideoUrl własnego wideo. Maks. 30 minut. Za darmo, bez AI. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    inputVideoUrl: {
      label: "Wideo",
      description:
        "Link do twojego wideo: klipu utworzonego lub wgranego w czatach lub studiu.",
      placeholder: "/api/pl-PL/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Początek (ms)",
      description:
        "Czas początkowy w milisekundach (np. 1250 dla 1,25 s). Zostaw puste, aby zacząć od 0 ms.",
    },
    endMs: {
      label: "Koniec (ms)",
      description:
        "Czas końcowy w milisekundach (np. 4500 dla 4,5 s). Zostaw puste, aby zachować do końca wideo.",
    },
    reencode: {
      label: "Wymuś przekodowanie",
      description:
        "Zawsze przekoduj dokładnie co do klatki do H.264 + AAC, nawet przy cięciu na klatkach kluczowych.",
    },
    backButton: {
      label: "Wróć",
    },
    submitButton: {
      label: "Przytnij wideo",
      loadingText: "Przycinanie...",
    },
    response: {
      videoUrl: "Przycięte wideo",
      durationSeconds: "Długość w sekundach",
      durationMs: "Długość w milisekundach",
      trimmedStartMs: "Początek (ms)",
      trimmedEndMs: "Koniec (ms)",
      width: "Szerokość",
      height: "Wysokość",
      reencoded: "Przekodowano",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź zakres przycinania",
        description:
          "Podaj link do wideo oraz poprawne wartości startMs / endMs.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby przycinać wideo.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono wideo",
        description: "Wideo nie istnieje lub nie należy do ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas przycinania wideo.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się przyciąć wideo.",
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
        "Nie udało się otworzyć wideo. Użyj dokładnego videoUrl klipu utworzonego lub wgranego tutaj.",
      notVideo: "Ten plik nie jest czytelnym plikiem wideo. Użyj klipu MP4.",
      boundsMissing:
        "Podaj przynajmniej startMs lub endMs, aby określić zakres przycinania.",
      endBeforeStart: "endMs musi być większe niż startMs.",
      startPastEnd:
        "Początek {{start}} wypada na końcu lub poza końcem wideo ({{duration}}).",
      endPastEnd: "Koniec {{end}} wykracza poza długość wideo ({{duration}}).",
      tooLong:
        "Przycięty klip miałby {{minutes}} minut. Limit to {{limit}} minut.",
      tooLarge: "Wideo jest większe niż {{limit}} MB.",
      ffmpegMissing:
        "Przycinanie wideo nie jest jeszcze skonfigurowane na tym serwerze (brak ffmpeg).",
      trimFailed: "Nie udało się przyciąć wideo. Spróbuj ponownie.",
      storeFailed: "Nie udało się zapisać przyciętego wideo. Spróbuj ponownie.",
    },
    success: {
      title: "Wideo przycięte",
      description: "Twój przycięty klip jest gotowy.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Za darmo",
    download: "Pobierz",
    trimming: "Przycinanie wideo...",
    copied: "Dokładna kopia strumienia",
    reencoded: "Przekodowano co do klatki",
  },
};
