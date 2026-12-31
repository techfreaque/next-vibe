import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
  conversations: "Nowe rozmowy",
  reported: "Zgłoszone umiejętności",
  clear: "Brak zgłoszonych umiejętności.",
  unavailable: "Stan moderacji jest niedostępny.",
  failed: "Nie udało się wczytać aktywności AI.",
  moderation: "Moderacja",
  reportedTotal: "Zgłoszone umiejętności: {{count}}",
  reviewSkills: "Sprawdź zgłoszone umiejętności",
  reviewChats: "Otwórz moderację czatów",
  conversationActivity: "Aktywność w rozmowach",
  needsYou: "Do zrobienia",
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
  failedAccount:
    "Odpowiedzi przerwane, bo dostawca odrzucił Twoje konto: {{count}}",
  failedError: "Odpowiedzi zakończone błędem: {{count}}",
  failedErrorHint:
    "Przyczynę pokazuje dziennik błędów. Jeśli to się powtarza, udostępnij inny model.",
  otherModels: "Inne modele",
  openErrorLog: "Otwórz dziennik błędów",
  failedRefused: "Pytania odrzucone przez zasady dostawcy: {{count}}",
  failedRefusedHint: "Udostępnij do nich inny model.",
  openModels: "Otwórz modele",
};
