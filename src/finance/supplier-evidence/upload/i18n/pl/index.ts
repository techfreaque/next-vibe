import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wgraj fakturę dostawcy",
  titleShort: "Dodaj plik faktury",
  description:
    "Wybierz PDF lub zdjęcie faktury. Sprawdź dane przed zapisaniem wersji roboczej.",
  tags: {
    finance: "finanse",
    suppliers: "dostawcy",
  },
  success: {
    title: "Faktura odczytana",
    description: "Sprawdź pola i pasującą płatność.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, która otrzymała fakturę.",
    },
    vendorId: {
      label: "Dostawca",
      description: "Dostawca, który wystawił fakturę.",
    },
    file: {
      label: "Plik faktury",
      description:
        "PDF, JPG lub PNG. Z pliku PDF zawierającego tekst można uzupełnić część pól. Dane ze zdjęcia wpisz ręcznie.",
    },
    filename: {
      label: "Nazwa pliku",
      description: "Pod tą nazwą zostanie zapisany oryginał.",
    },
    debitAccountId: {
      label: "Księguj na konto",
      description:
        "Konto kosztowe tej faktury albo konto przedpłat dla doładowań. Puste pole bierze konto z nadawcy poczty dostawcy.",
    },
    dryRun: {
      label: "Tylko odczytaj, nie zapisuj",
      description:
        "Pokazuje odczytane dane i pasującą płatność bez zapisywania faktury.",
    },
    reference: {
      label: "Numer faktury",
      description: "Popraw, jeśli odczyt się pomylił.",
    },
    date: {
      label: "Data faktury",
      description: "Data wydrukowana na fakturze.",
    },
    currency: {
      label: "Waluta",
      description: "Waluta faktury.",
    },
    grossAmount: {
      label: "Kwota brutto",
      description: "Kwota z podatkiem, z kropką jako separatorem, np. 123.00.",
    },
    taxAmount: {
      label: "Podatek",
      description: "Podatek wykazany na fakturze. 0, jeśli go nie ma.",
    },
    bankDraftBillId: {
      label: "Płatność już zaksięgowana",
      description:
        "Faktura utworzona z przelewu, która wciąż czeka na ten dokument.",
    },
  },
  response: {
    extracted: "Odczytane z PDF",
    outcome: "Wynik",
    issue: "Problem z odczytem",
    missing: "Jeszcze brakuje",
    billId: "Faktura",
    archivedOriginalId: "Zapisany oryginał",
    bankMatches: "Pasujące przelewy",
  },
  enums: {
    outcome: {
      preview: "Podgląd",
      created: "Szkic faktury zapisany",
      linked: "Połączono z przelewem",
      existing: "Już zapisana",
      needsFields: "Brakuje danych",
    },
    issue: {
      missingFields: "Nie wszystko dało się odczytać. Uzupełnij resztę.",
      conflictingDocuments:
        "PDF zawiera sprzeczne kwoty albo kilka dokumentów.",
      unreadable: "Wpisz lub sprawdź dane na podstawie oryginału.",
      incomplete: "PDF ma ponad pięć stron. Sprawdź kwoty.",
    },
    missing: {
      reference: "Numer faktury",
      date: "Data faktury",
      currency: "Waluta",
      grossAmount: "Kwota brutto",
      taxAmount: "Podatek",
      debitAccountId: "Konto",
    },
    matchKind: {
      exact: "Ta sama kwota",
      fx: "Ta sama kwota po przeliczeniu waluty",
      bankDraft: "Zaksięgowane z banku, czeka na tę fakturę",
    },
  },
  widget: {
    dropHint:
      "Upuść tu plik PDF, JPG lub PNG. Daty i kwoty odczytamy z PDF z tekstem, ze zdjęcia trzeba je wpisać.",
    otherFile: "Wybierz inny plik",
    choose: "Wybierz fakturę",
    submitPreview: "Odczytaj fakturę",
    submitSave: "Zapisz szkic faktury",
    noMatches:
      "Żaden otwarty przelew do tego dostawcy nie pasuje jeszcze kwotą i datą.",
    openBill: "Otwórz fakturę",
    openBankLine: "Uzgodnij płatność",
    daysAfter: "{{days}} dni po fakturze",
    daysBefore: "{{days}} dni przed fakturą",
    sameDay: "W dniu faktury",
    back: "Wstecz",
    missingHint: "Uzupełnij brakujące pola i odczytaj ponownie.",
    readTitle: "Co jest na fakturze",
    paymentTitle: "Przelew",
  },
  errors: {
    validation: {
      title: "Sprawdź fakturę",
      description: "Brakuje co najmniej jednego pola albo jest niepoprawne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Serwer nie odpowiada. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby wgrywać faktury dostawców.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Musisz mieć prawo do zarządzania dokumentami tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Dostawca, konto albo faktura nie istnieje w tej firmie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się przetworzyć faktury. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Koliduje z fakturą",
      description:
        "Faktura o tym numerze istnieje już z innymi kwotami albo czeka na nią przelew. Wybierz ten przelew.",
    },
    notPdf: "Wybierz plik faktury w formacie PDF, JPG lub PNG.",
    tooLarge: "PDF ma więcej niż 2 MB.",
    vendorNotFound: "Ten dostawca nie istnieje albo należy do innej firmy.",
    accountUnusable:
      "Wybierz aktywne konto kosztowe albo konto przedpłat dla doładowań.",
  },
  billDescription: "Faktura dostawcy wgrana jako PDF",
};
