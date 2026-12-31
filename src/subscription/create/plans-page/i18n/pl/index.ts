import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wybierz, ile potrzebujesz",
  subtitle:
    "Każdy plan ma wszystkie modele czatu ({{count}}), a do tego obrazy, wideo i muzykę. Różni się tylko ilość.",
  creditsMonthly: "Kredyty co miesiąc: {{credits}}",
  forWhom: {
    starter: "Na kilka czatów w tygodniu",
    plus: "Na czat codziennie",
    pro: "Na długie czaty, obrazy i wideo codziennie",
    ultra: "Na pracę przez cały dzień",
  },
  usageHint:
    "Kredyty zużyte w ostatnich 30 dniach: {{count}}. {{plan}} wystarczy.",
  perMonth: "miesięcznie",
  perYear: "rocznie",
  perMonthPrice: "{{price}} miesięcznie",
  paysNow: "Teraz płacisz {{price}}",
  yearly: "Rocznie: {{price}} zamiast {{regular}}",
  buyMonth: "{{plan}} za {{price}} miesięcznie",
  buyYear: "{{plan}} za {{price}} rocznie",
  opening: "Otwieramy stronę płatności",
  next: "Dalej: strona płatności Whop. Visa, Mastercard i inne.",
  nextGuest:
    "Najpierw zakładasz darmowe konto, potem płacisz na stronie Whop. Twój wybór zostaje.",
  renewsMonth:
    "Odnawia się co miesiąc, dopóki nie zrezygnujesz. Poniżej 18 lat tylko za zgodą rodzica lub opiekuna prawnego.",
  renewsYear:
    "Odnawia się co rok, dopóki nie zrezygnujesz. Poniżej 18 lat tylko za zgodą rodzica lub opiekuna prawnego.",
  crypto: "Zapłać kryptowalutą",
  upi: "Zapłać przez UPI lub kryptowalutą",
  login: "Zaloguj się",
  startFree: "Zacznij za darmo, kredyty na start: {{credits}}",
  upgradeMonth: "Przejdź na {{plan}}, {{price}}/mies.",
  upgradeYear: "Przejdź na {{plan}}, {{price}}/rok",
  switchOn: "Przejdź na {{plan}} {{date}}",
  switchYear: "{{plan}} na cały rok za {{price}}",
  switchMonth: "{{plan}} co miesiąc za {{price}}",
  afterPaidOnce: "Nowy plan wybierzesz, gdy ten się skończy.",
  yourPlan: "Twój plan",
  yourPlanUntil: "Twój plan do {{date}}",
  startsOn: "Od {{date}}",
  packNote: "Dodatkowe kredyty do Twojego planu. Nigdy nie wygasają.",
  packBuy: "Kup {{credits}} kredytów za {{price}}",
  packBuyShort: "Kup za {{price}}",
  tryAgain: "Spróbuj ponownie",
  cryptoFrom: "Krypto działa od {{credits}} kredytów.",
  method: "Jak chcesz zapłacić?",
  cryptoPacks: "Zapłać krypto: {{credits}} kredytów za {{price}}",
  cryptoPlan: "Zapłać krypto: {{plan}} za {{price}}",
  cryptoPlanMin:
    "Płatność krypto działa od {{price}}. Wybierz większy plan albo zapłać za rok.",
  changeNeedsCard:
    "Zmiana planu wymaga karty. Pakiety kredytów kupisz też za krypto.",
  member: {
    endsOn: "Plan {{plan}} kończy się {{date}}",
    keep: "Zostaję przy {{plan}}",
    cantKeep:
      "Tej rezygnacji nie da się cofnąć. Gdy {{plan}} się skończy, możesz wrócić do niego w zakładce Plany.",
    cantKeepHere:
      "Tego nie da się cofnąć. Gdy {{plan}} się skończy, możesz wrócić do niego tutaj.",
    keepNote: "Jeśli go zostawisz, dziś nic nie płacisz. Odnowi się {{date}}.",
    keepNotePrice:
      "Jeśli go zostawisz, dziś nic nie płacisz, a {{date}} zapłacisz {{price}}.",
    kept: "Plan {{plan}} trwa dalej i odnowi się {{date}}.",
    keepFailed:
      "Nie udało się. Plan {{plan}} nadal kończy się w podanym dniu. Spróbuj ponownie.",
    endedOn: "Plan {{plan}} skończył się {{date}}",
    endedNote:
      "Niewykorzystane kredyty z planu przepadły razem z nim. Kredyty z pakietów i darmowe nadal działają.",
    again: "Wróć do {{plan}}",
    failed: "Ostatnia płatność się nie udała",
    cancelTitle: "Zrezygnować z {{plan}}?",
    cancelBody:
      "Plan {{plan}} i jego kredyty masz do {{date}}. Nic więcej nie pobierzemy.",
  },
  faq: {
    title: "Zanim zapłacisz",
    unusedQ: "Co z kredytami, których nie zużyję?",
    unusedA:
      "Kredyty z planu kończą się z opłaconym miesiącem. Kredyty z pakietów nie wygasają nigdy.",
    runOutQ: "A jeśli skończą się wcześniej?",
    runOutA:
      "Dokup {{packCredits}} kredytów za {{packPrice}}, ile razy chcesz. Potrzebujesz do tego aktywnego planu.",
    cancelQ: "Jak zrezygnować?",
    cancelA:
      "W zakładce Przegląd stuknij „Zrezygnuj z planu” i potwierdź. Plan działa do końca opłaconego miesiąca lub roku.",
    addsQ: "Co daje plan, czego nie ma darmowe konto?",
    addsA:
      "Więcej kredytów, i to tylko Twoich. Darmowi użytkownicy dzielą jedną pulę, która się kończy. Do tego klucze API do własnych aplikacji i pakiety, które nie wygasają. Modele są te same.",
    chatsQ: "Kto widzi moje czaty?",
    chatsA:
      "Dostawca wybranego modelu dostaje to, czego potrzebuje do odpowiedzi, na własnych warunkach. Nie wysyłamy mu Twojego adresu e-mail ani ID konta. Nie trenujemy AI na Twoich czatach i ich nie sprzedajemy.",
    payCryptoA:
      "Kryptowalutą przez NOWPayments. Na tym koncie płatność kartą jest wyłączona.",
    freeQ: "Co zostaje za darmo?",
    freeA:
      "Co miesiąc {{freeCreditsSignedIn}} kredytów z kontem, {{freeCreditsMax}} z newsletterem.",
  },
  links: {
    prices: "Cena każdego modelu",
  },
};
