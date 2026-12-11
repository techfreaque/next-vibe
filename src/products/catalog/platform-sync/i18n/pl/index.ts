import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Produkty",
  tags: {
    products: "produkty",
    admin: "admin",
  },
  post: {
    title: "Przenieś plany i pakiety do katalogu",
    titleShort: "Synchronizacja planów",
    description:
      "Zapisuje każdy plan i pakiet kredytów z konfiguracji cen w katalogu produktów, z jedną ceną na walutę. Wycofane pozycje są wyłączane. Działa codziennie.",
    response: {
      companies: "Firmy",
      created: "Utworzone produkty",
      updated: "Zaktualizowane produkty",
      prices: "Zapisane ceny",
      deactivated: "Wyłączone",
    },
    widget: {
      hint: "Działa codziennie sama. Możesz uruchomić ręcznie: wiersze są dopasowywane po SKU, nigdy nie powstają duplikaty.",
      submit: "Synchronizuj teraz",
      summary:
        "{{companies}} firm, {{created}} utworzonych, {{updated}} zaktualizowanych, {{prices}} cen, {{deactivated}} wyłączonych",
    },
  },
  catalog: {
    monthly: "{{name}} (miesięcznie)",
    yearly: "{{name}} (rocznie)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} kredytów co miesiąc, płatność miesięczna.",
    descYearly: "{{credits}} kredytów co miesiąc, płatność raz w roku.",
    descOneTime:
      "{{credits}} kredytów, jednorazowe doładowanie dla subskrybentów.",
  },
  task: {
    description:
      "Utrzymuje katalog produktów zgodny z cenami planów i pakietów",
  },
  errors: {
    validation: {
      title: "Błędne dane",
      description: "Sprawdź zapytanie",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się jako admin",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description: "Tylko admin może synchronizować katalog planów",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono zasobu",
    },
    conflict: {
      title: "Konflikt",
      description: "Dane się zmieniły, uruchom ponownie",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zsynchronizować katalogu planów",
    },
    network: {
      title: "Błąd sieci",
      description: "Zapytanie nie dotarło do serwera",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany",
    },
  },
  success: {
    title: "Zsynchronizowano",
    description: "Katalog planów jest aktualny",
  },
};
