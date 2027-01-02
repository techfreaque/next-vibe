import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    analysis: "Analiza",
    ai: "AI",
  },
  post: {
    title: "Opisz audio",
    titleShort: "Opisz audio",
    dynamicTitle: "Odsłuch: {{filename}}",
    description: "Dowiedz się, co słychać w nagraniu i czy dźwięk jest czysty.",
    aiDescription:
      "Odsłuchuje plik audio modelem AI, który rozumie dźwięk, i zwraca opis: co pada w nagraniu, głosy, muzyka, odgłosy, a do tego kontrola jakości (stłumiony lub płaski dźwięk, przesterowanie, szum, artefakty, trzaski, ucięte słowa) ze znacznikami czasu i werdyktem w jednym zdaniu. Użyj, żeby sprawdzić klipy z zamiany tekstu na mowę przed połączeniem ich przez concat_audio. Przekaż fileUrl: dokładny audioUrl pliku utworzonego lub wgranego tutaj albo bezpośredni link HTTP(S) do audio. W context napisz, na co zwrócić uwagę. Rozliczane według ceny tokenów modelu. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci. Przyjmuje tylko fileUrl i context: nie ma pola model, a wywołanie nie może wybrać innego modelu.",
    fileUrl: {
      label: "URL audio",
      description:
        "Plik audio: audioUrl lub ścieżka załącznika z tego czatu albo bezpośredni link do pliku audio. Strona z odtwarzaczem (Spotify, SoundCloud, YouTube) nie jest plikiem.",
    },
    context: {
      label: "Na co zwrócić uwagę",
      description:
        "Opcjonalnie: ukierunkuj kontrolę, na przykład na konkretny problem",
      placeholder: "Sprawdź, czy głos nie brzmi głucho...",
    },
    submitButton: {
      label: "Opisz audio",
      loadingText: "Słucham...",
    },
    response: {
      text: "Opis",
      model: "Użyty model",
      creditCost: "Zużyte kredyty",
    },
    errors: {
      authenticatedAudioLink:
        "Prześlij plik audio tutaj i użyj jego linku lub podaj bezpośredni link do nagrania, który działa bez logowania.",
      validation_failed: {
        title: "Sprawdź link",
        description: "Podaj prawidłowy link do audio",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z modelem audio",
      },
      unauthorized: {
        title: "Musisz się zalogować",
        description: "Zaloguj się, żeby użyć tego narzędzia",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tego narzędzia",
      },
      not_found: {
        title: "Nie znaleziono audio",
        description: "Nie znaleziono pliku audio albo nie należy do Ciebie",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak podczas odsłuchu",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Nie udało się opisać audio",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Inne żądanie zmieniło to w tym samym czasie",
      },
      noVisionModel: "Dla tego konta nie ustawiono modelu audio",
      audioPayloadTooLarge:
        "Plik audio jest za duży dla modelu {{model}}. Prześlij mniejszy plik lub użyj krótszego fragmentu.",
      descriptionFailed: "Nie udało się opisać audio: {{error}}",
      contentRefused:
        "{{model}} odmówił opisania tego nagrania. Te modele mogą je opisać: {{models}}. Poproś użytkownika, aby wybrał jeden z nich jako model audio, i spróbuj ponownie.",
      pickedModelUnavailable:
        "Twój model audio {{model}} nie działa tu w tej chwili. Nagrania opiszą te modele: {{models}}. Wybierz jeden i spróbuj ponownie.",
      insufficientCredits:
        "Za mało kredytów. Saldo: {{balance}}, potrzeba: {{minimum}}",
      balanceCheckFailed: "Nie udało się sprawdzić salda kredytów",
      creditsFailed: "Nie udało się pobrać kredytów",
    },
    success: {
      title: "Audio opisane",
      description: "Oto co usłyszał model",
    },
  },
};
