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
    create: "Utwórz",
  },
  post: {
    title: "Utwórz firmę",
    titleShort: "Utwórz firmę",
    description:
      "Zarejestruj nową firmę. Automatycznie zostaniesz jej właścicielem.",
    name: {
      label: "Nazwa firmy",
      description: "Prawna nazwa firmy",
      placeholder: "Przykład Sp. z o.o.",
    },
    type: {
      label: "Komu sprzedajesz?",
      description: "Model biznesowy (B2B, B2C lub osoba fizyczna)",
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
      placeholder: "ul. Marszałkowska 12",
    },
    addressLine2: {
      label: "Dodatkowa linia adresu",
      description: "Lokal, piętro lub dodatkowe dane",
      placeholder: "lok. 4",
    },
    postalCode: {
      label: "Kod pocztowy",
      description: "Kod pocztowy siedziby",
      placeholder: "00-001",
    },
    city: {
      label: "Miasto",
      description: "Miejscowość",
      placeholder: "Warszawa",
    },
    region: {
      label: "Województwo lub region",
      description: "Opcjonalny region lub województwo",
      placeholder: "Mazowieckie",
    },
    country: {
      label: "Kraj",
      description: "Kraj rejestracji firmy",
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
        description: "Sprawdź pola formularza i spróbuj ponownie",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby utworzyć firmę",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tworzenia firmy",
      },
      conflict: {
        title: "Już istnieje",
        description: "Firma o tej nazwie już istnieje",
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
        title: "Nie znaleziono",
        description: "Zasób nie został znaleziony",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Firma utworzona",
      description: "Firma jest gotowa. Dodaj członków, aby zacząć.",
    },
    response: {
      id: "ID firmy",
      name: "Nazwa firmy",
    },
    widget: {
      next: "Dane firmy {{name}} są zapisane. Przygotuj księgowość, aby wpisać stan konta bankowego i wystawiać faktury.",
      setupAccounting: "Skonfiguruj księgowość",
      viewCompany: "Zobacz firmę",
      back: "Wróć do listy",
    },
  },
};
