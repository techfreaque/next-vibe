import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "Do zwrotu według pracowników",
    openRepaymentsTotal: "Do zwrotu pracownikom",
  },
  category: "Wydatki i podróże",
  tags: {
    expenses: "Wydatki",
  },
  enums: {
    reportStatus: {
      draft: "Szkic",
      submitted: "Złożone",
      approved: "Zatwierdzone",
      refused: "Odrzucone",
      posted: "Zaksięgowane",
      paid: "Zwrot wypłacony",
      cancelled: "Anulowane",
    },
    paidBy: {
      employee: "Pracownik (do zwrotu)",
      company: "Firma",
    },
    reportScope: {
      openRepayments: "Do zwrotu pracownikom",
      all: "Wszystkie rozliczenia",
      mine: "Moje rozliczenia",
      toApprove: "Czeka na Ciebie",
      toPost: "Do zaksięgowania",
      toReimburse: "Do zwrotu",
    },
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, do której należą rozliczenia wydatków.",
    },
    reportId: {
      label: "Rozliczenie wydatków",
      description: "Rozliczenie, które chcesz otworzyć.",
    },
    lineId: {
      label: "Pozycja wydatku",
      description: "Pozycja do usunięcia.",
    },
    employeeId: {
      label: "Pracownik",
      description:
        "Kto wyłożył pieniądze. Zostaw puste, jeśli rozliczasz własne wydatki.",
      placeholder: "Wybierz pracownika",
    },
    employeeFilter: {
      description: "Tylko rozliczenia tego pracownika.",
    },
    title: {
      label: "Tytuł",
      description: "Czego dotyczą wydatki, np. wyjazdu lub miesiąca.",
      placeholder: "Targi w Poznaniu, marzec",
    },
    currency: {
      label: "Waluta",
      description: "Waluta paragonów i rachunków. Domyślnie waluta firmy.",
      placeholder: "Waluta firmy",
    },
    expenseDate: {
      label: "Data",
      description: "Data z paragonu lub rachunku.",
    },
    description: {
      label: "Opis",
      description:
        "Co zostało kupione, np. bilet kolejowy z Warszawy do Krakowa.",
      placeholder: "Bilet kolejowy z Warszawy do Krakowa",
    },
    merchant: {
      label: "Sprzedawca",
      description: "Komu zapłacono: sklep, linia lotnicza lub restauracja.",
      placeholder: "PKP Intercity",
    },
    accountId: {
      label: "Konto kosztowe",
      description:
        "Konto, na które trafia koszt (podróże służbowe, wyżywienie, materiały biurowe). Puste = pozostałe koszty operacyjne.",
      placeholder: "Wybierz konto kosztowe",
    },
    amount: {
      label: "Kwota (brutto)",
      description: "Suma z paragonu, z VAT.",
    },
    taxRate: {
      label: "Stawka VAT %",
      description: "Stawka VAT z dokumentu, np. 23 lub 8. 0, jeśli nie ma VAT.",
    },
    paidBy: {
      label: "Kto zapłacił",
      description:
        "Pracownik = zapłacił z własnych pieniędzy i dostaje zwrot. Firma = zapłacono kartą firmową lub gotówką z kasy.",
    },
    dimensionId: {
      label: "Centrum kosztów lub projekt",
      description: "Wymiar, w którym koszt pojawia się w raportach.",
      placeholder: "Wybierz wymiar",
    },
    projectId: {
      label: "Projekt",
      description: "Projekt, który ponosi koszt.",
    },
    refusedReason: {
      label: "Powód",
      description: "Dlaczego rozliczenie wraca do pracownika.",
      placeholder: "Brakuje rachunku za hotel.",
    },
    postingDate: {
      label: "Data księgowania",
      description: "Data dowodu księgowego. Domyślnie dzisiaj.",
    },
    companyPaidAccountId: {
      label: "Zapłacono z konta",
      description:
        "Karta firmowa, rachunek bankowy lub kasa, z których opłacono pozycje zapłacone przez firmę.",
      placeholder: "Wybierz kartę lub rachunek bankowy",
    },
    bankAccountId: {
      label: "Wypłać z",
      description:
        "Rachunek bankowy lub kasa, z których wychodzą pieniądze. Puste = główny rachunek.",
      placeholder: "Wybierz rachunek bankowy",
    },
    paidAt: {
      label: "Data wypłaty",
      description:
        "Dzień, w którym pracownik dostaje pieniądze. Domyślnie dzisiaj.",
    },
    scope: {
      label: "Widok",
      description: "Które rozliczenia pokazać.",
    },
    status: {
      label: "Status",
      description: "Tylko rozliczenia w tym statusie.",
    },
    search: {
      label: "Szukaj",
      description: "Numer, tytuł lub pracownik.",
      placeholder: "Szukaj po numerze, tytule lub pracowniku",
    },
    page: {
      label: "Strona",
      description: "Strona listy.",
    },
    pageSize: {
      label: "Na stronę",
      description: "Rozliczeń na stronę.",
    },
  },
  response: {
    openAmount: "Pozostało do zwrotu",
    id: "ID",
    count: "Rozliczenia",
    currentPage: "Strona",
    pageSizeApplied: "Na stronę",
    pageCount: "Strony",
    selectedCompanyId: "Firma",
    canCreate: "Może utworzyć rozliczenie wydatków",
    canRecordBills: "Może rejestrować faktury zakupu",
    canManageEmployees: "Może zarządzać pracownikami",
    canWrite: "Może edytować",
    reportNumber: "Numer",
    title: "Tytuł",
    employeeName: "Pracownik",
    status: "Status",
    currency: "Waluta",
    total: "Razem",
    taxAmount: "VAT",
    netAmount: "Netto",
    reimbursableTotal: "Do zwrotu",
    companyPaidTotal: "Zapłacone przez firmę",
    firstExpenseDate: "Data",
    lineCount: "Pozycje",
    submittedAt: "Złożono",
    approvedAt: "Zatwierdzono",
    refusedReason: "Powód odrzucenia",
    journalEntryNumber: "Dowód księgowy",
    postedAt: "Zaksięgowano",
    paymentJournalEntryNumber: "Dowód wypłaty",
    paidAt: "Zwrócono",
    createdAt: "Utworzono",
    receiptCount: "Paragony",
    receiptsRequired: "Wymagane paragony",
    lines: "Pozycje wydatków",
    report: "Rozliczenie wydatków",
    canEdit: "Może edytować",
    canSubmit: "Może złożyć",
    canDecide: "Może decydować",
    canPost: "Może księgować",
    canReimburse: "Może zwrócić",
    canCancel: "Może anulować",
  },
  create: {
    title: "Nowe rozliczenie wydatków",
    titleShort: "Nowe rozliczenie",
    description:
      "Załóż rozliczenie wydatków dla siebie albo, jako właściciel, administrator lub księgowy, dla pracownika.",
    success: {
      title: "Rozliczenie utworzone",
      description: "Dodaj pozycje i załącz paragony.",
    },
    widget: {
      send: "Wyślij do zatwierdzenia",
      receiptRequired: "Dodaj zdjęcie lub PDF dowodu zakupu.",
      forWhom: "Kto zapłacił?",
      forMe: "Ja",
      receipt: "Dowód zakupu",
      more: "Więcej",
      titleHelp: "Wpisz, za co zapłaciłeś.",
      amountHelp: "Wpisz kwotę co najmniej 0,01.",
      taxHelp: "Wpisz stawkę podatku od 0 do 100%.",
      receiptTooLarge: "Wybierz mniejszy plik.",
      receiptUnreadable: "Wybierz czytelne zdjęcie lub plik PDF.",
      savedAmount: "Zapisano szkic na {{amount}}",
      trip: "Delegacja",
      saveReceipt: "Zapisz rachunek",
      savedForTrip:
        "Rachunek jest przypisany do delegacji. Zwrot dostaniesz razem z dietą po rozliczeniu wyjazdu.",
      savedReady:
        "Dowód zakupu jest dołączony. Możesz wysłać wydatek do zatwierdzenia.",
      savedNeedsAmount:
        "Dowód zakupu jest dołączony. Wpisz kwotę przed wysłaniem wydatku.",
      savedNeedsReceipt: "Dołącz dowód zakupu przed wysłaniem wydatku.",
      submit: "Zapisz szkic",
      tripTitle: "Dodaj rachunek do wyjazdu",
    },
  },
  list: {
    title: "Rozliczenia wydatków",
    titleShort: "Rozliczenia wydatków",
    description:
      "Rozliczenia według statusu: Twoje, czekające na Twoją akceptację oraz te do zaksięgowania lub zwrotu.",
    success: {
      title: "Rozliczenia wczytane",
      description: "Lista rozliczeń jest gotowa.",
    },
  },
  get: {
    title: "Rozliczenie wydatków",
    titleShort: "Rozliczenie",
    description:
      "Rozliczenie z pozycjami, paragonami, akceptacją i dowodami księgowymi.",
    success: {
      title: "Rozliczenie wczytane",
      description: "Rozliczenie jest wyświetlone.",
    },
  },
  update: {
    title: "Edytuj rozliczenie",
    titleShort: "Edytuj",
    description: "Zmień tytuł lub walutę, dopóki rozliczenie jest szkicem.",
    success: {
      title: "Rozliczenie zapisane",
      description: "Zmiany zostały zapisane.",
    },
    widget: {
      submit: "Zapisz",
    },
  },
  lineAdd: {
    title: "Dodaj wydatek",
    titleShort: "Dodaj wydatek",
    description:
      "Dodaj jeden paragon do rozliczenia: datę, za co, kwotę brutto, stawkę VAT i kto zapłacił.",
    success: {
      title: "Wydatek dodany",
      description: "Sumy rozliczenia zostały przeliczone.",
    },
    widget: {
      submit: "Dodaj wydatek",
    },
  },
  lineRemove: {
    title: "Usuń wydatek",
    titleShort: "Usuń",
    description: "Usuń pozycję ze szkicu lub odrzuconego rozliczenia.",
    success: {
      title: "Wydatek usunięty",
      description: "Sumy rozliczenia zostały przeliczone.",
    },
    widget: {
      chooseExpense: "Otwórz zestawienie i wybierz wydatek do usunięcia.",
      consequence: "Pozycja zostanie usunięta, a sumy przeliczone.",
      submit: "Usuń pozycję",
    },
  },
  submit: {
    title: "Wyślij do akceptacji",
    titleShort: "Wyślij",
    description:
      "Rozliczenie trafia do przełożonego. Pozycje są zablokowane, dopóki nie zostanie zatwierdzone lub odrzucone.",
    success: {
      title: "Rozliczenie wysłane",
      description: "Twój wydatek czeka na zatwierdzenie.",
    },
    widget: {
      consequence:
        "Wyślij wydatek do sprawdzenia. Jeśli wróci, możesz go poprawić.",
      submit: "Wyślij",
    },
  },
  approve: {
    title: "Zatwierdź rozliczenie",
    titleShort: "Zatwierdź",
    description:
      "Zatwierdź złożone rozliczenie. Może to zrobić tylko przełożony pracownika, właściciel lub administrator, nigdy sam pracownik.",
    success: {
      title: "Rozliczenie zatwierdzone",
      description: "Księgowość może je teraz zaksięgować.",
    },
    widget: {
      approvedFor: "Zatwierdzono {{amount}}: {{name}}.",
      consequence:
        "Kwoty są potwierdzone. Następny krok: księgowość księguje rozliczenie.",
      submit: "Zatwierdź",
    },
  },
  refuse: {
    title: "Odrzuć rozliczenie",
    titleShort: "Odrzuć",
    description:
      "Odeślij złożone rozliczenie do pracownika z podaniem powodu. Pracownik może je poprawić i złożyć ponownie.",
    success: {
      title: "Rozliczenie odrzucone",
      description: "Pracownik widzi powód i może poprawić rozliczenie.",
    },
    widget: {
      consequence: "Rozliczenie wróci do pracownika z Twoim uzasadnieniem.",
      submit: "Odrzuć",
    },
  },
  post: {
    title: "Zaksięguj",
    titleShort: "Zaksięguj",
    description:
      "Zaksięguj zatwierdzone rozliczenie: koszty i VAT naliczony po stronie Wn, rozrachunki z pracownikiem i kartę firmową po stronie Ma.",
    success: {
      title: "Rozliczenie zaksięgowane",
      description: "Dowód księgowy został zaksięgowany.",
    },
    widget: {
      consequence:
        "Powstanie jeden zbilansowany dowód księgowy. Pozycje opłacone przez pracownika stają się zobowiązaniem wobec niego.",
      companyPaidHint:
        "Część pozycji opłaciła firma. Wybierz kartę, rachunek bankowy lub kasę.",
      submit: "Zaksięguj",
    },
  },
  reimburse: {
    title: "Zwróć pracownikowi",
    titleShort: "Zwróć",
    description:
      "Oddaj pracownikowi pieniądze: zobowiązanie zostaje rozliczone z rachunkiem bankowym.",
    success: {
      title: "Zwrot wypłacony",
      description: "Rozliczenie jest zamknięte.",
    },
    widget: {
      consequence:
        "Księguje kwotę do zwrotu z rozrachunków z pracownikami na bank i zamyka rozliczenie.",
      submit: "Wypłać zwrot",
    },
  },
  cancel: {
    title: "Anuluj rozliczenie",
    titleShort: "Anuluj",
    description:
      "Anuluj rozliczenie, które nie jest jeszcze zaksięgowane. Zaksięgowane koryguje się zapisem stornującym.",
    success: {
      title: "Rozliczenie anulowane",
      description: "Rozliczenie zostaje na liście jako anulowane.",
    },
    widget: {
      consequence:
        "Rozliczenie zostanie zamknięte, nic nie zostanie zaksięgowane.",
      submit: "Anuluj rozliczenie",
    },
  },
  repayment: {
    mark: "Oznacz jako zapłacone",
    explain:
      "Oznacz tę kwotę po jej wypłaceniu. Zapiszemy datę płatności. Wpis do ksiąg możesz dodać osobno.",
    marked: "Oznaczono jako zapłacone",
    markedDescription: "Zapisano informację o płatności.",
    markedAmount: "Oznaczono {{amount}} dla {{name}} jako zapłacone.",
    changed:
      "Kwota do zwrotu się zmieniła. Otwórz listę ponownie i sprawdź nową kwotę.",
    book: "Zapisz płatność w księgach",
  },
  widget: {
    unnamedApprover:
      "Wydatek może sprawdzić osoba z uprawnieniami do zatwierdzania. Zapytaj w firmie, kto się tym zajmuje.",
    approvers: "Kto może zatwierdzić wydatek?",
    approverNames: "Wydatek mogą zatwierdzić: {{names}}.",
    noApprover:
      "Na razie nikt inny nie może zatwierdzić tego wydatku. Poproś firmę o nadanie takiego uprawnienia drugiej osobie.",
    manageApprovers: "Zarządzaj dostępem w firmie",
    approvalQueue:
      "Tutaj znajdziesz wydatki, które możesz zatwierdzić. Swoje zobaczysz w widoku „{{mine}}”.",
    back: "Wstecz",
    loading: "Wczytywanie rozliczeń…",
    retry: "Spróbuj ponownie",
    noCompany: "Najpierw załóż firmę lub dołącz do istniejącej.",
    newReport: "Nowe rozliczenie",
    allReports: "Wszystkie rozliczenia",
    openReport: "Otwórz rozliczenie",
    empty: "Nie ma jeszcze żadnych rozliczeń.",
    reimbursementTitle: "Zwrot wydatków pracowniczych",
    useBillsHint:
      "Paragony i faktury za zakupy firmowe rejestruj w fakturach zakupu.",
    addEmployeeHint:
      "Dodaj aktywnego pracownika przed utworzeniem wniosku o zwrot wydatków.",
    linkEmployeeHint:
      "Poproś administratora firmy o powiązanie Twojego konta z aktywnym pracownikiem, aby móc złożyć wniosek.",
    recordBill: "Zarejestruj fakturę zakupu",
    openEmployees: "Przejdź do pracowników",
    emptyHint: "Załóż rozliczenie, dodaj paragony i wyślij je do akceptacji.",
    nothingToApprove: "Nic nie czeka na Twoją akceptację.",
    nothingToPost: "Brak zatwierdzonych rozliczeń do zaksięgowania.",
    nothingToReimburse: "Nikt nie czeka na zwrot.",
    select: "Otwórz rozliczenie",
    edit: "Edytuj",
    addLine: "Dodaj wydatek",
    removeLine: "Usuń",
    submit: "Wyślij",
    approve: "Zatwierdź",
    refuse: "Odrzuć",
    post: "Zaksięguj",
    reimburse: "Wypłać zwrot",
    cancel: "Anuluj rozliczenie",
    openJournal: "Dowód księgowy",
    openPayment: "Dowód wypłaty",
    openEmployee: "Pracownik",
    details: "Rozliczenie",
    amounts: "Kwoty",
    accounting: "Księgowanie",
    noLines: "Brak wydatków. Dodaj pierwszy paragon.",
    noValue: "Nie podano",
    colDate: "Data",
    colDescription: "Opis",
    colAccount: "Konto",
    colPaidBy: "Kto zapłacił",
    colTax: "VAT",
    colAmount: "Kwota",
    refusedTitle: "Odrzucone",
    receiptsMissing: "Przed wysłaniem załącz co najmniej jeden paragon.",
    blocked: "Ten krok nie jest teraz możliwy dla tego rozliczenia.",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól lub są nieprawidłowe.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Nie udało się połączyć z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, aby pracować z rozliczeniami wydatków.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Twoja rola w firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description:
        "To rozliczenie nie istnieje albo nie masz do niego dostępu.",
    },
    server: {
      title: "Błąd serwera",
      description: "Coś poszło nie tak po naszej stronie. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany problem. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
    conflict: {
      title: "Teraz niemożliwe",
      description:
        "Rozliczenie zmieniło się w międzyczasie. Odśwież stronę i spróbuj ponownie.",
    },
    notSelfService: "Możesz pracować tylko na własnych rozliczeniach.",
    selfApproval: "Nie możesz zatwierdzić ani odrzucić własnego rozliczenia.",
    notApprover:
      "O tym rozliczeniu decyduje tylko przełożony pracownika, właściciel lub administrator.",
    notFinance: "Może to zrobić tylko właściciel, administrator lub księgowy.",
    wrongStatus:
      "Rozliczenie ma status {{status}}. Ten krok nie jest teraz możliwy.",
    notEditable:
      "Pozycje można zmieniać tylko w szkicu lub w odrzuconym rozliczeniu.",
    noLines: "Najpierw dodaj co najmniej jeden wydatek.",
    receiptMissing: "Przed wysłaniem załącz co najmniej jeden paragon.",
    refuseReason: "Podaj powód odrzucenia rozliczenia.",
    noEmployee:
      "Wybierz pracownika, który poniósł wydatek. Aby rozliczać własne, poproś administratora o powiązanie Twojego konta w sekcji Pracownicy.",
    employeeInvalid: "Ten pracownik nie pracuje w tej firmie.",
    accountInvalid: "Wybierz aktywne konto kosztowe tej firmy.",
    dimensionInvalid: "Wybierz aktywny wymiar tej firmy.",
    projectInvalid: "Wybierz projekt tej firmy.",
    lineNotFound: "Tej pozycji nie ma w rozliczeniu.",
    companyPaidAccountRequired:
      "Część pozycji opłaciła firma. Wybierz kartę, rachunek bankowy lub kasę, z których zapłacono.",
    companyPaidAccountInvalid:
      "Wybierz rachunek bankowy, kasę lub konto zobowiązań krótkoterminowych tej firmy.",
    employeePayableMissing:
      "Brak konta rozrachunków z pracownikami. Utwórz konto pasywów z podtypem „Rozrachunki z pracownikami (wydatki)” (EMPLOYEE_PAYABLE) albo ustaw ten podtyp na istniejącym koncie.",
    postingReversed:
      "Księgowanie tego rozliczenia zostało wycofane. Zaksięguj je ponownie, zanim je wypłacisz.",
    paidBeforePosting:
      "Data płatności jest wcześniejsza niż data księgowania {{date}}. Wybierz {{date}} lub późniejszą.",
    periodClosed:
      "Brak otwartego okresu księgowego dla {{date}}. Otwórz okres lub wybierz inną datę.",
    posting:
      "Nie udało się zaksięgować dowodu. Sprawdź konta, a przy walucie obcej także kurs wymiany.",
    nothingToReimburse:
      "Nie ma nic do zwrotu: firma opłaciła wszystkie pozycje.",
    bankAccountInvalid: "Wybierz aktywny rachunek bankowy lub kasę tej firmy.",
    tripCurrency:
      "Rachunki z tego wyjazdu liczymy w {{currency}}. Wpisz kwotę, którą pobrano z karty w {{currency}}.",
  },
  trip: {
    belongs: "Rachunki z wyjazdu: {{destination}}",
    sentTogether:
      "Czekają tu do rozliczenia wyjazdu. Potem dołączy dieta i wszystko pójdzie razem.",
    open: "Otwórz wyjazd",
    back: "Wróć do wyjazdu",
    perDiem: "Dieta za wyjazd",
    mileage: "Kilometrówka za własne auto",
  },
};
