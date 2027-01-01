import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Komu przypomniano",
    success: "Przypomnienie",
    already: "Dziś już wysłano przypomnienie.",
    sent: "Przypomnienie wysłano do: {{names}}",
    description:
      "Każdy, kto może zatwierdzić paczkę, dostaje powiadomienie w aplikacji, najwyżej raz dziennie.",
    titleShort: "Przypomnij",
    title: "Przypomnij o zatwierdzeniu",
  },
  tags: {
    payment: "platnosc",
    bill: "faktura-zakupowa",
    ap: "zobowiazania",
    paymentBatch: "paczka-przelewow",
    sepa: "sepa",
  },
  disclaimer:
    "Wgraj plik w bankowości internetowej. Przed potwierdzeniem sprawdź tam numery IBAN i kwoty.",
  enums: {
    batchStatus: {
      DRAFT: "Szkic",
      PENDING_APPROVAL: "Oczekuje na zatwierdzenie",
      APPROVED: "Zatwierdzona",
      EXPORTED: "Wyeksportowana",
      CANCELLED: "Anulowana",
    },
    approvalAction: {
      approve: "Zatwierdź",
      reject: "Odrzuć",
      cancel: "Anuluj paczkę",
    },
    exportFormat: {
      sepa_pain001: "Plik do banku z przelewami (SEPA XML)",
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
    nothingToPay:
      "Do {{date}} nie zaplanowano żadnych zaakceptowanych rachunków w {{currency}}.",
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
      "Brakuje konta, z którego zapłacić. Zapisz swój IBAN w firmie, w sekcji „Ustawienia płatności”.",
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
      suppliers: "Dostawcy",
      totalCount: "Łączna liczba paczek",
      batches: "Paczki przelewów",
      batchNumber: "Paczka przelewów",
      status: "Status",
      currency: "Waluta",
      controlSum: "Razem",
      itemCount: "Faktury",
      requestedExecutionDate: "Data płatności",
      debtorIban: "Z konta",
      revision: "Rewizja",
      createdAt: "Utworzono",
    },
    widget: {
      prepareBatch: "Nowa paczka przelewów",
      emptyTitle: "Brak paczek przelewów",
      emptyMessage:
        "Wybierz zatwierdzone faktury do zapłaty i pobierz jeden plik dla banku.",
      itemsCount: "Faktury: {{count}}",
      executionDate: "Płatność {{date}}",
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
        description: "IBAN rachunku, z którego wychodzą pieniądze",
        placeholder: "Z danych Twojej firmy",
      },
      debtorBic: {
        label: "Twój BIC",
        description: "Opcjonalny kod SWIFT/BIC banku płatnika",
        placeholder: "Z danych Twojej firmy",
      },
      selectedBillIds: {
        description:
          "Tylko te rachunki, bez względu na dzień zapłaty. Puste bierze wszystko zaplanowane do wybranego dnia.",
      },
      billIds: {
        label: "ID zatwierdzonych faktur",
        description:
          "Opcjonalna lista ID zatwierdzonych faktur korzystających z zapisanych danych bankowych",
      },
      paymentCurrency: {
        label: "Waluta",
        description: "Jedna paczka na walutę. Puste oznacza walutę firmy.",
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
      skipped: "Pominięte",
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
      nextPayable:
        "Dziś nie ma nic do zapłaty. Następna faktura jest zaplanowana na {{date}}, więc ten dzień jest już wpisany.",
      summary: "Rachunki: {{count}} · {{amount}}",
      accountsMissing:
        "Te faktury nie mają jeszcze konta bankowego. Zaznacz jedną i wpisz IBAN.",
      payNext: "Zapłać zamiast tego następną {{date}}",
      plannedLater: "Zaplanowane na później: {{count}}",
      enterAccount:
        "{{supplier}} nie ma zapisanego konta bankowego. Wpisz IBAN tutaj dla tego przelewu albo zapisz go u dostawcy.",
      bankDetails: "Dane bankowe i tytuł przelewu",
      moreOptions: "Inne konto, wersja robocza albo samo sprawdzenie",
      noOpenBills: "Nie masz otwartych faktur od dostawców.",
      back: "Wstecz",
      billsSection: "Które faktury chcesz zapłacić?",
      selectCompanyFirst: "Wybierz firmę, aby zobaczyć zatwierdzone faktury.",
      noDueDate: "Brak terminu płatności",
      assignedRun: "Już w paczce przelewów {{batchNumber}}",
      creditorIban: "IBAN dostawcy",
      creditorBic: "BIC dostawcy",
      remittanceInfo: "Tytuł przelewu",
      submitButton: "Utwórz paczkę",
      dryRunTitle: "Wszystko się zgadza",
      dryRunMessage:
        "Faktury: {{count}}, razem {{total}}. Nic jeszcze nie zapisano. Utwórz paczkę poniżej.",
      idempotentReplay:
        "Zwrócono istniejącą paczkę dla tego klucza idempotentności.",
      viewBatch: "Otwórz paczkę",
      savedAccount: "Zapisany u dostawcy",
      missingAccount: "Brak, wpisz tutaj",
    },
  },
  get: {
    title: "Paczka przelewów",
    titleShort: "Paczka przelewów",
    description:
      "Które faktury są płacone razem, z jakiego konta i kto to zatwierdził.",
    success: {
      title: "Wczytano paczkę przelewów",
      description: "Wczytano paczkę przelewów",
    },
    fields: {
      batchId: {
        label: "Paczka przelewów",
        description: "Paczka, o którą chodzi.",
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
      giveAccess: "Daj dostęp",
      soleApproverBody:
        "Poza Tobą firma nie ma innego właściciela ani administratora. Jeśli płatności ma sprawdzać druga osoba, daj dostęp komuś z zespołu.",
      soleApproverTitle: "Tę paczkę zatwierdzasz samodzielnie",
      approvers: "Zatwierdzić mogą: {{names}}.",
      currentOpenAmount: "Bieżąca kwota do zapłaty",
      balanceComparison:
        "Do zapłaty przy tworzeniu: {{before}} · Teraz do zapłaty: {{now}}",
      balanceWarning: "Ta paczka płaci za dużo",
      balanceDifference:
        "{{bills}}: w paczce jest {{saved}}, a do zapłaty zostało tylko {{open}}. To o {{difference}} za dużo. Anuluj paczkę i utwórz ją ponownie z kwotami, które zostały do zapłaty.",
      createAgain: "Utwórz ponownie z aktualnymi kwotami",
      exportFormatHint: "Format pliku: {{format}}.",
      sepaExportExplanation:
        "Wczytaj ten plik w bankowości internetowej, aby wprowadzić kilka przelewów naraz.",
      exportAfterApproval: "Plik możesz wyeksportować po zatwierdzeniu.",
      back: "Wstecz",
      submit: "Pokaż",
      reviewAndApprove: "Sprawdź i zatwierdź",
      exportFile: "Pobierz plik dla banku",
      selfApprovalNoticeTitle: "Zatwierdzić musi ktoś inny",
      selfApprovalNoticeBody:
        "To Twoja paczka. Sprawdzi ją ktoś inny, potem dostaniesz plik dla banku.",
      metricTotal: "Razem",
      metricExecutionDate: "Data płatności",
      metricRevision: "Wersja",
      detailsSection: "Płatność",
      debtorName: "Właściciel konta",
      debtorIban: "Rachunek do obciążenia",
      debtorBic: "BIC",
      preparedBy: "Utworzył(a)",
      approvedBy: "Zatwierdził(a)",
      approvalNote: "Notatka",
      exportedBy: "Plik dla banku utworzył(a)",
      exportSha256: "Suma kontrolna pliku",
      itemsSection: "Faktury w tej paczce",
      supplier: "Dostawca",
      billNumber: "Faktura",
      creditorIban: "Konto dostawcy",
      creditorBic: "BIC odbiorcy",
      remittanceInfo: "Tytuł przelewu",
      endToEndId: "ID End-to-End",
      amount: "Kwota",
      openAtPrep: "Otwarte w chwili przygotowania",
    },
  },
  approve: {
    title: "Zatwierdź lub odrzuć paczkę",
    titleShort: "Zatwierdź",
    description: "Zatwierdzić musi ktoś inny niż autor paczki.",
    success: {
      title: "Zapisano decyzję",
      description: "Zapisano decyzję",
    },
    fields: {
      batchId: {
        label: "Paczka przelewów",
        description: "Paczka, o którą chodzi.",
      },
      action: {
        label: "Decyzja",
        description:
          "Po odrzuceniu lub anulowaniu faktury mogą trafić do innej paczki.",
      },
      expectedRevision: {
        label: "Wersja",
        description:
          "Wersja, którą widzisz. Jeśli ktoś zmienił paczkę w międzyczasie, nic nie zostanie zatwierdzone.",
      },
      note: {
        label: "Notatka",
        description: "Opcjonalnie. Zostaje przy paczce przelewów.",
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
      selfApprovalAllowed:
        "Nikt inny w firmie nie może zatwierdzać, więc zatwierdzasz własną paczkę. Sprawdź jeszcze raz kwoty i konta.",
      cancelledBody: "Nic nie zapłacono. Faktury można dodać do nowej paczki.",
      cancelled: "Paczka {{batchNumber}} jest anulowana",
      cancelReasonExample: "Kwoty już się nie zgadzają",
      cancelReason: "Powód anulowania",
      cancelFreesBody:
        "Nic nie zostanie zapłacone. Potem możesz dodać te faktury do nowej paczki.",
      cancelFrees: "Te faktury znów będą wolne",
      keepRun: "Zostaw paczkę",
      back: "Wstecz",
      submitApprove: "Zatwierdź",
      submitReject: "Odrzuć",
      submitCancel: "Anuluj paczkę",
      makerCheckerNotice:
        "Przed zatwierdzeniem ponownie sprawdzamy, czy każda faktura jest nadal otwarta i zatwierdzona.",
      whoCanApprove: "Kto może zatwierdzić?",
      selfApprovalBlocked:
        "To Ty utworzyłeś tę paczkę, więc musi ją zatwierdzić ktoś inny z firmy.",
      batchSummary: "{{batchNumber}} · Rachunki: {{count}} · {{total}}",
      viewBatch: "Wróć do paczki",
      exportNow: "Pobierz plik dla banku",
    },
  },
  export: {
    title: "Pobierz plik dla banku",
    titleShort: "Pobierz plik dla banku",
    description: "Pobierz plik do wgrania w bankowości internetowej.",
    success: {
      title: "Plik jest gotowy",
      description:
        "Wgraj plik w bankowości internetowej. Przed potwierdzeniem sprawdź tam numery IBAN i kwoty.",
    },
    fields: {
      batchId: {
        label: "Paczka przelewów",
        description: "Paczka, o którą chodzi.",
      },
      format: {
        label: "Typ pliku",
        description:
          "Dla przelewów w euro banki przyjmują SEPA XML. CSV i JSON działają dla każdej waluty.",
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
      itemCount: "Faktury",
      controlSum: "Razem",
      sha256: "Skrót SHA-256",
      content: "Zawartość pliku",
      disclaimer: "Informacja o wgraniu do banku",
      exportedAt: "Data eksportu",
    },
    widget: {
      back: "Wstecz",
      generateButton: "Utwórz plik",
      downloadButton: "Pobierz {{fileName}}",
      copyButton: "Kopiuj zawartość pliku",
      copiedButton: "Skopiowano",
      copyFailedButton: "Kopiowanie nie powiodło się",
      previewButton: "Pokaż zawartość pliku",
      sha256Label: "Suma kontrolna pliku",
      fileNameLabel: "Nazwa pliku",
      formatLabel: "Format",
      disclaimerTitle: "Nic nie zostało jeszcze zapłacone",
      nonEurNotice: "SEPA XML działa tylko dla paczek w euro.",
      viewBatch: "Wróć do paczki",
    },
  },
};
