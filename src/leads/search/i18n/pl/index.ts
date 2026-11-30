import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zarządzanie leadami",
  tags: {
    leads: "Leady",
    search: "Szukaj",
  },
  get: {
    title: "Szukaj leadów",
    titleShort: "Szukaj po e-mailu lub nazwie",
    description: "Przeszukaj leady z filtrowaniem i stronicowaniem",
    form: {
      title: "Formularz wyszukiwania leadów",
      description: "Wprowadź kryteria wyszukiwania aby znaleźć leady",
    },
    search: {
      label: "Zapytanie wyszukiwania",
      description:
        "Szukaj po adresie e-mail, nazwie firmy, identyfikatorze leada, adresie IP lub notatkach.",
      placeholder: "Wprowadź termin wyszukiwania...",
    },
    status: {
      label: "Filtr statusu",
      description: "Filtruj leady według statusu",
    },
    limit: {
      label: "Limit wyników",
      description: "Maksymalna liczba wyników do zwrócenia (1-100)",
    },
    offset: {
      label: "Przesunięcie wyników",
      description: "Liczba wyników do pominięcia dla stronicowania",
    },
    response: {
      title: "Wyniki wyszukiwania",
      description: "Stronicowane wyniki wyszukiwania z danymi leadów",
      leads: {
        title: "Leady",
        item: "Lead",
      },
      total: "Całkowita liczba wyników",
      hasMore: "Więcej wyników dostępnych",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Autoryzacja wymagana do przeszukiwania leadów",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Podano nieprawidłowe parametry wyszukiwania",
      },
      server: {
        title: "Błąd serwera",
        description:
          "Wystąpił wewnętrzny błąd serwera podczas wyszukiwania leadów",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd podczas wyszukiwania leadów",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci podczas wyszukiwania leadów",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp zabroniony dla wyszukiwania leadów",
      },
      notFound: {
        title: "Brak wyników",
        description:
          "Nie znaleziono leadów pasujących do kryteriów wyszukiwania",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany w formularzu wyszukiwania",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych podczas wyszukiwania leadów",
      },
    },
    success: {
      title: "Wyszukiwanie zakończone",
      description: "Wyszukiwanie leadów zakończone pomyślnie",
    },
  },
  widget: {
    unnamedLead: "Kontakt bez nazwy",
    previous: "Poprzednia",
    next: "Następna",
    page: "Strona {{page}} z {{pages}}",
    title: "Szukaj leadów",
    filterLabel: "Filtr:",
    clearFilter: "Wyczyść",
    noResultsTitle: "Nie znaleziono wyników",
    noResultsSubtitle:
      "Spróbuj wpisać adres e-mail, nazwę firmy, identyfikator leada, adres IP lub fragment notatki.",
    createLead: "Utwórz lead",
    noLeadsMatchFilter: "Żadne leady nie pasują do wybranych filtrów.",
    clearFilters: "Wyczyść filtry",
    loadMore: "Załaduj więcej",
    openRateSuffix: "% otwarć",
    noEmails: "brak e-maili",
    converted: "Skonwertowany",
    emailsSentSuffix: "wysłanych",
    copyEmailTitle: "Kopiuj e-mail",
    editLeadTitle: "Edytuj lead",
    deleteLeadTitle: "Usuń lead",
    statusNew: "Nowy",
    statusPending: "Oczekujący",
    statusCampaign: "Kampania",
    statusWebUser: "Użytkownik web",
    statusNewsletter: "Newsletter",
    statusInContact: "W kontakcie",
    statusSignedUp: "Zarejestrowany",
    statusSubscribed: "Subskrybowany",
    statusUnsub: "Wypisany",
    statusBounced: "Odrzucony",
    statusInvalid: "Nieprawidłowy",
  },
  enums: {
    leadStatus: {
      new: "Nowy",
      pending: "Oczekujący",
      campaignRunning: "Kampania w toku",
      websiteUser: "Użytkownik strony",
      newsletterSubscriber: "Subskrybent newslettera",
      inContact: "W kontakcie",
      signedUp: "Zarejestrowany",
      subscriptionConfirmed: "Subskrypcja potwierdzona",
      unsubscribed: "Wypisany",
      bounced: "Niedostarczony",
      invalid: "Nieprawidłowy",
    },
  },
};
