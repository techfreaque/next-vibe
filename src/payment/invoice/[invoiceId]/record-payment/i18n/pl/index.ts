import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Rozliczenia",
  enums: {
    manualPaymentMethod: {
      cash: "Gotówka",
      bankTransfer: "Przelew bankowy",
      other: "Inne",
    },
  },
  tags: {
    payment: "płatność",
    invoice: "faktura",
  },
  post: {
    title: "Zarejestruj płatność ręczną",
    titleShort: "Zarejestruj płatność",
    description:
      "Zarejestruj ręczną płatność do faktury. Oznacza jako opłaconą, gdy w pełni rozliczona.",
    form: {
      title: "Zarejestruj płatność",
      description: "Wprowadź dane płatności dla tej faktury",
    },
    response: {
      success: "Płatność zarejestrowana",
      message: "Komunikat statusu",
    },
    errors: {
      missingRate:
        "Brak kursu {{from}}/{{to}} na dzień {{date}}. Dodaj go w kursach walut albo wpisz kurs przy płatności.",
      fxIncomplete:
        "Przy płatności w innej walucie podaj walutę i kwotę przelewu. Kurs jest opcjonalny.",
      amountMismatch:
        "Kwota nie zgadza się z płatnością po tym kursie. Rozlicza ona {{amount}} {{currency}}.",
      bankCurrency:
        "To konto bankowe jest prowadzone w {{bankCurrency}}, nie w {{paymentCurrency}}. Wybierz właściwe konto lub walutę.",
      amountRequired: "Podaj otrzymaną kwotę.",
      writeOffIncomplete: "Wybierz konto odpisu i podaj powód.",
      writeOffWithAdvance:
        "Płatność może odpisać różnicę albo zostawić nadpłatę, nie obie rzeczy naraz.",
      writeOffNothingLeft:
        "Nie ma czego odpisać: płatność pokrywa otwartą kwotę.",
      writeOffLimit:
        "Różnica przekracza 5% wartości dokumentu. Zapisz płatność częściową.",
      writeOffAccount:
        "Wybierz aktywne konto księgowalne tej firmy do odpisu. Konta bankowe, kasowe, rozrachunkowe i zaliczkowe są niedozwolone.",
      advanceAccount:
        "Ta firma nie ma aktywnego konta zaliczek otrzymanych. Dodaj konto typu Zaliczki otrzymane od odbiorców.",
      ledgerRequired:
        "Odpisy i zaliczki działają tylko dla faktur przypisanych do księgi firmy.",
      advanceCustomer:
        "Faktura nie wskazuje klienta, więc nadpłaty nie da się zachować. Najpierw powiąż kontakt.",
      receiptKeyConflict: "Ten klucz jest już przypisany do innej płatności.",
      paymentPrecision:
        "Wpisz dodatnią kwotę z maksymalnie dwoma miejscami po przecinku.",
      paymentStatus:
        "Rejestruj płatności do otwartych faktur z dodatnią kwotą.",
      overpayment: "Płatność przekracza kwotę pozostałą do zapłaty.",
      fullPayment: "W przypadku faktury bez firmy wpisz całą pozostałą kwotę.",
      issuancePosting:
        "Przed płatnością zaksięguj należność zgodną z kwotą faktury.",
      paymentAccount: "Wybierz aktywne konto bankowe lub kasowe tej firmy.",
      paymentPosting: "Sprawdź datę płatności, walutę firmy i konta księgowe.",
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry płatności",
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
        title: "Wymagane uprawnienie do płatności",
        description:
          "Aby zarejestrować płatność, musisz mieć uprawnienia do zarządzania tą fakturą.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Faktura nie istnieje",
      },
      conflict: {
        title: "Konflikt",
        description: "Faktura jest już opłacona lub unieważniona",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
    },
    success: {
      title: "Sukces",
      description: "Płatność ręczna zarejestrowana",
    },
  },
  invoiceId: {
    label: "ID faktury",
    description: "ID faktury, do której rejestrujesz płatność",
    placeholder: "Wprowadź ID faktury",
  },
  amount: {
    label: "Zapłacona kwota",
    description: "Otrzymana kwota",
    placeholder: "0,00",
  },
  method: {
    label: "Metoda płatności",
    description: "Jak wpłynęła płatność",
    placeholder: "Wybierz metodę",
  },
  paidAt: {
    label: "Data płatności",
    description: "Kiedy płatność wpłynęła",
    placeholder: "Wybierz datę",
  },
  receiptKey: {
    label: "Klucz płatności",
    description:
      "Ponów tę płatność z tym samym kluczem. Dla kolejnego wpływu użyj nowego klucza.",
  },
  accountNodeId: {
    label: "Konto płatności",
    description: "Wybierz konto bankowe lub kasę, do której wpłynęła płatność.",
    placeholder: "Wybierz konto",
  },
  widget: {
    paymentDetails: "Sposób, data i konto wpłaty",
    remainingAfterPayment: "Po tej wpłacie do zapłaty pozostanie {{amount}}.",
    defaultAccount: "Domyślne konto wpłaty: {{name}}.",
    fxSection: "Inna waluta",
    fxHint:
      "Wypełnij tylko, gdy pieniądze wpłynęły w innej walucie niż faktura.",
    convertedAmount: "Rozlicza {{amount}} z faktury",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "Brak zapisanego kursu na ten dzień. Wpisz kurs.",
    difference: "Różnica",
    backToInvoices: "Wróć do faktur",
    retryInvoice: "Spróbuj ponownie",
    loadingInvoice: "Sprawdzanie dostępu do faktury…",
    details: "Szczegóły płatności",
    back: "Wróć",
    submit: "Zarejestruj płatność",
    received: "Zaksięgowano wpłatę {{amount}}: {{customer}}.",
    paymentRecorded: "Wpłata jest zaksięgowana.",
    viewInvoice: "Zobacz fakturę",
    useFullAmount: "Wstaw pełną kwotę {{amount}}",
    amountDue: "{{amount}} do zapłaty",
    notOpenTitle: "Ta faktura nie jest otwarta",
    notOpenMessage:
      "Płatność zapiszesz tylko na wystawionej, nieopłaconej fakturze. Najpierw wystaw fakturę albo otwórz właściwą.",
  },
  writeOffAccountId: {
    label: "Konto odpisu różnicy",
    description:
      "Konto na różnicę, na przykład opłaty bankowe albo udzielone skonto. Zostaw puste, jeśli reszta ma pozostać otwarta.",
  },
  writeOffReason: {
    label: "Powód odpisu",
    description:
      "Widoczny w zapisie księgowym, na przykład opłata bankowa albo 2% skonta.",
    placeholder: "Opłata bankowa",
  },
  overpaymentAsAdvance: {
    label: "Zostaw nadpłatę jako zaliczkę odbiorcy",
    description:
      "Kwota ponad saldo trafia na zaliczki otrzymane i rozliczysz ją z kolejną fakturą tego klienta.",
  },
  paymentCurrency: {
    label: "Waluta płatności",
    description:
      "Waluta, w której wpłynęły pieniądze, jeśli różni się od waluty faktury. Zostaw puste dla waluty faktury.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Kwota w walucie płatności",
    description: "Kwota, która wpłynęła na Twoje konto w walucie płatności.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Kurs wymiany",
    description:
      "Ile waluty faktury daje 1 jednostka waluty płatności. Zostaw puste, aby użyć zapisanego kursu z dnia płatności.",
    placeholder: "1,10",
  },
};
