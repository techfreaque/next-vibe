import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Komu przypomniano",
    success: "Przypomnienie",
    already: "Dziś już wysłano przypomnienie.",
    sent: "Przypomnienie wysłano do: {{names}}",
    description:
      "Każdy, kto może zatwierdzić paczkę, dostaje powiadomienie w aplikacji, najwyżej raz dziennie.",
    titleShort: "Przypomnij w aplikacji",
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
      EXPORTED: "Plik dla banku gotowy",
      CANCELLED: "Anulowana",
      PAID: "Opłacona",
    },
    approvalAction: {
      approve: "Zatwierdź",
      reject: "Odeślij do poprawy",
      cancel: "Anuluj paczkę",
      submit: "Wyślij do zatwierdzenia",
      update: "Zaktualizuj paczkę",
      paid: "Zapisz jako opłaconą",
    },
    exportFormat: {
      sepa_pain001: "Plik do banku z przelewami (SEPA XML)",
      csv: "Zestawienie płatności CSV",
      json: "Zestawienie płatności JSON",
    },
  },
  errors: {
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
    mixedCurrencies:
      "Faktury w {{first}} i {{other}} zapłać w osobnych paczkach.",
    missingDebtorIban:
      "Brakuje konta, z którego zapłacić. Zapisz swój IBAN w firmie, w sekcji „Ustawienia płatności”.",
    invalidDebtorIban:
      "Twój IBAN {{iban}} jest nieprawidłowy. Sprawdź, czy nie ma literówki.",
    invalidDebtorBic: "Kod BIC nadawcy {{bic}} jest nieprawidłowy.",
    invalidCreditorIban:
      "IBAN dostawcy {{iban}} przy fakturze {{billNumber}} jest nieprawidłowy. Sprawdź, czy nie ma literówki.",
    invalidCreditorBic:
      "Kod BIC odbiorcy {{bic}} dla faktury {{billNumber}} jest nieprawidłowy.",
    selfApprovalForbidden:
      "To Ty utworzyłeś tę paczkę, więc musi ją zatwierdzić ktoś inny z firmy.",
    staleRevision:
      "Ktoś w międzyczasie zmienił tę paczkę. Odśwież stronę i sprawdź ją jeszcze raz.",
    invalidStatusTransition: "W tym stanie to niemożliwe: {{status}}.",
    exportRequiresApproved:
      "Plik dla banku dostaniesz po zatwierdzeniu. Teraz stan paczki to: {{status}}.",
    sepaRequiresEur:
      "Plik bankowy (SEPA) działa tylko dla euro. Dla {{currency}} wybierz CSV lub JSON.",
    invalidExecutionDate: "Wybierz dzień, w którym bank ma wysłać pieniądze.",
    solveFirst: "Najpierw to wyjaśnij. {{bills}}",
    nothingLeft: "Żadnej z tych faktur nie można już zapłacić. Anuluj paczkę.",
    paidInFuture:
      "Ten dzień jeszcze nie nadszedł. Wybierz dzień, w którym bank zapłacił.",
    notBooked:
      "Nie udało się zapisać płatności za {{bill}}: {{reason}} Wcześniejsze faktury są zapisane. Naciśnij ponownie, aby dokończyć.",
  },
  list: {
    title: "Paczki przelewów",
    titleShort: "Paczki przelewów",
    description:
      "Zapłać kilka faktur dostawców jednym plikiem dla banku. Najpierw zatwierdza go druga osoba. Jeśli pracujesz w pojedynkę, zatwierdzasz go samodzielnie.",
    success: {
      title: "Załadowano paczki przelewów",
      description: "Pobrano listę paczek przelewów.",
    },
    fields: {
      billIds: {
        label: "Faktury",
        description: "Tylko paczki, które zapłacą jedną z tych faktur",
      },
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
    search: {
      label: "Szukaj",
      placeholder: "Dostawca, faktura lub numer paczki",
      description:
        "Znajduje paczki po dostawcy, numerze faktury lub numerze paczki.",
    },
  },
  create: {
    title: "Nowa paczka przelewów",
    titleShort: "Nowa paczka przelewów",
    description:
      "Wybierz faktury, które chcesz zapłacić razem. Paczkę zatwierdza druga osoba. Jeśli pracujesz w pojedynkę, zatwierdzasz ją samodzielnie. Potem pobierasz plik dla banku.",
    success: {
      title: "Paczka zapisana",
      description:
        "Nic jeszcze nie zapłacono. W paczce zobaczysz następny krok.",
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
      batchId: {
        label: "Zmień tę paczkę",
        description:
          "Zmienia istniejącą paczkę zamiast tworzyć nową. Zatwierdzona paczka wymaga potem ponownego zatwierdzenia.",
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
      alsoPayable: "Możesz też zapłacić: {{count}}",
      moreOptions: "Zapłać z innego konta",
      noOpenBills: "Nie masz otwartych faktur od dostawców.",
      back: "Wstecz",
      billsSection: "Które faktury chcesz zapłacić?",
      selectCompanyFirst: "Wybierz firmę, aby zobaczyć zatwierdzone faktury.",
      noDueDate: "Brak terminu płatności",
      remittanceInfo: "Tytuł przelewu",
      submitButton: "Wyślij do zatwierdzenia",
      dryRunTitle: "Wszystko się zgadza. Nic jeszcze nie zapisano.",
      dryRunMessage: "Faktury: {{count}}, razem {{total}}.",
      idempotentReplay:
        "Zwrócono istniejącą paczkę dla tego klucza idempotentności.",
      viewBatch: "Otwórz paczkę",
      saveDraft: "Zapisz szkic",
      checkOnly: "Tylko sprawdź",
      editTitle: "Zmień paczkę płatności",
      solveFirst: "Najpierw wyjaśnij: {{count}}",
      solveFirstHint: "Gdy to wyjaśnisz, te faktury wejdą do paczki.",
      inRun: "Już w paczce: {{count}}",
      purpose: "Zmień tytuł przelewu",
      tickedInRun: "Już w innej paczce, więc nie w tej: {{count}}",
      tickedUnknown:
        "Zaznaczone faktury, których tu nie zapłacisz: {{count}}. Są zapłacone, jeszcze niezatwierdzone albo należą do innej firmy.",
      tickedNone: "Z zaznaczonych faktur żadna nie zostaje dla tej paczki.",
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
      discount: "Skonto",
      discountUntil: "Skonto do",
      discountNote: "Odjęto {{amount}} skonta, ważne do {{date}}",
      balanceComparison:
        "Do zapłaty przy tworzeniu: {{before}} · Teraz do zapłaty: {{now}}",
      createAgain: "Utwórz ponownie z aktualnymi kwotami",
      exportFormatHint: "Format pliku: {{format}}.",
      back: "Wstecz",
      submit: "Pokaż",
      reviewAndApprove: "Sprawdź i zatwierdź",
      exportFile: "Pobierz plik dla banku",
      selfApprovalNoticeTitle: "Zatwierdzić musi ktoś inny",
      selfApprovalNoticeBody:
        "To Twoja paczka. Sprawdzi ją ktoś inny, potem dostaniesz plik dla banku.",
      metricTotal: "Razem",
      metricExecutionDate: "Data płatności",
      detailsSection: "Płatność",
      debtorName: "Właściciel konta",
      debtorIban: "Rachunek do obciążenia",
      debtorBic: "BIC",
      preparedBy: "Utworzył(a)",
      approvedBy: "Zatwierdził(a)",
      approvalNote: "Notatka",
      exportedBy: "Plik dla banku utworzył(a)",
      itemsSection: "Faktury w tej paczce",
      supplier: "Dostawca",
      billNumber: "Faktura",
      creditorIban: "Konto dostawcy",
      creditorBic: "BIC odbiorcy",
      remittanceInfo: "Tytuł przelewu",
      endToEndId: "ID End-to-End",
      amount: "Kwota",
      openAtPrep: "Otwarte w chwili przygotowania",
      edit: "Edytuj",
      cancel: "Anuluj paczkę",
      problemsTitle: "Najpierw to wyjaśnij",
      problemsBody: "Dopóki coś się tu nie zgadza, żadne pieniądze nie wyjdą.",
      updateHint:
        "Aktualizacja wczyta dzisiejsze konta i kwoty do zapłaty. Opłacone faktury wypadną z paczki.",
      draftTitle: "To jest szkic",
      draftBody: "Nikt jeszcze nie dostał prośby o zatwierdzenie.",
      returnedTitle: "{{name}} odsyła paczkę do poprawy",
      returnedBody: "Popraw, co trzeba, i wyślij ją ponownie.",
      approveTitle: "Ta paczka czeka na Twoje zatwierdzenie",
      approveBody: "Porównaj kwoty i konta z fakturami.",
      waitingTitle: "Czeka na zatwierdzenie",
      approvedTitle: "Zatwierdzona. Pobierz teraz plik dla banku",
      approvedBody:
        "Wgrasz go w bankowości internetowej. Pieniądze wyjdą dopiero po potwierdzeniu tam.",
      exportedTitle: "Wgraj plik w swoim banku",
      exportedBody:
        "Gdy bank zapłaci, zapisz tu paczkę jako opłaconą. Jeśli zamiast tego uzgodnisz wyciąg, sama zmieni stan na „Opłacona”.",
      paidTitle: "Wszystkie faktury z tej paczki są opłacone",
      cancelledTitle: "Ta paczka jest anulowana",
      cancelledBody: "Jej faktury można dodać do nowej paczki.",
      fileAgain: "Pobierz plik ponownie",
      returnedBy: "Odesłane przez",
      paidOn: "Zapłacono",
      paidTitleOn: "Od {{date}} wszystkie faktury z tej paczki są zapłacone",
      draftSoleBody:
        "Tylko ty możesz tu zatwierdzać, więc oba kroki robisz samodzielnie: przekazujesz do zatwierdzenia, potem sprawdzasz i zatwierdzasz.",
      cancelledSettled:
        "Wszystkie faktury z tej paczki rozliczono inaczej. Nie ma już nic do zapłaty.",
    },
  },
  approve: {
    title: "Sprawdź i zatwierdź",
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
          "Odesłanie zmienia paczkę z powrotem w szkic. Anulowanie zwalnia faktury.",
      },
      expectedRevision: {
        label: "Wersja",
        description:
          "Wersja, którą widzisz. Jeśli ktoś zmienił paczkę w międzyczasie, nic nie zostanie zatwierdzone.",
      },
      note: {
        label: "Notatka",
        description: "Opcjonalnie. Zostaje przy paczce przelewów.",
        placeholder: "Co sprawdzono albo co trzeba zmienić",
      },
      paidOn: {
        label: "Data zapłaty",
        description: "Dzień, w którym bank wysłał pieniądze.",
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
      submitReject: "Odeślij do poprawy",
      submitCancel: "Anuluj paczkę",
      makerCheckerNotice:
        "Przed zatwierdzeniem ponownie sprawdzamy, czy każda faktura jest nadal otwarta i zatwierdzona.",
      whoCanApprove: "Kto może zatwierdzić?",
      selfApprovalBlocked:
        "To Ty utworzyłeś tę paczkę, więc musi ją zatwierdzić ktoś inny z firmy.",
      batchSummary: "{{batchNumber}} · Rachunki: {{count}} · {{total}}",
      viewBatch: "Wróć do paczki",
      exportNow: "Pobierz plik dla banku",
      paidBody:
        "Każda faktura z tej paczki zostanie zaksięgowana jako opłacona z Twojego konta.",
      cancelExported:
        "Anuluj tylko wtedy, gdy plik nie trafił do banku. Jeśli bank go ma, pieniądze i tak wyjdą.",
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
  payDay: {
    over: "{{day}} już minął. Bank zapłaci najwcześniej dzisiaj.",
    moved: "{{day}} już minął, dlatego wpisaliśmy dzisiejszą datę.",
    short: "Dzień minął",
  },
  fileAgain: {
    title: "Ten plik był już utworzony",
    body: "Jeśli bank już ma ten plik, nie wgrywaj go ponownie. Zapłaciłby dwa razy.",
  },
  inRun: {
    open: "Ta faktura jest w paczce {{batchNumber}}. Żeby zapłacić inaczej, najpierw usuń ją z tej paczki.",
    atBank:
      "Plik dla banku z paczki {{batchNumber}} z tą fakturą jest już gotowy. Zapisz paczkę jako zapłaconą. Jeśli plik nigdy nie trafił do banku, najpierw anuluj paczkę.",
    label: "W paczce {{batchNumber}}",
    lowers:
      "Ta faktura jest w paczce {{batchNumber}}. Po zaksięgowaniu paczka zapłaci tylko to, co jeszcze zostało. Jeśli nic nie zostało, faktura wypada z paczki.",
    approveAgain:
      "Paczka jest już zatwierdzona. Jej kwota się zmieni, więc ktoś musi zatwierdzić ją jeszcze raz.",
    creditAtBank:
      "Plik dla banku z paczki {{batchNumber}} płaci już całą tę fakturę. Korekta tego nie zmieni: zostaje do wykorzystania na inną fakturę tego dostawcy albo na zwrot.",
    bank: "Ta faktura jest też w paczce {{batchNumber}}, której bank jeszcze nie dostał. Wyciąg pokazuje, że te pieniądze już wyszły. Po zapisaniu paczka zapłaci tylko to, co jeszcze zostało. Jeśli nic nie zostało, faktura wypada z paczki.",
    bankPaid:
      "Paczka {{batchNumber}} płaci tę fakturę, a jej plik dla banku jest już gotowy. Ta pozycja to właśnie ta płatność.",
    add: "Dodaj do paczki",
  },
  problems: {
    otherRun: "Jest już w paczce {{batchNumber}}.",
    paid: "Już opłacona.",
    alreadyPaid: "Według potwierdzenia już opłacona.",
    held: "Wstrzymana.",
    notApproved: "Faktura nie jest jeszcze zatwierdzona.",
    noAccount: "Brak konta bankowego.",
    invalidAccount: "IBAN jest nieprawidłowy.",
    ownAccount: "To jest Twoje własne konto.",
    sharedAccount: "To samo konto co {{names}}.",
    newAccount: "Dostawca ma teraz inne konto.",
    unsavedAccount: "Tego konta nie zapisano u dostawcy.",
    unreviewedAccount: "Konto się zmieniło i nikt tego nie sprawdził.",
    discountOver:
      "Skonto {{discount}} skończyło się {{until}}. Zaktualizuj paczkę, żeby zapłacić pełną kwotę.",
    tooMuch: "O {{tooMuch}} za dużo. Do zapłaty zostało: {{open}}.",
    bankClosed: "{{day}} banki nie pracują. Pieniądze wyjdą dopiero {{payBy}}.",
    late: "Termin to {{due}}, a paczka płaci dopiero {{day}}.",
    overdue: "Termin minął {{due}}. Pieniądze wyjdą najwcześniej {{day}}.",
    discountMissed:
      "Skonto {{discount}} obowiązuje do {{until}}. Ten dzień płatności jest za późny.",
    discountLost:
      "Skonto {{discount}} obowiązywało do {{until}}. Teraz płacisz pełną kwotę.",
    discountUnused:
      "Płaci pełną kwotę, chociaż do {{until}} przysługuje Ci jeszcze {{discount}} skonta.",
    partOnly: "Płaci {{amount}} z {{open}}. Reszta zostaje do zapłaty.",
    duplicate:
      "Wygląda jak faktura {{otherBill}}. Porównaj obie, żeby nie zapłacić dwa razy.",
    sharedConfirmed:
      "To samo konto co {{names}}. Potwierdzenie: {{confirmedBy}}, {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "To samo konto co {{names}}. Potwierdzono to, ale nie zapisano, kto.",
    warnings: "Warto sprawdzić",
    lookAt: "Warto sprawdzić: {{count}}",
    lookAtNote: "Paczkę i tak możesz zapisać. Na razie nic nie zapisano.",
    leftOut:
      "Faktury z minionym terminem poza paczką: {{count}}. Czego im brakuje, widać wyżej.",
    accepted: "Potwierdził(a): {{name}}, {{day}}.",
    acceptedNow: "Zapisano z Twoim nazwiskiem.",
    solve: {
      accept: "Tak ma być",
      day: "Zmień dzień",
      payOn: "Zapłać {{day}}",
      edit: "Zmień płatność",
      otherBill: "Otwórz drugą fakturę",
      addAccount: "Dodaj konto",
      account: "Sprawdź konto",
      audit: "Sprawdź zmianę",
      bill: "Otwórz fakturę",
      run: "Otwórz paczkę",
      schedule: "Zmień płatność",
      update: "Zaktualizuj paczkę",
    },
  },
};
