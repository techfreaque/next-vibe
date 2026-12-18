import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obraz",
    crop: "Kadrowanie",
    ai: "AI",
  },
  post: {
    title: "Przytnij obraz",
    titleShort: "Przytnij obraz",
    dynamicTitle: "Przytnij do {{ratio}}",
    description:
      "Przycina obraz i zmienia jego rozmiar bez AI. Za darmo. Podaj inputMediaUrl: dokładny imageUrl obrazu utworzonego tutaj lub wgranego przez tego użytkownika (linki zewnętrzne są odrzucane). Opcjonalne kroki w tej kolejności: 1) wycinek z x, y (lewy górny róg, domyślnie 0), cropWidth i cropHeight w pikselach oryginału. 2) aspectRatio jako S:W (np. 9:16) i/lub targetWidth/targetHeight (do 8192). fit decyduje, jak powstaje nowy kształt: crop (domyślnie) równo przycina krawędzie i zostawia środek, pad mieści cały obraz i wypełnia resztę kolorem background (#rrggbb, #rrggbbaa lub transparent), stretch skaluje szerokość i wysokość osobno. Sam jeden bok docelowy zachowuje proporcje. format webp (domyślnie) lub png. Zwraca imageUrl, width, height, sourceWidth i sourceHeight. Kopiuj ścieżkę znak po znaku z pokazanego imageUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci.",
    inputMediaUrl: {
      label: "Obraz",
      description:
        "Link do jednego z Twoich obrazów: utworzonego lub wgranego w czatach albo w studiu.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Od lewej (x)",
      description: "Piksele od lewej krawędzi do wycinka. Domyślnie 0.",
    },
    y: {
      label: "Od góry (y)",
      description: "Piksele od górnej krawędzi do wycinka. Domyślnie 0.",
    },
    cropWidth: {
      label: "Szerokość wycinka",
      description: "Szerokość wycinka w pikselach oryginału.",
    },
    cropHeight: {
      label: "Wysokość wycinka",
      description: "Wysokość wycinka w pikselach oryginału.",
    },
    aspectRatio: {
      label: "Proporcje",
      description: "Nowy kształt jako szerokość:wysokość, np. 9:16 albo 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Dopasowanie",
      description:
        "Jak powstaje nowy kształt: przycięcie krawędzi, dodanie ramki albo rozciągnięcie.",
      options: {
        crop: "Przytnij krawędzie (środek zostaje)",
        pad: "Dodaj ramkę",
        stretch: "Rozciągnij",
      },
    },
    targetWidth: {
      label: "Szerokość końcowa",
      description:
        "Dokładna szerokość w pikselach. Sama: wysokość wynika z kształtu.",
    },
    targetHeight: {
      label: "Wysokość końcowa",
      description:
        "Dokładna wysokość w pikselach. Sama: szerokość wynika z kształtu.",
    },
    background: {
      label: "Kolor ramki",
      description:
        "Wypełnia ramkę przy fit pad: #rrggbb, #rrggbbaa lub transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Format pliku",
      description: "PNG zachowuje każdy piksel. Pliki WebP są dużo mniejsze.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Przytnij obraz",
      loadingText: "Przycinanie...",
    },
    response: {
      imageUrl: "Przycięty obraz",
      width: "Szerokość w pikselach",
      height: "Wysokość w pikselach",
      sourceWidth: "Szerokość oryginału",
      sourceHeight: "Wysokość oryginału",
    },
    errors: {
      validation_failed: {
        title: "Sprawdź dane",
        description:
          "Podaj link do obrazu. Rozmiary to całe piksele, proporcje wyglądają jak 9:16.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby przycinać obrazy.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia.",
      },
      not_found: {
        title: "Nie znaleziono obrazu",
        description: "Obraz nie istnieje albo nie należy do Ciebie.",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas przycinania.",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się przyciąć obrazu.",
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
        "Nie udało się otworzyć obrazu. Użyj dokładnego imageUrl obrazu, który tu utworzono lub wgrano.",
      imageNotStoredHere:
        "Nie udało się otworzyć obrazu: w tym czacie nie ma pliku o takim ID. Twoje obrazy zapisane tutaj, od najnowszego:\n{{files}}\nSkopiuj dokładnie jedną z tych ścieżek.",
      notAnImage:
        "Ten plik nie jest obrazem PNG, JPEG, WebP, GIF ani AVIF albo ma więcej niż {{megapixels}} megapikseli.",
      fileTooLarge: "Obraz ma więcej niż {{limit}} MB.",
      badRatio:
        "{{ratio}} to nie są proporcje. Zapisz je jako szerokość:wysokość, np. 9:16.",
      boxIncomplete:
        "Wycinek wymaga cropWidth i cropHeight (x i y domyślnie wynoszą 0).",
      boxOutside:
        "Wycinek wychodzi poza krawędź obrazu. Obraz ma {{width}} x {{height}} pikseli: x + cropWidth i y + cropHeight muszą się w nim mieścić.",
      ratioConflict:
        "targetWidth i targetHeight dają inny kształt niż aspectRatio. Wyślij jedno z nich albo zgodne wartości.",
      tooLarge:
        "Wynik miałby ponad {{limit}} pikseli z jednej strony. Obraz ma {{width}} x {{height}} pikseli.",
      cropFailed: "Nie udało się przyciąć obrazu. Spróbuj ponownie.",
      storeFailed:
        "Nie udało się zapisać przyciętego obrazu. Spróbuj ponownie.",
    },
    success: {
      title: "Obraz przycięty",
      description: "Twój przycięty obraz jest gotowy.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "z {{width}} x {{height}} px",
    free: "Za darmo",
    download: "Pobierz",
    open: "Otwórz w pełnym rozmiarze",
    cropping: "Przycinamy Twój obraz...",
  },
};
