import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Odzyskaj zlecenie multimedialne",
  action: "Odzyskaj",
  description:
    "Pobiera wideo, utwór lub dźwięk, który dostawca ukończył, gdy już przestaliśmy czekać. Plik trafia za darmo do historii Studia użytkownika.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "ID generacji w Studiu",
      description: "ID nieudanej lub zawieszonej generacji w Studiu.",
    },
    recovered: { label: "Odzyskano" },
    url: { label: "Zapisany plik" },
    bytes: { label: "Rozmiar" },
    attempts: { label: "Odpowiedzi dostawców" },
  },
  states: {
    ready: "gotowe, odzyskane",
    running: "wciąż trwa",
    failed: "nieudane u dostawcy",
    noRetriever: "brak podłączonego API do pobrania",
  },
  result: {
    yes: "Tak",
    no: "Nie",
    noRoutes: "Ten model nie ma w katalogu żadnego dostawcy.",
  },
  success: {
    title: "Sprawdzono u dostawcy",
    description: "Odpowiedź dostawcy dla tego zlecenia znajdziesz poniżej.",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się na konto administratora.",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description: "Tylko administratorzy mogą odzyskiwać zlecenia.",
    },
    server: {
      title: "Odzyskanie nie powiodło się",
      description: "Przyczynę znajdziesz w logach serwera.",
    },
    unknown: {
      title: "Odzyskanie nie powiodło się",
      description: "Przyczynę znajdziesz w logach serwera.",
    },
    validation: {
      title: "Nieprawidłowe ID",
      description: "Podaj UUID generacji w Studiu.",
    },
    notFound: {
      title: "Nie znaleziono generacji",
      description: "Żadna generacja w Studiu nie ma tego ID.",
    },
    conflict: {
      title: "Już ukończone",
      description: "Ta generacja ma już swój plik.",
    },
    network: {
      title: "Błąd sieci",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unsaved: {
      title: "Niezapisane zmiany",
      description: "Najpierw wyślij lub odrzuć formularz.",
    },
    alreadyCompleted: {
      description: "Ta generacja jest już ukończona.",
    },
    noProviderJob: {
      description:
        "Ta generacja nie ma ID zlecenia u dostawcy, więc nie da się o nią zapytać.",
    },
    unsupportedKind: {
      description: "Odzyskać można tylko generacje wideo, muzyki i dźwięku.",
    },
  },
};
