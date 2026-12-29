import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Oferty",
  tags: {
    payment: "płatność",
    estimate: "oferta",
    ar: "należności",
  },
  post: {
    title: "Nowa oferta",
    titleShort: "Nowa oferta",
    description: "Co oferujesz i za ile. Do wysłania pozostaje szkicem.",
    form: {
      title: "Nowa oferta",
      description: "Wypełnij szczegóły oferty",
    },
    response: {
      success: "Oferta utworzona",
      message: "Komunikat statusu",
      estimate: {
        title: "Oferta",
        subtitle: "Utworzona oferta",
        id: "ID oferty",
        companyId: "ID firmy",
        estimateNumber: "Numer oferty",
        status: "Status",
        customerId: "ID klienta",
        customerEmail: "E-mail klienta",
        customerName: "Nazwa klienta",
        currency: "Waluta",
        validUntil: "Ważna do",
        title_field: "Tytuł",
        notes: "Uwagi",
        terms: "Warunki",
        subtotal: "Suma częściowa",
        taxAmount: "Kwota podatku",
        total: "Łącznie",
        invoiceId: "ID faktury",
        createdAt: "Utworzono",
        updatedAt: "Zaktualizowano",
      },
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane uwierzytelnienie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry oferty",
      },
      server: {
        title: "Błąd serwera",
        description: "Wewnętrzny błąd serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      forbidden: {
        title: "Zabronione",
        description: "Wymagane uprawnienia księgowego lub administratora",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie znaleziona",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
    },
    success: {
      title: "Sukces",
      description: "Oferta utworzona jako szkic",
    },
    widget: {
      send: "Wyślij do klienta",
      more: "Uwagi i warunki",
      linePlaceholder: "Co oferujesz?",
      otherRate: "Inna stawka",
      item: "Opis",
      quantity: "Ilość",
      price: "Cena jednostkowa",
      vatRate: "VAT %",
      add: "Dodaj pozycję",
      remove: "Usuń pozycję",
      empty: "Dodaj towary lub usługi objęte ofertą.",
      summary: "Podsumowanie",

      back: "Wróć",
      submit: "Zapisz ofertę",
      viewButton: "Zobacz ofertę",
    },
  },
  companyId: {
    label: "ID firmy",
    description: "Firma wystawiająca tę ofertę",
    placeholder: "Wprowadź ID firmy",
  },
  opportunityId: {
    label: "Szansa sprzedaży",
    description:
      "Szansa, do której należy oferta. Przesuwa się dalej, gdy wyślesz ofertę, a wygrywasz ją, gdy klient ofertę przyjmie.",
  },
  update: {
    title: "Edytuj ofertę",
    titleShort: "Edytuj",
    description:
      "Zmień klienta, pozycje, ceny i notatki. Możesz to robić do wysłania oferty.",
    linesDescription:
      "Wszystkie pozycje oferty. Czego tu nie ma, zostanie usunięte.",
    success: "Oferta zapisana",
    submit: "Zapisz ofertę",
    notFound: "Tej oferty już nie ma.",
    onlyDrafts:
      "Ta oferta jest już u klienta. Chcesz coś zmienić? Zduplikuj ją.",
  },
  partnerId: {
    label: "Klient",
    description:
      "Wybierz klienta z kontaktów. Nazwa i e-mail zostaną przejęte.",
  },
  customerId: {
    label: "ID klienta",
    description: "Opcjonalne: UUID klienta",
    placeholder: "Wprowadź ID klienta",
  },
  customerEmail: {
    label: "E-mail klienta",
    description: "Adres e-mail klienta",
    placeholder: "klient@przykład.pl",
  },
  customerName: {
    label: "Nazwa klienta",
    description: "Nazwa klienta",
    placeholder: "Wprowadź nazwę klienta",
  },
  currency: {
    code: "{{code}}",
    label: "Waluta",
    description: "Waluta oferty",
    placeholder: "Waluta firmy",
  },
  validUntil: {
    label: "Ważna do",
    description: "Data ważności oferty",
    placeholder: "Wybierz datę wygaśnięcia",
  },
  title: {
    label: "Tytuł",
    description: "Krótki tytuł oferty",
    placeholder: "np. Oferta na przeprojektowanie strony",
  },
  notes: {
    label: "Uwagi",
    description: "Opcjonalne uwagi widoczne na ofercie",
    placeholder: "np. Ceny ważne przez 30 dni",
  },
  terms: {
    label: "Warunki",
    description: "Warunki płatności lub dostawy",
    placeholder: "np. 50% zaliczki, 50% przy dostawie",
  },
  lines: {
    label: "Pozycje",
    description: "Pozycje zawarte w ofercie",
  },
};
