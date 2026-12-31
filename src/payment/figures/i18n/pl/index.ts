import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "płatność",
  },
  get: {
    title: "Dane o fakturach",
    titleShort: "Dane",
    description:
      "Otwarte i przeterminowane faktury, nieopłacone rachunki, szkice i wysłane oferty jako liczby do pulpitów.",
    fields: {
      recurringSearch: "Szukaj faktur cyklicznych",
      companyId: {
        label: "Firma",
        description: "Firma do wyświetlenia danych pulpitu",
      },
      range: "Okres",
      figures: "Tylko te liczby",
    },
    figures: {
      recurringMonthly: {
        label: "Cykliczne: kwota miesięczna",
        description:
          "Ile bieżące faktury dają w miesiącu. Kwartały i lata są rozłożone równo.",
      },
      recurringRunning: "Cykliczne: w toku",
      recurringDueSoon: "Cykliczne: płatne w ciągu 7 dni",
      recurringOverdue: "Cykliczne: zaległa płatność",
      openInvoices: {
        label: "Otwarte faktury",
      },
      overdueInvoices: {
        label: "Zaległości klientów",
      },
      unpaidBills: {
        label: "Nieopłacone rachunki",
      },
      billsToPay: {
        label: "Faktury do zapłaty",
        description: "Zatwierdzone faktury zakupu minus to, co już zapłacone",
      },
      draftInvoices: {
        label: "Szkice faktur",
        note: "Jeszcze nie wystawione",
      },
      sentQuotes: {
        label: "Wysłane oferty",
      },
      recentInvoices: {
        label: "Ostatnie faktury",
      },
      recentQuotes: {
        label: "Ostatnie oferty",
      },
      billsReceived: {
        label: "Otrzymane faktury",
      },
      billsSettled: {
        label: "Opłacone faktury",
      },
      recentBills: {
        label: "Najnowsze faktury od dostawców",
      },
      customersOverLimit: {
        label: "Klienci ponad limitem",
        description: "Są winni więcej, niż pozwala ustawiony limit",
      },
      lateInstalments: {
        label: "Zaległe raty",
        description: "Raty z trwających planów spłat po terminie",
      },
      lateFeesApproved: "Zatwierdzone opłaty za opóźnienie",
      lateFeesWaived: "Nienaliczone opłaty za opóźnienie",
      lateFeeOverdueInvoices: "Faktury po terminie",
      lateFeesToApprove: {
        label: "Opłaty za zwłokę do zatwierdzenia",
        description: "Naliczone za zaległe faktury, bez decyzji",
      },
    },
    documents: {
      one: "1 dokument",
      many: "Dokumenty: {{count}}",
    },
    drafts: {
      one: "1 szkic",
      many: "Szkice: {{count}}",
    },
    columns: {
      supplier: "Dostawca",
      date: "Data",
      customer: "Klient",
      number: "Numer",
      due: "Termin",
      validUntil: "Ważna do",
      status: "Status",
      total: "Suma",
      open: "Otwarte",
    },
    noCustomer: "Brak klienta",
    unnumbered: "Szkic",
    actions: {
      send: "Wyślij",
      makeInvoice: "Wystaw fakturę",
    },
    links: {
      recurring: "Faktury cykliczne",
      invoices: "Wszystkie faktury",
      quotes: "Oferty",
      bills: "Faktury od dostawców",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      network: {
        title: "Błąd sieci",
        description: "Błąd połączenia sieciowego",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      forbidden: {
        title: "Zabronione",
        description: "Musisz być członkiem tej firmy",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie została znaleziona",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił błąd wewnętrzny serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
      },
    },
    success: {
      title: "Sukces",
      description: "Dane pulpitu załadowane",
    },
  },
};
