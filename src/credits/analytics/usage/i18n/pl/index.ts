import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Wartość i marża",
    description:
      "Ile są warte zużyte kredyty, ile kosztują i kto za nie zapłacił.",
  },
  get: {
    title: "Zużycie i koszty",
    titleShort: "Zużycie i koszty",
    description:
      "Kto korzysta z AI, z jakiego modelu i ile to kosztuje, dzień po dniu.",
    tags: {
      usage: "zużycie kredytów",
      margin: "marża",
    },
    fields: {
      actor: {
        label: "Wydający",
        description: "Konta, goście (bez konta) albo oba",
      },
      creditKind: {
        label: "Kredyty",
        description: "Darmowy limit miesięczny, kredyty z pakietów albo oba",
      },
      model: {
        label: "Model",
        description: "Tylko wydatki na ten identyfikator modelu",
      },
      feature: {
        label: "Funkcja",
        description: "Tylko wydatki na tę funkcję (czat, Generate Image, ...)",
      },
      provider: {
        label: "Dostawca",
        description:
          "Tylko zużycie, za które ten dostawca wystawia nam rachunek. Podaj jego klucz, np. openrouter",
      },
      person: {
        label: "Osoba",
        description: "Tylko zużycie tej osoby",
      },
      peopleBy: {
        label: "Sortuj osoby według",
        description: "Kolumna, która porządkuje listę osób.",
      },
      peopleDescending: {
        label: "Od największej",
        description: "Wyłączone: najpierw najmniejsza wartość.",
      },
      includeInternal: {
        label: "Uwzględnij konta adminów",
        description: "Wliczaj też to, z czego korzystają administratorzy",
      },
    },
    response: {
      personLimits: "Limity osoby",
      window: "Okres",
      appliedFilters: "Zastosowane filtry",
      kpis: "Kluczowe wskaźniki",
      spendByActor: "Wydatki według wydających",
      spendByKind: "Wydatki według rodzaju kredytów",
      costVsSpend: "Wartość wydatków vs koszt dostawcy",
      byModel: "Według modelu",
      byFeature: "Według funkcji",
      byProvider: "Dostawcy",
      featureLabels: "Nazwy funkcji",
      topSpenders: "Najwięcej wydający",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe filtry",
        description: "Sprawdź okres i filtry, potem spróbuj ponownie.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się jako admin, żeby zobaczyć zużycie kredytów.",
      },
      forbidden: {
        title: "Tylko dla adminów",
        description: "Zużycie kredytów widzą tylko admini.",
      },
      notFound: {
        title: "Nic nie znaleziono",
        description: "Brak danych o zużyciu dla tego zapytania.",
      },
      server: {
        title: "Raport nieudany",
        description:
          "Nie udało się zbudować raportu zużycia. Spróbuj ponownie.",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Coś poszło nie tak podczas ładowania raportu.",
      },
      network: {
        title: "Błąd połączenia",
        description: "Nie można połączyć się z serwerem.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zastosuj albo odrzuć zmiany filtrów.",
      },
      conflict: {
        title: "Konflikt danych",
        description: "Dane zmieniły się podczas ładowania. Odśwież raport.",
      },
    },
    success: {
      title: "Raport gotowy",
      description: "Zużycie kredytów wczytane",
    },
  },
  widget: {
    counted: "Liczymy: {{groups}}",
    group: {
      admins: "Administratorzy",
      noAdmins: "bez administratorów",
    },
    extra: {
      creditsPurchased: "Kupione kredyty",
      creditsUnused: "Niewykorzystane opłacone kredyty",
      nothingRecorded: "Nic nie zapisano",
      paidShareHint2:
        "Kupione pakiety i subskrypcje, w zużyciu ze znanym źródłem; {{missing}} bez źródła",
      costedPct: "Ze znanym kosztem %",
      paidShare: "Udział płatny",
      paidShareHint:
        "Zużycie z kupionych pakietów i subskrypcji; łączna wartość {{value}}",
      freeCostHint3:
        "Koszt dostawcy za {{credits}} darmowych kredytów; koszt znany dla {{coverage}} zużycia",
      fundGrants: "Przyznane",
      boughtPct: "Kupione %",
      subPct: "Sub. %",
      grantsPct: "Przyzn. %",
      unknownPct: "Brak źródła %",
      fundingChart: "Zużycie wg źródła",
      fundingNote:
        "Z jakiej puli opłacono każde obciążenie: darmowy limit, bonus za konto / newsletter, kupione pakiety, subskrypcja, kredyty polecające lub przyznane przez admina. Zapisywane przy obciążeniu; brak źródła tylko przy starszych obciążeniach.",
      fundAllowance: "Darmowa pula",
      fundPurchased: "Kupione",
      fundSubscription: "Subskrypcja",
      fundBonus: "Bonusy",
      fundEarned: "Prowizje z poleceń",
      fundUnknown: "Brak źródła",
      fundFreeBonus: "Bonus za konto / newsletter",
      fundFreeUnknown: "Darmowe, poziom nieznany",
      fundAdminGrant: "Przyznane przez admina",
      change: "vs poprz.",
      paidPct: "Płatne %",
      freeCostHint2:
        "Koszt dostawcy za darmowe zużycie; koszt znany dla {{coverage}} zużycia",
      notLoaded: "Raport nie wczytany. Odśwież, aby spróbować ponownie.",
      freeCost: "Koszt darmowego zużycia",
      freeCostHint:
        "Koszt dostawcy za zużycie darmowej puli, tam gdzie zapisany",
      markup: "Zysk brutto (znany koszt)",
      markupPct: "Marża na kredytach",
      markupPctHint:
        "Zostaje po koszcie dostawcy, w wartości katalogowej ({{creditValue}}/kredyt), nie gotówka",
      kindNote2:
        "Kredyty z pakietów łączą zakupy, subskrypcje i przyznania admina; zużycie nie zapisuje, które z nich.",
      costedSpend: "Zużycie ze znanym kosztem",
      costChart: "Zużycie ze znanym kosztem a koszt dostawcy",
      marginHint2: "Z {{value}} zużycia ze znanym kosztem",
      marginHint:
        "{{value}} wartości zużycia ma dane o kosztach; marża to ta kwota minus koszt dostawcy",
      guestPct: "Goście %",
      freePct: "Darmowe %",
      noCost: "brak danych o kosztach",
      notEnoughCost: "za mało danych o kosztach",
      newSpend: "nowe",
      before: "było {{value}}",
    },
    kpi: {
      planValueUsd: "Użyte w ramach subskrypcji",
      answers: "Odpowiedzi",
      creditsSpent: "Wydane kredyty",
      spendUsd: "Wartość wydatków",
      guestShare: "Udział gości",
      freeShare: "Udział darmowych",
      upstreamCostUsd: "Koszt AI",
      marginUsd: "Marża brutto",
      marginPct: "Marża",
      activeSpenders: "Osoby, które użyły kredytów",
    },
    hint: {
      peopleAll: "Konta, administratorzy i goście, którzy korzystali z AI",
      planValueUsd:
        "Cena katalogowa tego, co poszło przez własne subskrypcje. Nie wchodzi w koszt AI: subskrypcja nie kosztuje nic za zapytanie.",
      costMadeOf:
        "{{reported}} według dostawców, {{calculated}} wyliczone z ich cenników",
      costWithoutPlan:
        "{{value}} w cenach katalogowych poszło przez subskrypcje i nie jest tu wliczone",
      answers: "Odpowiedzi na czacie",
      spendUsd: "Wartość katalogowa {{creditValue}} za kredyt, nie wpływy",
      guestShare: "Wydane przez odwiedzających bez konta",
      freeShare: "Opłacone z darmowego limitu miesięcznego",
      upstreamCostUsd: "Znany dla {{coverage}} zużycia",
      marginUsd: "Wartość minus koszt dostawcy, tylko wiersze z kosztem",
      marginPct: "Z wartości wydatków z danymi o koszcie",
    },
    chart: {
      creditsByDay: "Kredyty dziennie",
      costByDay: "Koszt dzienny",
      actor: "Zużyte kredyty: konta, goście i usunięte konta",
      kind: "Wydatki: darmowy limit vs kredyty z pakietów",
      kindNote:
        "Kredyty z pakietów to zakupy, subskrypcje i przydziały admina.",
      cost: "Wartość wydatków vs koszt dostawcy",
      costNote: "Koszt dostawcy jest tylko tam, gdzie zapisało go obciążenie.",
    },
    series: {
      users: "Konta",
      guests: "Goście",
      free: "Darmowy limit",
      pack: "Kredyty z pakietów",
      spendUsd: "Wartość wydatków",
      upstreamCostUsd: "Koszt AI",
    },
    breakdown: {
      deletedHint: "Koszt obejmuje usunięte konta, liczba osób nie",
      deletedPeopleHint:
        "Otwórz wiersz, żeby zobaczyć, kto to. Usunięte konta mają jeden wspólny wiersz: użycie zostaje, osoby już nie ma.",
      model: "Model",
      feature: "Funkcja",
      provider: "Dostawca",
      spender: "Osoba",
      byModel: "Kredyty według modeli",
      byFeature: "Kredyty według funkcji",
      byProvider: "Kredyty według dostawców",
      topSpenders: "Kto użył najwięcej kredytów",
      topSpendersHint: "Otwórz wiersz, żeby zobaczyć konto lub gościa.",
      drillHint: "Otwórz wiersz, żeby zawęzić raport.",
    },
    column: {
      planValueUsd: "W subskrypcji",
      answers: "Odpowiedzi",
      topModel: "Najczęściej",
      last: "Ostatnio",
      credits: "Kredyty",
      usd: "Wartość",
      costUsd: "Koszt",
      marginPct: "Marża",
      spenders: "Osoby",
      guestShare: "Goście",
      freeShare: "Darmowe",
      transactions: "Obciążenia",
    },
    label: {
      noModel: "Narzędzia bez modelu",
      noFeature: "Nie zapisano",
      noProvider: "Nie zapisano",
      chat: "Czat",
      guest: "Gość {{id}}",
    },
    filter: {
      actor: "Wydający",
      creditKind: "Kredyty",
      model: "Model",
      feature: "Funkcja",
      provider: "Dostawca",
      notCounted: "nie wliczono",
    },
    empty: "Brak wydatków kredytów w tym okresie.",
    findPerson: "Znajdź osobę",
    moreFilters: "Więcej filtrów",
    fewerFilters: "Mniej filtrów",
    includeInternal: "Uwzględnij adminów",
  },
  enums: {
    actor: {
      all: "Wszyscy",
      users: "Konta",
      guests: "Goście",
      deleted: "Usunięte konta",
    },
    creditKind: {
      all: "Wszystkie kredyty",
      free: "Darmowe",
      pack: "Wszystkie pakiety",
      purchased: "Kupione",
      subscription: "Subskrypcja",
      grants: "Przyznane",
    },
  },
};
