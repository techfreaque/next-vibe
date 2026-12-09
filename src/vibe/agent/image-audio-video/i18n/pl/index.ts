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
      "Robi z jednego obrazu i jednego pliku audio wideo MP4: obraz jest na ekranie przez cały czas trwania dźwięku. Bez modelu wideo i bez kosztów: pliki są tylko łączone. Dobre do rozdziałów audiobooka, podcastów albo piosenek z okładką. Przekaż imageUrl i audioUrl: dokładne URL obrazu i pliku audio utworzonych tutaj lub wgranych przez tego użytkownika (cudze pliki i linki zewnętrzne są odrzucane). Wideo jest w H.264 + AAC i trwa tyle co audio (maksymalnie 2 godziny); duże obrazy są zmniejszane do 1920 px. Za darmo. Zwraca videoUrl, durationSeconds, width i height.",
    imageUrl: {
      label: "Obraz",
      description:
        "Link do obrazu, który ma być widoczny. Tylko Twoje obrazy: utworzone lub wgrane w Twoich czatach albo w studiu.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link do ścieżki dźwiękowej. Wideo trwa dokładnie tyle, ile to audio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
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
