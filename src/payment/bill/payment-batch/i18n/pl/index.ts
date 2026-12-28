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
    emptyItems: "Wybierz co najmniej jedną fakturę.",
    duplicateBillInRequest:
      "Faktura {{billId}} występuje w tej paczce więcej niż raz.",
    billNotFound: "Faktura {{billId}} nie została znaleziona w tej firmie.",
    billNotApproved:
      "Faktura {{billNumber}} ma status {{status}} i musi mieć status APPROVED przed dodaniem do paczki przelewów.",
    mixedCurrencies:
      "Faktury w {{first}} i {{other}} zapłać w osobnych paczkach.",
    billZeroOpenAmount: "Faktura {{billNumber}} jest już w całości zapłacona.",
    amountExceedsOpen:
      "Żądana kwota {{requested}} dla faktury {{billNumber}} przekracza otwarte saldo {{open}}.",
    billInActiveBatch:
      "Faktura {{billNumber}} jest już w paczce {{batchNumber}}.",
    missingDebtorIban:
      "Nie wiemy, z którego konta zapłacić. Wpisz tutaj swój IBAN albo zapisz go raz w ustawieniach płatności.",
    invalidDebtorIban:
      "Twój IBAN {{iban}} jest nieprawidłowy. Sprawdź, czy nie ma literówki.",
    invalidDebtorBic: "Kod BIC nadawcy {{bic}} jest nieprawidłowy.",
    missingCreditorIban: "Podaj IBAN dostawcy dla faktury {{billNumber}}.",
    invalidCreditorIban:
      "IBAN dostawcy {{iban}} przy fakturze {{billNumber}} jest nieprawidłowy. Sprawdź, czy nie ma literówki.",
    invalidCreditorBic:
      "Kod BIC odbiorcy {{bic}} dla faktury {{billNumber}} jest nieprawidłowy.",
    selfApprovalForbidden:
      "To Ty utworzyłeś tę paczkę, więc musi ją zatwierdzić ktoś inny z firmy.",
    staleRevision:
      "Ktoś w międzyczasie zmienił paczkę (wersja {{expected}}, teraz {{current}}). Odśwież stronę.",
    invalidStatusTransition:
      "Akcja {{action}} jest niedozwolona przy statusie paczki {{status}}.",
    billChangedSincePrep:
      "Faktura {{billNumber}} nie kwalifikuje się już do wypłaty (status {{status}}, otwarte saldo {{open}}, kwota w paczce {{amount}}).",
    exportRequiresApproved:
      "Paczka przelewów musi zostać zatwierdzona przed eksportem (bieżący status: {{status}}).",
    sepaRequiresEur:
      "Plik bankowy (SEPA) działa tylko dla euro. Dla {{currency}} wybierz CSV lub JSON.",
    invalidExecutionDate: "Wybierz dzień, w którym bank ma wysłać pieniądze.",
  },
  list: {
    title: "Paczki przelewów",
    titleShort: "Paczki przelewów",
    description:
      "Zapłać kilka faktur dostawców jednym plikiem bankowym. Najpierw zatwierdza go druga osoba.",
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
        placeholder: "Wszystkie waluty",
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
      prepareBatch: "Nowa paczka przelewów",
      emptyTitle: "Brak paczek przelewów",
      emptyMessage:
        "Wybierz zatwierdzone faktury do zapłaty i pobierz jeden plik dla banku.",
      itemsCount: "{{count}} faktur",
      executionDate: "Płatność {{date}}",
      pageInfo: "Strona {{page}} z {{total}}",
      previous: "Poprzednia",
      next: "Następna",
      allCompanies: "Wszystkie firmy",
    },
  },
  create: {
    title: "Nowa paczka przelewów",
    titleShort: "Nowa paczka przelewów",
    description:
      "Wybierz faktury do wspólnej zapłaty. Druga osoba zatwierdza paczkę, potem otrzymasz plik dla banku.",
    success: {
      title: "Paczka zapisana",
      description:
        "Nic jeszcze nie zapłacono. Teraz paczkę zatwierdza druga osoba.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma opłacająca wybrane faktury dostawców",
      },
      requestedExecutionDate: {
        label: "Zapłać dnia",
        description: "Dzień, w którym bank ma wysłać pieniądze.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Właściciel konta",
        description: "Posiadacz rachunku (domyślnie profil bankowy firmy)",
        placeholder: "Z danych Twojej firmy",
      },
      debtorIban: {
        label: "Twój IBAN",
        description: "IBAN rachunku płatnika (weryfikacja Mod-97)",
        placeholder: "Z danych Twojej firmy",
      },
      debtorBic: {
        label: "Twój BIC",
        description: "Opcjonalny kod SWIFT/BIC banku płatnika",
        placeholder: "Z danych Twojej firmy",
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
        description: "Na razie tylko dla Ciebie, bez prośby o zatwierdzenie.",
      },
      dryRun: {
        label: "Tylko sprawdź, nie zapisuj",
        description: "Pokaże, czy wszystkie faktury i numery kont są poprawne.",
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
      debtorSection: "Zapłać z innego konta",
      billsSection: "Które faktury chcesz zapłacić?",
      selectCompanyFirst: "Wybierz firmę, aby zobaczyć zatwierdzone faktury.",
      noApprovedBills:
        "Brak zatwierdzonych faktur. Najpierw zatwierdź fakturę dostawcy.",
      selectBill: "Uwzględnij",
      creditorIban: "IBAN dostawcy",
      creditorBic: "BIC dostawcy",
      remittanceInfo: "Tytuł przelewu",
      amount: "Kwota płatności",
      summaryTitle: "Suma",
      selectedCount: "Faktury",
      controlSum: "Do zapłaty",
      currencyLabel: "Waluta paczki",
      submitButton: "Utwórz paczkę",
      dryRunTitle: "Wszystko się zgadza",
      dryRunMessage:
        "Faktury: {{count}}, razem {{total}}. Nic jeszcze nie zapisano. Utwórz paczkę poniżej.",
      idempotentReplay:
        "Zwrócono istniejącą paczkę dla tego klucza idempotentności.",
      viewBatch: "Otwórz paczkę",
      prepareAnother: "Przygotuj kolejną paczkę",
      billTotalLabel: "Kwota faktury: {{amount}}",
      noGlMutationNotice:
        "Przygotowanie paczki przelewów nigdy nie zmienia sald faktur AP ani zapisów w księdze głównej.",
      savedAccount: "Zapisany u dostawcy",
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
    title: "Zatwierdź lub odrzuć paczkę",
    titleShort: "Zatwierdź",
    description: "Zatwierdzić musi ktoś inny niż autor paczki.",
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
        label: "Wersja",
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
      submitApprove: "Zatwierdź",
      submitReject: "Odrzuć",
      submitCancel: "Anuluj paczkę",
      makerCheckerNotice:
        "Przed zatwierdzeniem ponownie sprawdzamy, czy każda faktura jest nadal otwarta i zatwierdzona.",
      selfApprovalBlocked:
        "To Ty utworzyłeś tę paczkę, więc musi ją zatwierdzić ktoś inny z firmy.",
      batchSummary: "{{batchNumber}} · {{count}} faktur · {{total}}",
      viewBatch: "Powrót do paczki",
      exportNow: "Eksportuj plik płatności",
    },
  },
  export: {
    title: "Eksportuj plik płatności",
    titleShort: "Eksportuj plik",
    description: "Pobierz plik do wgrania w bankowości internetowej.",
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
