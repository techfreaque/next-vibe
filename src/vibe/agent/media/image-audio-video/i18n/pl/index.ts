import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Obraz + audio w wideo",
    titleShort: "Obraz + audio",
    description:
      "Zrób film z obrazu i nagrania: do piosenki, podcastu albo audiobooka. Za darmo.",
    aiDescription:
      "Robi z jednego obrazu i jednego pliku audio wideo MP4: obraz jest na ekranie przez cały czas trwania dźwięku. Bez modelu wideo i bez kosztów: pliki są tylko łączone. Dobre do rozdziałów audiobooka, podcastów albo piosenek z okładką. Przekaż imageUrl i audioUrl: dokładne URL obrazu i pliku audio utworzonych tutaj lub wgranych przez tego użytkownika (albo publiczny link https; cudze pliki są odrzucane). Domyślnie używa kompaktowego profilu dla obrazu statycznego (stałe 10 kl./s, zamknięte klatki kluczowe co 5 s, stereo AAC 48 kHz 128 kbps, faststart), żeby pliki były małe i płynnie działały na telefonach. Opcjonalne quality (compact, balanced, high), crf (0-51) i fps (5-60) pozwalają dobrać rozmiar i ostrość. Maksymalnie 2 godziny; duże obrazy są zmniejszane do 1920 px. Za darmo. Zwraca videoUrl, durationSeconds, width i height. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    imageUrl: {
      label: "Obraz",
      description:
        "Link do obrazu, który ma być widoczny. Tylko Twoje obrazy: utworzone lub wgrane w Twoich czatach albo w studiu. Publiczny link https też działa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link do ścieżki dźwiękowej. Wideo trwa dokładnie tyle, ile to audio. Publiczny link https też działa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Profil jakości",
      description:
        "Opcjonalnie. compact (domyślny) tworzy małe pliki z obrazem statycznym (10 fps, audio 128k). balanced używa 12 fps i audio 160k. high używa 25 fps i audio 192k.",
      options: {
        compact: "Kompaktowy (najmniejszy plik, domyślny)",
        balanced: "Zbalansowany (ostrzejszy obraz, audio 160k)",
        high: "Wysoki (25 fps, audio 192k)",
      },
    },
    crf: {
      label: "Jakość wideo (CRF)",
      description:
        "Opcjonalna wartość od 0 (bezstratnie) do 51 (najmniejszy rozmiar). Domyślnie z profilu (30 dla compact, 26 dla balanced, 22 dla high).",
    },
    fps: {
      label: "Klatki na sekundę (FPS)",
      description:
        "Opcjonalny stały klatkaż od 5 do 60. Domyślnie z profilu (10 dla compact, 12 dla balanced, 25 dla high).",
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Zrób wideo",
      loadingText: "Robię wideo...",
    },
    response: {
      videoUrl: "Wideo",
      durationSeconds: "Długość w sekundach",
      width: "Szerokość",
      height: "Wysokość",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź pliki",
        description: "Podaj jeden link do obrazu i jeden do audio.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Musisz się zalogować",
        description: "Zaloguj się, żeby zrobić wideo.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono pliku",
        description: "Obraz albo audio nie istnieje lub nie należy do Ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas tworzenia wideo.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się zrobić wideo.",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Inne żądanie zmieniło to w tym samym czasie.",
      },
      imageUnavailable:
        "Nie da się otworzyć obrazu. Użyj dokładnego URL obrazu, który tutaj utworzono lub wgrano.",
      audioUnavailable:
        "Nie da się otworzyć audio. Użyj dokładnego URL pliku audio, który tutaj utworzono lub wgrano.",
      notImage: "Ten plik to nie jest zwykły obraz. Użyj PNG, JPEG albo WebP.",
      notAudio:
        "Plik audio nie ma ścieżki dźwiękowej, którą to narzędzie potrafi odczytać.",
      imageTooLarge: "Obraz ma więcej niż {{limit}} MB.",
      audioTooLarge: "Audio ma więcej niż {{limit}} MB.",
      tooLong: "Audio trwa {{minutes}} minut. Limit to {{limit}} minut.",
      ffmpegMissing:
        "Tworzenie wideo nie jest jeszcze skonfigurowane na tym serwerze (brakuje ffmpeg).",
      muxFailed: "Nie udało się zrobić wideo. Spróbuj ponownie.",
      storeFailed: "Nie udało się zapisać wideo. Spróbuj ponownie.",
    },
    success: {
      title: "Wideo gotowe",
      description: "Twój obraz i audio są teraz jednym filmem.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Za darmo",
    download: "Pobierz",
    working: "Robię Twoje wideo...",
  },
};
