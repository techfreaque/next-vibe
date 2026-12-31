import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obraz",
    upscale: "Powiększanie",
    ai: "AI",
  },
  post: {
    title: "Powiększ obraz",
    titleShort: "Powiększ",
    dynamicTitle: "Powiększenie {{scale}}x",
    dynamicTitleSize: "Powiększenie do {{width}} x {{height}}",
    description:
      "Powiększa obraz 2x lub 4x i wyostrza drobne detale bez zmiany treści albo do dokładnego rozmiaru. Podaj inputMediaUrl (imageUrl z generate_image, bezwzględny adres HTTP(S) obrazu albo ścieżkę pliku ze storage lub Cortex) i scale (2 lub 4, domyślnie 2). Dla dokładnego rozmiaru podaj targetWidth i/lub targetHeight (do 8192): użyty zostanie najmniejszy wystarczający współczynnik, a wynik zostanie dokładnie przeskalowany (środek zostaje, przy innych proporcjach krawędzie są równo przycinane; jeden bok zachowuje proporcje). Cel nie większy od obrazu to zwykłe skalowanie: za darmo. format webp (domyślnie), jpeg lub png. Krok AI wymaga co najmniej 256x256 pikseli. Zwraca imageUrl, width, height, appliedScale i creditCost. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    form: {
      title: "Powiększ obraz",
      description: "Wybierz obraz i skalę",
    },
    inputMediaUrl: {
      label: "Adres obrazu",
      description:
        "Obraz do powiększenia: link do pliku PNG, JPEG lub WebP albo jeden z Twoich wygenerowanych obrazów.",
      placeholder: "https://",
      previewFailed:
        "Nie udało się wczytać podglądu. Wklej bezpośredni link do pliku obrazu (PNG, JPEG lub WebP), a nie strony internetowej ani linku udostępniania.",
    },
    scale: {
      label: "Skala powiększenia",
      description:
        "2x podwaja szerokość i wysokość, 4x zwiększa je czterokrotnie; bardzo duże obrazy są ograniczane do około 16 megapikseli.",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "Dokładna szerokość",
      description:
        "Końcowa szerokość w pikselach. Puste pole = użyj współczynnika.",
    },
    targetHeight: {
      label: "Dokładna wysokość",
      description:
        "Końcowa wysokość w pikselach. Sam jeden bok zachowuje proporcje.",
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
      label: "Powiększ obraz",
      loadingText: "Powiększanie...",
    },
    response: {
      imageUrl: "Powiększony obraz",
      creditCost: "Zużyte kredyty",
      width: "Szerokość w pikselach",
      height: "Wysokość w pikselach",
      appliedScale: "Użyty współczynnik",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź dane",
        description: "Dodaj adres obrazu i wybierz 2x lub 4x.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z usługą powiększania.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby powiększać obrazy.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono obrazu",
        description: "Nie udało się znaleźć obrazu.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas powiększania obrazu.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się powiększyć obrazu.",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Inne żądanie zmieniło to w tym samym czasie.",
      },
      providerUnavailable:
        "Powiększanie nie jest teraz dostępne na tym serwerze.",
      imageUnavailable:
        "Obraz jest niedostępny. Został usunięty albo należy do czatu, którego nie możesz otworzyć. Użyj obrazu z tego czatu lub wgraj go ponownie.",
      imageUnreachable:
        "Nie udało się pobrać obrazu z {{host}} (status {{status}}). Użyj bezpośredniego linku do pliku obrazu.",
      notAnImage: "Ten plik nie jest obrazem PNG, JPEG ani WebP.",
      tooSmall:
        "Obraz ma {{width}}x{{height}} pikseli. Do powiększenia potrzeba co najmniej 256x256.",
      tooLarge: "Plik obrazu jest większy niż {{limit}} MB.",
      upscaleFailed: "Nie udało się powiększyć obrazu: {{error}}",
      contentRejected: "Dostawca odrzucił ten obraz.",
      noImage: "Dostawca nie zwrócił obrazu. Nie pobraliśmy kredytów.",
      resizeFailed:
        "Nie udało się przeskalować obrazu. Nie pobraliśmy kredytów.",
    },
    success: {
      title: "Obraz powiększony",
      description: "Twój większy i ostrzejszy obraz jest gotowy.",
    },
  },
  widget: {
    perImage: "{{amount}} kred. / obraz",
    size: "{{width}} x {{height}} px",
    download: "Pobierz",
    creating: "Powiększamy Twój obraz...",
    open: "Otwórz w pełnym rozmiarze",
  },
};
