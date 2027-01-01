import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Kontrahenci",
  tags: {
    contacts: "kontakty",
    partner: "kontrahent",
    customer: "klient",
    vendor: "dostawca",
  },
  enums: {
    partnerSalutation: {
      ms: "Pani",
      mr: "Pan",
      none: "Bez formy grzecznościowej",
    },
    partnerKind: {
      company: "Firma",
      person: "Osoba",
    },
    partnerAddressType: {
      contact: "Osoba kontaktowa",
      invoice: "Adres do faktury",
      delivery: "Adres dostawy",
      other: "Inny adres",
    },
    partnerRoleFilter: {
      all: "Wszystkie kontakty",
      customer: "Klienci",
      vendor: "Dostawcy",
      user: "Pozostałe kontakty",
    },
    partnerSubscription: {
      active: "Subskrybuje",
      canceled: "Anulowana",
      none: "Bez subskrypcji",
    },
    partnerStatusFilter: {
      active: "Aktywni",
      archived: "W archiwum",
      all: "Wszyscy",
    },
  },
  fields: {
    invoiceName: {
      label: "Odbiorca",
      description:
        "Na fakturze pod nazwą kontaktu, na przykład dział lub osoba.",
      placeholder: "Nowak sp. z o.o., księgowość",
    },
    lastName: {
      label: "Nazwisko",
      description: "Nazwisko tej osoby.",
      placeholder: "Nowak",
    },
    firstName: {
      label: "Imię",
      description: "Imię tej osoby.",
      placeholder: "Anna",
    },
    salutation: {
      label: "Forma grzecznościowa",
      description: "Tak zwracają się do tej osoby listy i e-maile.",
    },
    invoiceAddress: {
      description: "Ulica adresu do faktury",
    },
    invoiceEmail: {
      description:
        "Faktury idą na ten adres. Puste pole oznacza e-mail kontaktu.",
      label: "E-mail do faktur",
    },
    ids: { label: "Kontakty" },
    customFilters: { label: "Filtry własnych pól" },
    companyId: {
      label: "Firma",
      description: "Firma, w której bazie kontrahentów jest ten wpis.",
    },
    openSection: {
      label: "Otwiera na",
      description: "Część formularza otwarta na początku.",
    },
    partnerId: {
      label: "Kontrahent",
      description: "Kontrahent do otwarcia.",
    },
    parentId: {
      label: "Należy do",
      description:
        "Uzupełnij dla osoby kontaktowej w firmie lub dodatkowego adresu kontrahenta.",
      placeholder: "Bez firmy, samodzielny kontakt",
    },
    kind: {
      label: "Rodzaj",
      description: "Firma albo osoba fizyczna.",
    },
    addressType: {
      label: "Rodzaj adresu",
      description:
        "Dla osób i adresów przypisanych do firmy: kim jest dana osoba albo dokąd trafiają faktury i towar.",
    },
    name: {
      required: "Wpisz nazwę lub imię i nazwisko kontaktu.",
      label: "Nazwa",
      description: "Pełna nazwa firmy albo imię i nazwisko osoby.",
      placeholder: "Północny Handel sp. z o.o.",
    },
    code: {
      label: "Symbol",
      description:
        "Twój numer klienta lub dostawcy. Nie może się powtarzać w obrębie firmy.",
      placeholder: "K-1001",
    },
    jobTitle: {
      label: "Stanowisko",
      description: "Stanowisko osoby, np. kierownik zakupów.",
      placeholder: "Kierownik zakupów",
    },
    email: {
      label: "E-mail",
      description: "Na ten adres wysyłamy faktury i oferty.",
      placeholder: "faktury@example.com",
    },
    phone: {
      label: "Telefon",
      description: "Główny numer telefonu.",
      placeholder: "+48 22 123 45 67",
    },
    website: {
      label: "Strona WWW",
      description: "Strona internetowa firmy.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "NIP UE",
      description:
        "Wpisz numer VAT UE w takiej postaci, w jakiej widnieje w dokumentach kontaktu.",
      placeholder: "PL5261234567",
    },
    taxId: {
      label: "NIP",
      description: "Krajowy numer podatkowy, jeśli różni się od NIP UE.",
      placeholder: "5261234567",
    },
    registrationNumber: {
      label: "Numer KRS",
      description: "Numer w KRS lub innym rejestrze przedsiębiorców.",
      placeholder: "0000123456",
    },
    eInvoiceReference: {
      label: "Numer na e-fakturach",
      description:
        "To, co ten klient chce widzieć na e-fakturach. Urzędy w Niemczech podają Leitweg-ID, firmy często numer zamówienia.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Ulica",
      description: "Ulica i numer budynku.",
      placeholder: "ul. Marszałkowska 12",
    },
    addressLine2: {
      label: "Adres, cd.",
      description: "Budynek, piętro lub c/o.",
      placeholder: "III piętro",
    },
    city: {
      label: "Miejscowość",
      description: "Miasto lub wieś.",
      placeholder: "Warszawa",
    },
    region: {
      label: "Województwo",
      description: "Województwo, region lub prowincja.",
      placeholder: "mazowieckie",
    },
    postalCode: {
      label: "Kod pocztowy",
      description: "Kod pocztowy.",
      placeholder: "00-001",
    },
    country: {
      label: "Kraj",
      description: "Wybierz kraj, w którym znajduje się adres.",
      placeholder: "Wybierz kraj",
    },
    language: {
      label: "Język dokumentów",
      description: "W tym języku kontrahent dostaje oferty i faktury.",
      placeholder: "Wybierz język",
    },
    isCustomer: {
      label: "Klient",
      description: "Sprzedajesz temu kontrahentowi.",
    },
    isVendor: {
      label: "Dostawca",
      description: "Kupujesz od tego kontrahenta.",
    },
    defaultCurrency: {
      label: "Waluta",
      description: "Domyślna waluta dokumentów dla tego kontrahenta.",
      placeholder: "PLN",
    },
    customerPaymentTermsDays: {
      label: "Termin płatności klienta (dni)",
      description:
        "Liczba dni na zapłatę faktury przez tego klienta. Wyznacza termin płatności, gdy zostawisz go pusty.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Termin płatności dostawcy (dni)",
      description: "Ile dni masz na zapłatę faktur tego dostawcy.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Cennik",
      description:
        "Ceny klienta dla nowych pozycji ofert, zamówień i faktur. Puste = cennik domyślny firmy.",
      placeholder: "Domyślny cennik",
    },
    customerPaymentTermsId: {
      label: "Warunki płatności klienta",
      description:
        "Raty i skonto na fakturach dla tego klienta. Zastępują termin w dniach.",
      placeholder: "Termin w dniach",
    },
    vendorPaymentTermsId: {
      label: "Warunki płatności dostawcy",
      description:
        "Ustalają termin płatności nowych faktur od tego dostawcy. Zastępują termin w dniach.",
      placeholder: "Termin w dniach",
    },
    iban: {
      label: "IBAN",
      description:
        "Rachunek do płatności i zwrotów. Sprawdzamy go przy zapisie.",
      placeholder: "PL61 1090 1014 0000 0712 1981 2874",
    },
    bic: {
      label: "BIC/SWIFT",
      description: "Kod identyfikacyjny banku.",
      placeholder: "WBKPPLPPXXX",
    },
    tags: {
      label: "Etykiety",
      description: "Dowolne etykiety do grupowania kontrahentów, np. hurt.",
      placeholder: "hurt",
    },
    notes: {
      label: "Notatki wewnętrzne",
      description: "Widzi je tylko Twój zespół.",
      placeholder: "Dostawy tylko do południa.",
    },
    isActive: {
      label: "Aktywny",
      description:
        "Kontrahent w archiwum zachowuje historię, ale znika z list wyboru.",
    },
    restore: {
      label: "Przywróć",
      description: "Przywraca kontrahenta z archiwum zamiast go archiwizować.",
    },
    search: {
      label: "Szukaj",
      description: "Nazwa, symbol, e-mail lub NIP UE.",
      placeholder: "Szukaj",
    },
    subscription: {
      label: "Subskrypcja",
      description: "Bieżąca subskrypcja konta użytkownika.",
    },
    role: {
      label: "Klienci czy dostawcy",
      description: "Pokaż klientów, dostawców albo obie grupy.",
    },
    status: {
      label: "Status",
      description: "Aktywni, w archiwum albo wszyscy kontrahenci.",
    },
    topLevelOnly: {
      label: "Tylko firmy i osoby",
      description: "Ukryj adresy i osoby kontaktowe przypisane do firm.",
    },
    page: {
      label: "Strona",
      description: "Numer strony.",
    },
    pageSize: {
      label: "Na stronie",
      description: "Liczba kontrahentów na stronie.",
    },
  },
  response: {
    custom: "Własne pola",
    customFields: "Definicje własnych pól",
    results: "Wynik dla każdego kontaktu",
    updated: "Zmienione",
    failed: "Bez zmian",
    subscription: "Subskrypcja",
    source: "Rekord",
    partnerId: "Rekord kontaktu",
    userId: "Konto użytkownika",
    id: "ID kontrahenta",
    displayName: "Kontrahent",
    parentName: "Firma",
    partner: "Kontrahent",
    children: "Osoby i adresy",
    total: "Kontrahenci",
    dealCount: "Szanse sprzedaży",
    quoteCount: "Oferty",
    invoiceCount: "Faktury",
    billCount: "Faktury zakupowe",
    vendorId: "Kartoteka dostawcy",
    createdAt: "Utworzono",
    updatedAt: "Zmieniono",
    canEdit: "Możesz edytować",
    selectedCompanyId: "Firma",
    currentPage: "Strona",
    pageSizeApplied: "Na stronie",
    pageCount: "Stron",
    roleCounts: "Kontakty według roli",
  },
  errors: {
    bulkNotContact:
      "Konto na platformie bez karty kontaktu: zmień je w Użytkownikach.",
    bulkNoChange: "Wybierz jedno pole do zmiany.",
    validation: {
      title: "Sprawdź dane kontrahenta",
      description: "Brakuje niektórych pól albo mają zły format.",
    },
    network: {
      title: "Brak połączenia",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Musisz być zalogowany, żeby pracować z kontrahentami.",
    },
    forbidden: {
      title: "Brak dostępu do tej firmy",
      description: "Nie należysz do tej firmy albo masz tylko prawo odczytu.",
    },
    notFound: {
      title: "Nie znaleziono kontrahenta",
      description: "Nie istnieje albo należy do innej firmy.",
    },
    server: {
      title: "Nie udało się zapisać kontrahentów",
      description: "Błąd serwera. Spróbuj za chwilę.",
    },
    unknown: {
      title: "Coś poszło nie tak",
      description: "Żądanie nie powiodło się z nieznanego powodu.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Symbol jest już zajęty",
      description: "Inny kontrahent w tej firmie ma już ten symbol.",
    },
    invalidVat: "NIP UE {{value}} ma zły format dla swojego kraju.",
    invalidLeitweg:
      "W Leitweg-ID {{value}} jest literówka: cyfry kontrolne się nie zgadzają. Przepisz go jeszcze raz z zamówienia klienta.",
    invalidIban:
      "Suma kontrolna IBAN {{value}} się nie zgadza. Sprawdź, czy nie ma literówki.",
    invalidEmail: "{{value}} to nieprawidłowy adres e-mail.",
    invalidParent:
      "Wybierz kontrahenta z tej samej firmy, który sam nie należy do innego kontrahenta.",
    personParent:
      "Osoba prywatna może mieć dodatkowe adresy, ale nie osoby kontaktowe. Wybierz adres do faktury, adres dostawy lub inny adres.",
    duplicateCode: "Symbol {{code}} ma już inny kontrahent w tej firmie.",
    partnerCompany: "Ten kontrahent należy do innej firmy niż dokument.",
    partnerNotCustomer: "Ten kontrahent nie jest oznaczony jako klient.",
    invalidTermsReference:
      "Ten cennik lub te warunki płatności nie istnieją w tej firmie.",
  },
  create: {
    title: "Nowy kontrahent",
    titleShort: "Nowy kontrahent",
    description:
      "Dodaj klienta, dostawcę, osobę kontaktową lub adres do bazy kontrahentów firmy.",
    success: {
      title: "Kontrahent zapisany",
      description:
        "Możesz go już wybrać na ofertach, fakturach i zamówieniach.",
    },
  },
  list: {
    customers: "Klienci",
    findCustomer:
      "Znajdź klienta po nazwie, adresie e-mail lub numerze telefonu.",
    title: "Kontrahenci",
    titleShort: "Kontrahenci",
    description:
      "Klienci i dostawcy Twojej firmy w jednej bazie. Szukaj po nazwie, symbolu, e-mailu lub NIP UE.",
    success: {
      title: "Kontrahenci wczytani",
      description: "Baza kontrahentów jest aktualna.",
    },
  },
  get: {
    title: "Kontrahent",
    titleShort: "Kontrahent",
    description: "Kontrahent razem z osobami, adresami i dokumentami.",
    success: {
      title: "Kontrahent wczytany",
      description: "Widzisz zapisane dane.",
    },
  },
  update: {
    title: "Edytuj kontrahenta",
    titleShort: "Edytuj kontrahenta",
    description:
      "Zmień nazwę, adresy, numery podatkowe, rachunek bankowy i warunki.",
    success: {
      title: "Kontrahent zaktualizowany",
      description:
        "Nowe dokumenty dostaną nowe dane. Wystawione zostają bez zmian.",
    },
  },
  bulkUpdate: {
    title: "Edytuj zaznaczone kontakty",
    titleShort: "Edytuj kontakty",
    description:
      "Ustaw jedno pole w wielu kontaktach naraz: klient lub dostawca, waluta, termin płatności, cennik, kraj lub język.",
    success: {
      title: "Kontakty zaktualizowane",
      description: "Przy każdym zaznaczonym kontakcie widać, czy się zmienił.",
    },
  },
  archive: {
    title: "Archiwizuj kontrahenta",
    titleShort: "Archiwizuj",
    description:
      "Ukryj kontrahenta na listach wyboru. Jego oferty, faktury sprzedażowe i zakupowe zostają bez zmian.",
    success: {
      title: "Kontrahent w archiwum",
      description:
        "Nie pojawia się już na listach wyboru. Możesz go przywrócić w każdej chwili.",
    },
    restored: {
      title: "Kontrahent przywrócony",
      description: "Znów pojawia się na listach wyboru.",
    },
  },
  widget: {
    noPayable: "Brak niezapłaconych rachunków",
    historyCreated: "Kontakt utworzony",
    historyChanged: "Ostatnia zmiana kontaktu",
    payable: "Masz do zapłaty",
    newForContact: "Nowa osoba lub adres",
    addDeliveryAddress: "Dodaj adres dostawy",
    changeInvoiceAddress: "Zmień adres do faktury",
    invoiceAddressHint:
      "Trafia na faktury zamiast adresu głównego. Zostaw puste, jeśli ma obowiązywać adres główny.",
    invoiceAddress: "Inny adres do faktury",
    pickSupplier: "Wybierz lub dodaj dostawcę",
    pickChange: "Zmień",
    pickNone: "Bez klienta",
    pickNewCustomer: "Dodaj klienta",
    pickNewSupplier: "Dodaj dostawcę",
    pickNewNamed: "Dodaj „{{name}}” jako nowy kontakt",
    pickSearch: "Nazwa, e-mail lub NIP",
    pickCustomer: "Wybierz lub dodaj klienta",
    openBalance: "Ile klient ma Ci jeszcze zapłacić",
    noOpenBalance: "Brak niezapłaconych faktur",
    toBill: "Kwota, na którą trzeba jeszcze wystawić fakturę",
    noToBill: "Nie ma już nic do zafakturowania",
    unpaidInvoices: "Jest Ci winien",
    notYetInvoiced: "Do wystawienia na fakturze",
    openOrder: "Otwórz zamówienie",
    noOrders: "Nie ma jeszcze zamówień",
    noInvoices: "Nie ma jeszcze faktur",
    orders: "Zamówienia",
    relationship: "Przegląd",
    supplierRelationship:
      "Faktury od tego dostawcy znajdziesz w sekcji Dokumenty.",
    noRelationship: "Nic jeszcze nie sprzedano temu kontaktowi",
    reviewInvoice: "Sprawdź zaległą fakturę",
    documentMail: "Wysłane e-maile",
    noDocumentMail: "Nic jeszcze nie wysłano",
    writeMail: "Napisz e-mail",
    mailSent: "Wysłano",
    mailFailed: "Wysyłka nieudana",
    tickets: "Zgłoszenia do pomocy",
    back: "Wstecz",
    cancel: "Anuluj",
    save: "Zapisz kontrahenta",
    nextFirstSale: "Kontakt jest zapisany. Teraz możesz przygotować ofertę.",
    nextFirstQuote: "Ten kontakt nie ma jeszcze oferty ani faktury.",
    nextDeal: "Szansa „{{title}}” jest w toku.",
    openDeal: "Otwórz szansę",
    newInvoice: "Nowa faktura",
    newQuote: "Nowa oferta",
    newOrder: "Nowe zamówienie",
    newBill: "Nowa faktura zakupowa",
    import: "Importuj",
    newContact: "Nowy kontrahent",
    addPerson: "Dodaj osobę lub adres",
    addAddress: "Dodaj adres do faktury",
    edit: "Edytuj",
    archive: "Archiwizuj",
    restore: "Przywróć",
    openContact: "Otwórz kontrahenta",
    allContacts: "Wszyscy kontrahenci",
    loading: "Wczytywanie kontrahentów",
    loadingOne: "Wczytywanie kontrahenta",
    loadFailed: "Nie udało się wczytać kontrahenta",
    retry: "Spróbuj ponownie",
    empty: "Nie masz jeszcze kontrahentów",
    emptyHint:
      "Dodaj pierwszego klienta lub dostawcę. Oferty i faktury biorą dane właśnie stąd.",
    noMatch: "Żaden kontrahent nie pasuje do filtrów",
    clearFilters: "Wyczyść filtry",
    select: "Otwórz",
    sectionIdentity: "Dane podstawowe",
    sectionContact: "Kontakt",
    mainAddress: "Adres główny",
    mainAddressHint:
      "Ten adres trafi na faktury dla klienta, chyba że podasz osobny adres do faktury.",
    sectionAddress: "Adres",
    sectionTax: "Dane podatkowe i rejestrowe",
    sectionTerms: "Warunki i rachunek",
    sectionMore: "Więcej danych",
    sectionNotes: "Notatki",
    customerBadge: "Klient",
    vendorBadge: "Dostawca",
    userBadge: "Użytkownik",
    archivedBadge: "W archiwum",
    activeBadge: "Aktywny",
    colName: "Nazwa",
    colReach: "E-mail i telefon",
    colPlace: "Miejscowość",
    colRole: "Rola",
    address: "Adres",
    terms: "Termin płatności",
    netDays: "{{days}} dni",
    dueOnReceipt: "Płatne od razu",
    noChildren: "Brak osób kontaktowych i dodatkowych adresów.",
    childrenTitle: "Osoby i adresy",
    documentsTitle: "Dokumenty",
    quotes: "Oferty",
    invoices: "Faktury",
    bills: "Faktury zakupowe",
    supplierSettings: "Ustawienia zakupów",
    archiveTitle: "Przenieść {{name}} do archiwum?",
    archiveMessage:
      "Zniknie z list wyboru. Istniejące oferty i faktury nadal będą go wskazywać.",
    archiveFailed: "Nie udało się zarchiwizować kontrahenta",
    alreadyArchived: "Ten kontrahent jest już w archiwum",
    restoreHint: "Przywróć go, żeby znów używać go na nowych dokumentach.",
    count: "{{shown}} z {{total}}",
    pageOf: "Strona {{page}} z {{pages}}",
    previous: "Poprzednia",
    next: "Następna",
    vatLabel: "NIP UE",
    allOrders: "Wszystkie zamówienia",
    allInvoices: "Wszystkie faktury",
    allBills: "Wszystkie faktury zakupowe",
    noBills: "Ten dostawca nie ma jeszcze faktur",
  },
};
