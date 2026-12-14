import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Czas rzeczywisty",
  },
  wsTicket: {
    post: {
      title: "Bilet WebSocket",
      titleShort: "Bilet WS",
      description:
        "Wystawia jednorazowy bilet ważny 60 sekund, dzięki któremu ta przeglądarka otworzy połączenie w czasie rzeczywistym, gdy jej żądanie nie niesie ciasteczek.",
      reason: {
        label: "Powód",
        description: "Dlaczego strona prosi o bilet",
      },
      ticket: {
        label: "Bilet",
        description: "Jednorazowe uprawnienie do adresu gniazda",
      },
      expiresInSeconds: {
        label: "Ważny (sekundy)",
        description: "Sekundy do wygaśnięcia biletu",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Żądanie jest nieprawidłowe",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Wymagane logowanie",
        },
        internal: {
          title: "Błąd biletu",
          description: "Nie udało się wystawić biletu",
        },
        forbidden: {
          title: "Zabronione",
          description: "Nie możesz prosić o bilet",
        },
        notFound: {
          title: "Nie znaleziono",
          description: "Nie znaleziono",
        },
        network: {
          title: "Błąd sieci",
          description: "Nie udało się połączyć z punktem biletów",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        unsaved: {
          title: "Niezapisane zmiany",
          description: "Są niezapisane zmiany",
        },
        conflict: {
          title: "Konflikt",
          description: "Wykryto konflikt",
        },
      },
      success: {
        title: "Bilet wystawiony",
        description: "Bilet gniazda jest gotowy na jedno połączenie",
      },
    },
  },
};
