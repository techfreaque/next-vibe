import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    concat: "Łączenie",
    ai: "AI",
  },
  post: {
    title: "Połącz klipy audio",
    titleShort: "Połącz audio",
    dynamicTitle: "Połącz {{count}} klipów",
    description:
      "Połącz kilka klipów MP3 w jeden plik, na przykład w audiobook albo długą historię. Za darmo.",
    aiDescription:
      "Łączy od 2 do 50 klipów MP3 w jeden plik MP3, w podanej kolejności. Użyj, żeby z kilku części zamiany tekstu na mowę zrobić jeden audiobook albo opowiadanie. Przekaż audioUrls: dokładne wartości audioUrl klipów utworzonych tutaj lub wgranych przez tego użytkownika (albo publiczny link https; cudze pliki są odrzucane). Wszystkie klipy muszą mieć tę samą częstotliwość próbkowania i liczbę kanałów; klipy tego samego głosu zawsze ją mają. Za darmo. Zwraca audioUrl, durationSeconds i clipCount. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    form: {
      title: "Połącz audio",
      description: "Wklej linki do klipów w kolejności odtwarzania",
    },
    audioUrls: {
      label: "Klipy w kolejności odtwarzania",
      description:
        "Jeden link MP3 w wierszu, pierwszy klip na górze. Tylko Twoje klipy: pliki utworzone lub wgrane w Twoich czatach albo w studiu. Publiczny link https też działa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Połącz klipy",
      loadingText: "Łączę...",
    },
    response: {
      audioUrl: "Połączony plik",
      durationSeconds: "Długość w sekundach",
      clipCount: "Połączone klipy",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź klipy",
        description: "Podaj od 2 do 50 linków do klipów.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, żeby łączyć klipy audio.",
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
        "Nie da się otworzyć klipu {{position}}. Użyj dokładnego audioUrl klipu, który tu utworzyłeś lub wgrałeś.",
      notMp3:
        "Klip {{position}} nie jest plikiem MP3. Łączyć można tylko klipy MP3.",
      formatMismatch:
        "Klip {{position}} ma {{found}}, a klip 1 ma {{expected}}. Łącz tylko klipy w tym samym formacie, na przykład z tego samego głosu.",
      tooLong:
        "Połączony plik trwałby {{minutes}} min. Limit to {{limit}} min.",
      tooLarge:
        "Klipy razem przekraczają {{limit}} MB. Połącz mniej klipów naraz.",
      storeFailed: "Nie udało się zapisać połączonego pliku. Spróbuj ponownie.",
    },
    success: {
      title: "Audio połączone",
      description: "Twoje klipy są teraz jednym plikiem.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "stereo",
    clips: "Klipy: {{count}}",
    duration: "{{minutes}}:{{seconds}}",
    free: "Za darmo",
    download: "Pobierz",
    joining: "Łączę Twoje klipy...",
  },
};
