import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    setup: "Konfiguracja",
  },
  get: {
    title: "Twój agent do kodu",
    description:
      "Skonfiguruj agenta do kodu, który działa na Twoim abonamencie Claude, ChatGPT lub Gemini.",
    intro:
      "Wykorzystaj abonament, za który już płacisz. Agent pracuje w folderze Twojego projektu, a jego odpowiedzi nie kosztują kredytów.",
  },
  post: {
    title: "Zapisz agenta do kodu",
    description:
      "Zapisuje agenta na własnym abonamencie jako ulubiony wariant Vibe Coder.",
    saved: "Agent zapisany",
  },
  fields: {
    provider: {
      label: "Twój abonament",
      description: "Abonament, na którym działa agent.",
    },
    cwd: {
      label: "Folder projektu",
      description:
        "Pełna ścieżka folderu na tym komputerze, w którym pracuje agent.",
    },
    sandbox: {
      label: "Co może robić?",
      description: "Ile agent może zmienić na tym komputerze.",
    },
    effort: {
      label: "Wysiłek myślenia",
      description:
        "Im wyższy, tym dłużej myśli i szybciej zużywa abonament. Domyślny wystarcza do większości zadań.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro lub Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus lub Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro lub Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Tylko odczyt",
      description: "Czyta pliki i odpowiada. Niczego nie zmienia.",
    },
    "workspace-write": {
      label: "Edycja tego projektu",
      description: "Zmienia pliki tylko w folderze projektu.",
    },
    "danger-full-access": {
      label: "Pełny dostęp",
      description:
        "Może zmienić każdy plik i uruchomić każde polecenie na tym komputerze.",
    },
  },
  effort: {
    auto: "Domyślny",
    low: "Niski",
    medium: "Średni",
    high: "Wysoki",
    xhigh: "Bardzo wysoki",
    max: "Maksymalny",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Zalogowano jako {{email}}",
    signedIn: "Zalogowano",
    signedOut: "Nie zalogowano",
    notInstalled: "Nie zainstalowano",
  },
  setup: {
    installHint:
      "Na tym komputerze nie ma jeszcze {{name}}. Zainstaluj i otwórz tę stronę ponownie.",
    install: "Zainstaluj {{name}}",
    signIn: "Zaloguj się",
    signInHint:
      "Zaloguj się na konto z planem {{plan}}. Zajmie to około minuty.",
    save: "Zapisz i używaj",
    saving: "Zapisywanie…",
    ready: "{{name}} jest gotowy i wybrany do następnego czatu.",
    startChat: "Zacznij czat",
    edit: "Zmień ustawienia",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe żądanie",
      description: "Sprawdź folder i poziom dostępu.",
    },
    network: {
      title: "Błąd połączenia",
      description: "Nic nie zapisano. Sprawdź połączenie i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, żeby skonfigurować agenta.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Tylko administratorzy mogą skonfigurować agenta.",
    },
    notFound: {
      title: "Nie znaleziono agenta",
      description: "Tego agenta już nie ma. Skonfiguruj go od nowa.",
    },
    server: {
      title: "Coś poszło nie tak",
      description: "Nic nie zapisano. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Nic nie zapisano. Spróbuj ponownie.",
    },
    unsaved: {
      title: "Niezapisane zmiany",
      description: "Twoje zmiany nie są jeszcze zapisane.",
    },
    conflict: {
      title: "Agent się zmienił",
      description:
        "Agenta zmieniono w innym miejscu. Odśwież i spróbuj ponownie.",
    },
    folderMissing:
      "Na tym komputerze nie ma folderu {{folder}}. Sprawdź ścieżkę.",
    access:
      "Na tym komputerze nie da się tak ograniczyć {{name}}. Wybierz inny poziom dostępu.",
  },
};
