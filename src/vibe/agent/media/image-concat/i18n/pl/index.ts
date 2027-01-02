import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obraz",
    concat: "Łączenie",
    ai: "AI",
  },
  post: {
    title: "Połącz obrazy",
    titleShort: "Połącz obrazy",
    dynamicTitle: "Połącz {{count}} obrazy",
    description:
      "Połącz kilka obrazów w jeden: obok siebie, jeden pod drugim albo w siatce. Za darmo.",
    aiDescription:
      "Łączy 2 do 12 obrazów w podanej kolejności w jeden obraz: obok siebie (layout horizontal, domyślnie), jeden pod drugim (vertical) albo w wierszach i kolumnach (grid, opcjonalnie columns). Obrazy dostają wysokość (horizontal, grid) albo szerokość (vertical) najmniejszego z nich; nic nie jest przycinane. Opcjonalnie gap w pikselach (0-400) i background jako #rrggbb, #rrggbbaa lub transparent (domyślnie #000000). format webp (domyślnie), jpeg lub png. Podaj imageUrls: dokładne wartości imageUrl obrazów utworzonych tutaj lub wgranych przez tego użytkownika (albo publiczny link https; cudze pliki są odrzucane). Bez AI, za darmo. Wynik działa jako jeden inputMediaUrl dla generate_image. Zwraca imageUrl, width, height i imageCount. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    imageUrls: {
      label: "Obrazy w kolejności",
      description:
        "Jeden link do obrazu w linii, pierwszy obraz po lewej lub na górze. Tylko własne obrazy: pliki utworzone lub wgrane w Twoich czatach albo w studiu. Publiczny link https też działa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Układ",
      description:
        "Obok siebie, jeden pod drugim albo siatka. Wszystkie obrazy dostają tę samą wysokość (w pionie: szerokość).",
      options: {
        horizontal: "Obok siebie",
        vertical: "Jeden pod drugim",
        grid: "Siatka",
      },
    },
    columns: {
      label: "Kolumny siatki",
      description:
        "Obrazy w jednym wierszu siatki. Puste: jak najbardziej kwadratowo (4 obrazy = 2 x 2).",
    },
    gap: {
      label: "Odstęp (px)",
      description: "Odstęp między obrazami, od 0 do 400 pikseli.",
    },
    background: {
      label: "Tło",
      description:
        "Dla odstępów i pustych pól siatki użyj #rgb, #rrggbb, #rrggbbaa lub transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Format pliku",
      description:
        "PNG zachowuje każdy piksel. Pliki WebP są dużo mniejsze. JPEG otworzysz wszędzie.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Połącz obrazy",
      loadingText: "Łączenie...",
    },
    response: {
      imageUrl: "Połączony obraz",
      width: "Szerokość w pikselach",
      height: "Wysokość w pikselach",
      imageCount: "Połączone obrazy",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź obrazy",
        description:
          "Podaj od 2 do 12 linków do obrazów oraz poprawny układ, odstęp i tło.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby łączyć obrazy.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono obrazu",
        description: "Jeden z obrazów nie istnieje albo nie należy do Ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas łączenia obrazów.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się połączyć obrazów.",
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
        "Nie udało się otworzyć obrazu {{position}}. Użyj dokładnego imageUrl obrazu, który tu utworzono lub wgrano.",
      notAnImage:
        "Obraz {{position}} nie jest plikiem PNG, JPEG, WebP, GIF ani AVIF albo ma więcej niż {{megapixels}} megapikseli.",
      fileTooLarge: "Obraz {{position}} ma więcej niż {{limit}} MB.",
      tooLarge:
        "Przy tym odstępie połączony obraz będzie za duży. Zmniejsz odstęp albo użyj mniej obrazów.",
      combineFailed: "Nie udało się połączyć obrazów. Spróbuj ponownie.",
      storeFailed:
        "Nie udało się zapisać połączonego obrazu. Spróbuj ponownie.",
    },
    success: {
      title: "Obrazy połączone",
      description: "Twoje obrazy są teraz jednym plikiem.",
    },
  },
  widget: {
    images: "Obrazy: {{count}}",
    size: "{{width}} x {{height}} px",
    free: "Za darmo",
    download: "Pobierz",
    open: "Otwórz w pełnym rozmiarze",
    combining: "Łączymy Twoje obrazy...",
  },
};
