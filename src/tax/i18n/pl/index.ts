import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Podatki",
  endpointCategories: {
    tax: "Podatki",
    taxRates: "Stawki podatkowe",
    taxReports: "Raporty podatkowe",
  },

  rate: {
    details: "Dane stawki podatku",
    create: {
      title: "Utwórz stawkę podatkową",
      titleShort: "Utwórz stawkę",
      description: "Dodaj stawkę podatkową dla swojej firmy",
      widget: {
        save: "Utwórz stawkę podatku",
        backToList: "Powrót do stawek podatkowych",
      },
      companyId: {
        label: "Firma",
        description: "Firma, do której należy ta stawka podatkowa",
        placeholder: "Wybierz firmę",
      },
      name: {
        label: "Nazwa",
        description: "Opisowa nazwa stawki podatkowej",
        placeholder: "np. VAT 23%",
      },
      code: {
        label: "Kod",
        description: "Krótki identyfikator tej stawki podatkowej",
        placeholder: "np. PL-VAT23",
      },
      type: {
        label: "Typ podatku",
        description: "Kategoria podatku",
        placeholder: "Wybierz typ podatku",
      },
      rate: {
        label: "Stawka",
        description: "Stawka podatkowa jako ułamek dziesiętny (0,23 = 23%)",
        placeholder: "0.2300",
      },
      country: {
        label: "Kraj",
        description: "Kraj, w którym obowiązuje ta stawka (opcjonalnie)",
        placeholder: "np. PL",
      },
      region: {
        label: "Region",
        description: "Województwo lub region (opcjonalnie)",
        placeholder: "np. Mazowieckie",
      },
      isDefault: {
        label: "Stawka domyślna",
        description: "Użyj tej stawki jako domyślnej dla nowych pozycji",
      },
      response: {
        id: "ID stawki podatkowej",
        code: "Kod stawki podatkowej",
        name: "Nazwa stawki podatkowej",
      },
      success: {
        title: "Stawka podatkowa utworzona",
        description: "Stawka podatkowa została dodana do Twojej firmy",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Sprawdź swoje dane i spróbuj ponownie",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Musisz być zalogowany",
        },
        forbidden: {
          title: "Brak dostępu",
          description: "Nie masz uprawnień do zarządzania stawkami podatkowymi",
        },
        notFound: {
          title: "Nie znaleziono",
          description: "Firma nie została znaleziona",
        },
        conflict: {
          title: "Duplikat kodu",
          description: "Stawka podatkowa o takim kodzie już istnieje",
        },
        server: {
          title: "Błąd serwera",
          description: "Wystąpił błąd wewnętrzny",
        },
        network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Masz niezapisane zmiany",
        },
      },
    },
    list: {
      title: "Stawki podatkowe",
      titleShort: "Stawki podatkowe",
      description: "Wszystkie stawki podatkowe skonfigurowane dla Twojej firmy",
      widget: {
        actions: "Działania",
        retry: "Spróbuj ponownie",
        previous: "Poprzednia",
        next: "Następna",
        addRate: "Dodaj stawkę",
        labelDefault: "Domyślna",
        labelActive: "Aktywna",
        labelInactive: "Nieaktywna",
        labelEdit: "Edytuj",
        labelDelete: "Dezaktywuj",
        anyCountry: "Każdy kraj",
        labelCompound: "Złożona",
        empty: "Nie ma jeszcze stawek podatkowych",
        emptySetup: "Dodaj stawki, które Twoja firma stosuje na fakturach.",
        columnRate: "Stawka podatkowa",
        columnTypeRateActions: "Typ / Stawka / Status",
        backToCatalog: "← Produkty",
      },
      companyId: {
        label: "Firma",
        description: "Firma, której stawki podatkowe mają być wyświetlone",
        placeholder: "Wybierz firmę",
      },
      country: {
        label: "Filtr kraju",
        description: "Filtruj według kodu kraju (opcjonalnie)",
        placeholder: "np. PL",
      },
      type: {
        label: "Filtr typu",
        description: "Filtruj według typu podatku (opcjonalnie)",
        placeholder: "Wybierz typ podatku",
      },
      page: {
        label: "Strona",
        description: "Numer strony (zaczyna się od 1)",
      },
      pageSize: {
        label: "Na stronie",
        description: "Wyniki na stronie (max 100)",
      },
      response: {
        total: "Łącznie",
        rates: "Stawki podatkowe",
        rate: {
          id: "ID",
          company: "Firma",
          name: "Nazwa",
          code: "Kod",
          type: "Typ",
          rate: "Stawka",
          country: "Kraj",
          region: "Region",
          isDefault: "Domyślna",
          isActive: "Aktywna",
          isCompound: "Złożona",
          createdAt: "Utworzona",
          updatedAt: "Zaktualizowana",
          validFrom: "Obowiązuje od",
          validTo: "Obowiązuje do",
        },
      },
      success: {
        title: "Stawki podatkowe załadowane",
        description: "Stawki podatkowe pobrane pomyślnie",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Sprawdź swoje dane i spróbuj ponownie",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Musisz być zalogowany",
        },
        forbidden: {
          title: "Brak dostępu",
          description: "Nie masz uprawnień do przeglądania stawek podatkowych",
        },
        notFound: {
          title: "Nie znaleziono",
          description: "Firma nie została znaleziona",
        },
        conflict: { title: "Konflikt", description: "Wystąpił konflikt" },
        server: {
          title: "Błąd serwera",
          description: "Wystąpił błąd wewnętrzny",
        },
        network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Masz niezapisane zmiany",
        },
      },
      validOn: {
        label: "Obowiązuje w dniu",
        description: "Pokaż tylko stawki obowiązujące prawnie w tym dniu",
      },
    },
    update: {
      title: "Edytuj stawkę podatkową",
      titleShort: "Edytuj stawkę",
      description: "Zmień stawkę podatkową",
      widget: {
        save: "Zapisz stawkę podatku",
        backToList: "Powrót do stawek podatkowych",
        failed: "Nie zapisano stawki",
        subtitle: "{{company}} · {{code}}",
        notFoundTitle: "Ta stawka już nie istnieje",
        notFoundMessage:
          "Została usunięta albo należy do firmy, do której nie masz dostępu. Wybierz stawkę z listy.",
        loadErrorTitle: "Nie udało się wczytać stawki",
      },
      rateId: {
        label: "ID stawki podatkowej",
        description: "ID stawki podatkowej do zaktualizowania",
        placeholder: "Wybierz stawkę podatkową",
      },
      name: {
        label: "Nazwa",
        description: "Zaktualizowana nazwa stawki podatkowej",
        placeholder: "np. VAT 23%",
      },
      rate: {
        label: "Stawka",
        description: "Zaktualizowana stawka podatkowa jako ułamek (0,23 = 23%)",
        placeholder: "0.2300",
      },
      isDefault: {
        label: "Stawka domyślna",
        description: "Użyj tej stawki jako domyślnej dla nowych pozycji",
      },
      isActive: {
        label: "Aktywna",
        description: "Czy ta stawka podatkowa jest obecnie aktywna",
      },
      response: {
        updated: "Zaktualizowano",
      },
      success: {
        title: "Stawka podatkowa zaktualizowana",
        description: "Stawka podatkowa została pomyślnie zaktualizowana",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Sprawdź swoje dane i spróbuj ponownie",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Musisz być zalogowany",
        },
        forbidden: {
          title: "Brak dostępu",
          description: "Nie masz uprawnień do zarządzania stawkami podatkowymi",
        },
        notFound: {
          title: "Nie znaleziono",
          description: "Stawka podatkowa nie została znaleziona",
        },
        conflict: { title: "Konflikt", description: "Wystąpił konflikt" },
        server: {
          title: "Błąd serwera",
          description: "Wystąpił błąd wewnętrzny",
        },
        network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Masz niezapisane zmiany",
        },
      },
    },
    delete: {
      title: "Wyłącz stawkę podatkową",
      titleShort: "Wyłącz stawkę",
      description:
        "Wycofaj stawkę z użycia. Istniejące dokumenty ją zachowają.",
      widget: {
        backToList: "Powrót do stawek podatkowych",
        warning:
          "Stawka podatkowa zostanie dezaktywowana. Tej operacji nie można cofnąć.",
        confirmTitle: "Dezaktywować tę stawkę podatkową?",
        confirmDescription:
          "Dezaktywowane stawki nie mogą być stosowane do nowych faktur. Istniejące pozycje faktur pozostają bez zmian.",
        confirmButton: "Tak, dezaktywuj",
        cancelButton: "Anuluj",
      },
      rateId: {
        label: "ID stawki podatkowej",
        description: "ID stawki podatkowej do dezaktywacji",
        placeholder: "Wybierz stawkę podatkową",
      },
      response: {
        deleted: "Dezaktywowano",
      },
      success: {
        title: "Stawka podatkowa dezaktywowana",
        description: "Stawka podatkowa została dezaktywowana",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Sprawdź swoje dane i spróbuj ponownie",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Musisz być zalogowany",
        },
        forbidden: {
          title: "Brak dostępu",
          description: "Nie masz uprawnień do zarządzania stawkami podatkowymi",
        },
        notFound: {
          title: "Nie znaleziono",
          description: "Stawka podatkowa nie została znaleziona",
        },
        conflict: { title: "Konflikt", description: "Wystąpił konflikt" },
        server: {
          title: "Błąd serwera",
          description: "Wystąpił błąd wewnętrzny",
        },
        network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Masz niezapisane zmiany",
        },
      },
    },
  },

  figures: {
    title: "Dane podatkowe",
    description:
      "VAT do zapłaty, podatek od sprzedaży i zakupów oraz podatek według stawki jako liczby na pulpity.",
    only: "Tylko te dane",
    vatDue: {
      label: "VAT do zapłaty",
      description: "Z deklaracji VAT za wybrany okres albo za ostatni miesiąc",
    },
    byRate: "Zapisany podatek według rodzaju i stawki",
  },
  report: {
    documents: { title: "Dokumenty źródłowe" },
    title: "Podatek według stawki",
    titleShort: "Podatek według stawki",
    description:
      "Sprawdź podatek zapisany na fakturach sprzedaży, korektach, fakturach zakupu i paragonach.",
    widget: {
      retry: "Wczytaj raport ponownie",
      scope:
        "Dla faktur sprzedaży obowiązuje data powiązanego księgowania lub data utworzenia. Zakupy liczymy według daty faktury. Sprzedaż kasową liczymy według daty zakończenia (UTC) i uwzględniamy pozycje z dodatnią stawką lub zapisaną kwotą podatku. Jeśli wystawiona faktura ma to samo księgowanie, ujmujemy sprzedaż na fakturze.",
      empty:
        "Tu pojawią się wystawione faktury, korekty, faktury zakupu i sprzedaż kasowa z podatkiem, pogrupowane według stawek.",
      range: "{{from}} do {{to}}",
      total: "Razem",
      previousMonth: "Pokaż poprzedni miesiąc",
      unknownRate: "Nie można ustalić stawki",
      run: "Utwórz raport",
      running: "Tworzenie raportu…",
      scopeHint:
        "Porównaj VAT od sprzedaży i zakupów według stawek dla wybranej firmy i okresu.",
      selectCompany: "Wybierz firmę dla tego raportu.",
      subtitle: "{{company}} · {{from}} do {{to}}",
      errorTitle: "Nie udało się wczytać raportu podatkowego",
      emptyTitle: "Brak opodatkowanych dokumentów w tym okresie",
      back: "Wstecz",
      openVatReturn: "Otwórz projekt deklaracji VAT",
      period: {
        label: "Okres",
        thisMonth: "Ten miesiąc",
        lastMonth: "Poprzedni miesiąc",
        thisQuarter: "Ten kwartał",
        thisYear: "Ten rok",
        custom: "Własny",
      },
      kpi: {
        salesTax: "VAT od sprzedaży",
        salesBase: "Sprzedaż opodatkowana",
        purchaseTax: "VAT od zakupów",
        purchaseBase: "Zakupy opodatkowane",
      },
    },
    currency: {
      label: "Waluta",
      placeholder: "Waluta firmy",
      description: "Domyślnie używamy waluty firmy.",
    },
    currencies: { EUR: "EUR", PLN: "PLN", USD: "USD", GBP: "GBP" },
    companyId: {
      label: "Firma",
      description: "Firma, dla której ma zostać wygenerowany raport",
      placeholder: "ID firmy",
    },
    dateFrom: {
      label: "Od",
      description: "Data początkowa okresu raportu",
      placeholder: "Początek miesiąca",
    },
    dateTo: {
      label: "Do",
      description: "Data końcowa okresu raportu",
      placeholder: "Dzisiaj",
    },
    response: {
      rows: "Wiersze raportu",
      row: {
        direction: "Rodzaj dokumentu",
        rate: "Stawka podatku",
        taxableAmount: "Podstawa opodatkowania",
        taxAmount: "Kwota podatku",
      },
    },
    success: {
      title: "Raport podatkowy wygenerowany",
      description: "Raport podatkowy pobrany pomyślnie",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Data końcowa nie może być wcześniejsza niż początkowa.",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany",
      },
      forbidden: {
        title: "Wymagany dostęp do raportu",
        description:
          "Nie masz uprawnień do wyświetlenia raportu podatkowego tej firmy.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie została znaleziona",
      },
      conflict: { title: "Konflikt", description: "Wystąpił konflikt" },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił błąd wewnętrzny",
      },
      network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
  },

  enums: {
    reportDirection: {
      nonDeductible: "VAT od zakupów bez prawa do odliczenia",
      reverseCharge: "VAT należny z odwrotnego obciążenia",
      posSales: "Sprzedaż kasowa",
      sales: "Faktury sprzedaży",
      creditNotes: "Korekty sprzedaży",
      purchases: "Faktury zakupu",
    },
    taxType: {
      vat: "VAT",
      gst: "GST",
      sales: "Podatek od sprzedaży",
      withholding: "Podatek u źródła",
      none: "Bez podatku / Zwolniony",
    },
  },

  tags: {
    tax: "podatek",
    rate: "stawka",
    create: "utwórz",
    list: "lista",
    update: "aktualizuj",
    delete: "dezaktywuj",
    report: "raport",
  },
};
