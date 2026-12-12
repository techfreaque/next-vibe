import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platnosc",
    bill: "faktura-zakupowa",
    ap: "zobowiazania",
    paymentBatch: "paczka-przelewow",
    sepa: "sepa",
  },
  disclaimer:
    "Plik płatności wygenerowany do ręcznego wgrania w banku. Zweryfikuj numery IBAN i kwoty w portalu bankowym przed zatwierdzeniem realizacji.",
  enums: {
    batchStatus: {
      DRAFT: "Szkic",
      PENDING_APPROVAL: "Oczekuje na zatwierdzenie",
      APPROVED: "Zatwierdzona",
      EXPORTED: "Wyeksportowana",
      CANCELLED: "Anulowana",
    },
    approvalAction: {
      approve: "Zatwierdź paczkę",
      reject: "Odrzuć paczkę",
      cancel: "Anuluj paczkę",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
      csv: "Zestawienie płatności CSV",
      json: "Zestawienie płatności JSON",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Zmieniono rachunek do wypłaty dla faktury {{billNumber}}. Przed zwolnieniem płatności sprawdź IBAN dostawcy w kontrolach audytowych.",
    validation: {
      title: "Błąd walidacji",
      description: "Sprawdź pola paczki przelewów i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby zarządzać paczkami przelewów.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do tej operacji na paczce przelewów.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono paczki przelewów ani faktury.",
    },
    conflict: {
      title: "Konflikt",
      description: "Status paczki przelewów uniemożliwia tę operację.",
    },
    server: {
      title: "Błąd serwera",
      description:
        "Nie udało się przetworzyć paczki przelewów. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    network: {
      title: "Błąd sieci",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany.",
    },
    emptyItems:
      "Wybierz co najmniej jedną zatwierdzoną fakturę, aby przygotować paczkę przelewów.",
    duplicateBillInRequest:
      "Faktura {{billId}} występuje w tej paczce więcej niż raz.",
    billNotFound: "Faktura {{billId}} nie została znaleziona w tej firmie.",
    billNotApproved:
      "Faktura {{billNumber}} ma status {{status}} i musi mieć status APPROVED przed dodaniem do paczki przelewów.",
    mixedCurrencies:
      "Wszystkie faktury w paczce muszą mieć jedną walutę (znaleziono {{first}} oraz {{other}}).",
    billZeroOpenAmount:
      "Faktura {{billNumber}} nie ma pozostałej kwoty do zapłaty.",
    amountExceedsOpen:
      "Żądana kwota {{requested}} dla faktury {{billNumber}} przekracza otwarte saldo {{open}}.",
    billInActiveBatch:
      "Faktura {{billNumber}} znajduje się już w aktywnej paczce przelewów {{batchNumber}}.",
    missingDebtorIban:
      "Podaj numer IBAN nadawcy lub skonfiguruj najpierw dane bankowe firmy.",
    invalidDebtorIban:
      "Numer IBAN nadawcy {{iban}} jest nieprawidłowy (błąd sumy kontrolnej ISO 13616 Mod-97).",
    invalidDebtorBic: "Kod BIC nadawcy {{bic}} jest nieprawidłowy.",
    missingCreditorIban:
      "Podaj numer IBAN odbiorcy dla faktury {{billNumber}}.",
    invalidCreditorIban:
      "Numer IBAN odbiorcy {{iban}} dla faktury {{billNumber}} jest nieprawidłowy (błąd sumy kontrolnej ISO 13616 Mod-97).",
    invalidCreditorBic:
      "Kod BIC odbiorcy {{bic}} dla faktury {{billNumber}} jest nieprawidłowy.",
    selfApprovalForbidden:
      "Naruszenie zasady czterech oczu: osoba przygotowująca paczkę nie może jej zatwierdzić ani odrzucić. Musi ją zweryfikować inny administrator firmy.",
    staleRevision:
      "Ta paczka przelewów została zmieniona przez inne żądanie (oczekiwana rewizja {{expected}}, bieżąca rewizja {{current}}). Odśwież i spróbuj ponownie.",
    invalidStatusTransition:
      "Akcja {{action}} jest niedozwolona przy statusie paczki {{status}}.",
    billChangedSincePrep:
      "Faktura {{billNumber}} nie kwalifikuje się już do wypłaty (status {{status}}, otwarte saldo {{open}}, kwota w paczce {{amount}}).",
    exportRequiresApproved:
      "Paczka przelewów musi zostać zatwierdzona przed eksportem (bieżący status: {{status}}).",
    sepaRequiresEur:
      "Eksport SEPA pain.001.001.03 wymaga waluty EUR (waluta paczki to {{currency}}). Użyj eksportu CSV lub JSON.",
    invalidExecutionDate: "Podaj prawidłową datę realizacji (RRRR-MM-DD).",
  },
  list: {
    title: "Paczki przelewów",
    titleShort: "Paczki przelewów",
    description:
      "Przygotowuj, zatwierdzaj i eksportuj zbiorcze przelewy do dostawców przed wgraniem do banku.",
    success: {
      title: "Załadowano paczki przelewów",
      description: "Pobrano listę paczek przelewów.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Filtruj paczki przelewów według firmy",
      },
      status: {
        label: "Status",
        description: "Filtruj paczki według statusu zatwierdzenia",
        placeholder: "Wszystkie statusy",
      },
      currency: {
        label: "Waluta",
        description: "Filtruj według 3-literowego kodu waluty ISO",
        placeholder: "EUR",
      },
      page: {
        label: "Strona",
        description: "Numer strony",
      },
      pageSize: {
        label: "Rozmiar strony",
        description: "Liczba paczek na stronę",
      },
    },
    response: {
      totalCount: "Łączna liczba paczek",
      batches: "Paczki przelewów",
      batchNumber: "Numer paczki",
      status: "Status",
      currency: "Waluta",
      controlSum: "Suma kontrolna",
      itemCount: "Pozycje",
      requestedExecutionDate: "Data realizacji",
      debtorIban: "IBAN nadawcy",
      revision: "Rewizja",
      createdAt: "Utworzono",
    },
    widget: {
      allStatuses: "Wszystkie",
      prepareBatch: "Przygotuj paczkę przelewów",
      emptyTitle: "Brak paczek przelewów",
      emptyMessage:
        "Przygotuj paczkę przelewów z zatwierdzonych faktur dostawców, aby uruchomić akceptację czterech oczu i wyeksportować plik bankowy.",
      itemsCount: "{{count}} faktur",
      executionDate: "Realizacja {{date}}",
      pageInfo: "Strona {{page}} z {{total}}",
      previous: "Poprzednia",
      next: "Następna",
      allCompanies: "Wszystkie firmy",
    },
  },
  create: {
    title: "Przygotuj paczkę przelewów",
    titleShort: "Przygotuj paczkę",
    description:
      "Zgrupuj zatwierdzone faktury dostawców w jednej walucie do akceptacji w trybie czterech oczu.",
    success: {
      title: "Przygotowano paczkę przelewów",
      description:
        "Paczka gotowa do przeglądu. Salda faktur AP i zapisy księgi głównej pozostają bez zmian.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma opłacająca wybrane faktury dostawców",
      },
      requestedExecutionDate: {
        label: "Żądana data realizacji",
        description: "Docelowa data realizacji w banku (RRRR-MM-DD)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Nazwa nadawcy",
        description: "Posiadacz rachunku (domyślnie profil bankowy firmy)",
        placeholder: "Acme Sp. z o.o.",
      },
      debtorIban: {
        label: "IBAN nadawcy",
        description: "IBAN rachunku płatnika (weryfikacja Mod-97)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "BIC nadawcy",
        description: "Opcjonalny kod SWIFT/BIC banku płatnika",
        placeholder: "COBADEFFXXX",
      },
      billIds: {
        label: "ID zatwierdzonych faktur",
        description:
          "Opcjonalna lista ID zatwierdzonych faktur korzystających z zapisanych danych bankowych",
      },
      items: {
        label: "Dyspozycje płatności",
        description:
          "Zatwierdzone faktury dostawców z IBAN odbiorcy, opcjonalnym BIC, kwotą i tytułem przelewu",
      },
      idempotencyKey: {
        label: "Klucz idempotentności",
        description:
          "Opcjonalny unikalny klucz do bezpiecznego ponawiania tworzenia paczki",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Zapisz jako szkic",
        description:
          "Zapisz w statusie SZKIC zamiast przekazywać do zatwierdzenia",
      },
      dryRun: {
        label: "Podgląd próbny",
        description:
          "Zweryfikuj wszystkie faktury i numery IBAN bez zapisywania paczki",
      },
    },
    response: {
      id: "ID paczki",
      batchNumber: "Numer paczki",
      status: "Status",
      currency: "Waluta",
      itemCount: "Pozycje",
      controlSum: "Suma kontrolna",
      revision: "Rewizja",
      dryRun: "Przebieg próbny",
      idempotentReplay: "Zwrócono istniejącą paczkę",
    },
    widget: {
      back: "Wstecz",
      debtorSection: "Rachunek nadawcy i termin",
      billsSection: "Wybierz zatwierdzone faktury dostawców",
      selectCompanyFirst:
        "Wybierz najpierw firmę, aby wczytać zatwierdzone faktury dostawców.",
      noApprovedBills:
        "Nie znaleziono zatwierdzonych faktur dostawców dla tej firmy.",
      selectBill: "Uwzględnij",
      creditorIban: "IBAN odbiorcy",
      creditorBic: "BIC odbiorcy (opcjonalnie)",
      remittanceInfo: "Tytuł przelewu",
      amount: "Kwota płatności",
      summaryTitle: "Podsumowanie paczki",
      selectedCount: "Wybrane faktury",
      controlSum: "Suma kontrolna",
      currencyLabel: "Waluta paczki",
      submitButton: "Przygotuj paczkę do zatwierdzenia",
      dryRunTitle: "Walidacja próbna zakończona sukcesem",
      dryRunMessage:
        "Zweryfikowano {{count}} faktur na łączną kwotę {{total}}. Paczka nie została zapisana.",
      idempotentReplay:
        "Zwrócono istniejącą paczkę dla tego klucza idempotentności.",
      viewBatch: "Otwórz paczkę przelewów",
      prepareAnother: "Przygotuj kolejną paczkę",
      billTotalLabel: "Kwota faktury: {{amount}}",
      noGlMutationNotice:
        "Przygotowanie paczki przelewów nigdy nie zmienia sald faktur AP ani zapisów w księdze głównej.",
    },
  },
  get: {
    title: "Szczegóły paczki przelewów",
    titleShort: "Szczegóły paczki",
    description:
      "Sprawdź dyspozycje płatności, status akceptacji czterech oczu i historię eksportu.",
    success: {
      title: "Załadowano paczkę przelewów",
      description: "Pobrano szczegóły paczki przelewów.",
    },
    fields: {
      batchId: {
        label: "Paczka przelewów",
        description: "Identyfikator paczki przelewów",
      },
    },
    response: {
      id: "ID paczki",
      batchNumber: "Numer paczki",
      status: "Status",
      currency: "Waluta",
      debtorName: "Nazwa nadawcy",
      debtorIban: "IBAN nadawcy",
      debtorBic: "BIC nadawcy",
      requestedExecutionDate: "Data realizacji",
      itemCount: "Pozycje",
      controlSum: "Suma kontrolna",
      revision: "Rewizja",
      exportSha256: "SHA-256 eksportu",
    },
    widget: {
      back: "Wstecz",
      submit: "Wczytaj paczkę",
      reviewAndApprove: "Sprawdź i zatwierdź",
      exportFile: "Eksportuj plik płatności",
      selfApprovalNoticeTitle: "Aktywna separacja maker-checker",
      selfApprovalNoticeBody:
        "To Ty przygotowałeś tę paczkę. Inny administrator lub właściciel firmy musi ją sprawdzić i zatwierdzić przed eksportem.",
      metricTotal: "Suma kontrolna",
      metricItems: "Dyspozycje",
      metricExecutionDate: "Data realizacji",
      metricRevision: "Rewizja",
      detailsSection: "Szczegóły paczki i ścieżka audytu",
      company: "Firma",
      debtorName: "Nazwa nadawcy",
      debtorIban: "IBAN nadawcy",
      debtorBic: "BIC nadawcy",
      preparedBy: "Przygotował (maker)",
      approvedBy: "Zweryfikował (checker)",
      approvedAt: "Data weryfikacji",
      approvalNote: "Notatka z weryfikacji",
      exportedBy: "Wyeksportował",
      exportedAt: "Data eksportu",
      exportSha256: "SHA-256 eksportu",
      itemsSection: "Dyspozycje płatności",
      supplier: "Dostawca",
      billNumber: "Numer faktury",
      creditorIban: "IBAN odbiorcy",
      creditorBic: "BIC odbiorcy",
      remittanceInfo: "Tytuł przelewu",
      endToEndId: "ID End-to-End",
      amount: "Kwota",
      openAtPrep: "Otwarte w chwili przygotowania",
      notYetApproved: "Oczekuje na akceptację checkera",
      notYetExported: "Jeszcze nie wyeksportowano",
    },
  },
  approve: {
    title: "Weryfikacja paczki przelewów",
    titleShort: "Zatwierdź paczkę",
    description:
      "Akceptacja czterech oczu dla przygotowanej paczki przelewów. Wymaga innego administratora niż autor.",
    success: {
      title: "Zaktualizowano paczkę przelewów",
      description: "Zapisano decyzję o zatwierdzeniu paczki.",
    },
    fields: {
      batchId: {
        label: "Paczka przelewów",
        description: "Identyfikator paczki przelewów",
      },
      action: {
        label: "Decyzja",
        description: "Zatwierdź, odrzuć lub anuluj tę paczkę przelewów",
      },
      expectedRevision: {
        label: "Oczekiwana rewizja",
        description: "Numer rewizji do optymistycznej kontroli współbieżności",
      },
      note: {
        label: "Notatka z weryfikacji",
        description: "Opcjonalna notatka audytowa uzasadniająca decyzję",
        placeholder: "Zweryfikowano numery IBAN dostawców i kwoty faktur",
      },
    },
    response: {
      id: "ID paczki",
      batchNumber: "Numer paczki",
      status: "Status",
      revision: "Rewizja",
      approvedByUserId: "Zatwierdził",
      approvedAt: "Data zatwierdzenia",
      approvalNote: "Notatka z weryfikacji",
    },
    widget: {
      back: "Wstecz",
      submitApprove: "Zatwierdź paczkę przelewów",
      submitReject: "Odrzuć paczkę przelewów",
      submitCancel: "Anuluj paczkę przelewów",
      makerCheckerNotice:
        "Zatwierdzenie ponownie sprawdza, czy każda faktura jest nadal zatwierdzona z wystarczającym saldem otwartym i zapisuje Twoje ID jako checkera.",
      selfApprovalBlocked:
        "Przygotowałeś tę paczkę. Zasady maker-checker wykluczają samozatwierdzenie; poproś innego administratora firmy o weryfikację.",
      batchSummary: "{{batchNumber}} · {{count}} faktur · {{total}}",
      viewBatch: "Powrót do paczki",
      exportNow: "Eksportuj plik płatności",
    },
  },
  export: {
    title: "Eksportuj plik płatności",
    titleShort: "Eksportuj plik",
    description:
      "Wygeneruj plik XML ISO 20022 SEPA pain.001.001.03 (EUR) lub ustrukturyzowane zestawienie CSV/JSON dla zatwierdzonej paczki.",
    success: {
      title: "Wygenerowano plik płatności",
      description:
        "Wygenerowano plik dyspozycji płatniczych i zapisano skrót kontrolny.",
    },
    fields: {
      batchId: {
        label: "Paczka przelewów",
        description: "Identyfikator zatwierdzonej paczki przelewów",
      },
      format: {
        label: "Format eksportu",
        description:
          "SEPA pain.001.001.03 XML dla paczek w EUR lub zestawienie CSV/JSON dla dowolnej waluty",
      },
    },
    response: {
      batchId: "ID paczki",
      batchNumber: "Numer paczki",
      status: "Status",
      format: "Format",
      fileName: "Nazwa pliku",
      mimeType: "Typ MIME",
      currency: "Waluta",
      itemCount: "Pozycje",
      controlSum: "Suma kontrolna",
      sha256: "Skrót SHA-256",
      content: "Zawartość pliku",
      disclaimer: "Informacja o wgraniu do banku",
      exportedAt: "Data eksportu",
    },
    widget: {
      back: "Wstecz",
      generateButton: "Generuj plik płatności",
      downloadButton: "Pobierz {{fileName}}",
      copyButton: "Kopiuj zawartość pliku",
      copiedButton: "Skopiowano",
      copyFailedButton: "Kopiowanie nie powiodło się",
      previewButton: "Podgląd wygenerowanego pliku",
      sha256Label: "Skrót SHA-256",
      fileNameLabel: "Nazwa pliku",
      formatLabel: "Format",
      disclaimerTitle: "Wymagane ręczne wgranie w banku",
      nonEurNotice:
        "Paczki w walutach innych niż EUR eksportowane są jako ustrukturyzowane zestawienia CSV lub JSON.",
      viewBatch: "Powrót do paczki",
    },
  },
};
