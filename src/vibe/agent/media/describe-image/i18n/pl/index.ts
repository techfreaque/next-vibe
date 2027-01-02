import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    image: "Obraz",
    vision: "Wizja",
    ai: "AI",
  },
  post: {
    title: "Opisz obraz",
    titleShort: "Opisz obraz",
    dynamicTitle: "Opisz: {{filename}}",
    description:
      "Dowiedz się, co widać na obrazie. Ogląda go model wizyjny z twoich ustawień.",
    aiDescription:
      "Opisz obraz za pomocą modelu wizyjnego wybranego w ustawieniach. Kopiuj ścieżki plików znak po znaku z pokazanego imageUrl, videoUrl, audioUrl lub fileUrl; nigdy nie wpisuj ani nie odtwarzaj ID pliku z pamięci. Przyjmuje tylko fileUrl i context: nie ma pola model, a wywołanie nie może wybrać innego modelu.",
    fileUrl: {
      label: "URL obrazu",
      description:
        "Wymagany adres URL lub ścieżka obrazu. Skopiuj dokładnie ścieżkę załącznika, ścieżkę Cortex, imageUrl albo bezpośredni adres HTTP(S) obrazu (nie strony internetowej); nie wywołuj describe_image bez adresu obrazu.",
    },
    context: {
      label: "Kontekst",
      description: "Opcjonalny kontekst do opisu",
      placeholder: "Opisz ten obraz skupiając się na...",
    },
    submitButton: {
      label: "Opisz obraz",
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
        description:
          "Prześlij obraz lub podaj bezpośredni link do publicznie dostępnego obrazu.",
      },
      network_error: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z usługą",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się",
      },
      forbidden: {
        title: "Zabronione",
        description: "Brak uprawnień",
      },
      not_found: {
        title: "Nie znaleziono",
        description: "Obraz nie został znaleziony",
      },
      remoteDownloadTimedOut:
        "Przekroczono czas pobierania obrazu. Prześlij obraz lub podaj inny bezpośredni link do oryginalnego pliku.",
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
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
      },
      noVisionModel: "Brak skonfigurowanego modelu wizji obrazu",
      descriptionFailed: "Nie udało się opisać obrazu: {{error}}",
      contentRefused:
        "{{model}} odmówił opisania tego obrazu. Te modele mogą go opisać: {{models}}. Poproś użytkownika, aby wybrał jeden z nich jako model obrazu, i spróbuj ponownie.",
      pickedModelUnavailable:
        "Twój model obrazu {{model}} nie działa tu w tej chwili. Obrazy opiszą te modele: {{models}}. Wybierz jeden i spróbuj ponownie.",
      insufficientCredits:
        "Niewystarczające kredyty. Saldo: {{balance}}, wymagane: {{minimum}}",
      balanceCheckFailed: "Nie udało się sprawdzić salda",
      creditsFailed: "Nie udało się odliczyć kredytów",
    },
    success: {
      title: "Obraz opisany",
      description: "Obraz został pomyślnie opisany",
    },
  },
};
