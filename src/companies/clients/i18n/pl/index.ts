import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Klienci",
  },
  get: {
    title: "Przegląd klientów",
    titleShort: "Klienci",
    description:
      "Wszystkie firmy, którym prowadzisz księgi: otwarte pozycje, terminy deklaracji i stan zamknięcia. Otwórz wiersz, aby zobaczyć listę zadań firmy.",
    success: "Klienci wczytani",
    show: "Odśwież",
    empty: "Nie znaleziono firm",
    emptyHint:
      "Widzisz firmy, w których jesteś członkiem. Poproś klienta o zaproszenie jako księgowy.",
  },
  fields: {
    search: "Szukaj",
    searchPlaceholder: "Nazwa firmy",
    onlyOpen: "Tylko z otwartymi pozycjami",
    onlyOpenHint: "Ukrywa firmy bez zadań.",
    clients: "Otwarte sprawy według klientów",
    totals: "Sumy",
  },
  totals: {
    companies: "Obsługiwane firmy",
    withOpenItems: "{{count}} z otwartymi pozycjami",
    taxFilingsDue: "Deklaracje do złożenia",
    documentsToBook: "Dokumenty i operacje bankowe do zaksięgowania",
    periodsToClose: "Miesiące do zamknięcia",
  },
  columns: {
    company: "Firma",
    role: "Twoja rola",
    openItems: "Otwarte pozycje",
    overdueInvoices: "Zaległe faktury",
    billsToPay: "Faktury zakupowe do zapłaty",
    toBook: "Do zaksięgowania",
    tax: "Deklaracje",
    close: "Zamknięcie",
  },
  tax: {
    none: "Nic do złożenia",
    due: "Do złożenia: {{count}}, najbliższa {{date}}",
    count: "Do złożenia: {{count}}",
  },
  close: {
    open: "Otwarte minione miesiące: {{count}}",
    closedThrough: "Zamknięte do {{period}}",
    none: "Żaden miesiąc jeszcze nie zamknięty",
  },
  roles: {
    owner: "Właściciel",
    admin: "Administrator",
    accountant: "Księgowy",
    member: "Członek",
    viewer: "Podgląd",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Niektóre pola są niepoprawne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zobaczyć klientów.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Nie możesz otworzyć tego przeglądu.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nic nie znaleziono.",
    },
    server: {
      title: "Przegląd nie powiódł się",
      description:
        "Nie udało się wczytać przeglądu klientów. Spróbuj ponownie.",
    },
    unknown: {
      title: "Coś poszło nie tak",
      description: "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Zmienione w międzyczasie",
      description: "Dane się zmieniły. Odśwież i spróbuj ponownie.",
    },
  },
};
