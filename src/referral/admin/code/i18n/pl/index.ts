import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Polecenia",
  tags: {
    referral: "referral",
    admin: "admin",
    analytics: "analytics",
  },
  get: {
    title: "Raport kodu polecającego",
    titleShort: "Raport kodu",
    description:
      "Jeden kod polecający od A do Z: do kogo należy, jak kliknięcia zamieniają się w leady, rejestracje i płacących użytkowników, ile przyniósł pieniędzy, jaką prowizję wygenerował i jakie wypłaty dostał właściciel.",
    fields: {
      code: {
        label: "Kod polecający",
        description: "Kod do raportu (wielkość liter nie ma znaczenia)",
        placeholder: "Wpisz kod polecający",
      },
    },
    response: {
      window: "Okres",
      header: "Kod",
      kpis: "Kluczowe liczby",
      funnel: "Lejek",
      trend: "Trend",
      balance: "Saldo właściciela",
      earningsByLevel: "Prowizja wg poziomu",
      referredUsers: "Poleceni użytkownicy",
      referredTotal: "Poleceni użytkownicy łącznie",
      payouts: "Wypłaty właściciela",
    },
    widget: {
      owner: "Właściciel",
      ownerEmail: "E-mail właściciela",
      label: "Etykieta",
      noLabel: "Brak etykiety",
      bonus: "Bonus za rejestrację",
      bonusValue: "+{{credits}} kredytów z pierwszym planem",
      noBonus: "Brak",
      status: "Status",
      active: "Aktywny",
      inactive: "Nieaktywny",
      created: "Utworzono",
      uses: "Przypisane rejestracje",
      editBonus: "Zmień bonus",
      reassign: "Przypisz kod komuś innemu",
      balance: {
        pending: "Wstrzymane (okres na zwroty)",
        available: "Dostępne przed kolejką",
        overCommitted:
          "Otwarte wnioski przekraczają potwierdzone saldo. Nie zatwierdzaj wszystkich.",
        low: "Po otwartych wnioskach zostaje niewiele. Sprawdź je przed zatwierdzeniem.",
        covered: "Saldo pokrywa otwarte wnioski.",
      },
      levels: {
        subtitle: "Wygenerowana przez użytkowników tego kodu, ten okres",
        dimension: "Poziom",
        direct: "Bezpośrednio (właściciel kodu)",
        upline: "Upline {{level}}",
        count: "Płatności",
        total: "Zarobione",
        pending: "Wstrzymane",
        confirmed: "Potwierdzone",
        canceled: "Anulowane",
      },
      users: {
        subtitle:
          "Cały okres, najwięcej płacący na górze. {{shown}} z {{total}}.",
        dimension: "Użytkownik",
        payments: "Płatności",
        revenue: "Przychód",
        commission: "Prowizja",
        signedUpAt: "Rejestracja",
      },
      payouts: {
        subtitle: "Wszystkie wnioski tego partnera",
        amount: "Kwota",
        openAll: "Otwórz w wypłatach",
        requestedAt: "Złożono",
        processedAt: "Rozpatrzono",
        paidIn: "Waluta wypłaty",
      },
      pickCode: "Wybierz kod z tabeli w przeglądzie albo wpisz go powyżej.",
      pickTitle: "Nie wybrano kodu",
      browseCodes: "Przeglądaj kody",
      subtitle:
        "Kliknięcia, rejestracje, przychód, prowizja i saldo partnera dla jednego kodu.",
      loading: "Wczytywanie raportu kodu",
    },
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź kod i okres",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się jako admin, żeby zobaczyć analitykę poleceń",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description: "Analitykę poleceń widzą tylko admini",
    },
    notFound: {
      title: "Nie znaleziono kodu",
      description: "Żaden kod polecający nie pasuje",
    },
    conflict: {
      title: "Konflikt",
      description: "Dane zmieniły się podczas wczytywania, spróbuj ponownie",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zbudować raportu kodu",
    },
    network: {
      title: "Błąd sieci",
      description: "Żądanie nie dotarło do serwera",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś nieoczekiwanie poszło nie tak",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany",
    },
    codeNotFound: "Kod polecający {{code}} nie istnieje",
  },
  success: {
    title: "Wczytano",
    description: "Raport kodu wczytany",
  },
};
