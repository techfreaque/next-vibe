import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Polecenia",
  tags: {
    referral: "polecenia",
    admin: "admin",
  },
  post: {
    title: "Przypisz rejestracje ze strony do kodu",
    titleShort: "Przypisz rejestracje",
    description:
      "Przypisuje do kodu partnera wszystkich, których przyprowadziła jego strona, razem z prowizją od tego, co już zapłacili. Kto ma już polecającego, zostaje przy nim. Domyślnie próba.",
    fields: {
      code: {
        label: "Kod polecający",
        description: "Własny kod partnera. Partner tworzy go na swoim koncie.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Adresy stron",
        description: "Nazwy hostów stron partnera, oddzielone przecinkami",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Pierwsza wizyta od",
        description:
          "Tylko osoby, które pierwszy raz przyszły tego dnia lub później",
      },
      to: {
        label: "Pierwsza wizyta do",
        description:
          "Tylko osoby, które pierwszy raz przyszły tego dnia lub wcześniej",
      },
      undoMovedAt: {
        label: "Cofnij przypisanie",
        description:
          "Czas przypisania pokazany po operacji. Adresy stron zostaw wtedy puste.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Próba",
        description: "Pokaż sumy bez wprowadzania zmian",
      },
    },
    response: {
      dryRunApplied: "Próba",
      undone: "Cofnięto",
      transferCode: "Kod polecający",
      ownerEmail: "Właściciel kodu",
      accounts: "Konta z tych stron",
      alreadyReferred: "Mają już polecającego",
      ownAccounts: "Własne konta partnera",
      moved: "Konta dla kodu",
      takenBack: "Cofnięte konta",
      payers: "Płacący klienci",
      payments: "Płatności z prowizją",
      paymentsLeftOut: "Pominięte płatności",
      revenueUsdCents: "Zapłacono",
      commissionUsdCents: "Prowizja",
      keptConfirmed: "Zostają, prowizja już potwierdzona",
      movedAt: "Czas przypisania",
    },
    widget: {
      hint: "Sprawdź, czy strony należą do właściciela kodu. Najpierw uruchom próbę, potem ją wyłącz i przypisz konta.",
      submit: "Przypisz rejestracje",
      preview: "Próba. Nic się nie zmieniło.",
      nothing: "Nie ma kogo przypisać. Nic się nie zmieniło.",
      done: "Konta przypisane.",
      undone: "Przypisanie cofnięte.",
      movedAt: "Czas przypisania: {{at}}",
    },
    note: "Konta z {{hosts}} przypisane do kodu {{code}}: {{people}}. Płatności z prowizją: {{payments}}. Czas przypisania: {{at}}.",
    noteUndo:
      "Przypisanie z {{at}} do kodu {{code}} cofnięte. Cofnięte konta: {{people}}. Usunięte prowizje: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź kod, adresy stron i daty",
    },
    unauthorized: {
      title: "Niezalogowany",
      description: "Zaloguj się jako admin, by przypisywać rejestracje",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description: "Tylko admini mogą przypisywać rejestracje do kodu",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Taki kod lub przypisanie nie istnieje",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ktoś w międzyczasie dostał polecającego. Nic się nie zmieniło. Uruchom ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się przypisać rejestracji. Nic się nie zmieniło.",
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
    hostsOrUndo:
      "Podaj adresy stron albo czas przypisania, które chcesz cofnąć",
    transferNotFound: "Kod {{code}} nie ma przypisania z tego czasu",
  },
  success: {
    title: "Gotowe",
    description: "Gotowe",
  },
};
