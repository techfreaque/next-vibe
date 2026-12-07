import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "dziennik",
    voucher: "polecenie-ksiegowania",
  },
  list: {
    title: "Polecenia księgowania",
    titleShort: "Polecenia księgowania",
    description:
      "Przeglądaj numerowane dokumenty wewnętrzne oraz powiązane zaksięgowane zapisy w dzienniku.",
    success: "Załadowano dokumenty wewnętrzne",
    empty:
      "Dla tej firmy nie zaksięgowano jeszcze żadnych dokumentów wewnętrznych.",
    createAction: "Nowy dokument wewnętrzny",
    openJournal: "Otwórz zapis w dzienniku",
    allTypes: "Wszystkie typy dokumentów",
    allStatuses: "Wszystkie statusy",
    previous: "Poprzednia",
    next: "Następna",
    back: "Wstecz",
    pickCompany: "Wybierz firmę, aby wyświetlić dokumenty wewnętrzne.",
    totalLabel: "Łącznie dokumentów",
    postedLabel: "Zaksięgowane dokumenty",
  },
  create: {
    title: "Zaksięguj dokument wewnętrzny",
    titleShort: "Nowy dokument",
    description:
      "Utwórz i natychmiast zaksięguj zbilansowany numerowany dokument wewnętrzny z szablonu lub ręcznie.",
    success: "Dokument wewnętrzny zaksięgowany",
    replayNotice:
      "Idempotentne powtórzenie: zwrócono istniejący dokument {{voucherNumber}}.",
    postedNotice:
      "Zaksięgowano dokument {{voucherNumber}} powiązany z zapisem {{entryNumber}}.",
    submitAction: "Zaksięguj dokument wewnętrzny",
    templateSection: "Opcjonalny szablon",
    selectTemplate: "Wybierz szablon księgowy",
    noTemplate: "Wpis ręczny (bez szablonu)",
    loadTemplate: "Wczytaj pozycje szablonu",
    voucherSection: "Dane dokumentu",
    linesSection: "Zbilansowane pozycje księgowania",
    previewSection: "Podgląd bilansu",
    addLine: "Dodaj pozycję",
    removeLine: "Usuń",
    totalDebit: "Suma Winien",
    totalCredit: "Suma Ma",
    balanced: "Zbilansowane",
    unbalanced: "Niezbilansowane ({{diff}})",
    openJournal: "Zobacz zapis w dzienniku",
    backToList: "Wszystkie dokumenty wewnętrzne",
    readOnlyNotice: "Masz tylko dostęp do odczytu ksiąg tej firmy.",
    debitSide: "Winien",
    creditSide: "Ma",
    selectAccount: "Wybierz konto",
  },
  voucherType: {
    GENERAL: "Ogólny",
    ACCRUAL: "Rozliczenie międzyokresowe bierne",
    DEFERRAL: "Rozliczenie międzyokresowe czynne",
    PROVISION: "Rezerwa",
    ESTIMATED_ITEM: "Pozycja szacunkowa",
    ADJUSTMENT: "Korekta",
  },
  voucherStatus: {
    POSTED: "Zaksięgowany",
    REVERSED: "Storniony",
  },
  fields: {
    companyId: "Firma",
    voucherId: "ID dokumentu",
    templateId: "Szablon księgowy",
    voucherType: "Typ dokumentu",
    accountingDate: "Data księgowania",
    currency: "Waluta",
    description: "Opis",
    evidenceReference: "Numer dowodu / referencja",
    memo: "Notatka",
    idempotencyKey: "Klucz idempotencji",
    lines: "Pozycje księgowania",
    accountId: "Konto",
    accountCode: "Numer konta",
    accountName: "Nazwa konta",
    side: "Strona",
    amount: "Kwota",
    lineDescription: "Opis pozycji",
    voucherNumber: "Numer dokumentu",
    journalEntryId: "ID zapisu w dzienniku",
    journalEntryNumber: "Zapis w dzienniku",
    periodId: "Okres księgowy",
    status: "Status",
    total: "Łącznie",
    page: "Strona",
    pageSize: "Rozmiar strony",
    totalDebit: "Suma Winien",
    totalCredit: "Suma Ma",
    createdAt: "Utworzono",
    idempotentReplay: "Idempotentne powtórzenie",
    vouchers: "Dokumenty wewnętrzne",
  },
  placeholders: {
    evidenceReference: "np. PK-2026-014 / Notatka nr 12",
    description: "Opisz korektę księgową lub dokument wewnętrzny",
    memo: "Opcjonalna wewnętrzna notatka audytowa",
    idempotencyKey: "Opcjonalny unikalny klucz zapobiegający duplikatom",
    lineDescription: "Notatka pozycji",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description:
        "Zaloguj się, aby uzyskać dostęp do dokumentów wewnętrznych.",
    },
    validation: {
      title: "Nieprawidłowe dane dokumentu",
      description: "Sprawdź pola dokumentu, konta i zbilansowane kwoty.",
    },
    forbidden: {
      title: "Odmowa dostępu",
      description: "Nie masz uprawnień do wykonania tej akcji w tej firmie.",
    },
    notFound: {
      title: "Nie znaleziono",
      description:
        "Nie znaleziono żądanego dokumentu ani szablonu dla tej firmy.",
    },
    conflict: {
      title: "Konflikt księgowania",
      description:
        "Nie można zaksięgować dokumentu w zamkniętym lub zablokowanym okresie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się teraz przetworzyć dokumentu wewnętrznego.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania dokumentu.",
    },
    network: {
      title: "Błąd sieci",
      description:
        "Połączenie zostało przerwane podczas przetwarzania dokumentu.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany w tym formularzu.",
    },
    periodClosed:
      "Żaden otwarty okres księgowy nie obejmuje wybranej daty księgowania.",
    invalidDate: "Podaj prawidłową datę kalendarzową (RRRR-MM-DD).",
    invalidEvidence: "Podaj numer dowodu o długości od 1 do 200 znaków.",
    missingDescription: "Podaj opis lub wybierz szablon z domyślnym opisem.",
    missingLines:
      "Podaj co najmniej dwie zbilansowane pozycje lub wybierz zapisany szablon.",
    unbalancedLines:
      "Sumy stron Winien i Ma muszą być dokładnie równe i dodatnie.",
    invalidAccount:
      "Każda pozycja musi wskazywać aktywne, księgowalne konto tej firmy.",
    currencyMismatch: "Wszystkie pozycje muszą być w walucie księgowej firmy.",
    templateNotFound:
      "Wybrany szablon księgowy nie został znaleziony dla tej firmy.",
  },
};
