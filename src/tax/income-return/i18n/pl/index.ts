import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zeznanie podatkowe",
  description:
    "Przygotuj arkusz na podstawie księgi lub ewidencji kasowej i udokumentuj brakujące pozycje zeznania.",
  worksheet: "Arkusz podatku dochodowego",
  xmlWithheld: "Dla tego arkusza nie ma pliku XML do złożenia.",
  instructions: "Urzędowa instrukcja",
  download: "Pobierz arkusz",
  copy: "Skopiuj arkusz",
  copied: "Arkusz skopiowany",
  copyError: "Nie udało się skopiować arkusza",
  trace: "Kwoty i źródła",
  remaining: "Do sprawdzenia przed złożeniem",
  template: "Wstaw szablon dokumentacji",
  personalHelp:
    "Arkusz osobisty może przygotować tylko aktywny właściciel firmy. Podawaj odnośniki do dokumentów bez identyfikatorów osobowych.",
  prepare: "Przygotuj arkusz",
  fields: {
    company: "Firma",
    year: "Rok podatkowy (kalendarzowy)",
    taxpayer: "Podatnik",
    kind: "Rodzaj zeznania",
    evidence: "Dokumentacja",
    evidenceHelp:
      "Opcjonalne dane w formacie JSON. Każda kwota wymaga osobnego odnośnika do dokumentu i pozycji. Pusta lista z odnośnikiem potwierdza zero. Przy kosztach ryczałtowych wpisz flat, status VAT none lub partYear oraz odnośniki do uprawnień i opłaconych składek.",
  },
  kind: {
    original: "Pierwsze zeznanie",
    corrective: "Korekta przed terminem",
    supplementary: "Zeznanie dodatkowe po terminie",
  },
  taxpayer: {
    corporation: "Osoba prawna",
    self: "Moje dochody z działalności",
  },
  errors: {
    forbidden: "Nie masz dostępu do tej firmy lub podatnika.",
    invalid: "Sprawdź zakres, lata i powtarzające się odnośniki.",
    evidence: "Sprawdź format dokumentacji, kwoty i wymagane odnośniki.",
    server: "Nie udało się przygotować arkusza podatkowego.",
  },
  sources: {
    ledger: "Zaksięgowana księga",
    register: "Ewidencja kasowa",
    document: "Odnośnik do dokumentu",
    calculation: "Obliczenie",
    law: "Przepis",
  },
  lines: {
    postedRevenue: "Zaksięgowane przychody",
    postedExpenses: "Zaksięgowane koszty",
    postedResult: "Zaksięgowany wynik",
    profitBeforeTax: "Wynik księgowy przed opodatkowaniem",
    adjustment: "Korekta podatkowa",
    taxBase: "Podstawa przed odliczeniem strat",
    currentLoss: "Strata podatkowa za bieżący rok",
    priorLoss: "Strata z lat ubiegłych do odliczenia",
    afterLoss: "Podstawa po odliczeniu strat",
    taxableRevenue: "Przychody podlegające opodatkowaniu do ustalenia stawki",
    corporateRate: "Stawka podatku dla osoby prawnej",
    computedTax: "Podatek przed ulgami i odliczeniami",
    minimumTax: "Właściwy próg podatku minimalnego",
    taxAdvances: "Udokumentowane zaliczki na podatek",
    settlementBeforeOtherCredits:
      "Saldo przed innymi odliczeniami i podatkami szczególnymi",
    cashIncome: "Przychody podatkowe w ewidencji kasowej",
    cashExpenses: "Koszty uzyskania przychodu w ewidencji",
    unclassifiedIncome: "Pozostałe wpływy do sklasyfikowania",
    flatExpense: "Koszty ryczałtowe",
    paidInsurance: "Opłacone obowiązkowe składki",
    businessBase: "Podstawa z działalności przed zastosowaniem kwot wolnych",
    businessLoss: "Strata podatkowa z działalności",
    businessRate: "Skala podatku dla działalności",
    businessBracketCeiling:
      "Górna granica podstawy dla stawki 19% od działalności",
  },
  blockers: {
    ledgerPeriods:
      "Sprawdź datę każdego zapisu, przypisany okres księgowy i firmę.",
    ledgerBalance:
      "Uzgodnij strony Wn i Ma każdego zaksięgowanego zapisu w walucie funkcjonalnej.",
    ledgerTaxAccounts:
      "Sprawdź przypisanie kont podatku dochodowego i przekazania zysków lub strat wspólnikom.",
    corporatePeriod:
      "Udokumentuj dokładne daty okresu podatkowego. Obliczenie obejmuje okres od 1 stycznia do 31 grudnia.",
    cashVatConflict:
      "Uzgodnij deklarowany status VAT z wpisami firmy za cały rok.",
    unsupportedCountry:
      "Profil kraju udostępnia dane źródłowe. Ustal właściwy formularz i stawki lokalne.",
    unsupportedYear:
      "Użyj formularza i zasad dla wybranego roku. Słowackie obliczenia obejmują rok 2025.",
    nonCalendar:
      "Zleć księgowemu sprawdzenie zeznania za rok obrotowy inny niż kalendarzowy.",
    corporateScope:
      "Udokumentuj słowacką rezydencję zwykłej osoby prawnej i prowadzenie pełnych ksiąg.",
    openBooks:
      "Wyjaśnij zapisy robocze i zamknij wszystkie okresy księgowe roku.",
    ledgerReview:
      "Wskaż przegląd zamkniętej księgi i potwierdź konta podatku dochodowego.",
    mixedCurrency: "Uzgodnij waluty i kwoty w walucie funkcjonalnej.",
    noLedger:
      "Zaksięguj i uzgodnij konta przychodów i kosztów dla wybranego roku.",
    reconciliation:
      "Udokumentuj korekty podstawy. Sprawdź szczególne systemy, ulgi, pozycje zagraniczne i odliczenia.",
    revenueReview:
      "Uzgodnij przychód podatkowy w pozycji 560 oddzielnie od księgowego.",
    lossReview: "Wskaż złożone zeznania i potwierdź pozostałe straty lub zero.",
    lossEligibility:
      "Skonsultuj z księgowym straty przeterminowane, szczególne lub za niepełny rok.",
    minimumTaxReview:
      "Udokumentuj pełną albo połowę podatku minimalnego lub zwolnienie.",
    advancesReview:
      "Sprawdź zaliczki z dowodami wpłaty i potwierdź zwroty lub saldo zerowe.",
    corporateFiling:
      "Zleć księgowemu sprawdzenie tożsamości podatnika, wszystkich części i wymaganych załączników w portalu urzędowym.",
    cashReview:
      "Udokumentuj podatnika, kompletność działalności i metodę rozliczenia kosztów.",
    noCashMethod: "Sprawdź roczną metodę i ewidencję kasową tej firmy.",
    cashMethodMismatch: "Przed obliczeniem uzgodnij metodę ewidencji i kraj.",
    cashInsuranceOverlap:
      "Składki rozlicz z jednego źródła, ewidencji albo odrębnych dowodów wpłaty.",
    personalEmployment:
      "Zbierz zaświadczenia o dochodach i zaliczkach z pracy według § 5.",
    personalRentalRoyalties:
      "Sprawdź dochody z najmu i praw autorskich według § 6 ust. 3 i 4.",
    personalCapital: "Sprawdź dochody kapitałowe według § 7.",
    personalOther:
      "Sprawdź pozostałe dochody podlegające opodatkowaniu według § 8.",
    personalForeignSpecial:
      "Sprawdź dochody zagraniczne, dywidendy i szczególne podstawy opodatkowania.",
    personalAllowances:
      "Sprawdź kwoty wolne, ulgi, odliczenia i zaliczenia podatku zapłaconego za granicą.",
    personalFiling:
      "Uzupełnij dane podatnika, wszystkie części osobiste i wymagane załączniki w portalu urzędowym.",
    previousReturn:
      "Wskaż ostatnie zeznanie tego samego podatnika za ten sam rok.",
    correctiveFiling:
      "Potwierdź termin i porównaj korektę z ostatnim złożonym zeznaniem.",
    supplementaryFiling:
      "Zapisz datę stwierdzenia nieprawidłowości i uzgodnij zmiany z ostatnim wymiarem podatku.",
  },
};
