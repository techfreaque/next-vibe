import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platnosc",
    offsetting: "kompensata",
    ar: "naleznosci",
    ap: "zobowiazania",
    netting: "potracenie-wzajemne",
  },
  disclaimer:
    "Projekt oświadczenia o kompensacie dwustronnej — zweryfikuj wymogi ustawowe i podpisy z doradcą prawnym lub księgowym.",
  enums: {
    offsetStatus: {
      DRAFT: "Szkic",
      POSTED: "Zaksięgowana",
      REVERSED: "Wycofana",
    },
    offsetSide: {
      RECEIVABLE: "Należność (AR)",
      PAYABLE: "Zobowiązanie (AP)",
    },
    postAction: {
      POST: "Zaksięguj kompensatę w KG",
      REVERSE: "Wycofaj zaksięgowaną kompensatę",
    },
  },
  errors: {
    validation: {
      title: "Błąd walidacji",
      description: "Sprawdź dane kompensaty i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Brak logowania",
      description: "Zaloguj się, aby zarządzać kompensatami AR/AP.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do kompensat tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Żądana kompensata lub dokument nie istnieje.",
    },
    conflict: {
      title: "Konflikt",
      description: "Kompensaty nie można przetworzyć w bieżącym stanie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie udało się połączyć z serwerem. Spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania kompensaty.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zapisz lub odrzuć zmiany przed opuszczeniem strony.",
    },
    unbalancedAllocations:
      "Suma alokacji należności musi być równa sumie alokacji zobowiązań i większa od zera.",
    emptyAllocations:
      "Wybierz co najmniej jedną otwartą fakturę sprzedaży i jedną zatwierdzoną fakturę zakupu.",
    duplicateDocument: "Każdy dokument może wystąpić w kompensacie tylko raz.",
    invalidAllocationAmount:
      "Każda alokowana kwota musi być dodatnią liczbą całkowitą w groszach/centach.",
    mixedCurrency:
      "Wszystkie wybrane dokumenty muszą mieć tę samą walutę co kompensata.",
    overAllocation:
      "Alokowana kwota przekracza bieżące otwarte saldo dokumentu {{documentNumber}}.",
    invalidCurrency: "Waluta musi być 3-literowym kodem ISO wielkimi literami.",
    invalidDate: "Data kompensaty musi być poprawną datą RRRR-MM-DD.",
    invalidReversalDate:
      "Data wycofania musi być poprawną datą w dniu kompensaty lub później.",
    documentUnavailable:
      "Co najmniej jeden wybrany dokument nie jest już otwarty do kompensaty.",
    controlAccountMissing:
      "Wymagane są aktywne konta rozrachunkowe należności i zobowiązań.",
    controlAccountInvalid:
      "Wybrane konto należności lub zobowiązań jest nieprawidłowe dla tej firmy.",
    periodClosed:
      "Brak otwartego okresu księgowego dla wskazanej daty księgowania lub wycofania.",
    idempotencyConflict:
      "Ten klucz idempotencji został już użyty dla innej kompensaty.",
    alreadyPosted: "Ta kompensata została już zaksięgowana.",
    alreadyReversed: "Ta kompensata została już wycofana.",
    notPosted: "Wycofać można tylko zaksięgowane kompensaty.",
    settlementPostingFailed:
      "Nie udało się zaksięgować zbilansowanych zapisów kompensaty.",
    settlementReversalFailed:
      "Nie udało się wycofać zapisów księgowych kompensaty.",
    bankMatchedSettlement:
      "Zapis rozliczenia jest powiązany z wyciągiem bankowym i nie może zostać wycofany.",
  },
  list: {
    title: "Wzajemna kompensata AR/AP",
    titleShort: "Kompensata AR/AP",
    description:
      "Przeglądaj kwalifikujące się salda dwustronne, twórz zbilansowane szkice kompensat, księguj je w KG i pobieraj oświadczenia.",
    success: {
      title: "Kompensaty załadowane",
      description: "Pobrano kwalifikujących się kontrahentów i kompensaty.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma do przeglądu kontrahentów i kompensat.",
      },
      status: {
        label: "Status",
        description: "Filtruj kompensaty według statusu.",
        placeholder: "Wszystkie statusy",
      },
      currency: {
        label: "Waluta",
        description: "Opcjonalny 3-literowy filtr waluty ISO.",
        placeholder: "EUR",
      },
      page: {
        label: "Strona",
        description: "Numer strony listy kompensat.",
      },
      pageSize: {
        label: "Rozmiar strony",
        description: "Liczba kompensat na stronę.",
      },
    },
    response: {
      totalCount: "Łącznie kompensat",
      selectedCompanyId: "ID wybranej firmy",
      selectedCompanyName: "Firma",
      eligibleCounterparties: "Kwalifikujący się kontrahenci",
      offsets: "Kompensaty wzajemne",
      offsetNumber: "Numer kompensaty",
      counterpartyName: "Kontrahent",
      counterpartyTaxId: "NIP / VAT",
      currency: "Waluta",
      offsetDate: "Data kompensaty",
      totalOffsetCents: "Suma kompensaty (centy)",
      totalOffsetFormatted: "Suma kompensaty",
      status: "Status",
      writtenNoticeReference: "Numer oświadczenia",
      notes: "Uwagi",
      journalEntryId: "Główny zapis KG",
      reversalJournalEntryId: "Zapis wycofujący KG",
      postedAt: "Zaksięgowano",
      reversedAt: "Wycofano",
      createdAt: "Utworzono",
      documentNumber: "Dokument",
      side: "Strona",
      allocatedCents: "Alokowano (centy)",
      allocatedFormatted: "Alokowano",
      openBeforeCents: "Otwarte przed (centy)",
      openBeforeFormatted: "Otwarte przed",
      receivableOpenCents: "Otwarte AR (centy)",
      payableOpenCents: "Otwarte AP (centy)",
      maxOffsettableCents: "Maks. do kompensaty (centy)",
    },
    widget: {
      createOffset: "Utwórz kompensatę",
      allStatuses: "Wszystkie statusy",
      eligibleHeading: "Kwalifikujący się kontrahenci",
      eligibleSubtitle:
        "Kontrahenci z otwartymi fakturami sprzedaży (AR) i zatwierdzonymi fakturami zakupu (AP) w tej samej walucie.",
      noEligibleTitle: "Brak kwalifikujących się sald",
      noEligibleMessage:
        "Kontrahenci pojawią się tutaj, gdy będą mieć otwarte należności i zobowiązania w tej samej walucie.",
      openReceivables: "Otwarte AR",
      openPayables: "Otwarte AP",
      maxOffsettable: "Maks. kompensata",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Utwórz kompensatę",
      offsetsHeading: "Kompensaty wzajemne",
      emptyTitle: "Brak kompensat",
      emptyMessage:
        "Utwórz zbilansowaną kompensatę z kwalifikującego się kontrahenta lub wprowadź alokacje ręcznie.",
      postAction: "Zaksięguj",
      reverseAction: "Wycofaj",
      viewNotice: "Oświadczenie",
      hideNotice: "Ukryj oświadczenie",
      downloadNotice: "Pobierz oświadczenie (.md)",
      allocationsCount: "{{count}} pozycji",
      offsetDateLabel: "Data: {{date}}",
      noticeTitle: "Projekt oświadczenia o kompensacie",
      pageInfo: "Strona {{page}} z {{total}}",
      previous: "Poprzednia",
      next: "Następna",
    },
  },
  create: {
    title: "Utwórz kompensatę wzajemną AR/AP",
    titleShort: "Utwórz kompensatę",
    description:
      "Tworzy zbilansowany szkic kompensaty między otwartymi fakturami sprzedaży i zakupu tego samego kontrahenta.",
    success: {
      title: "Utworzono szkic kompensaty",
      description: "Zbilansowany szkic kompensaty został zapisany.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma tworząca kompensatę.",
      },
      counterpartyName: {
        label: "Nazwa kontrahenta",
        description: "Nazwa kontrahenta dwustronnego.",
        placeholder: "Danube Partner Sp. z o.o.",
      },
      counterpartyTaxId: {
        label: "NIP / VAT kontrahenta",
        description: "Opcjonalny identyfikator podatkowy.",
        placeholder: "PL1234567890",
      },
      currency: {
        label: "Waluta",
        description:
          "3-literowy kod ISO waluty wszystkich wybranych dokumentów.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Data kompensaty",
        description: "Data księgowa kompensaty (RRRR-MM-DD).",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Konto należności (AR)",
        description: "Opcjonalne ID aktywnego konta należności.",
      },
      apAccountId: {
        label: "Konto zobowiązań (AP)",
        description: "Opcjonalne ID aktywnego konta zobowiązań.",
      },
      writtenNoticeReference: {
        label: "Numer oświadczenia",
        description: "Opcjonalny numer porozumienia lub oświadczenia.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Uwagi",
        description: "Opcjonalna notatka księgowa.",
        placeholder: "Kompensata dwustronna zgodnie z porozumieniem",
      },
      idempotencyKey: {
        label: "Klucz idempotencji",
        description: "Opcjonalny klucz zapobiegający duplikatom.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Alokacje należności (AR)",
        description: "Otwarte faktury sprzedaży i kwoty w centach.",
      },
      payableAllocations: {
        label: "Alokacje zobowiązań (AP)",
        description: "Zatwierdzone faktury zakupu i kwoty w centach.",
      },
    },
    response: {
      id: "ID kompensaty",
      offsetNumber: "Numer kompensaty",
      status: "Status",
      totalOffsetCents: "Suma kompensaty (centy)",
      totalOffsetFormatted: "Suma kompensaty",
      idempotentReplay: "Powtórzenie idempotentne",
    },
    widget: {
      back: "Wstecz",
      selectCandidate: "Wybierz kontrahenta",
      selectCandidateHint:
        "Wybierz kontrahenta, aby wczytać otwarte faktury AR i AP.",
      receivablesSection: "Faktury sprzedaży (AR)",
      payablesSection: "Faktury zakupu (AP)",
      openLabel: "Otwarte: {{amount}}",
      allocateLabel: "Kwota kompensaty",
      arTotalLabel: "Suma AR",
      apTotalLabel: "Suma AP",
      differenceLabel: "Różnica",
      balancedBadge: "Zbilansowane",
      unbalancedBadge: "Niezbilansowane",
      autoBalance: "Zbilansuj automatycznie",
      submitDraft: "Zapisz szkic kompensaty",
      postNow: "Zaksięguj teraz",
      backToList: "Wszystkie kompensaty",
      noOpenDocs: "Wybierz firmę z otwartymi fakturami AR i AP.",
    },
  },
  post: {
    title: "Zaksięguj lub wycofaj kompensatę",
    titleShort: "Zaksięguj / Wycofaj",
    description:
      "Księguje szkic kompensaty atomowo w KG lub wycofuje zaksięgowaną kompensatę.",
    success: {
      title: "Kompensata zaktualizowana",
      description: "Zapisy KG i otwarte salda AR/AP zostały zaktualizowane.",
    },
    fields: {
      offsetId: {
        label: "Kompensata wzajemna",
        description: "ID kompensaty do zaksięgowania lub wycofania.",
      },
      action: {
        label: "Akcja",
        description: "POST aby zaksięgować szkic lub REVERSE aby wycofać.",
      },
      idempotencyKey: {
        label: "Klucz idempotencji",
        description: "Opcjonalny klucz dla bezpiecznych ponowień.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Data wycofania",
        description: "Opcjonalna data RRRR-MM-DD dla zapisów wycofujących.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Powód wycofania",
        description: "Opcjonalny opis na zapisach wycofujących.",
        placeholder: "Kontrahent zakwestionował rozliczenie",
      },
    },
    response: {
      id: "ID kompensaty",
      offsetNumber: "Numer kompensaty",
      status: "Status",
      totalOffsetCents: "Suma kompensaty (centy)",
      totalOffsetFormatted: "Suma kompensaty",
      journalEntryId: "Główny zapis KG",
      reversalJournalEntryId: "Zapis wycofujący KG",
      settlementJournalEntryIds: "Zapisy rozliczeniowe KG",
      reversalJournalEntryIds: "Zapisy wycofujące KG",
      idempotentReplay: "Powtórzenie idempotentne",
    },
    widget: {
      back: "Wstecz",
      submitPost: "Zaksięguj kompensatę w KG",
      submitReverse: "Wycofaj kompensatę",
      glNotice:
        "Księgowanie tworzy zbilansowane zapisy zmniejszające należności i zobowiązania o identyczną kwotę przy zerowym saldzie konta rozliczeniowego.",
      viewList: "Powrót do kompensat",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
