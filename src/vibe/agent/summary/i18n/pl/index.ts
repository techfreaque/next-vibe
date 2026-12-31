import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  modelsNote:
    "{{total}} ze wszystkimi dostawcami. Głosy jednego silnika liczą się raz.",
  get: {
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description:
          "Musisz być zalogowany, aby uzyskać dostęp do niestandardowych skilli",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do dostępu do tego zasobu",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Żądany zasób nie został znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił błąd podczas pobierania skilla",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt z bieżącym stanem",
      },
    },
  },
  title: "Przegląd AI",
  description:
    "Zobacz, co wymaga działania, kto korzysta z AI i ile to kosztuje.",
  models: "Dostępne modele",
  providers: "Podłączeni dostawcy",
  skills: "Opublikowane umiejętności społeczności",
  conversations: "Nowe czaty",
  reported: "Zgłoszone umiejętności",
  clear: "Brak zgłoszonych umiejętności.",
  unavailable: "Stan moderacji jest niedostępny.",
  failed: "Nie udało się wczytać aktywności AI.",
  moderation: "Moderacja",
  reportedTotal: "Zgłoszone umiejętności: {{count}}",
  reviewSkills: "Sprawdź zgłoszone umiejętności",
  reviewChats: "Otwórz moderację czatów",
  conversationActivity: "Aktywność w czatach",
  needsYou: "Do zrobienia, ostatnie 24 godziny",
  nothingToDo: "Wszystko działa. Nie ma nic do zrobienia.",
  noProvider: "Nie podłączono żadnego dostawcy AI",
  noProviderHint: "Podłącz dostawcę, żeby inni mogli zacząć.",
  openProviders: "Otwórz dostawców",
  providerHint: {
    key: "Wpisz nowy klucz.",
    balance: "Doładuj saldo.",
    account: "Sprawdź tam saldo i limity swojego konta.",
  },
  failedAnswers: "Nieudane odpowiedzi",
  failedAccount: "Dostawca odrzuca Twoje konto. Nieudane odpowiedzi: {{count}}",
  failedAccountOf:
    "{{provider}} odrzuca Twoje konto. Nieudane odpowiedzi: {{count}}",
  failedProviderUnknown:
    "Nie zapisano, który to dostawca. Sprawdź saldo u każdego.",
  failedAgentAccount:
    "Konto agenta programującego nie może używać modelu. Nieudane odpowiedzi: {{count}}",
  failedNotSaved: "Odpowiedzi, których nie zapisano: {{count}}",
  openErrors: "Otwórz raporty o błędach",
  failedError: "Odpowiedzi zakończone błędem: {{count}}",
  failedRefused: "Pytania odrzucone przez zasady dostawcy: {{count}}",
  failedMostly: "Głównie {{models}}.",
  failedLast: "Ostatnio {{when}}.",
  moreToDo: "Pozostałe sprawy: {{count}}",
  openFailed: "Pokaż odpowiedzi",
  openModels: "Otwórz modele",
  failures: {
    days: "Dzień trwa od północy do północy UTC, godziny pokazujemy w Twojej strefie czasowej.",
    title: "Nieudane odpowiedzi",
    description:
      "Które odpowiedzi się nie udały, kiedy, z jakim modelem i dlaczego.",
    all: "Wszystkie",
    kind: "Co się stało",
    kindHint: "Pokaż tylko odpowiedzi, które nie udały się w ten sposób.",
    at: "Czas",
    model: "Model",
    provider: "Dostawca",
    reason: "Przyczyna",
    total: "Nieudane",
    last: "Ostatnio",
    byModel: "Według modelu",
    answers: "Odpowiedzi",
    reasonsList: "Co się nie udało i dlaczego",
    next: "Następny krok",
    shown: "Wyświetlono: „{{text}}”",
    advice: {
      agentAccount: "Zaloguj konto, którego subskrypcja obejmuje ten model.",
      errorLog: "Zajrzyj do raportów o błędach tej instalacji.",
      passed: "Samo minie.",
      account: "Sprawdź saldo i limity u dostawcy.",
      otherModel: "Udostępnij inny model.",
      wait: "Samo minie. Jeśli nie, udostępnij inny model.",
    },
    notRecorded: "Nie zapisano",
    none: "W tym okresie wszystkie odpowiedzi się udały.",
    said: "Dostawca napisał: „{{text}}”",
    kinds: {
      account: "Konto odrzucone",
      error: "Błąd",
      refused: "Pytanie odrzucone",
    },
    reasons: {
      agentStopped:
        "Agent programujący został zatrzymany w trakcie odpowiedzi.",
      planLimit: "Subskrypcja agenta programującego osiągnęła limit.",
      notInPlan: "Konto agenta programującego nie może używać tego modelu.",
      account:
        "Dostawca odrzucił Twoje konto, zwykle z powodu salda albo limitu.",
      paused: "Dostawca wstrzymał tę grupę modeli dla Twojego konta.",
      modelDown: "Dostawca nie mógł uruchomić tego modelu.",
      busy: "Dostawca był przeciążony.",
      connection: "Połączenie z dostawcą zostało przerwane.",
      empty: "Model skończył, nic nie pisząc.",
      outputLimit: "Model zużył swój limit długości, zanim napisał odpowiedź.",
      invalid: "Dostawca odrzucił zapytanie jako nieprawidłowe.",
      refused: "Dostawca odrzucił zapytanie według własnych zasad.",
      notSaved: "Nie udało się zapisać odpowiedzi w bazie danych.",
      timeout: "Dostawca zbyt długo nie odpowiadał.",
      restart:
        "Serwer zatrzymał się lub uruchomił ponownie w trakcie odpowiedzi.",
      unknown: "Dostawca nie podał przyczyny.",
    },
  },
};
