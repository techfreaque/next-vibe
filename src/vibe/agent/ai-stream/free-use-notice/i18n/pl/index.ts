import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Teraz jest za duży ruch",
    today: "Dziś jest za duży ruch",
    share: "Twój darmowy przydział na dziś się skończył",
    shareSmall: "Dzisiejszy darmowy przydział już nie wystarczy",
    running: "Odpowiedź na poprzednią wiadomość jeszcze trwa",
    open: "Darmowy czat znowu działa",
    openShare: "Masz nowy darmowy przydział",
  },
  reason: {
    now: "Więcej osób korzysta teraz za darmo, niż możemy obsłużyć.",
    day: "Dziś jest więcej osób, niż możemy obsłużyć za darmo.",
    sameForAll: "Dotyczy to wszystkich.",
    sameForReturning: "Czekają wszyscy, którzy już tu czatowali.",
    sameForOthers: "To nie przez Ciebie: inni też czekają.",
    modelsChat:
      "Darmowy czat z większymi modelami jest wstrzymany dla wszystkich.",
    modelsAny:
      "Darmowe korzystanie z większych modeli jest wstrzymane dla wszystkich.",
    shareWhy:
      "Za darmo jest przydział na każdy dzień, żeby starczyło dla wielu.",
    deviceWhy: "Darmowy czat ma dzienny przydział na każde urządzenie i sieć.",
    runningWhy:
      "Ta odpowiedź zużywa resztę Twoich darmowych kredytów. Gdy się skończy, wyślesz tę wiadomość.",
    wasPaused: "Był wstrzymany przez za duży ruch.",
  },
  credits: {
    none: "Niezależnie od tego nie masz już darmowych kredytów w tym miesiącu.",
    renewed: "W tym samym momencie odnowią się Twoje darmowe kredyty.",
    keep: "Twoje darmowe kredyty ({{balance}}) zostają na kolejne dni.",
    keepUnknown: "Reszta Twoich darmowych kredytów zostaje na kolejne dni.",
  },
  when: {
    again: "Ruszamy znowu {{when}}.",
    latest: "Możesz pisać dalej najpóźniej {{when}}.",
    soon: "za niecałą minutę",
    todayAt: "dziś o {{time}}",
    tomorrowAt: "jutro o {{time}}",
    dateAt: "{{date}} o {{time}}",
  },
  action: {
    sendNow: "Wyślij wiadomość",
    autoSend: "Wyślij wtedy moją wiadomość",
    keepOpen: "Zostaw tę stronę otwartą",
    sending: "Wysyłamy Twoją wiadomość.",
    skip: "Nie czekaj: {{plan}}, {{price}}/mies.",
    signUp: "Załóż konto",
    account: "{{credits}} darmowych kredytów na miesiąc, czat zostaje",
    tryModel: "Pisz dalej z {{model}}",
    notify: "Daj mi znać mailem",
    booked: "Gotowe. Napiszemy do Ciebie {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Duży ruch: przerwa",
};
