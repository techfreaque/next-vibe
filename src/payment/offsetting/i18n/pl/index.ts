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
      REVERSED: "Cofnięta",
    },
    offsetSide: {
      RECEIVABLE: "Należność (AR)",
      PAYABLE: "Zobowiązanie (AP)",
    },
    postAction: {
      POST: "Zaksięguj",
      REVERSE: "Cofnij",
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
      "Obie strony muszą być równe i większe od zera. Zmień kwoty lub skorzystaj z propozycji.",
    emptyAllocations:
      "Podaj kwotę przy co najmniej jednej fakturze z każdej strony.",
    duplicateDocument: "Każdy dokument może wystąpić w kompensacie tylko raz.",
    invalidAllocationAmount:
      "Każda alokowana kwota musi być dodatnią liczbą całkowitą w groszach/centach.",
    mixedCurrency:
      "Wszystkie wybrane dokumenty muszą mieć tę samą walutę co kompensata.",
    overAllocation:
      "Kwota przekracza to, co pozostało do zapłaty na {{documentNumber}}.",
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
    title: "Kompensata faktur sprzedaży i zakupu",
    titleShort: "Kompensaty",
    description:
      "Gdy klient jest też dostawcą, rozlicz obie strony ze sobą i zapłać tylko różnicę.",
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
        placeholder: "Wszystkie waluty",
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
      createOffset: "Nowa kompensata",
      allStatuses: "Wszystkie",
      eligibleHeading: "Macie wobec siebie należności",
      eligibleSubtitle:
        "Niezapłacone faktury od Ciebie i niezapłacone faktury dla Ciebie, w tej samej walucie.",
      noEligibleTitle: "Nie ma czego kompensować",
      noEligibleMessage:
        "Firma pojawi się tutaj, gdy ma u Ciebie niezapłaconą fakturę, a Ty u niej, w tej samej walucie.",
      openReceivables: "Należy się Tobie",
      openPayables: "Do zapłaty",
      maxOffsettable: "Do kompensaty",
      documentsSummary: "Sprzedaż: {{arCount}}, zakup: {{apCount}}",
      createFromCounterparty: "Kompensuj",
      offsetsHeading: "Twoje kompensaty",
      emptyTitle: "Brak kompensat",
      emptyMessage: "Wybierz firmę powyżej, aby utworzyć pierwszą.",
      postAction: "Zaksięguj",
      reverseAction: "Cofnij",
      viewNotice: "Pokaż pismo",
      hideNotice: "Ukryj pismo",
      downloadNotice: "Pobierz pismo",
      allocationsCount: "Faktury: {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "Projekt pisma do drugiej firmy",
      pageInfo: "Strona {{page}} z {{total}}",
      previous: "Poprzednia",
      next: "Następna",
    },
  },
  create: {
    title: "Nowa kompensata",
    titleShort: "Nowa kompensata",
    description:
      "Wybierz faktury, które się znoszą. Nic nie zostanie zaksięgowane, dopóki nie zatwierdzisz szkicu.",
    success: {
      title: "Szkic zapisany",
      description: "Zbilansowany szkic kompensaty został zapisany.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma tworząca kompensatę.",
      },
      counterpartyName: {
        label: "Nazwa w piśmie",
        description: "Nazwa kontrahenta dwustronnego.",
        placeholder: "Danube Partner Sp. z o.o.",
      },
      counterpartyTaxId: {
        label: "Ich NIP / VAT UE",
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
        label: "Data",
        description: "Kompensata zostanie zaksięgowana z tą datą.",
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
        label: "Numer umowy lub pisma",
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
      selectCandidate: "Z kim kompensujesz?",
      selectCandidateHint:
        "Wybierz kontrahenta, aby wczytać otwarte faktury AR i AP.",
      receivablesSection: "Należy się Tobie",
      payablesSection: "Do zapłaty",
      openLabel: "Do zapłaty: {{amount}}",
      allocateLabel: "Kwota kompensaty",
      arTotalLabel: "Z Twoich faktur",
      apTotalLabel: "Z ich faktur",
      differenceLabel: "Różnica",
      balancedBadge: "Obie strony się zgadzają",
      unbalancedBadge: "Obie strony muszą być równe",
      autoBalance: "Zaproponuj kwoty",
      submitDraft: "Zapisz szkic",
      postNow: "Zaksięguj teraz",
      backToList: "Wszystkie kompensaty",
      noOpenDocs: "Wybierz firmę z otwartymi fakturami AR i AP.",
      more: "Pismo i notatki",
    },
  },
  post: {
    title: "Zaksięguj lub cofnij kompensatę",
    titleShort: "Zaksięguj lub cofnij",
    description:
      "Zaksięgowanie oznacza wybrane kwoty po obu stronach jako zapłacone. Cofnięcie otwiera je ponownie.",
    success: {
      title: "Gotowe",
      description: "Zapisy KG i otwarte salda AR/AP zostały zaktualizowane.",
    },
    fields: {
      offsetId: {
        label: "Kompensata",
        description: "ID kompensaty do zaksięgowania lub wycofania.",
      },
      action: {
        label: "Co chcesz zrobić?",
        description: "POST aby zaksięgować szkic lub REVERSE aby wycofać.",
      },
      idempotencyKey: {
        label: "Klucz idempotencji",
        description: "Opcjonalny klucz dla bezpiecznych ponowień.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Cofnij z datą",
        description: "Puste: dzień kompensaty.",
        placeholder: "Dzień kompensaty",
      },
      reversalReason: {
        label: "Powód",
        description: "Opcjonalny opis na zapisach wycofujących.",
        placeholder: "np. wybrano złą fakturę",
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
      submitPost: "Zaksięguj",
      submitReverse: "Cofnij kompensatę",
      glNotice:
        "Księgowanie tworzy zbilansowane zapisy zmniejszające należności i zobowiązania o identyczną kwotę przy zerowym saldzie konta rozliczeniowego.",
      viewList: "Wszystkie kompensaty",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
