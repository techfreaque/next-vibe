import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    concat: "Łączenie",
    ai: "AI",
  },
  post: {
    title: "Połącz klipy wideo",
    titleShort: "Połącz wideo",
    dynamicTitle: "Połącz {{count}} klipów",
    description:
      "Połącz swoje klipy w jeden film, z przejściami, jeśli chcesz. Za darmo.",
    aiDescription:
      "Łączy od 1 do 20 klipów wideo w jeden plik MP4 w podanej kolejności albo ponownie koduje pojedynczy klip, żeby zmniejszyć jego rozmiar. Przekaż videoUrls: dokładne wartości videoUrl klipów utworzonych tutaj lub wgranych przez tego użytkownika (albo publiczny link https; cudze pliki są odrzucane). Zgodne klipy MP4 łączą się bez utraty jakości; mieszane klipy, przejścia lub zlecenia ponownego kodowania wychodzą jako H.264 ze stałym klatkażem + stereo AAC 48 kHz i faststart. Opcjonalne transition (domyślne none, crossfade, fadeToBlack) i transitionDuration (od 0,1 do 5 sekund, domyślnie 0,5) dodają płynne przejścia obrazu i dźwięku między klipami i uruchamiają ponowne kodowanie. Opcjonalne quality (compact dla obrazów statycznych i najmniejszych plików, domyślny balanced, high), crf (0-51) i fps (5-60) uruchamiają ponowne kodowanie. Łącznie maksymalnie 30 minut. Za darmo. Zwraca videoUrl, durationSeconds, clipCount i reencoded. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    videoUrls: {
      label: "Klipy w kolejności odtwarzania",
      description:
        "Jeden link do wideo w każdej linii, pierwszy klip na górze. Twoje klipy z czatów lub studia albo publiczne linki https.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Zakoduj film ponownie",
      description:
        "Przelicza znaczniki czasu i zapisuje MP4 w H.264. Pojedynczy klip zawsze kodujemy ponownie.",
    },
    quality: {
      label: "Profil jakości",
      description:
        "Opcjonalnie. compact daje małe pliki dla filmów ze statycznym obrazem lub lektorem (10 fps, strojenie pod obraz statyczny, audio 128k). balanced (domyślny) pasuje do zwykłych klipów (audio 128k). high zachowuje maksimum detali (audio 192k). Wybór profilu uruchamia ponowne kodowanie.",
      options: {
        compact: "Kompaktowy (najmniejszy plik, obraz statyczny)",
        balanced: "Zbalansowany (zwykłe wideo, domyślny)",
        high: "Wysoki (maksimum detali, audio 192k)",
      },
    },
    crf: {
      label: "Jakość wideo (CRF)",
      description:
        "Opcjonalna wartość od 0 (bezstratnie) do 51 (najmniejszy rozmiar). Domyślnie z profilu (30 dla compact, 23 dla balanced, 18 dla high). Podanie wartości uruchamia ponowne kodowanie.",
    },
    fps: {
      label: "Klatki na sekundę (FPS)",
      description:
        "Opcjonalny stały klatkaż od 5 do 60. Domyślnie jak w pierwszym klipie (albo 10 fps dla compact). Podanie wartości uruchamia ponowne kodowanie.",
    },
    transition: {
      label: "Przejście między klipami",
      description:
        "Opcjonalnie. none (domyślnie) łączy klipy twardym cięciem. crossfade płynnie przenika w kolejny klip. fadeToBlack wyciemnia do czerni i rozjaśnia następny klip. Każde przejście uruchamia ponowne kodowanie.",
      options: {
        none: "Brak (twarde cięcie, domyślnie)",
        crossfade: "Przenikanie (Crossfade)",
        fadeToBlack: "Wygaszenie do czerni",
      },
    },
    transitionDuration: {
      label: "Czas przejścia (sekundy)",
      description:
        "Opcjonalna długość każdego przejścia od 0,1 do 5 sekund (domyślnie 0,5). Przy bardzo krótkich klipach skraca się automatycznie, aby przejścia na siebie nie nachodziły.",
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Połącz klipy",
      loadingText: "Łączę...",
    },
    response: {
      videoUrl: "Gotowy plik",
      durationSeconds: "Długość w sekundach",
      clipCount: "Połączone klipy",
      reencoded: "Przekodowano",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź klipy",
        description: "Podaj od 1 do 20 linków do klipów.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Musisz się zalogować",
        description: "Zaloguj się, żeby łączyć klipy wideo.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono klipu",
        description: "Jeden z klipów nie istnieje albo nie należy do Ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas łączenia klipów.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się połączyć klipów.",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Inne żądanie zmieniło to w tym samym czasie.",
      },
      clipUnavailable:
        "Nie da się otworzyć klipu {{position}}. Użyj dokładnego videoUrl klipu, który tutaj utworzono lub wgrano.",
      notVideo:
        "Klip {{position}} to nie jest plik wideo, który to narzędzie potrafi odczytać. Użyj klipów MP4.",
      stillImage:
        "Klip {{position}} to nieruchomy obraz, nie wideo. Najpierw zrób z każdego obrazu klip przez image_audio_to_video, potem połącz klipy.",
      tooLong:
        "Połączone wideo miałoby {{minutes}} minut. Limit to {{limit}} minut.",
      tooLarge:
        "Klipy razem przekraczają {{limit}} MB. Połącz mniej klipów naraz.",
      ffmpegMissing:
        "Łączenie wideo nie jest jeszcze skonfigurowane na tym serwerze (brakuje ffmpeg).",
      joinFailed:
        "Nie udało się połączyć klipów. Spróbuj ponownie albo połącz mniej klipów.",
      storeFailed: "Nie udało się zapisać połączonego wideo. Spróbuj ponownie.",
    },
    success: {
      title: "Wideo połączone",
      description: "Twoje klipy są teraz jednym filmem.",
    },
  },
  widget: {
    clips: "Klipy: {{count}}",
    duration: "{{minutes}}:{{seconds}}",
    free: "Za darmo",
    download: "Pobierz",
    joining: "Łączę Twoje klipy...",
    copied: "Połączono bez przekodowania",
    reencoded: "Przekodowano do H.264 + AAC",
  },
};
