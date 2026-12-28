import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Nasłuch zdarzeń sandboxa Whop",
  titleShort: "Nasłuch zdarzeń sandboxa Whop",
  description: "Przekazuje zdarzenia z sandboxa Whop do lokalnego webhooka.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "Identyfikatory zamówień",
        description:
          "Odzyskaj tylko wskazane zamówienia. Oddziel identyfikatory przecinkami.",
      },
      command: {
        label: "Polecenie",
      },
      events: {
        label: "Typy zdarzeń",
        description: "Opcjonalna lista zdarzeń Whop rozdzielonych przecinkami.",
      },
      port: {
        label: "Port lokalny",
        description: "Port serwera deweloperskiego.",
      },
    },
  },
  errors: {
    validation: {
      title: "Nieprawidłowe opcje",
      description:
        "Podaj obsługiwane typy zdarzeń Whop rozdzielone przecinkami.",
    },
    network: {
      title: "Błąd połączenia",
      description:
        "Nie udało się pobrać danych z sandboxa Whop (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description:
        "Użyj serwera deweloperskiego i danych dostępowych sandboxa Whop.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Użyj serwera deweloperskiego i danych dostępowych sandboxa Whop.",
    },
    notFound: {
      title: "Nasłuch niedostępny",
      description:
        "Ustaw WHOP_SANDBOX_API_KEY oraz WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Błąd nasłuchu",
      description: "Nie udało się zaktualizować lokalnego stanu nasłuchu Whop.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Nie udało się zaktualizować lokalnego stanu nasłuchu Whop.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Nasłuch zakończony",
    },
    conflict: {
      title: "Nasłuch już działa",
      description: "Nasłuch Whop już działa na porcie {{port}}.",
    },
    sandboxOnly:
      "Użyj serwera deweloperskiego i danych dostępowych sandboxa Whop.",
    credentials: "Ustaw WHOP_SANDBOX_API_KEY oraz WHOP_SANDBOX_WEBHOOK_SECRET.",
    events: "Podaj obsługiwane typy zdarzeń Whop rozdzielone przecinkami.",
    running: "Nasłuch Whop już działa na porcie {{port}}.",
    state: "Nie udało się zaktualizować lokalnego stanu nasłuchu Whop.",
    account: "Nie udało się odczytać konta sandboxa Whop (HTTP {{status}}).",
    poll: "Nie udało się pobrać danych z sandboxa Whop (HTTP {{status}}).",
  },
  success: {
    title: "Nasłuch zakończony",
    description: "Zatrzymano nasłuch sandboxa Whop.",
  },
  status: {
    filtered: "Nasłuch wybranych zamówień sandboxa Whop na porcie {{port}}.",
    conflict:
      "Przed odzyskaniem należy sprawdzić kilka opłaconych zamówień w sandboxie: {{checkouts}}.",
    started: "Nasłuch sandboxa Whop na porcie {{port}}.",
    snapshots:
      "Nasłuch sandboxa Whop na porcie {{port}} przez płatności i członkostwa (rejestracja lub odczyt webhooka: HTTP {{status}}).",
    stopped: "Zatrzymano nasłuch sandboxa Whop.",
    missingBody:
      "Nie można odczytać treści dostawy Whop. Sprawdzam płatności i członkostwa.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → brak potwierdzenia lokalnego webhooka",
  },
};
