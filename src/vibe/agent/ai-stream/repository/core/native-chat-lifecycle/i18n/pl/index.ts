import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "Wiadomość mogła dotrzeć do lokalnego agenta. Zajrzyj do czatu, zanim wyślesz ją ponownie.",
  steerUnavailable:
    "Lokalny agent nie może teraz przyjąć tej wiadomości. Poczekaj na koniec odpowiedzi.",
  steerConflict: "Ten identyfikator należy już do innej wiadomości.",
  cancelUnknown:
    "Polecenie zatrzymania mogło dotrzeć do lokalnego agenta. Sprawdź czat przed kolejną próbą.",
  cancelUnavailable:
    "Nie udało się połączyć z lokalnym agentem, aby zatrzymać odpowiedź.",
  lost: "Połączenie z lokalnym agentem zostało przerwane. Zapisaliśmy dotychczasową odpowiedź.",
};
