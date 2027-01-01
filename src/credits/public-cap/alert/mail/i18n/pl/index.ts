import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Bezpłatne żądania chwilę czekały",
  hourClosed: "Wyczerpał się bezpłatny limit na tę godzinę",
  resumed: "Dostęp bezpłatny wracał stopniowo",
  onPace:
    "Nie trzeba interweniować. O {{time}} wykorzystano {{percent}} limitu dziennego, zgodnie z planem.",
  delayed: "Opóźnione próby",
  previousHour: "Poprzednia godzina: {{count}}",
  visitors: "Czekający użytkownicy",
  waitOffered: "Podany czas oczekiwania",
  waitMax: "Do {{duration}}",
  abandoned:
    "Brak zarejestrowanej aktywności na czacie w ciągu {{hours}} godzin",
  notMeasured: "Brak pomiaru",
  delayedByHour: "Opóźnione próby według godzin",
  peak: "Najwięcej opóźnień o {{time}}: {{count}} prób.",
  quotaUsed: "Wykorzystany limit bezpłatny",
  reviewPace:
    "Sprawdź limit dzienny, jeśli bezpłatny dostęp ma działać do odnowienia.",
  projection: "Przy tym tempie limit wyczerpie się około {{time}}.",
  monitor: "Na razie nie trzeba nic robić.",
  closed:
    "Bezpłatny dostęp wróci o {{time}}. Zakupione kredyty nadal działają.",
  pace: "Kredyty na godzinę",
  action: "Co zrobić",
  review: "Sprawdź limit, jeśli bezpłatny dostęp ma wrócić przed odnowieniem.",
  zone: "Strefa czasowa",
  reset: "Odnowienie limitu",
  allowance: "Limit kredytów",
  report: {
    runsOut: {
      subject:
        "Darmowe kredyty skończą się około {{time}}, bez odpowiedzi zostanie około {{count}} nowych osób",
      subjectShort: "Darmowe kredyty skończą się około {{time}}",
      summary:
        "O {{now}} zużyto {{used}} z {{cap}} darmowych kredytów na dziś. W tempie z ostatnich godzin reszta wystarczy do około {{time}}. Do odnowienia o {{reset}} zabraknie {{hours}} godz.",
      ifNothing:
        "Od około {{time}} do {{reset}} nikt nie dostanie darmowej odpowiedzi. Kupujących to nie dotyczy.",
    },
    usedUp: {
      subject:
        "Darmowe kredyty się skończyły, do {{reset}} brak darmowych odpowiedzi",
      summary:
        "Wszystkie {{cap}} darmowe kredyty na dziś skończyły się o {{time}}. Darmowy czat wróci o {{reset}}.",
      ifNothing:
        "Darmowy czat będzie zamknięty do {{reset}}. Kupujących to nie dotyczy.",
    },
    solved: {
      subject: "Rozwiązane: darmowych kredytów znów wystarcza",
      summary:
        "Zużyto {{used}} z {{cap}} darmowych kredytów. Nowe osoby bez odpowiedzi tego dnia: {{count}}.",
    },
    effects: {
      without: "Nowe osoby bez odpowiedzi dziś",
      waited: "Powracający, którzy dziś czekali",
      people: "Osoby z darmowymi odpowiedziami",
      signups: "Nowe konta",
      buyers: "Darmowe kredyty zużyte dziś przez kupujących",
      all: "Wszystkie darmowe kredyty dziś, razem z kupującymi",
      allOf: "{{total}} z najwyżej {{ceiling}}",
      cost: "Koszt darmowych kredytów",
      newPerHour: "Nowe osoby z odpowiedzią na godzinę",
    },
    cause: {
      people:
        "Więcej osób niż wczoraj o tej porze: {{now}} zamiast {{before}}.",
      use: "Każdy zużywa więcej niż wczoraj: {{now}} kredytów zamiast {{before}}.",
      cap: "Liczba osób i zużycie są jak wczoraj. {{cap}} kredytów dziennie to na to za mało.",
      unknown: "Nie ma wczorajszego zużycia do porównania.",
      group: "{{name}}: {{now}} kredytów, wczoraj {{before}}",
    },
    raise: {
      title: "Podnieś darmowe kredyty do {{cap}} dziennie",
      effect:
        "Działa od razu i zostaje do następnej zmiany. Kosztuje najwyżej {{usd}} więcej dziennie.",
      enough: "W obecnym tempie wystarczy do odnowienia.",
      short:
        "Nawet wtedy skończą się około {{time}}. Powyżej {{limit}} potrzebna jest zgoda właściciela.",
      link: "Zmień ilość",
    },
    waves: {
      title: "Sprawdź, czy nowe konta to prawdziwi ludzie",
      effect:
        "Dziś {{now}} nowych kont, wczoraj {{before}}. Pokazuje fale rejestracji z ostatnich 2 dni i niczego nie zmienia.",
      link: "Fale rejestracji",
    },
    look: {
      title: "Zobacz, kto zużywa darmowe kredyty",
      effect: "Pokazuje dzisiejsze liczby i niczego nie zmienia.",
    },
  },
};
