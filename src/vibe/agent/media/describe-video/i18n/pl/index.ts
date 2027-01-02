import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    video: "Wideo",
    vision: "Wizja",
    ai: "AI",
  },
  post: {
    title: "Opisz wideo",
    titleShort: "Opisz wideo",
    dynamicTitle: "Opisz: {{filename}}",
    description:
      "Dowiedz się, co dzieje się w filmie. Ogląda go model wizyjny z twoich ustawień.",
    aiDescription:
      "Opisz nagranie wideo za pomocą modelu wizyjnego wybranego w ustawieniach. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci. Przyjmuje tylko fileUrl i context: nie ma pola model, a wywołanie nie może wybrać innego modelu.",
    fileUrl: {
      label: "URL wideo",
      description:
        "Plik wideo: videoUrl lub ścieżka załącznika z tego czatu albo bezpośredni link do pliku MP4 lub WebM. Strona, która pokazuje wideo (TikTok, YouTube, post), nie jest plikiem.",
    },
    context: {
      label: "Kontekst",
      description: "Opcjonalny kontekst do opisu",
      placeholder: "Opisz to wideo skupiając się na...",
    },
    submitButton: {
      label: "Opisz wideo",
      loadingText: "Opisuję...",
    },
    response: {
      text: "Opis",
      model: "Użyty model",
      creditCost: "Użyte kredyty",
    },
    errors: {
      validation_failed: {
        title: "Błąd walidacji",
        description: "Podaj prawidłowy URL wideo",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z usługą",
      },
      unauthorized: { title: "Brak autoryzacji", description: "Zaloguj się" },
      forbidden: { title: "Zabronione", description: "Brak uprawnień" },
      not_found: {
        title: "Nie znaleziono",
        description: "Wideo nie zostało znalezione",
      },
      server_error: {
        title: "Błąd serwera",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unknown_error: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      unsaved_changes: {
        title: "Niezapisane zmiany",
        description: "Zapisz zmiany przed opisaniem",
      },
      conflict: { title: "Konflikt", description: "Wystąpił konflikt" },
      noVisionModel: "Brak skonfigurowanego modelu wizji wideo",
      inlineVideoSizeLimit:
        "Ten film jest zbyt duży, aby przesłać go do modelu analizującego obraz.",
      descriptionFailed: "Nie udało się opisać wideo: {{error}}",
      contentRefused:
        "{{model}} odmówił opisania tego wideo. Te modele mogą je opisać: {{models}}. Poproś użytkownika, aby wybrał jeden z nich jako model wideo, i spróbuj ponownie.",
      pickedModelUnavailable:
        "Twój model wideo {{model}} nie działa tu w tej chwili. Wideo opiszą te modele: {{models}}. Wybierz jeden i spróbuj ponownie.",
      insufficientCredits:
        "Niewystarczające kredyty. Saldo: {{balance}}, wymagane: {{minimum}}",
      balanceCheckFailed: "Nie udało się sprawdzić salda",
      unplayableVideo:
        "Ten plik nie ma obrazu wideo do odtworzenia (sam dźwięk albo wideo bez klatek), więc nie da się go opisać. Wyślij MP4 lub WebM z prawdziwym nagraniem.",
      stillImageNotVideo:
        "Ten plik to nieruchomy obraz, nie wideo. Do obrazów użyj describe_image.",
      webPageNotVideo:
        "Ten link zwrócił stronę internetową, a nie plik wideo. Podaj bezpośredni adres URL pliku MP4 lub WebM albo poproś użytkownika o przesłanie wideo.",
      creditsFailed: "Nie udało się odliczyć kredytów",
    },
    success: {
      title: "Wideo opisane",
      description: "Wideo zostało pomyślnie opisane",
    },
  },
};
