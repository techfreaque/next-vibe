import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Podatki", vatReturn: "Deklaracja VAT" },
  title: "Projekt deklaracji VAT",
  titleShort: "Projekt VAT",
  description:
    "Przygotuj projekt deklaracji VAT i wyeksportuj dane do sprawdzenia.",
  company: {
    label: "Firma",
    description: "Firma, dla której przygotowujesz deklarację",
  },
  workflow: {
    filingDue: "Złóż deklarację do {{date}} w standardowym terminie.",
    excludedNotice:
      "W projekcie brakuje podatku w kwocie {{amount}}. Sprawdź oznaczone dokumenty.",
    openOriginals: "Otwórz oryginały dokumentów",
    handOver: "Przekaż zapisy i dokumenty (DATEV)",
    documents: "Zobacz dokumenty",
    adviser: "Dla biura rachunkowego",
    overview: "Podsumowanie",
    detail: "Deklaracja i wysyłka",
    scope:
      "Tu znajdziesz kwoty z dokumentów za ten okres. Podatek od niektórych zakupów liczy się osobno. Oznaczyliśmy kwoty pominięte w projekcie.",
    empty: "Brak pasujących dokumentów.",
    search: "Znajdź dokument po numerze",
    more: "Pokaż więcej dokumentów",
    file: "Pobierz tabelę dla biura rachunkowego",
    saved:
      "Tabela jest gotowa do pobrania. Przekaż ją z oryginałami dokumentów do biura rachunkowego i wyjaśnij oznaczone pozycje. Deklaracja wciąż czeka na wysłanie.",
    draft: "Projekt · sprawdź przed zapłatą",
    source: "Rodzaj dokumentu",
    date: "Data rozliczenia",
    tax: "Kwota podatku",
    excluded: "Pominięto w projekcie",
    separate: "Podatek liczony osobno",
    fileTooLarge:
      "Tabela jest za duża. Pobierz zestawienie do deklaracji i sprawdź dokumenty osobno.",
    reference: "Numer dokumentu",
    taxBase: "Kwota bez podatku",
    noPayment: "Brak podatku do zapłaty",
    periodError: "Wybierz prawidłowy okres.",
  },
  period: {
    label: "Okres",
    description:
      "Miesiąc lub kwartał. Dla małych firm w Niemczech także rok kalendarzowy.",
    month: "{{month}} {{year}}",
    quarter: "Q{{quarter}} {{year}}",
  },
  disclaimer:
    "Sprawdź kwoty przed złożeniem deklaracji przez portal podatkowy.",
  summary: "{{company}}, od {{from}} do {{to}}",
  formats: {
    DE_UST_ANNUAL: "Niemieckie roczne rozliczenie VAT",
    SK_DPH: "Arkusz do deklaracji DPH (wzór DPHv25)",
    DE_USTVA: "Niemiecka deklaracja VAT (UStVA)",
    DE_EUR_SMALL_BUSINESS: "Podsumowanie EÜR (§ 19 UStG mały przedsiębiorca)",
    AT_UVA: "Austriacka deklaracja VAT (U30)",
    AT_EA_SMALL_BUSINESS:
      "Zestawienie przychodów i kosztów (§ 6 ust. 1 Z 27 UStG)",
    GENERIC_VAT: "Podsumowanie VAT według stawek",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Wpisz liczby do rocznej deklaracji VAT w Mein ELSTER. Od kwoty odejmuje się jeszcze twoje zaliczki.",
    SK_DPH: "Termin: 25. dzień następnego miesiąca, elektronicznie.",
    DE_USTVA: "Termin: 10. dzień następnego miesiąca przez ELSTER.",
    DE_EUR_SMALL_BUSINESS: "Roczne zestawienie EÜR z zeznaniem dochodowym.",
    AT_UVA:
      "Termin: 15. dzień drugiego następnego miesiąca przez FinanzOnline.",
    AT_EA_SMALL_BUSINESS: "Roczne zestawienie przychodów i kosztów.",
    GENERIC_VAT: "Sprawdź lokalny termin składania deklaracji VAT.",
  },
  smallBusiness: {
    title: "Deklaracja VAT nie jest wymagana (zwolnienie podmiotowe)",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Firma nie jest czynnym podatnikiem VAT.",
      DE_USTVA: "Regularna deklaracja UStVA nie jest wymagana.",
      DE_EUR_SMALL_BUSINESS:
        "Zwolnienie z § 19 dotyczy sprzedaży. Podatek należny na podstawie § 13b rozlicz za właściwe okresy. Poniżej zestawienie EÜR.",
      AT_UVA: "Regularna deklaracja UVA nie jest wymagana.",
      AT_EA_SMALL_BUSINESS:
        "Firma korzysta ze zwolnienia dla małych firm (§ 6 ust. 1 Z 27 UStG). Poniżej znajduje się zestawienie przychodów i kosztów.",
      GENERIC_VAT:
        "Dla tego statusu podatkowego deklaracja VAT nie jest wymagana.",
    },
  },
  xmlSection: {
    SK_DPH: "Raport kontrolny (KV DPH)",
    DE_USTVA: "ELSTER UStVA XML",
    DE_EUR_SMALL_BUSINESS: "Eksport XML",
    AT_UVA: "FinanzOnline UVA XML (U30)",
    AT_EA_SMALL_BUSINESS: "Eksport XML",
    GENERIC_VAT: "Eksport XML",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Ten raport jest dostępny wyłącznie w formacie CSV.",
      portalUpload:
        "Pobierz plik, zaloguj się do Mein ELSTER, otwórz zaliczkową deklarację VAT (UStVA) i wybierz wczytanie danych formularza. Portal wypełni pola i je sprawdzi. Porównaj liczby i wyślij deklarację w portalu. Dopiero wtedy jest złożona.",
      draftOnly:
        "Możesz pobrać roboczy XML do przejrzenia. Plik nie został sprawdzony pod kątem zgodności z XSD.",
      unsupportedPeriod:
        "Brak obsługi schematu XML za ten okres. Wybierz formularz właściwy dla tego okresu.",
      validatorUnavailable:
        "Usługa sprawdzania XML jest niedostępna. Spróbuj ponownie później.",
      schemaUnavailable:
        "Lokalny schemat XML jest niedostępny. Spróbuj ponownie później.",
      invalid:
        "Plik XML nie przeszedł kontroli zgodności z XSD. Sprawdź dane firmy i transakcje.",
      valid:
        "Plik XML jest zgodny ze schematem XSD. Sprawdź kwoty przed wysłaniem pliku.",
    },
  },
  headline: {
    title: "W skrócie",
    outputVat: "VAT należny",
    outputVatHint: "Naliczony klientom, z odwrotnym obciążeniem",
    inputVat: "VAT naliczony",
    inputVatHint: "Do odliczenia z faktur kosztowych",
    netDue: "VAT do zapłaty",
    refund: "Zwrot VAT",
  },
  reconciliation: {
    openDocument: "Otwórz dokument",
    hide: "Ukryj",
    show: "Pokaż",
    uncheckedHint:
      "Zaksięgowano je bez danych podatkowych, na przykład przy imporcie. Ich kwoty są w deklaracji. Porównaj VAT z oryginałem dokumentu.",
    unchecked: "Nie udało się sprawdzić automatycznie: {{count}}",
    differences: "Nie zgadza się: {{count}}",
    allGood: "Wszystkie dokumenty zgadzają się z księgami.",
    title: "Kontrola przed złożeniem",
    summary: "Do obejrzenia: {{affected}} z {{checked}} dokumentów.",
    empty:
      "W tym okresie nie ma danych z zaksięgowanych faktur sprzedaży ani zakupu.",
    scope: "VAT z każdej faktury porównujemy z zapisem w księgach.",
    profileUnavailable: "Brakuje profilu VAT dla kraju tej firmy.",
    sourceDelta: "Różnice na dokumentach {{amount}}",
    inputDelta: "Różnice w VAT naliczonym {{amount}}",
    outputDelta: "Różnice w VAT należnym {{amount}}",
    reversal: "Storno",
    taxDate: "Data podatkowa {{date}}",
    line: "Pozycja {{number}}",
    openJournal: "Otwórz zapis w dzienniku",
    document: {
      invoice: "Faktura sprzedaży",
      creditNote: "Faktura korygująca",
      bill: "Faktura zakupu",
      expenseReport: "Raport wydatków",
      supplierCreditNote: "Korekta od dostawcy",
    },
    reason: {
      sourceAmount: "VAT w tej pozycji nie wynika z ilość × cena × stawka.",
      postedAmount: "W księgach jest inna kwota VAT niż na dokumencie.",
      unresolvedRate: "Czy ta stawka VAT jest właściwa dla kraju i daty?",
      missingHistory: "Z tym dokumentem nie zapisano danych podatkowych.",
      missingLines: "Ten dokument nie ma pozycji do sprawdzenia.",
      sourceTotals: "Pozycje nie sumują się do kwoty dokumentu.",
      missingPosting: "Tego dokumentu nie ma jeszcze w księgach.",
      postingLink:
        "Sprawdź powiązanie między dokumentem a zapisem w dzienniku.",
      postingPeriod: "Data księgowania wypada poza powiązanym okresem.",
      postingCurrency: "Zaksięgowany VAT ma inną walutę niż dowód źródłowy.",
      reversalLink: "Sprawdź powiązanie z pierwotnym zapisem w dzienniku.",
      reverseCharge:
        "Potwierdź podstawę, stawkę, datę lub prawo do odliczenia przy odwrotnym obciążeniu.",
      reversalAmount: "Storno VAT różni się od pierwotnych zapisów.",
    },
    amount: {
      source: "Obliczono {{expected}} · Wprowadzono {{actual}}",
      input: "Oczekiwany VAT naliczony {{expected}} · Zaksięgowano {{actual}}",
      output: "Oczekiwany VAT należny {{expected}} · Zaksięgowano {{actual}}",
      review: "Oczekiwano {{expected}} · Wprowadzono {{actual}}",
    },
  },
  xmlValidation: {
    title: "Zgłoszenie w XML",
    schema: "Schemat",
    worksheetOutOfPeriod:
      "Arkusz ma układ DPHv25, obowiązujący od lipca 2025 r. Sprawdź, jaki formularz obowiązuje za wybrany okres.",
  },
  lines: {
    title: "Pozycje deklaracji",
    line: "Pozycja",
    meaning: "Opis",
    rate: "Stawka",
    form: {
      deKz81: "Sprzedaż opodatkowana stawką 19%",
      deKz86: "Sprzedaż opodatkowana stawką 7%",
      deKz41: "Zwolnione dostawy towarów do firm z UE",
      deKz43: "Inna zwolniona sprzedaż z prawem do odliczenia (eksport)",
      deKz21: "Usługi dla firm z UE, nieopodatkowane w Niemczech",
      deKz45:
        "Pozostała sprzedaż opodatkowana za granicą (klienci spoza UE, OSS)",
      deKz48: "Sprzedaż zwolniona bez prawa do odliczenia",
      deKz46: "Usługi od dostawców z UE (VAT płacisz ty)",
      deKz84: "Inne zakupy, przy których VAT płacisz ty (odwrotne obciążenie)",
      deKz66: "VAT naliczony z faktur dostawców",
      deKz67: "VAT naliczony od zakupów z odwrotnym obciążeniem",
      deKz83: "VAT do zapłaty lub do zwrotu",
      deKz816: "VAT za rok przed odliczeniem zaliczek",
      deKz846: "Usługi od dostawców z UE (VAT płacisz ty)",
      deKz877: "Inne zakupy, przy których VAT płacisz ty (odwrotne obciążenie)",
      deZeile74: "Suma VAT z odwrotnego obciążenia przed zaliczkami",
      eurRevenue: "Suma przychodów firmy",
      eurExpenses: "Suma kosztów firmy",
      eurResult: "Zysk lub strata",
      atKz000: "Łączna wartość netto całej sprzedaży",
      atKz011: "Zwolniony eksport",
      atKz017: "Zwolnione dostawy towarów do firm z UE",
      atKz022: "Sprzedaż według stawki podstawowej 20%",
      atKz029: "Sprzedaż według stawki obniżonej 10%",
      atKz006: "Sprzedaż według stawki obniżonej 13%",
      atKz057: "VAT należny od zakupów z odwrotnym obciążeniem",
      atKz060: "Łączny VAT naliczony",
      atKz095: "VAT do zapłaty lub do zwrotu",
      outRate: "Sprzedaż opodatkowana stawką {{rate}}%",
      outZero: "Sprzedaż ze stawką 0%, eksport i sprzedaż zwolniona",
      reverseCharge:
        "Zakupy, przy których VAT płacisz ty (odwrotne obciążenie)",
      outTotal: "VAT należny razem",
      inputVat: "VAT naliczony do odliczenia",
      netPayable: "VAT do zapłaty",
      netRefundable: "VAT do zwrotu",
    },
    base: "Podstawa",
    amount: "Kwota",
    r01: "Podstawa opodatkowania 19 %",
    r02: "VAT należny 19 %",
    r01a: "Podstawa opodatkowania 5 %",
    r02a: "VAT należny 5 %",
    r03: "Podstawa opodatkowania 23 %",
    r04: "VAT należny 23 %",
    r09: "Odwrotne obciążenie, podstawa 19 % (podatek płacisz Ty)",
    r10: "Odwrotne obciążenie, VAT 19 %",
    r09a: "Odwrotne obciążenie, podstawa 5 %",
    r10a: "Odwrotne obciążenie, VAT 5 %",
    r09b: "Odwrotne obciążenie, podstawa 23 %",
    r10b: "Odwrotne obciążenie, VAT 23 %",
    r13: "Sprzedaż zwolniona",
    r14: "w tym wewnątrzwspólnotowe dostawy towarów (§ 43)",
    r15: "w tym eksport (§§ 46, 47)",
    r17: "VAT należny razem",
    r18: "VAT naliczony do odliczenia 19 %",
    r18a: "VAT naliczony do odliczenia 5 %",
    r19: "VAT naliczony do odliczenia 23 %",
    r20: "w tym faktury krajowe 19 %",
    r20a: "w tym faktury krajowe 5 %",
    r21: "w tym faktury krajowe 23 %",
    r24: "Korekty podstawy (faktury korygujące, § 25)",
    r25: "Korekty VAT (faktury korygujące, § 25)",
    r28: "Korekta odliczonego VAT (§ 53)",
    r32: "VAT do zapłaty",
    r33: "Nadwyżka VAT naliczonego (zwrot)",
  },
  sections: {
    title: "Raport kontrolny",
    section: "Sekcja",
    count: "Wiersze",
    A1: "A.1 Faktury wystawione dla podatników VAT",
    A2: "A.2 Faktury wystawione z krajowym odwrotnym obciążeniem",
    B1: "B.1 Faktury otrzymane, podatek płacisz Ty",
    B2: "B.2 Krajowe faktury otrzymane z odliczeniem",
    B31: "B.3.1 Otrzymane faktury uproszczone (suma)",
    C1: "C.1 Wystawione faktury korygujące",
    C2: "C.2 Otrzymane faktury korygujące",
    D1: "D.1 Obrót z kasy fiskalnej",
    D2: "D.2 Pozostałe dostawy (klienci bez numeru VAT)",
  },
  warnings: {
    direction: {
      sales: "Faktury sprzedaży",
      posSales: "Sprzedaż z kasy",
      creditNotes: "Faktury korygujące",
      purchases: "Faktury kosztowe",
      reverseCharge: "Odwrotne obciążenie",
      nonDeductible: "Bez prawa do odliczenia",
    },
    noRate: "bez stawki VAT",
    rowAmounts: "{{net}} netto, {{tax}} VAT",
    unclassifiedReverseCharge:
      "Sprawdź podstawę w EUR i kraj dostawcy dla {{count}} zapisów przed złożeniem deklaracji.",
    noVatId:
      "Firma nie ma ważnego numeru VAT. Uzupełnij go w ustawieniach firmy przed złożeniem.",
    taxNumberState:
      "Numer podatkowy nie pasuje do kraju związkowego firmy albo brakuje kraju związkowego. Sprawdź oba w danych firmy, wtedy utworzymy plik dla ELSTER.",
    noTaxId:
      "Firma nie ma wpisanego numeru podatkowego. Uzupełnij go w ustawieniach firmy przed eksportem.",
    customerVatIds:
      "{{count}} faktur dla klientów bez numeru VAT trafia do sekcji D.2.",
    unmappedRates:
      "{{count}} kwot ma stawkę VAT, dla której w tej deklaracji nie ma pozycji. Brakuje ich w liczbach poniżej.",
    b32Required:
      "VAT odliczony z faktur uproszczonych osiągnął 3000 EUR. Przed złożeniem wykaż je w B.3.2 osobno dla każdego dostawcy.",
    waitingCorrections:
      "Liczba faktur opłaconych z rabatem bez faktury korygującej: {{count}}. VAT wróci, gdy ona dotrze. Wpisz ją przy fakturze.",
    correctionsWithoutDocument:
      "Liczba korekt VAT bez faktury korygującej: {{count}}. Są w tej deklaracji, ale nie ma ich w wykazie kontrolnym.",
    exemptDocuments:
      "Dokumenty sprzedaży wystawione bez VAT według wcześniejszych zasad: {{count}}. Zaksięguj VAT od wcześniejszej sprzedaży w ustawieniach VAT firmy, inaczej tu go zabraknie.",
    taxWithoutDocument:
      "Zapisy z VAT, ale bez faktury w systemie: {{count}}. Ich podatku brakuje w kwocie powyżej. Dodaj fakturę albo ustal z księgową lub doradcą, jak je zgłosić.",
    missingRates:
      "Miesiące sprzedaży w walucie obcej bez kursu: {{count}}. Nie ma ich poniżej. Najpierw pobierz kursy EBC.",
  },
  actions: {
    downloadValidatedXml: "Pobierz sprawdzony XML",
    downloadPortalXml: "Pobierz plik dla ELSTER",
    copyPortalXml: "Skopiuj plik dla ELSTER",
    downloadDraftXml: "Pobierz roboczy XML",
    copyValidatedXml: "Skopiuj sprawdzony XML",
    copyDraftXml: "Skopiuj roboczy XML",
    downloadEur: "Pobierz EÜR w CSV",
    openFilings: "Otwórz rejestr zgłoszeń",
    openPortal: "Otwórz {{portal}}",
    downloadXml: "Pobierz XML",
    downloadCsv: "Pobierz CSV",
    openCompanySettings: "Otwórz ustawienia firmy",
    showXml: "Pokaż XML",
    hideXml: "Ukryj XML",
    copy: "Kopiuj",
    copied: "Skopiowano",
    copyError: "Nie udało się skopiować. Zaznacz tekst i skopiuj go ręcznie.",
    openLedgerVat: "Otwórz VAT w księdze",
    openJournal: "Otwórz dziennik",
  },
  back: "Wstecz",
  loading: "Przygotowywanie projektu deklaracji VAT…",
  pickCompany: "Wybierz firmę, aby przygotować projekt deklaracji VAT.",
  empty: "Brak dokumentów w tym okresie.",
  errors: {
    validation: {
      title: "Nieprawidłowe żądanie",
      description: "Wybierz firmę oraz prawidłowy miesiąc lub kwartał.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby przygotować deklaracje VAT.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie jesteś członkiem tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono firmy",
      description: "Firma nie istnieje lub jest nieaktywna.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Dane zmieniły się w trakcie przygotowania. Spróbuj ponownie.",
    },
    server: {
      title: "Deklaracja nie została przygotowana",
      description:
        "Nie udało się przygotować deklaracji VAT. Spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
  },
  success: {
    title: "Deklaracja VAT przygotowana",
    description: "Pozycje i pliki eksportu odpowiadają zapisanym dokumentom.",
  },
};
