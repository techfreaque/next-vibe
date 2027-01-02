import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Pozycja",
    positionNumberHelp: "Numer pozycji, na przykład 01.020.",
    section: "Dział",
    sectionHelp: "Dział, pod którym stoi pozycja.",
    unit: "Jednostka",
    unitHelp:
      "Jednostka ilości jako kod UN/ECE: H87 sztuka, HUR godzina, DAY dzień, MTR metr, MTK metr kwadratowy, MTQ metr sześcienny, KGM kg, TNE tona, LTR litr, KMT km, SET komplet, LS ryczałt, C62 jednostka.",
  },
  figureNames: {
    matchingOrders: "Liczba zamówień sprzedaży",
  },
  category: "Sprzedaż",
  tags: {
    sales: "Sprzedaż",
    order: "Zamówienie sprzedaży",
    delivery: "Wydanie",
    invoice: "Faktura",
  },
  enums: {
    deliveryKind: { delivery: "Dostawa", return: "Zwrot" },
    returnSettlement: {
      credit: "Faktura korygująca",
      replace: "Wyślij nowy towar",
      stockOnly: "Tylko zwrot do magazynu",
    },
    saleStep: {
      deal: "Szansa sprzedaży",
      quote: "Oferta",
      order: "Zamówienie",
      delivery: "Dostawa",
      return: "Zwrot",
      invoice: "Faktura",
      creditNote: "Faktura korygująca",
    },
    saleStepStatus: {
      running: "W toku",
      won: "Wygrana",
      lost: "Przegrana",
      draft: "Szkic",
      withCustomer: "U klienta",
      accepted: "Przyjęta",
      declined: "Odrzucona",
      expired: "Wygasła",
      unpaid: "Otwarta",
      partlyPaid: "Częściowo zapłacona",
      paid: "Zapłacona",
    },
    orderStatus: {
      draft: "Szkic",
      confirmed: "Potwierdzone",
      partiallyDelivered: "Wydane częściowo",
      delivered: "Wydane",
      cancelled: "Anulowane",
    },
    invoiceStatus: {
      nothing: "Jeszcze nic do zafakturowania",
      toInvoice: "Do zafakturowania",
      partiallyInvoiced: "Zafakturowane częściowo",
      invoiced: "Zafakturowane w całości",
    },
    invoiceKind: {
      regular: "Faktura",
      downPayment: "Faktura zaliczkowa",
    },
    invoiceMode: {
      delivered: "Wydane ilości",
      downPayment: "Zaliczka",
      lines: "Wybrane ilości",
    },
  },
  errors: {
    stockShort:
      "{{product}}: chcesz wydać {{needed}}, ale w magazynie {{warehouse}} wolne są tylko {{available}}.",
    stockShortElsewhere:
      "{{product}}: chcesz wydać {{needed}}, ale w magazynie {{warehouse}} wolne są tylko {{available}}. W magazynie {{other}} jest {{otherAvailable}}. Wybierz ten magazyn albo wydaj mniej.",
    overReturn:
      "Możesz przyjąć z powrotem tylko to, co klient dostał i czego jeszcze nie zwrócił.",
    returnReplay:
      "Ten identyfikator zwrotu został już użyty z innymi ilościami.",
    returnDraftInvoice:
      "Ten towar jest na szkicu faktury. Najpierw wystaw fakturę albo usuń szkic.",
    returnNoInvoice:
      "Nie ma faktury, która pasuje do tego towaru. Wybierz „Tylko zwrot do magazynu” i wystaw korektę z poziomu faktury.",
    validation: {
      title: "Sprawdź zamówienie",
      description: "Brakuje niektórych danych albo mają niedozwolone wartości.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby pracować z zamówieniami sprzedaży.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie nie pozwala na tę operację.",
    },
    notFound: {
      title: "Nie znaleziono zamówienia",
      description: "Zamówienie nie istnieje albo należy do innej firmy.",
    },
    conflict: {
      title: "Niemożliwe w tym statusie",
      description:
        "Zamówienie zostało w międzyczasie zmienione. Odśwież je i spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zapisać zamówienia. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    network: {
      title: "Brak połączenia",
      description: "Sprawdź połączenie z internetem i spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    invalidReference:
      "Klient, adres dostawy, magazyn lub produkt nie należy do tej firmy.",
    invalidLine:
      "Każda pozycja wymaga opisu, ilości większej od 0, ceny od 0 wzwyż, rabatu od 0 do 100 % i stawki podatku od 0 do 100 %.",
    invalidCurrency: "Ta waluta nie jest obsługiwana na fakturach.",
    notDraft: "Edytować można tylko zamówienia w statusie szkicu.",
    notOpen:
      "Najpierw potwierdź zamówienie. Anulowanego zamówienia nie można wydać ani zafakturować.",
    noLines: "Przed potwierdzeniem dodaj co najmniej jedną pozycję.",
    cancelBlocked:
      "Towar został już wydany lub zafakturowany. Anulowanie nie jest już możliwe.",
    overDelivery: "Nie można wydać więcej, niż pozostało otwarte na pozycji.",
    noWarehouse: "Wybierz magazyn, z którego wychodzi towar.",
    insufficientStock: "Za mały stan magazynowy na to wydanie.",
    noCogsAccounts:
      "Przed wydaniem towarów magazynowych załóż konto kosztu własnego sprzedaży i konto towarów.",
    posting:
      "Nie udało się zaksięgować kosztu własnego sprzedaży. Sprawdź, czy okres księgowy jest otwarty.",
    nothingToInvoice: "W tym zamówieniu nie ma jeszcze nic do zafakturowania.",
    overInvoice:
      "Nie można zafakturować więcej, niż pozostało otwarte na pozycji.",
    downPaymentInvalid:
      "Podaj procent zaliczki większy od 0 albo stałą kwotę większą od 0, nie oba naraz.",
    downPaymentTooLarge: "Zaliczki przekroczyłyby otwartą wartość zamówienia.",
    finalNotPositive:
      "Po odjęciu zaliczek ta faktura wyniosłaby 0 lub mniej. Zafakturuj większą ilość.",
    deliveryReplay:
      "Ten identyfikator wydania był już użyty z innymi ilościami.",
  },
  fields: {
    returnId: {
      label: "ID zwrotu",
      description:
        "Wyślij ten sam identyfikator, aby powtórzyć zwrot bez podwójnego zapisu.",
    },
    returnLines: {
      label: "Zwrócone ilości",
      description: "Pozycja zamówienia i ilość, którą klient zwraca.",
    },
    returnReason: {
      label: "Powód",
      description: "Trafia na fakturę korygującą.",
      placeholder: "np. Rysa przy odbiorze",
    },
    settlement: {
      label: "Co dostaje klient?",
      description: "Korektę, nowy towar albo nic.",
    },
    returnWarehouseId: {
      label: "Zwrot do",
      description:
        "Zostaw puste, a towar wróci do magazynu, z którego wyszedł.",
    },
    recordType: {
      label: "Rodzaj dokumentu",
      description: "Dokument, od którego zaczynasz.",
    },
    recordId: {
      label: "Dokument",
      description: "ID dokumentu, od którego zaczynasz.",
    },
    companyId: {
      label: "Firma",
      description: "Firma, która sprzedaje.",
      placeholder: "Wybierz firmę",
    },
    orderId: {
      label: "Zamówienie sprzedaży",
      description: "Zamówienie, nad którym pracujesz.",
    },
    partnerId: {
      label: "Klient",
      description: "Klient z Twoich kontaktów.",
      placeholder: "Wybierz klienta",
    },
    deliveryPartnerId: {
      label: "Adres dostawy",
      description:
        "Wysyłka na inny adres klienta. Puste pole oznacza wysyłkę na adres klienta.",
      placeholder: "Jak adres klienta",
    },
    projectId: {
      label: "Projekt",
      description: "Zlecenie, do którego to należy",
      placeholder: "Wybierz projekt",
    },
    warehouseId: {
      label: "Wysyłka z",
      description: "Magazyn, z którego wychodzą towary magazynowe.",
      placeholder: "Wybierz magazyn",
    },
    currency: {
      label: "Waluta",
      description: "Waluta cen i faktur. Puste pole oznacza walutę firmy.",
      placeholder: "Waluta firmy",
    },
    commitmentDate: {
      label: "Termin dostawy",
      description: "Termin obiecany klientowi.",
      placeholder: "Wybierz datę",
    },
    customerReference: {
      label: "Numer zamówienia klienta",
      description:
        "Numer zamówienia po stronie klienta, drukowany na fakturach.",
      placeholder: "np. ZAM 4711",
    },
    paymentTermsDays: {
      label: "Termin płatności (dni)",
      description:
        "Liczba dni do terminu płatności faktur. Puste pole oznacza termin z karty klienta.",
      placeholder: "np. 14",
    },
    notes: {
      label: "Notatki",
      description: "Wewnętrzne notatki do zamówienia.",
      placeholder: "Opcjonalnie",
    },
    lines: {
      replaceDescription:
        "Nowa pełna lista pozycji. Pomiń, aby zachować zapisane.",
      label: "Pozycje",
      description:
        "Produkty lub usługi z ilością, ceną, rabatem i stawką podatku.",
    },
    lineId: {
      label: "Pozycja",
      description: "Pozycja zamówienia.",
    },
    productId: {
      label: "Produkt",
      description: "Produkt z katalogu. Produkty fizyczne wychodzą z magazynu.",
      placeholder: "Pozycja opisowa",
    },
    description: {
      label: "Opis",
      description: "Tekst na zamówieniu i fakturze.",
      placeholder: "np. Stół dębowy 180 cm",
    },
    quantity: {
      label: "Ilość",
      description: "Zamówione jednostki.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Cena jednostkowa",
      description:
        "Cena netto za jednostkę przed rabatem. Po wyborze produktu zostaw puste, a cena przyjdzie z cennika klienta.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Rabat %",
      description: "Rabat na pozycji w procentach, liczony przed podatkiem.",
      placeholder: "0",
    },
    taxRate: {
      label: "Stawka VAT",
      description: "Stawka VAT jako ułamek dziesiętny, np. 0.23 dla 23 %.",
      placeholder: "0.23",
    },
    status: {
      label: "Status",
      description: "Status wydania zamówienia.",
      placeholder: "Wszystkie statusy",
    },
    invoiceStatus: {
      label: "Fakturowanie",
      description: "Jaka część zamówienia jest zafakturowana.",
      placeholder: "Wszystkie",
    },
    search: {
      label: "Szukaj",
      description: "Numer zamówienia, klient lub numer zamówienia klienta.",
      placeholder: "Szukaj zamówień",
    },
    page: { label: "Strona", description: "Numer strony." },
    pageSize: { label: "Na stronę", description: "Zamówień na stronę." },
    deliveryId: {
      label: "Identyfikator wydania",
      description:
        "Wyślij ten sam identyfikator ponownie, aby bezpiecznie powtórzyć wydanie.",
    },
    deliveryLines: {
      label: "Ilości do wydania",
      description: "Pozycja zamówienia i ilość wydawana teraz.",
    },
    mode: {
      label: "Co fakturować",
      description: "Wydane ilości, zaliczkę albo wybrane ilości.",
    },
    downPaymentPercent: {
      label: "Zaliczka %",
      description: "Procent wartości netto zamówienia.",
      placeholder: "np. 30",
    },
    downPaymentAmount: {
      label: "Kwota zaliczki",
      description:
        "Stała kwota netto przed podatkiem, rozłożona według stawek VAT zamówienia.",
      placeholder: "np. 500",
    },
    invoiceLines: {
      label: "Ilości do zafakturowania",
      description: "Pozycja zamówienia i ilość fakturowana teraz.",
    },
    dueDate: {
      label: "Termin płatności",
      description: "Puste pole oznacza termin płatności z zamówienia.",
      placeholder: "Wybierz datę",
    },
  },
  response: {
    returnNumber: "Zwrot",
    creditNotes: "Faktury korygujące",
    steps: "Kroki",
    id: "Identyfikator zamówienia",
    orderNumber: "Zamówienie",
    partnerName: "Klient",
    status: "Status",
    invoiceStatus: "Fakturowanie",
    orderDate: "Data zamówienia",
    commitmentDate: "Termin dostawy",
    currency: "Waluta",
    subtotal: "Netto",
    taxAmount: "VAT",
    total: "Brutto",
    createdAt: "Utworzono",
    customerReference: "Numer zamówienia klienta",
    projectName: "Projekt",
    warehouseName: "Wysyłka z",
    deliveryPartnerName: "Adres dostawy",
    paymentTermsDays: "Termin płatności (dni)",
    estimateId: "Oferta",
    lines: "Pozycje",
    deliveries: "Wydania",
    invoices: "Faktury",
    deliveryNumber: "Dokument WZ",
    deliveryId: "Identyfikator wydania",
    journalEntryId: "Dowód księgowy",
    totalCogs: "Koszt własny sprzedaży",
    invoiceId: "Identyfikator faktury",
    invoiceAmount: "Wartość faktury",
    invoiceKind: "Rodzaj",
    lineCount: "Pozycje",
    canWrite: "Może edytować",
    canInvoice: "Może fakturować",
  },
  orderCreate: {
    title: "Nowe zamówienie",
    titleShort: "Nowe zamówienie",
    description:
      "Wpisz, co zamówił klient, z cenami, rabatami i VAT. Zamówienie pozostaje szkicem, dopóki go nie potwierdzisz.",
    success: {
      title: "Zamówienie utworzone",
      description: "Szkic zamówienia jest zapisany.",
    },
    widget: {
      more: "Więcej szczegółów",
      addLine: "Dodaj pozycję",
      removeLine: "Usuń",
      submit: "Utwórz zamówienie",
      openOrder: "Otwórz zamówienie",
      back: "Wstecz",
      lineTotal: "Netto pozycji",
    },
  },
  orderList: {
    title: "Zamówienia sprzedaży",
    titleShort: "Zamówienia",
    description:
      "Zamówienia sprzedaży według klienta, statusu wydania i fakturowania.",
    success: {
      title: "Zamówienia wczytane",
      description: "Lista zamówień jest aktualna.",
    },
    widget: {
      newOrder: "Nowe zamówienie",
      empty: "Nie ma jeszcze zamówień sprzedaży.",
      emptyFiltered: "Żadne zamówienie nie pasuje do tych filtrów.",
      clearFilters: "Wyczyść filtry",
      loading: "Wczytywanie zamówień",
      back: "Wstecz",
      order: "zamówienie",
      orders: "zamówienia",
      toInvoice: "Do zafakturowania",
      presetDrafts: "Szkice",
      presetToDeliver: "Do wydania",
      presetToInvoice: "Do zafakturowania",
      colOrder: "Zamówienie",
      colDate: "Data",
      colTotal: "Brutto",
      colStatus: "Status",
      retry: "Spróbuj ponownie",
    },
  },
  orderGet: {
    title: "Zamówienie sprzedaży",
    titleShort: "Zamówienie",
    description: "Zamówienie sprzedaży z pozycjami, wydaniami i fakturami.",
    success: {
      title: "Zamówienie wczytane",
      description: "Zamówienie jest aktualne.",
    },
    widget: {
      takeBack: "Przyjmij zwrot",
      colReturned: "Zwrócono",
      openQuote: "Otwórz ofertę",
      nextConfirm:
        "Potwierdź zamówienie. Potem możesz je wydać i zafakturować.",
      nextAddLine: "Dodaj pierwszą pozycję.",
      nextDeliver: "Został jeszcze towar do wydania.",
      nextInvoice:
        "Klient ma towar, którego nie ma jeszcze na żadnej fakturze.",
      nextIssue: "Szkic faktury nie jest jeszcze wystawiony.",
      nextPayment: "Klient jest ci jeszcze winien {{amount}}.",
      select: "Otwórz zamówienie",
      back: "Wstecz",
      edit: "Edytuj",
      addLine: "Dodaj pozycję",
      removeLine: "Usuń",
      confirm: "Potwierdź zamówienie",
      cancel: "Anuluj zamówienie",
      deliver: "Wydaj towar",
      invoice: "Wystaw fakturę",
      tabLines: "Pozycje",
      tabDeliveries: "Wydania",
      tabInvoices: "Faktury",
      noLines: "Brak pozycji. Dodaj pierwszy produkt lub usługę.",
      noDeliveries: "Nic jeszcze nie wydano.",
      noInvoices: "Brak faktur.",
      colDescription: "Opis",
      colQuantity: "Ilość",
      colPrice: "Cena jedn.",
      colDiscount: "Rabat",
      colTax: "VAT",
      colNet: "Netto",
      colDelivered: "Wydano",
      colInvoiced: "Zafakturowano",
      customer: "Klient i dostawa",
      orderDetails: "Zamówienie",
      deliveryDetails: "Wydanie",
      fromQuote: "Z oferty",
      openInvoice: "Otwórz fakturę",
      printDeliveryNote: "Drukuj WZ",
      deliveryNote: "Dokument WZ",
      deliveredOn: "Data wydania",
      cogs: "Zaksięgowany koszt",
      shipTo: "Odbiorca",
      signature: "Odebrał (imię i nazwisko, podpis, data)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Edytuj zamówienie sprzedaży",
    titleShort: "Edytuj zamówienie",
    description:
      "Zmień klienta, terminy, warunki lub notatki w szkicu zamówienia.",
    success: {
      title: "Zamówienie zapisane",
      description: "Zmiany są zapisane.",
    },
    widget: {
      submit: "Zapisz zmiany",
      back: "Wróć do zamówienia",
      blocked: "Edytować można tylko zamówienia w statusie szkicu.",
    },
  },
  orderLineAdd: {
    title: "Dodaj pozycję zamówienia",
    titleShort: "Dodaj pozycję",
    description: "Dodaj produkt lub usługę do szkicu zamówienia.",
    success: {
      title: "Pozycja dodana",
      description: "Sumy zamówienia są zaktualizowane.",
    },
    widget: {
      submit: "Dodaj pozycję",
      back: "Wróć do zamówienia",
    },
  },
  orderLineRemove: {
    title: "Usuń pozycję zamówienia",
    titleShort: "Usuń pozycję",
    description: "Usuń pozycję ze szkicu zamówienia.",
    success: {
      title: "Pozycja usunięta",
      description: "Sumy zamówienia są zaktualizowane.",
    },
    widget: {
      consequence: "Pozycja zniknie, a sumy zostaną przeliczone.",
      submit: "Usuń pozycję",
    },
  },
  orderConfirm: {
    title: "Potwierdź zamówienie",
    titleShort: "Potwierdź",
    description:
      "Potwierdź szkic zamówienia. Pozycje zostaną zablokowane, a zamówienie będzie gotowe do wydania i fakturowania.",
    success: {
      title: "Zamówienie potwierdzone",
      description: "Możesz teraz wydać towar i wystawić fakturę.",
    },
    widget: {
      consequence:
        "Pozycje i ceny zostaną zablokowane. Od tej chwili można wydawać towar i wystawiać faktury.",
      blocked: "Potwierdzić można tylko szkic z co najmniej jedną pozycją.",
    },
  },
  orderCancel: {
    title: "Anuluj zamówienie",
    titleShort: "Anuluj",
    description:
      "Anuluj zamówienie, do którego nie ma jeszcze wydań ani faktur.",
    success: {
      title: "Zamówienie anulowane",
      description: "Zamówienie zostaje na liście ze statusem anulowane.",
    },
    widget: {
      consequence:
        "Zamówienie zostanie zamknięte. Nic nie wydano ani nie zafakturowano, więc magazyn i księgi się nie zmienią.",
      blocked:
        "Towar został już wydany lub zafakturowany, więc nie można anulować zamówienia.",
    },
  },
  orderDeliver: {
    title: "Wydaj towar",
    titleShort: "Wydaj",
    description:
      "Wydaj całość lub część otwartych ilości. Towar schodzi ze stanu magazynu, a koszt własny sprzedaży zostaje zaksięgowany.",
    success: {
      title: "Wydanie zarejestrowane",
      description: "Stan magazynu i koszt własny sprzedaży są zaksięgowane.",
    },
    widget: {
      inStock: "na stanie",
      open: "otwarte",
      submit: "Zarejestruj wydanie",
      nothingOpen: "Całe zamówienie jest już wydane.",
      consequence: "Towar schodzi ze stanu. Księgowanie powstaje samo.",
    },
  },
  orderReturn: {
    title: "Przyjmij zwrot",
    titleShort: "Zwrot",
    description:
      "Przyjmij z powrotem wydany towar. Wraca do magazynu, a klient dostaje korektę albo nowy towar.",
    success: {
      title: "Zwrot przyjęty",
      description: "Magazyn i zamówienie znów się zgadzają.",
    },
    widget: {
      origin: "Skąd wyszedł",
      submit: "Przyjmij zwrot",
      open: "u klienta",
      nothingOpen:
        "Klient nie ma towaru z tego zamówienia, który można przyjąć z powrotem.",
      openCreditNote: "Otwórz korektę",
      consequenceCredit:
        "Towar wraca do magazynu. To, co jest już na fakturze, zostanie skorygowane.",
      consequenceReplace:
        "Towar wraca do magazynu. W zamówieniu znów czeka na wydanie, więc możesz wysłać nowy.",
      consequenceStock: "Towar wraca do magazynu. Klient nie dostaje korekty.",
    },
  },
  saleTrail: {
    title: "Przebieg sprzedaży",
    titleShort: "Przebieg",
    description:
      "Pokazuje po kolei wszystkie dokumenty sprzedaży: szansę, ofertę, zamówienie, dostawy, faktury i korekty.",
    success: {
      title: "Przebieg wczytany",
      description: "Są tu wszystkie dokumenty tej sprzedaży.",
    },
    widget: { heading: "Ta sprzedaż" },
  },
  orderInvoice: {
    title: "Wystaw fakturę do zamówienia",
    titleShort: "Faktura",
    description:
      "Utwórz szkic faktury na wydane ilości, zaliczkę albo wybrane ilości. Zaliczki są rozliczane na fakturze końcowej.",
    success: {
      title: "Szkic faktury utworzony",
      description: "Sprawdź go i wyślij z poziomu faktury.",
    },
    widget: {
      submit: "Utwórz szkic faktury",
      openInvoice: "Otwórz fakturę",
      open: "otwarte",
      downPaymentDeduction: "Rozliczona zaliczka",
      downPaymentLine: "Zaliczka",
      downPaymentHint:
        "Podaj procent albo stałą kwotę netto. VAT zostanie doliczony według stawek z zamówienia.",
      nothingOpen: "Nie ma nic do zafakturowania.",
    },
  },
  measurement: {
    rules: {
      none: "Potrącaj każdy otwór",
      vobPlaster: "VOB/C DIN 18350 tynki: otwory do 2,5 m² bez potrąceń",
      vobPaint: "VOB/C DIN 18363 malowanie: otwory do 2,5 m² bez potrąceń",
      vobTiles: "VOB/C DIN 18352 płytki: otwory do 0,1 m² bez potrąceń",
    },
    name: "Obmiar",
    fields: {
      sheetId: "Arkusz obmiaru",
      orderId: "Zamówienie",
      orderIdHelp: "Zamówienie, którego pozycje mierzysz",
      projectId: "Projekt",
      projectIdHelp: "Bez zamówienia: mierz dla wszystkich zamówień projektu",
      title: "Nazwa arkusza",
      titleHelp: "Na przykład piętro lub część budynku",
      measuredOn: "Data obmiaru",
      overMeasure: "Zasada otworów",
      overMeasureHelp:
        "Wybierz zasadę VOB/C tylko, gdy umowa ją obejmuje. Dotyczy m² i nie można jej później zmienić.",
      entryId: "Wiersz pomiaru",
      orderLineId: "Pozycja",
      orderLineIdHelp:
        "Pozycja zamówienia, którą mierzysz. Zostaw puste dla pozycji z budowy.",
      positionNumber: "Numer pozycji",
      description: "Co jest mierzone",
      unit: "Jednostka",
      place: "Pomieszczenie lub miejsce",
      placeExample: "Łazienka, ściana północna",
      formula: "Wzór",
      formulaHelp: "Na przykład 4,20 x 2,60. Działa przecinek i kropka.",
      openings: "Otwory do potrącenia",
      openingsHelp: "Każdy otwór po plusie, np. 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Zamówienie",
      project: "Projekt",
      customer: "Klient",
      rows: "Wiersze",
      billedRows: "Rozliczone wiersze",
      sheets: "Arkusze obmiaru",
      positions: "Pozycje",
      entries: "Wiersze pomiaru",
      quantity: "Ilość",
      deducted: "Potrącono",
      positionTotal: "Suma pozycji",
      filename: "Nazwa pliku",
      deleted: "Usunięto",
    },
    create: {
      title: "Nowy arkusz obmiaru",
      description: "Rozpocznij obmiar dla zamówienia lub projektu",
      submit: "Rozpocznij obmiar",
      success: "Utworzono arkusz",
    },
    list: {
      title: "Obmiary",
      description: "Arkusze obmiaru zamówienia lub projektu",
      empty: "Jeszcze nic nie zmierzono",
      loaded: "Wczytano arkusze",
    },
    get: {
      title: "Arkusz obmiaru",
      description: "Pozycje z miejscami, wzorami i sumami",
      loaded: "Wczytano arkusz",
      add: "Zmierz",
      pdf: "PDF do podpisu",
      delete: "Usuń arkusz",
      none: "Brak wierszy. Dotknij Zmierz, aby dodać pierwszy.",
      ordered: "Zamówiono",
      measured: "Zmierzono",
      allSheets: "Wszystkie arkusze",
      billed: "Na fakturze",
      edit: "Zmień",
      remove: "Usuń",
      notDeducted: "Nie potrącono",
      outsideOrder: "Spoza zamówienia. Dodaj do zamówienia, aby rozliczyć.",
    },
    entry: {
      title: "Zmierz",
      editTitle: "Zmień wiersz",
      description: "Zapisz pomiar: miejsce, wzór i otwory",
      submit: "Zapisz wiersz",
      success: "Zapisano",
      newPosition: "Inna pozycja",
      back: "Wróć do arkusza",
    },
    entryRemove: {
      title: "Usuń wiersz",
      description: "Usuń wiersz pomiaru z arkusza",
      success: "Usunięto wiersz",
    },
    delete: {
      title: "Usuń arkusz",
      description: "Usuń arkusz obmiaru ze wszystkimi wierszami",
      success: "Usunięto arkusz",
      consequence: "Wiersze i ilości znikną na stałe.",
    },
    pdf: {
      title: "Obmiar w PDF",
      description: "Arkusz jako PDF z miejscem na oba podpisy",
      success: "Utworzono PDF",
      download: "Pobierz PDF",
    },
    formulaErrors: {
      empty: "{{field}}: wpisz liczbę lub wzór.",
      character:
        "{{field}}: niezrozumiały znak „{{found}}” na pozycji {{position}}.",
      number:
        "{{field}}: „{{found}}” to nie liczba. Jeden przecinek lub kropka, bez separatora tysięcy.",
      incomplete: "{{field}}: na końcu brakuje liczby.",
      bracket: "{{field}}: nawias nie pasuje na pozycji {{position}}.",
      divideByZero: "{{field}}: dzielenie przez zero na pozycji {{position}}.",
      tooLarge: "{{field}}: wzór lub wynik jest zbyt duży.",
      notPositive:
        "Nic nie zostaje: potrącenia są równe pomiarowi lub większe.",
    },
    errors: {
      billedRow: "Ten wiersz jest na fakturze. Anuluj ją, aby go zmienić.",
      orderOrProject: "Wybierz zamówienie lub projekt.",
      foreignLine: "Ta pozycja nie należy do zamówienia ani projektu arkusza.",
      descriptionRequired: "Napisz, co mierzysz, albo wybierz pozycję.",
      nothingMeasured: "Dla tego zamówienia nic jeszcze nie zmierzono.",
      belowInvoiced:
        "{{position}}: zafakturowano już {{invoiced}}, więcej niż zmierzone {{measured}}. Najpierw anuluj lub skoryguj fakturę.",
    },
    invoice: {
      mode: "Ilości z obmiaru",
      final: "Obmiar jest kompletny",
      finalHelp:
        "Zmierzone pozycje są rozliczone w całości, także poniżej zamówienia, i odejmuje się zaliczki. Wyłącz dla faktury częściowej.",
      note: "Ilości według obmiaru:",
      noteLine: "{{position}}: zmierzono {{measured}}, zamówiono {{ordered}}",
      now: "Do zafakturowania teraz",
      invoiced: "Zafakturowano",
    },
  },
};
