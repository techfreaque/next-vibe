import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    trim: "Przycinanie",
    ai: "AI",
  },
  post: {
    title: "Przytnij audio",
    titleShort: "Przytnij audio",
    dynamicTitle: "Przytnij {{start}} do {{end}}",
    description:
      "Przytnij nagranie do fragmentu, którego potrzebujesz, albo zamień je na MP3. Za darmo.",
    aiDescription:
      "Przycina plik audio do zakresu czasu przez startMs i endMs (milisekundy od początku; 90 s = 90000). Pliki AAC (.m4a) i MP3 tnie kopiowaniem strumienia, bez utraty jakości, z dokładnością do jednej ramki audio (ok. 25 ms); inne kodeki, reencode=true albo zmiana formatu przekodowują z dokładnością do próbki do AAC .m4a lub MP3 192 kb/s. Ustaw format na mp3, gdy wynik trafi do concat_audio (łączy tylko MP3). Przekaż inputAudioUrl: dokładny audioUrl pliku utworzonego lub wgranego tutaj (albo publiczny link https; cudze pliki są odrzucane). Wideo też zadziała: przytnie jego ścieżkę dźwiękową. Aby przyciąć nagranie, podaj startMs (domyślnie 0), endMs (domyślnie koniec pliku) albo oba. Aby przekonwertować całą ścieżkę, wybierz mp3 lub m4a w polu format i pozostaw oba czasy puste. Maksymalnie 2 godziny. Za darmo, bez AI. Zwraca audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec i reencoded. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    inputAudioUrl: {
      label: "Audio",
      description:
        "Link do twojego pliku audio: mowa, muzyka albo ścieżka dźwiękowa z czatów lub studia.",
      placeholder: "/api/pl-PL/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Start (ms)",
      description:
        "Początek w milisekundach (np. 12500 dla 12,5 s). Zostaw puste, żeby zacząć od 0.",
    },
    endMs: {
      label: "Koniec (ms)",
      description:
        "Koniec w milisekundach (np. 95000 dla 1:35). Zostaw puste, żeby zachować do końca.",
    },
    format: {
      label: "Format audio",
      description:
        "Zachowaj oryginalny kodek albo zawsze zapisuj MP3 lub M4A (AAC).",
      options: {
        auto: "Oryginał (AAC lub MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Cięcie co do próbki",
      description:
        "Przekoduj, żeby cięcie wypadło dokładnie na milisekundzie, a nie na najbliższej ramce audio.",
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Przytnij audio",
      loadingText: "Przycinanie...",
    },
    response: {
      audioUrl: "Przycięte audio",
      durationSeconds: "Długość w sekundach",
      durationMs: "Długość w milisekundach",
      trimmedStartMs: "Start (ms)",
      trimmedEndMs: "Koniec (ms)",
      codec: "Kodek",
      reencoded: "Przekodowano",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź zakres przycinania",
        description: "Podaj link do audio i poprawne wartości startMs / endMs.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, żeby przycinać audio.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono audio",
        description: "Plik audio nie istnieje albo nie należy do ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak przy przycinaniu audio.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się przyciąć audio.",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Inne żądanie zmieniło to w tym samym czasie.",
      },
      audioUnavailable:
        "Nie udało się otworzyć pliku audio. Użyj dokładnego audioUrl pliku utworzonego lub wgranego tutaj.",
      notAudio:
        "W tym pliku nie ma dźwięku, który narzędzie potrafi odczytać. Użyj MP3, M4A, WAV albo wideo z dźwiękiem.",
      boundsMissing:
        "Podaj startMs lub endMs, aby przyciąć fragment. Aby przekonwertować całą ścieżkę, ustaw format na mp3 lub m4a.",
      endBeforeStart: "endMs musi być większe niż startMs.",
      startPastEnd:
        "Start {{start}} wypada na końcu albo za końcem audio ({{duration}}).",
      endPastEnd: "Koniec {{end}} wypada za końcem audio ({{duration}}).",
      tooLong:
        "Przycięte audio trwałoby {{minutes}} min. Limit to {{limit}} min.",
      tooLarge: "Plik jest większy niż {{limit}} MB.",
      ffmpegMissing:
        "Przycinanie audio nie jest jeszcze skonfigurowane na tym serwerze (brak ffmpeg).",
      trimFailed: "Nie udało się przyciąć audio. Spróbuj ponownie.",
      storeFailed: "Nie udało się zapisać przyciętego audio. Spróbuj ponownie.",
    },
    success: {
      title: "Audio przycięte",
      description: "Twoje przycięte audio jest gotowe.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Za darmo",
    download: "Pobierz",
    trimming: "Przycinam twoje audio...",
    copied: "Kopia strumienia, bez utraty jakości",
    reencoded: "Przekodowano co do próbki",
  },
};
