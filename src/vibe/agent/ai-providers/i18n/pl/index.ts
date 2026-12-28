import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "Dostawcy AI" },
  list: {
    title: "Dostawcy AI",
    description:
      "Wszyscy dostawcy AI w jednym miejscu: logowania, limity, klucze API i salda. Na górze to, czym trzeba się zająć.",
    refresh: "Sprawdź ponownie",
    refreshDescription:
      "Zapytaj wszystkich dostawców jeszcze raz, zamiast pokazywać dane z ostatniej minuty.",
    subscriptions: "Subskrypcje",
    quotas: "Limity",
    keys: "Klucze API",
    writable: "Tutaj można zapisywać klucze",
    attention: "Wymaga uwagi",
    rules: "Zasady użycia",
    back: "Wstecz",
    notInstalled: "Nie zainstalowano na tym serwerze",
    signedOut: "Wylogowano",
    signedIn: "Zalogowano",
    signIn: "Zaloguj się",
    signInAgain: "Zaloguj się ponownie",
    addAccount: "Dodaj konto",
    addKey: "Dodaj klucz",
    replaceKey: "Zmień klucz",
    openAccount: "Otwórz konto",
    readOnly: "Ten serwer bierze klucze ze swojego środowiska. Zmień je tam.",
    balance: "Saldo {{amount}}",
    credits: "Kredyty: {{amount}}",
    lowBelow: "Niskie poniżej {{amount}}",
    pausedUntil: "Wstrzymano do {{time}}",
    asOf: "Stan na {{time}}",
    states: {
      rejected: "Klucz odrzucony",
      empty: "Saldo wyczerpane",
      paused: "Dostawca odmawia",
      low: "Niskie saldo",
      unreachable: "Brak odpowiedzi",
      restart: "Zapisany, zadziała po restarcie",
      working: "Działa",
      saved: "Zapisany, brak darmowego testu",
      missing: "Brak klucza",
    },
  },
  key: {
    title: "Klucz dostawcy",
    description:
      "Sprawdza klucz API u dostawcy i go zapisuje. Odrzucony klucz nie zostaje zapisany.",
    envKey: "Ustawienie",
    envKeyDescription:
      "Nazwa ustawienia klucza, na przykład OPENROUTER_API_KEY.",
    apiKey: "Klucz API",
    apiKeyDescription: "Przed zapisaniem sprawdzamy go darmowym zapytaniem.",
    provider: "Dostawca",
    checked: "Sprawdzony u dostawcy",
    balance: "Saldo",
    submit: "Sprawdź i zapisz",
    saved: "Klucz zapisany.",
    savedWorks: "{{provider}} przyjął klucz. Jest zapisany.",
    savedUnchecked:
      "Klucz {{provider}} jest zapisany. Tu nie ma darmowego testu, więc dopiero pierwsze zapytanie pokaże, czy działa.",
    restart: "Uruchom serwer ponownie, żeby go użyć.",
    getKey: "Zdobądź klucz w {{provider}}",
    errors: {
      unknownProvider: "Żaden dostawca nie używa tego ustawienia.",
      rejected:
        "{{provider}} odrzucił ten klucz. Nic się nie zmieniło. Sprawdź, czy skopiowano go w całości.",
    },
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje wartości albo jest nieprawidłowa.",
    },
    network: {
      title: "Brak połączenia",
      description: "Serwer nie odpowiada.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, żeby zarządzać dostawcami.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Dostawcami zarządzają tylko administratorzy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Taki dostawca nie istnieje.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się wczytać lub zapisać dostawców.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ustawienia zmieniły się w międzyczasie. Odśwież i spróbuj ponownie.",
    },
  },
};
