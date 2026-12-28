import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Wewnątrzgrupowe",
  },
  fields: {
    companyId: "Firma",
    partnerCompanyId: "Firma partnerska",
    partnerCompanyIdHint: "Inna firma tego samego właściciela.",
    receivableAccountId: "Należność od partnera",
    receivableAccountIdHint:
      "Konto aktywów na to, co partner jest winien tej firmie.",
    payableAccountId: "Zobowiązanie wobec partnera",
    payableAccountIdHint:
      "Konto pasywów na to, co ta firma jest winna partnerowi. Może to być to samo konto rozrachunkowe.",
    currency: "Waluta",
    date: "Data",
    datePlaceholder: "RRRR-MM-DD",
    amount: "Kwota",
    description: "Opis",
    offsetAccountId: "Konto przeciwstawne (ta firma)",
    partnerOffsetAccountId: "Konto przeciwstawne (partner)",
    transactionId: "Księgowanie wewnątrzgrupowe",
    from: "Od",
    asOf: "Na dzień",
  },
  links: {
    title: "Partnerzy w grupie",
    titleShort: "Partnerzy w grupie",
    description:
      "Przypisz każdej innej firmie tego samego właściciela konto należności i konto zobowiązań. Księgowanie między dwiema firmami wymaga przypisania po obu stronach.",
    success: "Partnerzy wczytani",
    partners: "Firmy partnerskie",
    show: "Pokaż partnerów",
    empty: "Brak innych firm tego właściciela",
    emptyHint:
      "Rozliczenia wewnątrzgrupowe wymagają co najmniej dwóch firm tego samego właściciela, w których jesteś członkiem.",
    state: "Stan",
    notMapped: "Nieprzypisane",
    ready: "Gotowe",
    partnerMissing: "Brak strony partnera",
    edit: "Przypisz konta",
  },
  linkSave: {
    title: "Przypisz partnera w grupie",
    titleShort: "Przypisanie partnera",
    description:
      "Wybierz konta w planie kont tej firmy, na których jest saldo z firmą partnerską.",
    success: "Przypisanie zapisane",
    submit: "Zapisz przypisanie",
  },
  post: {
    title: "Księgowanie wewnątrzgrupowe",
    titleShort: "Nowe księgowanie w grupie",
    description:
      "Księguje obie firmy naraz: ta firma dostaje należność, partner zobowiązanie. Albo zaksięgują się oba zapisy, albo żaden.",
    success: "Obie firmy zaksięgowane",
    submit: "Zaksięguj obie firmy",
    companyHint: "Firma, która obciąża lub pożycza.",
    partnerHint: "Firma, która jest winna kwotę.",
    amountHint: "Kwota dodatnia w walucie księgowania.",
    currencyHint: "Puste oznacza walutę tej firmy.",
    descriptionHint: "Widoczny w obu zapisach.",
    offsetHint: "Konto przychodu, banku lub inne w tej firmie.",
    partnerOffsetHint: "Konto kosztów, banku lub inne w firmie partnerskiej.",
    companyEntry: "Zapis w tej firmie",
    partnerEntry: "Zapis w firmie partnerskiej",
    entryDescription: "W grupie {{partner}}: {{text}}",
    sectionCompanies: "Firmy",
    sectionAmount: "Kwota",
    sectionAccounts: "Konta przeciwstawne",
  },
  list: {
    title: "Księgowania wewnątrzgrupowe",
    titleShort: "Księgowania w grupie",
    description:
      "Wszystkie lustrzane księgowania tej firmy z partnerami, od najnowszych.",
    success: "Księgowania wczytane",
    transactions: "Księgowania",
    show: "Pokaż księgowania",
    empty: "Brak księgowań w grupie",
    emptyHint: "Dodaj je przez „Nowe księgowanie w grupie”.",
    direction: {
      receivable: "Należność",
      payable: "Zobowiązanie",
    },
    directionLabel: "Strona",
    entry: "Zapis",
    reversed: "Stornowane",
    otherCompany: "Inna firma",
  },
  reverse: {
    title: "Storno księgowania w grupie",
    titleShort: "Storno",
    description: "Stornuje oba zapisy lustrzanego księgowania w jednym kroku.",
    success: "Oba zapisy stornowane",
    submit: "Stornuj oba zapisy",
    dateHint:
      "Puste oznacza dziś. Musi przypadać na otwarty okres w obu firmach.",
    entryDescription: "Storno: {{text}}",
    which: "Księgowanie",
    choose: "Wybierz księgowanie",
    noneTitle: "Nie ma czego stornować",
    noneBody: "Ta firma nie ma otwartych księgowań z inną Twoją firmą.",
  },
  elimination: {
    title: "Eliminacja rozrachunków w grupie",
    titleShort: "Eliminacja",
    description:
      "Do konsolidacji: sprawdza, czy każda para firm widzi to samo saldo, i pokazuje zapisy usuwające salda, przychody i koszty wewnątrz grupy.",
    success: "Eliminacja gotowa",
    show: "Pokaż eliminację",
    companyHint:
      "Dowolna firma grupy. Uwzględnione są wszystkie firmy tego właściciela, do których masz dostęp.",
    fromHint:
      "Początek okresu dla przychodów i kosztów. Puste oznacza 1 stycznia.",
    asOfHint: "Dzień sald. Puste oznacza dziś.",
    companies: "Firmy",
    hiddenCompanies: "Firmy bez dostępu",
    pairs: "Salda par firm",
    balanceLines: "Eliminacja sald",
    resultLines: "Eliminacja przychodów i kosztów",
    openDifferences: "Otwarte różnice",
    noLines: "Nic do eliminacji",
    noLinesHint: "Brak kwot wewnątrzgrupowych w tym okresie.",
    debit: "Wn",
    credit: "Ma",
    account: "Konto",
    differences: "{{count}} par firm się nie zgadza",
    allMatched: "Wszystkie pary firm się zgadzają",
    scope: "Firm: {{count}}, od {{from}} do {{asOf}}",
    hidden:
      "Pominięte firmy tego właściciela, w których nie jesteś członkiem: {{count}}",
    noPairs: "Brak przypisanych par firm",
    noPairsHint: "Najpierw przypisz partnerów w grupie.",
    pair: "Firmy",
    companyView: "Pierwsza firma",
    partnerView: "Druga firma",
    difference: "Różnica",
    status: {
      matched: "Zgodne",
      mismatch: "Różnica",
      linkMissing: "Jedna strona nieprzypisana",
      currency: "Różne waluty",
    },
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól albo są niepoprawne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby korzystać z rozliczeń w grupie.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Nie jesteś członkiem tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Takie księgowanie nie istnieje.",
    },
    server: {
      title: "Rozliczenie nie powiodło się",
      description: "Nie udało się wykonać żądania. Spróbuj ponownie.",
    },
    unknown: {
      title: "Coś poszło nie tak",
      description: "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Zmienione w międzyczasie",
      description: "Ktoś inny to zmienił. Odśwież i spróbuj ponownie.",
    },
    partnerNotInGroup:
      "Partner musi być inną firmą tego samego właściciela, w której jesteś członkiem.",
    accountNotInCompany:
      "Oba konta muszą być aktywnymi kontami księgowymi tej firmy.",
    receivableNotAsset: "Konto należności musi być kontem aktywów.",
    payableNotBalance: "Konto zobowiązań musi być kontem pasywów lub aktywów.",
    bookBoth:
      "Potrzebujesz uprawnień właściciela, administratora lub księgowego w obu firmach.",
    linkMissing: "Najpierw przypisz konta w grupie w firmie {{company}}.",
    offsetNotInCompany:
      "Konto przeciwstawne musi być aktywnym kontem księgowym firmy {{company}}.",
    noOpenPeriod: "{{company}} nie ma otwartego okresu na {{date}}.",
    noOpenPeriodPlain: "W jednej z firm brak otwartego okresu na {{date}}.",
    postFailed:
      "Nie udało się zaksięgować zapisów. Sprawdź konta i kurs waluty.",
    alreadyReversed: "To księgowanie jest już stornowane.",
    fromAfterAsOf: "Początek nie może być późniejszy niż dzień sald.",
  },
};
