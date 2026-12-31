import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "Należności razem",
    cashDesks: "Gotówka w każdej kasie",
  },
  tags: {
    accounting: "Księgowość",
  },
  get: {
    title: "Liczby z księgowości",
    titleShort: "Liczby",
    description:
      "Stan kasy i banku, zysk i stan ksiąg jako liczby do pulpitów.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, dla której ładowany jest przegląd",
      },
      range: "Okres",
      figures: "Tylko te liczby",
    },
    figures: {
      ratioHistory: {
        ratios: "Wskaźniki finansowe w czasie",
        amounts: "Kwoty, z których liczymy wskaźniki finansowe",
        periodKind: "Porównaj według",
        periods: "Okresy",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Waluta",
        dimension: "MPK lub projekt",
        revenue: "Przychody z ostatnich miesięcy",
        expenses: "Koszty z ostatnich miesięcy",
        result: "Zysk z ostatnich miesięcy",
        summary: "Dokąd zmierzają przychody, koszty i zysk",
        monthly: "Przychody, koszty i zysk według miesięcy",
        movers: "Największe zmiany: ostatnie 3 miesiące wobec 3 wcześniejszych",
      },
      cashBalance: {
        label: "Kasa i rachunki bankowe",
        description: "Zaksięgowany stan wszystkich kas i rachunków na dziś",
        lastPosted: "Ostatni zaksięgowany zapis kasowy/bankowy: {{timestamp}}",
      },
      profit: {
        label: "Zysk",
        description: "Przychody minus koszty z zaksięgowanych zapisów, do dziś",
      },
      income: {
        label: "Przychody",
        description: "Zaksięgowane przychody do dziś",
      },
      costs: {
        label: "Koszty",
        description: "Zaksięgowane koszty do dziś",
      },
      topCosts: {
        label: "Na co poszły pieniądze?",
        description: "Największe koszty miesiąca, od najdroższych",
        name: "Rodzaj kosztu",
      },
      resultByMonth: {
        label: "Przychody i koszty według miesięcy",
        description: "Zaksięgowane przychody, koszty i zysk w każdym miesiącu",
      },
      receivablesByAge: {
        customer: "Należności według klientów",
        label: "Nieopłacone faktury według wieku",
        description: "Ile są winni klienci, według dni po terminie",
        age: "Po terminie",
        amount: "Kwota",
      },
      payablesByAge: {
        approved: "Rachunki zatwierdzone i niezapłacone",
        received: "Rachunki czekające na zatwierdzenie",
        disputed: "Rachunki sporne",
        label: "Niezapłacone rachunki według wieku",
        description: "Zatwierdzone faktury dostawców, według dni po terminie",
      },
      cashIn30Days: {
        label: "Gotówka za 30 dni",
        description: "Kasa i bank dziś oraz oczekiwane wpływy i wydatki",
      },
      forecastDetails: {
        startingCash: "Początkowy stan środków",
        horizons: "Prognoza gotówki według horyzontu",
        buckets: "Przepływy pieniężne według przedziału",
        warnings: "Ostrzeżenia prognozy gotówki",
      },
      cashForecast: {
        label: "Oczekiwana gotówka",
        description: "Kasa i bank dziś oraz za 30, 60 i 90 dni",
        date: "Data",
        cash: "Gotówka",
      },
      planAndActual: {
        label: "Plan i wykonanie",
        description: "Przychody, koszty i zysk aktywnego budżetu",
      },
      budgetVariance: {
        budget: "Budżet",
        accounts: "Plan i wykonanie według kont",
        months: "Plan i wykonanie według miesięcy",
        alerts: "Konta odbiegające od planu",
      },
      cashFlow: {
        label: "Przepływy pieniężne",
        description: "Pieniądze z działalności, inwestycji i finansowania",
        operating: "Bieżąca działalność",
        investing: "Inwestycje",
        financing: "Finansowanie",
        other: "Nieprzypisane",
        change: "Zmiana stanu gotówki",
      },
      auditFindings: {
        label: "Do wyjaśnienia",
        description: "Wpisy i płatności, których nikt jeszcze nie sprawdził",
      },
      expensesToApprove: {
        label: "Wydatki do zatwierdzenia",
        description: "Raporty wydatków, które czekają na twoją decyzję",
        link: "Raporty wydatków",
      },
      expensesToReimburse: {
        label: "Wydatki do zwrotu",
        description:
          "Zaksięgowane raporty, za które pracownik nie dostał jeszcze pieniędzy",
      },
      debtLeft: {
        label: "Pozostały dług",
        description: "Ile zostało do spłaty kredytów i leasingu, bez odsetek",
      },
      nextInstalments: {
        label: "Najbliższe raty",
        description: "Następna rata każdego kredytu i leasingu",
        loan: "Kredyt",
        due: "Termin",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Cykl konwersji gotówki (CCC)",
        financialLiquidity: "Płynność i kapitał obrotowy",
        financialProfitability: "Rentowność i marże",
        financialDebt: "Zadłużenie i pokrycie",
        financialEfficiency: "Sprawność i cykl konwersji gotówki",
        financialDupont: "3-czynnikowy model DuPont ROE",
        financialVerticalPnl: "Analiza pionowa — RZiS (% przychodów)",
        financialVerticalBalance:
          "Analiza pionowa — Bilans (% sumy bilansowej)",
        financialRisk: "Robocze modele kondycji i ryzyka",
      },
      quickRatio: {
        label: "Wskaźnik szybkiej płynności",
        description:
          "Gotówka i należności wobec zobowiązań krótkoterminowych. Poniżej 1 jest ciasno",
      },
      grossMargin: {
        label: "Marża brutto",
        description: "Część sprzedaży po odjęciu kosztu towarów",
      },
      netMargin: {
        label: "Marża netto",
        description: "Część sprzedaży, która zostaje jako zysk",
      },
      equityRatio: {
        label: "Udział kapitału własnego",
        description: "Część majątku należąca do samej firmy",
      },
      books: {
        label: "Stan ksiąg",
        description:
          "Otwarty dziś okres i zapisy, które czekają na zaksięgowanie",
        currentPeriod: "Bieżący okres",
        noPeriod: "Brak otwartego okresu",
        noPeriodHint: "Otwórz okres księgowy przed księgowaniem zapisów.",
        reviewPeriods: "Sprawdź i zamknij",
        drafts: "Szkice zapisów",
      },
      openBankLines: {
        label: "Otwarte operacje bankowe",
        description:
          "Operacje, do których nie przypisano jeszcze zapisu w księgach",
      },
      cashDesks: {
        label: "Gotówka w kasie",
        description: "Ile według księgi kasowej jest teraz w każdej kasie",
        desk: "Kasa",
      },
      ledgerForecast: {
        historyMonths: "Miesiące historii",
        horizonMonths: "Miesiące naprzód",
        currency: "Waluta",
        dimension: "MPK lub projekt",
        revenue: "Prognozowane przychody",
        expenses: "Prognozowane koszty",
        result: "Prognozowany zysk",
        months: "Prognoza według miesięcy",
        history: "Miesiące, na których opiera się prognoza zysku",
        notes: "Uwagi do prognozy zysku",
      },
      resultForecast: {
        label: "Przewidywany zysk według miesięcy",
        description:
          "Przychody, koszty i zysk w kolejnych sześciu miesiącach, liczone z zaksięgowanych miesięcy",
      },
      breakEven: {
        status: "Próg rentowności: stan",
        summary: "Próg rentowności i marża brutto",
        accounts: "Koszty stałe i zmienne według kont",
        unitsSold: "Sprzedane sztuki",
        label: "Sprzedaż do progu rentowności",
        description: "Tyle trzeba sprzedać w okresie, zanim pojawi się zysk",
      },
      safetyMargin: {
        label: "Margines bezpieczeństwa",
        description: "O ile może spaść sprzedaż, zanim pojawi się strata",
      },
      resultByDimension: {
        label: "Zysk według centrów kosztów",
        description: "Przychody i koszty centrów kosztów, działów i projektów",
        name: "Centrum kosztów",
      },
      openingCash: { label: "Środki pieniężne na początek okresu" },
      closingCash: { label: "Środki pieniężne na koniec okresu" },
      equityIncome: { label: "Wynik netto okresu" },
      capitalMovements: { label: "Zmiany kapitału podstawowego (netto)" },
      dividends: { label: "Dywidendy i wypłaty" },
      equity: {
        label: "Kapitał własny",
        description:
          "Co należy do właścicieli na koniec okresu, w porównaniu z początkiem",
      },
      currentRatio: {
        label: "Płynność bieżąca",
        description:
          "Majątek obrotowy z zapasami w stosunku do krótkoterminowych zobowiązań",
      },
      debtToEquity: {
        label: "Dług do kapitału",
        description:
          "Ile firma jest winna na każdą jednostkę własnego kapitału",
      },
      daysToCollect: {
        label: "Dni do zapłaty przez klientów",
        description: "Średni czas od faktury do wpływu pieniędzy",
      },
      returnOnEquity: {
        label: "Zwrot z kapitału własnego",
        description: "Zysk w stosunku do kapitału właścicieli",
      },
      marginsByMonth: {
        label: "Marże według miesięcy",
        description:
          "Marża brutto, marża netto i udział kapitału własnego z ostatnich dwunastu miesięcy",
        month: "Miesiąc",
      },
      postingProblems: {
        label: "Problemy z księgowaniem",
        description:
          "Dokumenty bez księgowania i księgowania niezgodne z dokumentem",
        missingLines: "Brak pozycji zapisu",
        invalidLegs: "Błędne pozycje zapisu",
        invoiceLink: "Powiązania faktur sprzedaży",
        billLink: "Powiązania faktur zakupu",
      },
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane logowanie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź dane wejściowe",
      },
      forbidden: {
        title: "Odmowa dostępu",
        description: "Brak dostępu do tej firmy",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie można załadować przeglądu",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt danych",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie istnieje",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Sukces",
      description: "Dane pulpitu załadowane",
    },
  },
};
