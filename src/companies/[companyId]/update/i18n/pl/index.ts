import { translations as companyTranslations } from "@/companies/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Właściciel",
      admin: "Administrator",
      member: "Członek",
      accountant: "Księgowy",
      viewer: "Obserwator",
    },
  },
  tags: {
    companies: "Firmy",
    update: "Edytuj",
    management: "Zarządzanie",
  },
  patch: {
    logo: {
      label: "Logo",
      description:
        "Widoczne na fakturach, korektach i ofertach. PNG, JPG, WebP lub SVG.",
      remove: "Usuń logo",
      removed: "Logo zniknie po zapisaniu.",
      notReadable:
        "Nie możemy odczytać tego pliku jako obrazu. Wybierz PNG, JPG, WebP lub SVG.",
    },
    title: "Edytuj firmę",
    titleShort: "Edytuj firmę",
    description:
      "Nazwa, adres, numery podatkowe i logo Twojej firmy. Zmieniać je mogą właściciele i administratorzy.",
    companyId: {
      label: "ID firmy",
      description: "Firma do edycji",
    },
    name: {
      label: "Nazwa firmy",
      description: "Prawna nazwa firmy",
      placeholder: "Przykład Sp. z o.o.",
    },
    type: {
      label: "Komu sprzedajesz?",
      description: "Model biznesowy",
      placeholder: "Wybierz typ",
    },
    vatNumber: {
      label: "NIP",
      description: "Numer identyfikacji podatkowej VAT",
      placeholder: "PL1234567890",
    },
    sections: {
      additional: "Dodatkowe dane firmy",
      identity: "Dane prawne i podatkowe",
      address: "Adres firmy",
      contact: "Dane kontaktowe",
    },
    taxId: {
      label: "Numer podatkowy (NIP)",
      description: "Krajowy identyfikator podatkowy",
      placeholder: "5250001009",
    },
    registrationNumber: {
      label: "Numer rejestrowy",
      description: "Numer KRS, REGON lub odpowiednik",
      placeholder: "KRS 0000123456",
    },
    fiscalYearStart: {
      label: "Początek roku obrotowego",
      description: "Pierwszy miesiąc roku obrotowego",
      placeholder: "Styczeń",
    },
    addressLine1: {
      label: "Ulica i numer",
      description: "Adres siedziby widoczny na fakturach",
      placeholder: "",
    },
    addressLine2: {
      label: "Dodatkowa linia adresu",
      description: "Lokal, piętro lub dodatkowe dane",
      placeholder: "",
    },
    postalCode: {
      label: "Kod pocztowy",
      description: "Kod pocztowy siedziby",
      placeholder: "",
    },
    city: {
      label: "Miasto",
      description: "Miejscowość",
      placeholder: "",
    },
    region: {
      label: "Województwo lub region",
      description: "Opcjonalny region lub województwo",
      placeholder: "",
    },
    country: {
      label: "Kraj",
      description: "Kraj rejestracji",
      placeholder: "Wybierz kraj",
    },
    currency: {
      label: "Domyślna waluta",
      description: "Główna waluta do fakturowania",
      placeholder: "EUR",
    },
    email: {
      label: "E-mail firmy",
      description: "Główny firmowy adres e-mail",
      placeholder: "kontakt@firma.pl",
    },
    phone: {
      label: "Telefon firmy",
      description: "Główny firmowy numer telefonu",
      placeholder: "+48 22 123 4567",
    },
    website: {
      label: "Strona internetowa",
      description: "Adres strony internetowej firmy",
      placeholder: "https://firma.pl",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź formularz i spróbuj ponownie",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby edytować dane firmy",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Wymagana rola Administratora lub Właściciela",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt danych",
      },
      server: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Sprawdź połączenie i spróbuj ponownie",
      },
      notFound: {
        title: "Firma nie znaleziona",
        description: "Ta firma nie istnieje",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Firma zaktualizowana",
      description: "Dane firmy zapisane pomyślnie",
    },
    response: {
      id: "ID firmy",
      name: "Nazwa firmy",
    },
    widget: {
      next: "Zmiany w danych firmy {{name}} zostały zapisane. Możesz je sprawdzić lub wystawić fakturę.",
      back: "Wróć",
      successLabel: "Firma zaktualizowana",
      viewCompany: "Zobacz firmę",
    },
  },
};
