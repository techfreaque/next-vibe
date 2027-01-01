import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Korekty na tej liście",
  },
  category: "Faktury korygujące od dostawców",
  tags: {
    vendorCredit: "Korekty od dostawców",
    ap: "Zobowiązania",
  },
  enums: {
    status: {
      draft: "Szkic",
      posted: "Zaksięgowana",
      voided: "Anulowana",
    },
    allocationKind: {
      bill: "Rozliczenie z fakturą",
      refund: "Zwrot",
    },
  },
  errors: {
    validation: {
      title: "Sprawdź korektę",
      description:
        "Brakuje niektórych danych albo są poza dozwolonym zakresem.",
    },
    network: {
      title: "Brak połączenia",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, aby pracować z korektami od dostawców.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono korekty",
      description: "Ta korekta nie istnieje albo należy do innej firmy.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zapisać korekty. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Niemożliwe w tym statusie",
      description: "Korekta się zmieniła. Odśwież ją i spróbuj ponownie.",
    },
    notDraft: "Edytować można tylko korekty w statusie szkicu.",
    notPosted: "Najpierw zaksięguj korektę.",
    noLines: "Dodaj co najmniej jedną pozycję z kwotą powyżej 0.",
    supplierRequired: "Wybierz dostawcę albo wpisz jego nazwę.",
    vendorNotFound: "Ten dostawca nie należy do tej firmy.",
    billNotCreditable:
      "Skorygować można tylko zatwierdzone lub opłacone faktury zakupowe tej firmy.",
    billLineMismatch: "Tej pozycji nie ma na korygowanej fakturze.",
    billLimit: "Korekta przekroczyłaby całą kwotę faktury.",
    lineLimit:
      "Korekta przekroczyłaby to, co zostało na pozycji faktury (ilość lub kwota).",
    unitPriceTooHigh:
      "Korygowana cena jednostkowa nie może być wyższa niż na fakturze.",
    invalidLine:
      "Każda pozycja potrzebuje opisu, ilości powyżej 0, ceny od 0 w górę i stawki podatku od 0 do 100 %.",
    accountRequired:
      "Pozycje bez powiązania z fakturą potrzebują konta kosztów, zapasów lub towarów otrzymanych.",
    invalidAccount:
      "Wybierz aktywne konto kosztów, zapasów, rozliczeń międzyokresowych, środków trwałych lub towarów otrzymanych tej firmy.",
    invalidProduct: "Tego produktu nie ma w katalogu tej firmy.",
    lineNotFound: "Tej pozycji nie ma na korekcie.",
    originalPosting:
      "Nie udało się odczytać księgowania korygowanej faktury. Sprawdź zapis księgowy faktury.",
    missingRate:
      "Brak kursu tej waluty na dzień wystawienia. Najpierw dodaj kurs.",
    posting:
      "Nie udało się zaksięgować korekty. Sprawdź, czy okres księgowy jest otwarty i czy konta istnieją.",
    billNotOpen: "Na tej fakturze nie zostało nic do rozliczenia.",
    vendorMismatch: "Ta faktura należy do innego dostawcy.",
    currencyMismatch: "Ta faktura jest w innej walucie.",
    amountTooHigh:
      "Kwota przekracza to, co zostało na korekcie albo na fakturze.",
    amountInvalid:
      "Wpisz kwotę powyżej 0, z najwyżej 2 miejscami po przecinku.",
    refundAccount: "Wybierz aktywne konto bankowe lub kasę tej firmy.",
    liveAllocations: "Najpierw cofnij rozliczenia i zwroty tej korekty.",
    alreadyReversed: "To rozliczenie zostało już cofnięte.",
    voidClosedPeriod:
      "Korekta jest zaksięgowana w zamkniętym okresie i nie można jej anulować. Zaksięguj poprawkę jako nową fakturę lub korektę od dostawcy w bieżącym okresie.",
    noPeriod: "Brak otwartego okresu księgowego dla tej daty.",
    alreadyVoided: "Ta korekta jest już anulowana.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, która otrzymała korektę.",
      placeholder: "Wybierz firmę",
    },
    creditNoteId: {
      label: "Korekta",
      description: "Faktura korygująca od dostawcy.",
      placeholder: "Wybierz korektę",
    },
    originalBillId: {
      label: "Korygowana faktura",
      description:
        "Faktura zakupowa, którą koryguje ten dokument. Pozycje są pobierane z niej.",
      placeholder: "Wybierz fakturę",
    },
    vendorId: {
      label: "Dostawca",
      description: "Dostawca, który wystawił korektę.",
      placeholder: "Wybierz dostawcę",
    },
    supplierName: {
      label: "Nazwa dostawcy",
      description: "Tak jak na korekcie.",
      placeholder: "Dostawca sp. z o.o.",
    },
    supplierVatNumber: {
      label: "NIP dostawcy",
      description: "Numer VAT dostawcy, jeśli jest na dokumencie.",
      placeholder: "PL1234567890",
    },
    creditNoteNumber: {
      label: "Numer korekty",
      description: "Numer nadany korekcie przez dostawcę.",
      placeholder: "KOR-2026-014",
    },
    issueDate: {
      label: "Data wystawienia",
      description: "Data na korekcie. Z tą datą trafia do ksiąg.",
    },
    currency: {
      label: "Waluta",
      description: "Waluta korekty.",
      placeholder: "PLN",
    },
    reason: {
      label: "Przyczyna",
      description: "Za co dostawca daje korektę: zwrot, obniżka ceny, rabat.",
      placeholder: "2 krzesła zwrócone jako uszkodzone",
    },
    lines: {
      label: "Pozycje",
      description:
        "Co jest korygowane. Przy fakturze zostaw puste, aby skorygować wszystko, co jeszcze na niej otwarte.",
    },
    originalBillLineId: {
      label: "Pozycja faktury",
      description: "Pozycja faktury, którą koryguje ta pozycja.",
    },
    description: {
      label: "Opis",
      description: "Co jest korygowane.",
      placeholder: "Rabat za Q4",
    },
    accountId: {
      label: "Konto",
      description:
        "Konto do uznania. Puste przy pozycji faktury: konto z księgowania faktury.",
      placeholder: "Wybierz konto",
    },
    productId: {
      label: "Produkt",
      description: "Produkt, jeśli dotyczy.",
    },
    quantity: {
      label: "Ilość",
      description: "Ile sztuk jest korygowanych.",
    },
    unitPrice: {
      label: "Cena jednostkowa (netto)",
      description:
        "Cena netto za sztukę. Puste przy pozycji faktury: cena z faktury.",
    },
    taxRate: {
      label: "Stawka VAT",
      description: "Jako ułamek, 0,23 dla 23 %.",
    },
    lineId: {
      label: "Pozycja",
      description: "Pozycja korekty do usunięcia.",
    },
    billId: {
      label: "Faktura",
      description: "Otwarta faktura tego samego dostawcy w tej samej walucie.",
      placeholder: "Wybierz fakturę",
    },
    amount: {
      label: "Kwota",
      description: "Kwota w walucie korekty.",
    },
    accountNodeId: {
      label: "Gdzie wpłynął zwrot?",
      description:
        "Wybierz konto bankowe lub kasę. Jeśli pole zostawisz puste, użyjemy głównego konta bankowego.",
      placeholder: "Wybierz konto",
    },
    refundDate: {
      label: "Data zwrotu",
      description: "Kiedy wpłynęły pieniądze.",
    },
    allocationId: {
      label: "Rozliczenie",
      description: "Rozliczenie lub zwrot do cofnięcia.",
    },
    search: {
      label: "Szukaj",
      description: "Numer korekty, dostawca lub przyczyna.",
      placeholder: "Szukaj korekt",
    },
    status: {
      label: "Status",
      description: "Filtruj według statusu.",
      placeholder: "Wszystkie statusy",
    },
    openOnly: {
      label: "Nie w pełni rozliczone",
      description: "Tylko zaksięgowane korekty z pozostałą kwotą.",
    },
    page: {
      label: "Strona",
      description: "Numer strony.",
    },
    pageSize: {
      label: "Na stronę",
      description: "Liczba korekt na stronę.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Numer",
    supplierName: "Dostawca",
    supplierVatNumber: "NIP",
    issueDate: "Data",
    currency: "Waluta",
    status: "Status",
    subtotal: "Netto",
    taxAmount: "VAT",
    total: "Brutto",
    remaining: "Kwota do wykorzystania u dostawcy",
    allocated: "Odjęto od faktur",
    reason: "Przyczyna",
    originalBillOpen: "Do zapłaty na tej fakturze",
    openAfterPosting: "Do zapłaty po zaksięgowaniu",
    originalBillNumber: "Korygowana faktura",
    journalEntryNumber: "Zapis księgowy",
    canWrite: "Można edytować",
    count: "Korekty",
    postedAt: "Zaksięgowano",
    voidedAt: "Anulowano",
    allocationKind: "Rodzaj",
    billNumber: "Faktura",
    amount: "Kwota",
    allocatedAt: "Data",
    reversedAt: "Cofnięto",
    billOpenAmount: "Do zapłaty na fakturze",
  },
  create: {
    title: "Nowa korekta od dostawcy",
    titleShort: "Nowa korekta",
    description:
      "Wprowadź fakturę korygującą od dostawcy: do konkretnej faktury albo jako rabat.",
    success: {
      title: "Korekta zapisana jako szkic",
      description: "Sprawdź pozycje, a potem zaksięguj korektę.",
    },
    widget: {
      fromBill: "Do faktury",
      free: "Dodatkowe pozycje",
      billLines: "Pozycje faktury",
      creditQuantity: "Ilość objęta zwrotem",
      quantityLimit: "Wpisz najwyżej {{quantity}}, czyli ilość z faktury.",
      left: "Zostało",
      addLine: "Dodaj pozycję",
      removeLine: "Usuń",
      needsAmount: "Najpierw wpisz kwotę.",
      submit: "Zapisz szkic",
      openNote: "Otwórz korektę",
      back: "Wstecz",
      emptyLinesHint: "Wpisz, ile sztuk koryguje dostawca.",
      amountQuestion: "Jaką kwotę zwraca dostawca?",
      more: "Waluta i numer VAT",
      otherRate: "Inna stawka",
    },
  },
  update: {
    title: "Edytuj korektę",
    titleShort: "Edytuj",
    description: "Zmień numer, datę, NIP albo przyczynę w szkicu.",
    success: {
      title: "Korekta zaktualizowana",
      description: "Szkic został zapisany.",
    },
    widget: {
      submit: "Zapisz",
    },
  },
  lineAdd: {
    title: "Dodaj pozycję korekty",
    titleShort: "Dodaj pozycję",
    description: "Dodaj pozycję do szkicu korekty od dostawcy.",
    success: {
      title: "Pozycja dodana",
      description: "Sumy zostały przeliczone.",
    },
    widget: {
      submit: "Dodaj pozycję",
    },
  },
  lineRemove: {
    title: "Usuń pozycję korekty",
    titleShort: "Usuń pozycję",
    description: "Usuń pozycję ze szkicu korekty od dostawcy.",
    success: {
      title: "Pozycja usunięta",
      description: "Sumy zostały przeliczone.",
    },
    widget: {
      consequence: "Pozycja zniknie ze szkicu.",
      submit: "Usuń pozycję",
    },
  },
  post: {
    title: "Zaksięguj korektę",
    titleShort: "Zaksięguj",
    description:
      "Zaksięguj korektę: zobowiązania spadają, koszt i VAT naliczony zostają odwrócone.",
    success: {
      title: "Korekta zaksięgowana",
      description: "Korekta jest już zaksięgowana.",
    },
    widget: {
      consequence:
        "Po zaksięgowaniu korekta obniży kwotę do zapłaty na powiązanej fakturze. Pozostałą kwotę możesz zarejestrować jako zwrot lub odliczyć od innej nieopłaconej faktury.",
      paidConsequence:
        "Ta faktura jest rozliczona. Po zaksięgowaniu korekty możesz zarejestrować zwrot lub wykorzystać ją przy innej nieopłaconej fakturze.",
      stockHint:
        "Korekta nie zmienia stanu magazynu. Zwrócony towar zaksięguj jako ruch magazynowy.",
      submit: "Zaksięguj",
    },
  },
  allocate: {
    title: "Rozlicz korektę z fakturą",
    titleShort: "Rozlicz z fakturą",
    description:
      "Rozlicz pozostałą kwotę korekty z otwartą fakturą tego samego dostawcy.",
    success: {
      title: "Korekta rozliczona z fakturą",
      description: "Kwota do zapłaty na fakturze spadła.",
    },
    widget: {
      consequence:
        "Otwarta kwota faktury maleje o tę sumę. Gdy nic nie zostanie, faktura liczy się jako zapłacona.",
      submit: "Rozlicz",
    },
  },
  refund: {
    title: "Zarejestruj zwrot od dostawcy",
    titleShort: "Zwrot",
    description: "Dostawca oddał Ci pozostałą kwotę korekty.",
    success: {
      title: "Zwrot zaksięgowany",
      description: "Zwrot jest zapisany na wybranym koncie.",
    },
    widget: {
      reference: "Tytuł z wyciągu bankowego (opcjonalnie)",
      amountLimit: "Wpisz maksymalnie {{amount}}.",
      account: "Gdzie wpłynęły pieniądze?",
      chooseAccount: "Wybierz rachunek bankowy lub kasę",
      consequence:
        "Zwrot zmniejsza kwotę do rozliczenia z dostawcą o tę samą wartość.",
      submit: "Zaksięguj zwrot",
    },
  },
  void: {
    title: "Anuluj korektę",
    titleShort: "Anuluj",
    description: "Anuluj korektę. Zaksięgowana dostaje zapis storno.",
    success: {
      title: "Korekta anulowana",
      description: "Księgowanie zostało wystornowane.",
    },
    widget: {
      consequence:
        "Nota przestaje się liczyć, a jej księgowanie zostaje cofnięte. Najpierw cofnij użycie na fakturach i zwroty.",
      submit: "Anuluj",
    },
  },
  allocationReverse: {
    title: "Cofnij wykorzystanie noty",
    titleShort: "Cofnij",
    description:
      "Cofnij rozliczenie z fakturą albo zwrot, aby kwota korekty znów była wolna.",
    success: {
      title: "Wykorzystanie cofnięte",
      description: "Kwota korekty znów jest do wykorzystania.",
    },
    widget: {
      consequence:
        "Jeśli nota pomniejszyła fakturę, faktura znów jest otwarta. Jeśli był to zwrot, księgowanie na koncie bankowym zostaje cofnięte.",
      submit: "Cofnij",
    },
  },
  get: {
    title: "Korekta od dostawcy",
    titleShort: "Korekta",
    description:
      "Jedna korekta od dostawcy z pozycjami, rozliczeniami i księgowaniami.",
    success: {
      title: "Korekta wczytana",
      description: "Korekta została wczytana.",
    },
    widget: {
      select: "Otwórz",
      back: "Wstecz",
      post: "Zaksięguj",
      edit: "Edytuj",
      addLine: "Dodaj pozycję",
      removeLine: "Usuń",
      void: "Anuluj",
      reverse: "Cofnij",
      supplierAction: "Co zrobił dostawca?",
      billSettled:
        "Ta faktura jest opłacona. Jeśli pieniądze wróciły na twoje konto, zapisz tutaj zwrot.",
      moneyReturned: "Zapisz zwrot pieniędzy",
      creditApplied: "Odliczył kwotę od faktury",
      openBill: "Otwórz fakturę",
      viewCost: "Zobacz rzeczywisty koszt faktury",
      openJournal: "Otwórz zapis",
      supplier: "Dostawca",
      document: "Korekta",
      tabLines: "Pozycje",
      tabAllocations: "Wykorzystano na",
      noLines: "Brak pozycji.",
      noAllocations: "Jeszcze nie rozliczona.",
      colDescription: "Opis",
      colQuantity: "Ilość",
      colPrice: "Cena jedn.",
      colTax: "VAT",
      colTotal: "Razem",
      actualCost: "Rzeczywisty koszt faktury",
      returned:
        "Otrzymujesz zwrot {{amount}}. Do wykorzystania pozostaje {{remaining}}.",
      accountFromBill: "Ta sama kategoria kosztu co na fakturze",
      noValue: "-",
      stockHint: "Korekta nie zmienia stanu magazynu.",
    },
  },
  list: {
    title: "Korekty od dostawców",
    titleShort: "Korekty",
    description:
      "Faktury korygujące od dostawców: ile rozliczono, ile zostało.",
    success: {
      title: "Korekty wczytane",
      description: "Lista została wczytana.",
    },
    widget: {
      create: "Nowa korekta",
      empty: "Nie masz jeszcze korekt od dostawców.",
      presetOpen: "Nie w pełni rozliczone",
      presetDrafts: "Szkice",
      noMatch: "Brak not kredytowych o tym statusie.",
    },
  },
  bill: {
    credited: "Skorygowano",
    creditNotes: "Korekty",
    createCreditNote: "Utwórz korektę",
  },
};
