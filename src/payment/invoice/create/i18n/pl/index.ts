import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Rozliczenia",
  tags: {
    payment: "płatność",
    invoice: "faktura",
    ar: "należności",
  },
  post: {
    title: "Nowa faktura",
    titleShort: "Nowa faktura",
    description: "Przygotuj fakturę dla klienta.",
    form: {
      title: "Nowa faktura",
      description: "Uzupełnij dane faktury",
    },
    response: {
      success: "Faktura utworzona",
      message: "Komunikat statusu",
      invoice: {
        title: "Faktura",
        subtitle: "Utworzona faktura",
        id: "ID faktury",
        companyId: "ID firmy",
        customerId: "ID klienta",
        invoiceSequenceNumber: "Numer faktury",
        currency: "Waluta",
        status: "Status",
        dueDate: "Termin płatności",
        notes: "Uwagi",
        amount: "Kwota",
        createdAt: "Utworzono dnia",
        updatedAt: "Zaktualizowano dnia",
      },
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry faktury",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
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
        description: "Musisz być administratorem lub księgowym tej firmy",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie istnieje",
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
      title: "Faktura utworzona",
      description: "Faktura utworzona w trybie szkicu",
    },
    widget: {
      issueOnly: "Wystaw bez wysyłania e-maila",
      issuedNumber: "Faktura {{number}} wystawiona",
      issuedWithoutEmail:
        "Do zapłaty pozostało {{amount}}. Nie wysłano e-maila.",
      taxHelp: "Wpisz ceny bez VAT-u. Suma uwzględnia podatek.",
      sendNow: "Wystaw fakturę",
      customerMissing: "Wybierz, kto dostanie tę fakturę.",
      closeDefaults: "Gotowe",
      changeDefaults: "Zmień",
      suppliedOn: "dostarczono {{date}}",
      suppliedToday: "dostarczono dziś",
      ownDate: "Własna data",
      termsCustomerNamed: "Ustalone z klientem: {{name}}",
      termsCustomer: "Ustalone z klientem: {{days}} dni",
      termsStandard: "{{days}} dni",
      draftNext:
        "Razem {{amount}}. Możesz teraz sprawdzić, wystawić lub wysłać fakturę.",
      draftSaved: "Zapisano wersję roboczą faktury",
      draftSavedNumber: "Zapisano wersję roboczą faktury nr {{number}}",
      draftHint: "Zapisz szkic i sprawdź go przed wystawieniem.",
      items: "Pozycje",
      itemsDescription:
        "Opcjonalne pozycje szkicu. Podaj stawkę VAT jako ułamek od 0 do 1.",
      itemsTotalError: "Suma jest za wysoka na jedną fakturę.",
      customerSelected: "Klient wybrany",
      clearCustomer: "Usuń wybór klienta",
      back: "Wróć",
      submit: "Zapisz szkic",
      saving: "Zapisywanie szkicu…",
      retrySave: "Zapisz szkic ponownie",
      saveFailed: "Nie udało się zapisać szkicu faktury",
      saveFailedHint:
        "Wprowadzone dane pozostały w formularzu. Sprawdź je i zapisz szkic ponownie.",
      viewButton: "Zobacz fakturę",
    },
  },
  update: {
    title: "Edytuj szkic",
    titleShort: "Edytuj",
    description:
      "Zmień klienta, daty, pozycje lub uwagi, zanim faktura trafi do klienta.",
    submit: "Zapisz zmiany",
    notFound: "Nie ma takiej faktury.",
    onlyDrafts:
      "Ta faktura jest już wystawiona. Anuluj ją albo wystaw korektę.",
    invoiceId: { label: "Faktura", description: "Szkic do zmiany" },
    linesDescription:
      "Pełna lista pozycji. Pozycja z ID zostanie zmieniona, bez ID dodana, a brakująca usunięta.",
    success: {
      title: "Szkic zapisany",
      description: "Faktura zawiera Twoje zmiany.",
    },
  },
  companyId: {
    label: "Firma",
    description: "Firma wystawiająca tę fakturę",
    placeholder: "Wprowadź ID firmy",
  },
  partnerId: {
    label: "Klient",
    description:
      "Wybierz klienta z kontaktów. Nazwa, e-mail i termin płatności zostaną przejęte.",
  },
  paymentTermsId: {
    label: "Warunki płatności",
    description: "Raty i skonto. Zostaw puste, a obowiązują warunki klienta.",
  },
  customerId: {
    label: "Konto klienta (z rejestracji online)",
    description: "Wyszukaj klienta według nazwy.",
    placeholder: "Wprowadź ID klienta",
  },
  dueDate: {
    label: "Termin płatności",
    description:
      "Zostaw puste, a zadziałają warunki płatności klienta. Jeśli ich nie ma, 30 dni.",
    placeholder: "Wybierz datę",
  },
  currency: {
    code: "{{code}}",
    label: "Waluta",
    description: "Waluta faktury",
    placeholder: "Waluta firmy",
  },
  notes: {
    label: "Uwagi",
    description: "Opcjonalne uwagi widoczne na fakturze",
    placeholder: "np. Termin płatności: 30 dni",
  },
  supplyDate: {
    label: "Data dostawy",
    description:
      "Dzień dostawy towarów lub wykonania usługi. Domyślnie data wystawienia.",
  },
  vatTreatment: {
    label: "Rozliczenie VAT",
    description:
      "VAT krajowy, odwrotne obciążenie lub zwolnienie. Odwrotne obciążenie i dostawy w UE wymagają numeru VAT klienta.",
    options: {
      DOMESTIC: "Sprzedaż krajowa z VAT",
      REVERSE_CHARGE_DOMESTIC: "Krajowe odwrotne obciążenie",
      EU_SERVICES_REVERSE_CHARGE: "Usługi dla firmy z UE (odwrotne obciążenie)",
      EU_GOODS_EXEMPT: "Towary dla firmy z UE (zwolnione)",
      EU_TRIANGULAR: "Wewnątrzwspólnotowa transakcja trójstronna (pośrednik)",
      EXPORT_EXEMPT: "Eksport poza UE (zwolniony)",
      SERVICES_OUTSIDE_EU: "Usługi dla klientów spoza UE (bez krajowego VAT)",
      EXEMPT: "Dostawa zwolniona z VAT",
    },
  },
};
