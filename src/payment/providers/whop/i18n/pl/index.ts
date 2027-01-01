import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "Czekamy na płatność",
    description:
      "Dokończ płatność w karcie Whop. Wynik pojawi się tutaj automatycznie.",
    open: "Otwórz płatność Whop",
    failed: "Płatność odrzucona",
    closed: "To zamówienie jest zamknięte",
  },
  errors: {
    notConfigured: "Płatności kartą przez Whop nie są jeszcze skonfigurowane.",
    productNotFound: "Tego produktu nie można teraz kupić kartą.",
    userNotFound: "Nie znaleziono konta.",
    checkoutFailed:
      "Nie udało się teraz otworzyć płatności kartą i nic nie zostało pobrane. Spróbuj ponownie za minutę albo napisz do nas.",
    webhookInvalidSignature: "Podpis webhooka Whop jest nieprawidłowy.",
    webhookInvalidPayload: "Nie udało się odczytać webhooka Whop: {{error}}",
    membershipFailed:
      "Nie udało się teraz wczytać planu. Spróbuj ponownie za minutę.",
    cancelFailed:
      "Nie udało się teraz anulować planu, więc nadal się odnawia. Spróbuj ponownie za minutę albo napisz do nas, a my go anulujemy.",
  },
};
