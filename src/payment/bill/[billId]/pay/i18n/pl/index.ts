import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "płatność", bill: "faktura", ap: "zobowiązania" },
  enums: {
    billStatus: {
      DRAFT: "Szkic",
      RECEIVED: "Otrzymana",
      APPROVED: "Zatwierdzona",
      PAID: "Opłacona",
      DISPUTED: "Sporna",
      VOIDED: "Anulowana",
    },
  },
  post: {
    title: "Zapisz płatność",
    titleShort: "Zapisz płatność",
    description:
      "Zapłać zatwierdzoną fakturę zakupu w całości lub w części. Odpisz drobną różnicę albo zostaw nadpłatę jako zaliczkę.",
    billId: { label: "Faktura", description: "Faktura do opłacenia" },
    errors: {
      requestKeyConflict: "Ten klucz należy już do innego żądania.",
      missingRate:
        "Brak kursu {{from}}/{{to}} na dzień {{date}}. Dodaj go w kursach walut albo wpisz kurs przy płatności.",
      fxIncomplete:
        "Przy płatności w innej walucie podaj walutę i kwotę przelewu. Kurs jest opcjonalny.",
      amountMismatch:
        "Kwota nie zgadza się z płatnością po tym kursie. Rozlicza ona {{amount}} {{currency}}.",
      bankCurrency:
        "To konto bankowe jest prowadzone w {{bankCurrency}}, nie w {{paymentCurrency}}. Wybierz właściwe konto lub walutę.",
      amountPrecision:
        "Podaj dodatnią kwotę z najwyżej czterema miejscami po przecinku.",
      changedMeanwhile:
        "Otwarta kwota tej faktury właśnie się zmieniła. Wczytaj paczkę ponownie i sprawdź ją.",
      alreadySettled: "Ta faktura nie ma już otwartej kwoty.",
      overpayment: "Płatność przekracza otwartą kwotę faktury.",
      writeOffIncomplete: "Wybierz konto odpisu i podaj powód.",
      writeOffWithAdvance:
        "Płatność może odpisać różnicę albo zostawić nadpłatę, nie obie rzeczy naraz.",
      writeOffNothingLeft:
        "Nie ma czego odpisać: płatność pokrywa otwartą kwotę.",
      writeOffLimit:
        "Różnica przekracza 5% wartości dokumentu. Zapisz płatność częściową.",
      discountAccount:
        "Konto {{code}} dla otrzymanych skont jest wyłączone. Włącz je w planie kont i zapisz płatność jeszcze raz.",
      writeOffAccount:
        "Wybierz aktywne konto księgowalne tej firmy do odpisu. Konta bankowe, kasowe, rozrachunkowe i zaliczkowe są niedozwolone.",
      advanceAccount:
        "Ta firma nie ma aktywnego konta zaliczek przekazanych. Dodaj konto typu Zaliczki przekazane dostawcom.",
      approvalPosting: "Przed płatnością zaksięguj zatwierdzenie tej faktury.",
      paymentAccount:
        "Wybierz aktywne konto bankowe lub kasowe tej firmy albo jej konto wpłat właściciela.",
      paymentPosting: "Sprawdź datę płatności, walutę firmy i konta księgowe.",
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe dane",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby opłacać faktury",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Wymagana rola Księgowy lub Administrator",
      },
      conflict: {
        title: "Nie można opłacić faktury",
        description:
          "Zapłacić można tylko zatwierdzone faktury z otwartą kwotą.",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie można zarejestrować płatności",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      network: { title: "Błąd sieci", description: "Sprawdź połączenie" },
      notFound: {
        title: "Faktura nie znaleziona",
        description: "Ta faktura nie istnieje",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Faktura opłacona",
      description: "Na tej fakturze nie ma już nic do zapłaty.",
    },
    response: {
      amountPaid: "Zapłacono dotąd",
      openAmount: "Pozostało",
      discount: "Skonto wykorzystane",
      discountMissed: "Skonto niewykorzystane",
      discountUntil: "Skonto do",
      writtenOff: "Odpisano",
      advance: "Zaliczka dla dostawcy",
      status: "Status",
      paidAt: "Opłacono",
    },
    widget: {
      openBill: "Otwórz tę fakturę",
      pickAccount: "Wybierz konto",
      special: "Inna kwota albo inna waluta?",
      reviewPayment: "Zapisz płatność",
      bookingSummary:
        "Płatność w kwocie {{amount}} zostanie zaksięgowana dla dokumentu {{bill}}.",
      fxSection: "Inna waluta",
      fxHint: "Wypełnij tylko, gdy płaciłeś w innej walucie niż faktura.",
      convertedAmount: "Rozlicza {{amount}} z faktury",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Brak zapisanego kursu na ten dzień. Wpisz kurs.",
      discountTaken: "Odjęto {{amount}} skonta.",
      discountOffer: "Zapłać {{amount}} do {{date}}",
      partialRecorded: "Zapisano płatność częściową. Pozostaje {{amount}}.",
      openAmount: "{{amount}} do zapłaty",
      difference: "Różnica",
      back: "Wróć",
      details: "Szczegóły płatności",
      loadingBill: "Wczytywanie faktury…",
      retry: "Spróbuj ponownie",
      submit: "Zapisz płatność",
      paid: "Zapisano płatność {{amount}}: {{supplier}}.",
      paymentRecorded: "Płatność zarejestrowana",
    },
  },
  accountNodeId: {
    label: "Zapłacono z",
    description:
      "Konto bankowe lub kasa firmy albo prywatne pieniądze właściciela, jeśli zapłacił sam. Zostaw to pole puste, aby użyć domyślnego konta płatności.",
  },
  paidAt: {
    label: "Data płatności",
    description: "Data dokonania płatności",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Zapłacona kwota",
    description: "Zostaw puste, aby zapłacić całą otwartą kwotę.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Konto odpisu różnicy",
    description:
      "Konto na różnicę, na przykład opłaty bankowe albo udzielone skonto. Zostaw puste, jeśli reszta ma pozostać otwarta.",
  },
  reference: {
    label: "Tytuł przelewu",
    description:
      "Tekst z przelewu. Zostaje w zapisie księgowym, żeby łatwo było znaleźć płatność.",
    placeholder: "Opcjonalnie",
  },
  writeOffReason: {
    label: "Powód odpisu",
    description:
      "Widoczny w zapisie księgowym, na przykład opłata bankowa albo 2% skonta.",
    placeholder: "Opłata bankowa",
  },
  overpaymentAsAdvance: {
    label: "Zostaw nadpłatę jako zaliczkę dla dostawcy",
    description:
      "Kwota ponad saldo trafia na zaliczki przekazane i rozliczysz ją z kolejną fakturą tego dostawcy.",
  },
  paymentCurrency: {
    label: "Waluta płatności",
    description:
      "Waluta, w której zapłaciłeś, jeśli różni się od waluty faktury. Zostaw puste dla waluty faktury.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Kwota w walucie płatności",
    description: "Kwota pobrana z Twojego konta w walucie płatności.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Kurs wymiany",
    description:
      "Ile waluty faktury daje 1 jednostka waluty płatności. Zostaw puste, aby użyć zapisanego kursu z dnia płatności.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Klucz żądania",
    description:
      "Ten sam klucz pozwala ponowić żądanie bez podwójnego księgowania. Do kolejnego użyj nowego klucza.",
  },
};
