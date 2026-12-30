import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    streaming: "Strumieniowanie",
  },
  get: {
    title: "Wznow odpowiedz incognito",
    titleShort: "Wznow odpowiedz",
    description:
      "Pobierz oczekujace wiadomosci incognito zakonczone podczas rozlaczenia",
    container: {
      title: "Oczekujace dostarczenie",
      description: "Sprawdz niedostarczona odpowiedz incognito w tym watku",
    },
    threadId: {
      label: "ID watku",
      description: "ID watku incognito do wznowienia",
    },
    onlySettled: {
      label: "Tylko gotowa odpowiedź",
      description:
        "Dopóki odpowiedź trwa, zwróć tylko jej stan, bez wiadomości",
    },
    response: {
      deliveryId: "ID dostarczenia",
      streamingState: "Stan strumieniowania",
      messages: "Dostarczone wiadomosci",
    },
    errors: {
      validation: {
        title: "Blad walidacji",
        description: "Nieprawidlowe dane zadania wznowienia",
      },
      network: {
        title: "Blad sieci",
        description: "Nie mozna polaczyc sie z serwerem",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane uwierzytelnienie do wznowienia odpowiedzi",
      },
      forbidden: {
        title: "Zabronione",
        description: "Mozesz wznawiac tylko wlasne watki incognito",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono oczekujacego dostarczenia",
      },
      server: {
        title: "Blad serwera",
        description: "Nie udalo sie pobrac oczekujacego dostarczenia",
      },
      unknown: {
        title: "Nieznany blad",
        description: "Wystapil nieoczekiwany blad",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystapil konflikt podczas wznawiania",
      },
    },
    success: {
      title: "Pobrano dostarczenie",
      description: "Pobrano stan oczekujacej odpowiedzi incognito",
    },
  },
  post: {
    title: "Potwierdz odbior incognito",
    titleShort: "Potwierdz odbior",
    description:
      "Potwierdz odbior dostarczonej odpowiedzi incognito i usun ja z serwera",
    container: {
      title: "Potwierdz dostarczenie",
      description: "Usun dostarczona odpowiedz incognito po zapisaniu lokalnym",
    },
    threadId: {
      label: "ID watku",
      description: "ID watku incognito",
    },
    deliveryId: {
      label: "ID dostarczenia",
      description: "Opcjonalne ID dostarczenia do potwierdzenia",
    },
    response: {
      acknowledged: "Czy oczekujace dostarczenie zostalo usuniete",
    },
    errors: {
      validation: {
        title: "Blad walidacji",
        description: "Nieprawidlowe dane potwierdzenia",
      },
      network: {
        title: "Blad sieci",
        description: "Nie mozna polaczyc sie z serwerem",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane uwierzytelnienie do potwierdzenia odbioru",
      },
      forbidden: {
        title: "Zabronione",
        description: "Mozesz potwierdzac tylko wlasne dostarczenia incognito",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono oczekujacego dostarczenia",
      },
      server: {
        title: "Blad serwera",
        description: "Nie udalo sie potwierdzic odbioru",
      },
      unknown: {
        title: "Nieznany blad",
        description: "Wystapil nieoczekiwany blad",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystapil konflikt podczas potwierdzania",
      },
    },
    success: {
      title: "Potwierdzono odbior",
      description: "Potwierdzono odbior odpowiedzi incognito",
    },
  },
};
