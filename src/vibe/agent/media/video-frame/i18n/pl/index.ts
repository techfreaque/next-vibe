import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    frame: "Klatka",
    image: "Obraz",
  },
  post: {
    title: "Zapisz klatkę z wideo",
    titleShort: "Klatka wideo",
    dynamicTitleAt: "Klatka w {{timestamp}}",
    dynamicTitleFirst: "Pierwsza klatka",
    description:
      "Zapisz jedną klatkę filmu jako obraz, na przykład na początek następnego klipu. Za darmo.",
    aiDescription:
      "Zapisuje jedną klatkę wideo jako obraz: ostatnią (domyślnie), pierwszą albo klatkę w podanym momencie. Ostatnia klatka posłuży jako klatka startowa następnego klipu generate_video, dzięki czemu połączysz klipy w dłuższą scenę. Przekaż videoUrl: dokładny videoUrl klipu utworzonego tutaj lub przesłanego przez tego użytkownika (albo publiczny link https; cudze pliki są odrzucane). Opcjonalnie position (last, first, timestamp), timestamp (sekundy albo m:ss, np. 14.9 lub 0:14.9) i format (webp domyślnie, jpeg, png bezstratnie). Za darmo, bez AI. Zwraca imageUrl (do użycia jako frameReferences [{url, role: first}] w generate_video), timestampSeconds, videoDurationSeconds, width i height. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    videoUrl: {
      label: "Wideo",
      description:
        "Link do twojego wideo: klip utworzony lub przesłany w twoich czatach albo w studiu.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Klatka",
      description:
        "Ostatnia klatka otwiera kolejny klip. Pierwsza pokazuje początek. Moment bierze klatkę z podanego czasu.",
      options: {
        last: "Ostatnia klatka",
        first: "Pierwsza klatka",
        timestamp: "W podanym momencie",
      },
    },
    timestamp: {
      label: "Moment",
      description: "Sekundy albo minuty:sekundy, np. 14,9 lub 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Format obrazu",
      description:
        "WebP jest lekki. PNG zachowuje każdy piksel. JPEG otworzysz wszędzie.",
      options: {
        webp: "WebP (mniejszy)",
        png: "PNG (bezstratny)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Zapisz klatkę",
      loadingText: "Zapisuję klatkę...",
    },
    response: {
      imageUrl: "Obraz klatki",
      timestampSeconds: "Moment (sekundy)",
      videoDurationSeconds: "Długość wideo (sekundy)",
      width: "Szerokość",
      height: "Wysokość",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź dane",
        description: "Podaj link do wideo i poprawny moment.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby zapisywać klatki wideo.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono wideo",
        description: "To wideo nie istnieje albo nie należy do ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak przy zapisie klatki.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się zapisać klatki.",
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
        "Nie udało się otworzyć wideo. Użyj dokładnego videoUrl klipu utworzonego lub przesłanego tutaj.",
      notVideo:
        "Ten plik nie jest wideo, które to narzędzie odczyta. Użyj klipu MP4.",
      badTimestamp:
        "{{timestamp}} to nie jest moment w wideo. Podaj sekundy albo minuty:sekundy, np. 14,9 lub 0:14,9.",
      timestampMissing:
        "Podaj moment, np. 0:14,9, albo wybierz pierwszą lub ostatnią klatkę.",
      pastEnd: "{{timestamp}} wypada po końcu wideo. Wideo trwa {{duration}}.",
      tooLarge: "Wideo ma więcej niż {{limit}} MB.",
      ffmpegMissing:
        "Eksport klatek nie jest jeszcze skonfigurowany na tym serwerze (brak ffmpeg).",
      extractFailed:
        "Nie udało się odczytać klatki z tego wideo. Spróbuj jeszcze raz.",
      storeFailed: "Nie udało się zapisać klatki. Spróbuj jeszcze raz.",
    },
    success: {
      title: "Klatka zapisana",
      description: "Klatka jest zapisana jako obraz.",
    },
  },
  widget: {
    saveFrame: "Zapisz klatkę",
    saveFrameHint:
      "Zapisz ostatnią, pierwszą klatkę albo klatkę z wybranego momentu jako obraz",
    takenAt: "Moment {{timestamp}} z {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Za darmo",
    download: "Pobierz",
    extracting: "Odczytuję klatkę...",
    useAsStart: "Zacznij nią nowy klip",
  },
};
