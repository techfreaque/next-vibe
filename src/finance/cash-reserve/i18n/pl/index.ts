import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Gotówka dzień po dniu",
    reserveStatus: "Stan rezerwy gotówkowej",
  },
  enums: {
    state: {
      ok: "Rezerwa wystarcza",
      tight: "Rezerwa pęknie w okresie prognozy",
      short: "Dziś poniżej rezerwy",
    },
  },
  tags: {
    cash: "gotówka",
    reserve: "rezerwa gotówkowa",
  },
  reserve: {
    title: "Minimalna rezerwa gotówkowa",
    titleShort: "Rezerwa gotówkowa",
    description:
      "Ile pieniędzy musi zostać na koncie i czy zaplanowane płatności zostawiają wystarczająco dużo. Na podstawie sald bankowych, średnich kosztów stałych i planu płatności.",
    success: "Rezerwa gotówkowa wyliczona",
    show: "Oblicz",
    editPolicy: "Zmień zasady",
    openPlan: "Otwórz plan płatności",
    ok: "Do {{date}} możesz wydać {{free}} bez ruszania rezerwy.",
    tight:
      "{{date}} saldo spadnie poniżej rezerwy. Najniższy stan: {{lowest}}. Przesuń lub wstrzymaj faktury w planie płatności.",
    short:
      "Na koncie jest {{cash}}, a rezerwa wymaga {{required}}. Wstrzymaj faktury albo zadbaj o wpływy.",
    defaultPolicyTitle: "Zasady standardowe",
    defaultPolicy:
      "Jeden miesiąc kosztów stałych, 10 % zapasu na zaplanowane faktury, należności nie są liczone. Dopasuj zasady do swojej firmy.",
    costBasis:
      "{{amount}} miesięcznie (ostatnie {{months}} mies.), rezerwa na {{reserveMonths}} mies.",
    withBuffer: "{{amount}}, z zapasem {{buffered}}",
    counted: "{{amount}} do zapłaty, z tego liczone {{counted}}",
    excluded:
      "Faktury w {{currencies}} nie wchodzą do tego wyliczenia. Liczy się tylko waluta firmy.",
    belowReserve: "poniżej rezerwy",
  },
  policy: {
    title: "Zasady rezerwy gotówkowej",
    titleShort: "Zasady",
    description:
      "Ile gotówki firma trzyma jako poduszkę bezpieczeństwa. Liczy się wyższa z dwóch kwot: kwota minimalna albo koszty stałe z podanej liczby miesięcy.",
    success: "Zasady zapisane",
    submit: "Zapisz zasady",
    saved:
      "Koszty stałe z {{months}} mies., co najmniej {{minimum}}, prognoza na {{days}} dni.",
    reserveSection: "Rezerwa",
    horizonSection: "Prognoza",
  },
  fields: {
    companyId: "Firma",
    currency: "Waluta",
    horizonEnd: "Prognoza do",
    policy: "Zasady",
    state: "Stan",
    cash: "Bank i kasa dziś",
    cashAccounts: "Konta bankowe i kasy",
    monthlyCosts: "Koszty stałe",
    costMonths: "Koszty stałe miesięcznie",
    requiredReserve: "Wymagana rezerwa",
    plannedPayments: "Zaplanowane płatności faktur",
    plannedPaymentsBuffered: "Zaplanowane płatności z zapasem",
    heldBills: "Wstrzymane faktury (nieliczone)",
    receivablesDue: "Wymagalne faktury klientów",
    receivablesCounted: "Liczone wpłaty klientów",
    projectedCash: "Gotówka na koniec",
    lowestBalance: "Najniższe saldo",
    lowestDate: "Najniższe w dniu",
    headroom: "Zapas",
    freeCash: "Do wydania",
    breachDate: "Spadek poniżej rezerwy",
    days: "Dzień po dniu",
    excludedCurrencies: "Inne waluty",
    date: "Data",
    outflow: "Wypływ",
    inflow: "Wpływ",
    balance: "Saldo",
    account: "Konto",
    reserveMonths: "Miesiące kosztów stałych",
    reserveMonthsHint:
      "Przez ile miesięcy firma pokryłaby koszty stałe bez żadnych przychodów. Zwykle 1 do 3.",
    minimumAmount: "Kwota minimalna",
    minimumAmountHint: "Nigdy poniżej tej kwoty, bez względu na koszty stałe.",
    horizonDays: "Dni prognozy",
    horizonDaysHint:
      "Jak daleko w przód brany jest plan płatności i faktury klientów.",
    outflowBufferPercent: "Zapas na faktury (%)",
    outflowBufferPercentHint:
      "Dodatek do zaplanowanych płatności na koszty, których jeszcze nikt nie zafakturował.",
    receivablesPercent: "Liczone wpłaty klientów (%)",
    receivablesPercentHint:
      "Jaką część wymagalnych faktur klientów traktujesz jako pewną. 0 oznacza żadną.",
    averageMonths: "Miesiące do średniej",
    averageMonthsHint:
      "Pełne miesiące, z których liczona jest średnia kosztów stałych.",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól lub są nieprawidłowe.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby kontynuować.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Aby zmienić zasady, potrzebujesz w tej firmie uprawnień księgowego, administratora lub właściciela.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma nie istnieje.",
    },
    server: {
      title: "Coś poszło nie tak",
      description: "Obliczenie się nie powiodło. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Stało się coś nieoczekiwanego. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz zmiany, które nie są jeszcze zapisane.",
    },
    conflict: {
      title: "Teraz się nie da",
      description: "Dane się zmieniły. Odśwież i spróbuj ponownie.",
    },
  },
};
