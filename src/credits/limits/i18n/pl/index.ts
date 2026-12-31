import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  own: {
    add: "Dodaj osobę",
    hint: "Osoby, dla których obowiązują inne kwoty.",
    title: "Własne limity",
  },
  tag: "Limity",
  enums: {
    window: { day: "Dzień", week: "Tydzień", month: "Miesiąc" },
    mode: { buy: "Kupno kredytów", ask: "Prośba do administratora" },
    source: { default: "Domyślny", own: "Własny limit", none: "Bez limitu" },
    requestStatus: {
      open: "Otwarta",
      approved: "Przyjęta",
      declined: "Odrzucona",
    },
  },
  refused: {
    day: {
      reached:
        "Twój dzienny limit {{limit}} kredytów jest wykorzystany. Odnowi się: {{resetsAt}}.",
      tooLittle:
        "Potrzeba co najmniej {{needed}} kredytów. Z dziennego limitu {{limit}} kredytów zostało {{left}}. Odnowi się: {{resetsAt}}.",
    },
    week: {
      reached:
        "Twój tygodniowy limit {{limit}} kredytów jest wykorzystany. Odnowi się: {{resetsAt}}.",
      tooLittle:
        "Potrzeba co najmniej {{needed}} kredytów. Z tygodniowego limitu {{limit}} kredytów zostało {{left}}. Odnowi się: {{resetsAt}}.",
    },
    month: {
      reached:
        "Twój miesięczny limit {{limit}} kredytów jest wykorzystany. Odnowi się: {{resetsAt}}.",
      tooLittle:
        "Potrzeba co najmniej {{needed}} kredytów. Z miesięcznego limitu {{limit}} kredytów zostało {{left}}. Odnowi się: {{resetsAt}}.",
    },
    ask: "Potrzebujesz więcej już teraz? Poproś o wyższy limit: {{url}}",
    contact: "Administrator może podnieść Twój limit.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Sprawdź zaznaczone pola i spróbuj ponownie.",
    network: "Brak połączenia. Spróbuj ponownie.",
    unauthorized: "Zaloguj się, żeby przejść dalej.",
    forbidden: "Mogą to zrobić tylko administratorzy.",
    notFound: "Ta osoba lub prośba już nie istnieje.",
    server: "Nie udało się. Nic się nie zmieniło. Spróbuj ponownie.",
    unsaved: "Najpierw zapisz lub odrzuć zmiany.",
    conflict: "To się w międzyczasie zmieniło. Wczytaj stronę ponownie.",
    amountMissing: "Wpisz kwotę własnego limitu albo wybierz inną opcję.",
    alreadyOpen:
      "Masz już otwartą prośbę. Dostaniesz mail, gdy zapadnie decyzja.",
    alreadyDecided: "Decyzja w tej sprawie już zapadła.",
    notHigher: "Wpisz więcej niż obecny limit {{limit}} kredytów.",
    noLimitSet: "W tym okresie nie masz limitu.",
    onlyAsk: "Na tej platformie kredyty się kupuje. Nie ma tu próśb.",
    locked: "Ta platforma sprzedaje kredyty. Nie ustawia się tu limitów.",
  },
  fields: {
    mode: "Gdy ktoś dojdzie do limitu",
    timeZone: "Strefa czasowa",
    day: "Kredyty na dzień",
    week: "Kredyty na tydzień",
    month: "Kredyty na miesiąc",
    limits: "Limity",
    locked: "Stałe",
    openRequests: "Otwarte prośby",
    user: "Osoba",
    userId: "Osoba",
    userIdHint: "Czyje limity chcesz zobaczyć",
    daySource: "Limit na dzień",
    weekSource: "Limit na tydzień",
    monthSource: "Limit na miesiąc",
    decision: "Decyzja",
    requestId: "Prośba",
    note: "Odpowiedź dla tej osoby (opcjonalnie)",
    window: "Który limit?",
    amount: "Nowy limit w kredytach",
    reason: "Do czego go potrzebujesz?",
    request: "Prośba",
    exempt: "Bez limitu",
    applied: "Zastosowano",
  },
  settings: {
    title: "Limity",
    description:
      "Ile kredytów każda osoba może zużyć dziennie, tygodniowo i miesięcznie i co się dzieje po dojściu do limitu.",
    changeTitle: "Zmień limity",
    changeDescription:
      "Ustaw limity, z którymi każdy zaczyna. Pominięta kwota zostaje bez zmian, null oznacza brak limitu.",
    buyHint:
      "Wszyscy widzą ceny i plany i sami kupują kredyty. Limit ustawiony tutaj nadal obowiązuje.",
    askHint:
      "Ceny i plany znikają. Wszyscy korzystają z kredytów w ramach limitów i proszą Cię o więcej. Dostajesz mail.",
    changeMode: "Zmień w Modułach",
    everybody: "Limity dla wszystkich",
    everybodyHint:
      "Ustaw jeden, dwa albo wszystkie trzy. Puste pole oznacza brak limitu. Pierwszy osiągnięty limit zatrzymuje kolejne zapytanie, trwająca odpowiedź zawsze dobiega końca. 1 kredyt to {{creditValue}}.",
    openEnd: "Bez limitu każdy może zużyć na Twój koszt tyle, ile chce.",
    startsDay: "Zaczyna się codziennie o 00:00",
    startsWeek: "Zaczyna się w poniedziałek o 00:00",
    startsMonth: "Zaczyna się 1. dnia miesiąca o 00:00",
    timeZoneUnset:
      "Dopóki nie zapiszesz, obowiązuje UTC: dzień zaczyna się o 00:00 UTC.",
    timeZoneHint:
      "O północy w tej strefie zaczyna się nowy dzień, tydzień i miesiąc.",
    save: "Zapisz limity",
    saveNext: "Zapisz i dalej",
    back: "Wstecz",
    chooseTimeZone: "Wybierz strefę czasową",
    saved: "Zapisane. Limity działają od następnego zapytania.",
  },
  user: {
    change: "Zmień limit",
    account: "Otwórz konto",
    title: "Limity",
    description: "Ile ta osoba zużyła i ile może zużyć.",
    changeTitle: "Zmień limity osoby",
    changeDescription:
      "Daj jednej osobie własny limit na dzień, tydzień lub miesiąc albo rozpatrz jej otwartą prośbę.",
    used: "Zużyto {{used}} z {{limit}} kredytów",
    usedNoLimit: "Zużyto {{used}} kredytów, bez limitu",
    resets: "Odnowi się: {{at}}",
    defaultOf: "Domyślny: {{limit}}",
    defaultNone: "Domyślny: bez limitu",
    exempt: "Administratorzy nie mają limitów.",
    save: "Zapisz limity",
    saved: "Zapisane. Limity działają od następnego zapytania.",
  },
  request: {
    asksDay: "{{name}} prosi o {{amount}} kredytów dziennie",
    asksWeek: "{{name}} prosi o {{amount}} kredytów tygodniowo",
    asksMonth: "{{name}} prosi o {{amount}} kredytów miesięcznie",
    approve: "Ustaw ten limit",
    decline: "Odrzuć",
    decided: "Gotowe. {{name}} dostanie mail.",
  },
  requests: {
    title: "Prośby o limit",
    description: "Kto prosi o wyższy limit. Najstarsza prośba jest na górze.",
    empty: "Brak otwartych próśb",
    emptyHint: "Nowe prośby pojawią się tutaj i przyjdą mailem.",
    open: "Rozpatrz",
  },
  mine: {
    title: "Twoje limity",
    description: "Ile zużywasz i kiedy limit się odnowi.",
    unlimited: "Nie masz limitu.",
    exempt: "Jesteś administratorem. Nie masz limitów.",
    notEnough: "Na to nie wystarczy kredytów w Twoich limitach.",
    formTitle: "Poproś o wyższy limit",
    postDescription: "Poproś administratorów o wyższy limit.",
    submit: "Wyślij prośbę",
    waitingDay:
      "Prośba o {{amount}} kredytów dziennie została wysłana. Dostaniesz mail, gdy zapadnie decyzja.",
    waitingWeek:
      "Prośba o {{amount}} kredytów tygodniowo została wysłana. Dostaniesz mail, gdy zapadnie decyzja.",
    waitingMonth:
      "Prośba o {{amount}} kredytów miesięcznie została wysłana. Dostaniesz mail, gdy zapadnie decyzja.",
    lastDeclined: "Twoja ostatnia prośba została odrzucona.",
    lastApproved: "Twoja ostatnia prośba została przyjęta.",
    contact: "Administrator może podnieść Twoje limity.",
  },
  success: {
    title: "Gotowe",
    description: "Limity są aktualne.",
    sent: "Prośba wysłana",
    sentHint: "Dostaniesz mail, gdy zapadnie decyzja.",
  },
  mail: {
    requestSubject: "{{name}} prosi o wyższy limit",
    reason: "Powód",
    usage: "Zużycie i limity",
    window: "Okres",
    used: "Zużyto",
    limit: "Limit",
    requestButton: "Ustaw limit lub odrzuć",
    approvedSubjectDay: "Masz teraz {{amount}} kredytów dziennie",
    approvedSubjectWeek: "Masz teraz {{amount}} kredytów tygodniowo",
    approvedSubjectMonth: "Masz teraz {{amount}} kredytów miesięcznie",
    approvedNone: "Nie masz już limitu",
    declinedSubject: "Twój limit zostaje bez zmian",
    greeting: "Cześć {{name}},",
    approvedBody: "Twój nowy limit działa od razu.",
    declinedBody: "administrator odrzucił Twoją prośbę.",
    noteTitle: "Odpowiedź:",
    answerButton: "Zobacz swoje limity",
  },
};
