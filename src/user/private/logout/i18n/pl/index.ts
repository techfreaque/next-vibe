import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wylogowanie użytkownika",
  titleShort: "Wyloguj",
  description: "Wylogowuje bieżącego użytkownika i unieważnia jego sesję",
  category: "Zarządzanie użytkownikami",
  tag: "wylogowanie",
  logoutButton: "Wyloguj",
  loggingOut: "Wylogowywanie…",
  retry: {
    title: "Nie udało się wylogować",
    description:
      "Nadal jesteś zalogowany. Spróbujemy ponownie, gdy tylko wrócisz do sieci.",
    action: "Spróbuj ponownie",
  },
  response: {
    title: "Wynik wylogowania",
    description: "Potwierdza zakończenie sesji",
    success: "Gotowe",
    message: "Wiadomość",
    sessionsCleaned: "Zakończone sesje",
    nextSteps: "Zalecane kolejne kroki po wylogowaniu",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Żądanie wylogowania zawiera nieprawidłowe dane",
    },
    unauthorized: {
      title: "Nie jesteś zalogowany",
      description: "Musisz być zalogowany, aby się wylogować",
    },
    internal: {
      title: "Wewnętrzny błąd serwera",
      description: "Wystąpił błąd wewnętrzny podczas wylogowywania",
      detail: "Wylogowanie nie powiodło się: {{error}} (użytkownik {{userId}})",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieoczekiwany błąd podczas wylogowywania",
    },
    session_deletion_failed: {
      title: "Nie udało się usunąć sesji",
      description: "Nie udało się usunąć sesji użytkownika",
    },
    conflict: {
      title: "Konflikt podczas wylogowania",
      description: "Wystąpił konflikt podczas wylogowywania",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień, by zakończyć tę sesję",
    },
    network_error: {
      title: "Błąd połączenia",
      description: "Błąd sieci podczas wylogowywania",
    },
    not_found: {
      title: "Nie znaleziono sesji",
      description: "Brak aktywnej sesji do zakończenia",
    },
    server_error: {
      title: "Błąd serwera",
      description: "Wewnętrzny błąd serwera podczas wylogowywania",
    },
    unsaved_changes: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
    invalid_user: {
      title: "Nieprawidłowy użytkownik",
      description: "Użytkownik jest nieprawidłowy lub nie istnieje",
    },
  },
  success: {
    title: "Wylogowano",
    description: "Wylogowałeś się",
    message: "Użytkownik został pomyślnie wylogowany",
  },
};
