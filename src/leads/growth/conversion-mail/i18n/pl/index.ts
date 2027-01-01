import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Sprawdź ryzyko płatności",
    reason: "Otwórz dane płatności i sprawdź oznaczony wzorzec.",
    none: "Nie trzeba nic robić.",
  },
  category: "Powiadomienia ops",
  template: {
    subscription: {
      name: "Nowa subskrypcja (ops)",
      description:
        "Mail ops dla nowych, powracających, przeniesionych i zmienionych planów ze źródłem i przychodem.",
    },
    pack: {
      name: "Zakup pakietu kredytów (ops)",
      description:
        "Mail ops dla każdej sprzedaży pakietu kredytów ze źródłem i łącznym przychodem.",
    },
  },
  title: {
    subscriptionNew: "Nowa subskrypcja",
    subscriptionReturning: "Powracający subskrybent",
    subscriptionRenewal: "Subskrypcja odnowiona",
    subscriptionRefused: "Odnowienie odrzucone",
    subscriptionRecovered: "Odnowienie jednak opłacone",
    subscriptionLost: "Odnowienie stracone",
    subscriptionSwitch: "Plan przeniesiony do nowego dostawcy",
    subscriptionChange: "Zmiana planu",
    pack: "Sprzedany pakiet kredytów",
  },
  subject: {
    purchaseCluster:
      "Możliwa seria oszustw: {{payments}} płatności, {{names}} nazwisk",
    subscriptionNew:
      "Nowa sub: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Powrót sub: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Odnowienie: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRefused:
      "Odnowienie odrzucone: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRecovered:
      "Odnowienie jednak opłacone: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionLost:
      "Odnowienie stracone: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Przeniesienie: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Zmiana planu: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Pakiet: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  refusal: {
    subscriptionRefused: "Nic nie trzeba robić. Można zapłacić do {{date}}.",
    subscriptionRecovered: "Jednak opłacone. Termin mijał {{date}}.",
    subscriptionLost: "Stracone. Termin minął {{date}}.",
    text: "Pierwsza odmowa {{date}}. Powód według banku: {{reason}}",
  },
  reason: {
    funds: "za mało środków albo przekroczony limit karty",
    bankDeclined: "bank odmówił bez podania powodu",
    notAllowed: "ta karta nie pozwala na taką płatność",
    security: "zablokowane ze względów bezpieczeństwa",
    cardDetails: "błędne lub nieważne dane karty",
    verificationFailed: "potwierdzenie w banku się nie powiodło",
    verificationExpired: "minął czas na potwierdzenie w banku",
    reviewVoided: "zatrzymała to kontrola ryzyka, nasza lub operatora",
    other: "inny powód",
    none: "nie podano",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Posiadacze kart przy próbach płatności",
    failed: "Odrzucona",
    open: "Otwarta",
    paid: "Opłacona",
    refunded: "Zwrócona",
  },
  section: {
    who: "Kto",
    source: "Skąd przyszedł",
    value: "Wartość",
    risk: "Ryzyko",
  },
  row: {
    user: "Użytkownik",
    offer: "Kupił",
    payment: "Płatność",
    previous: "Wcześniej",
    firstSource: "Pierwszy kontakt",
    landing: "Strona wejścia",
    referrer: "Odsyłacz",
    lastCampaign: "Ostatni kontakt z kampanii",
    lastPage: "Ostatnia strona przed zakupem",
    signupPath: "Rejestracja",
    localeCountry: "Język / kraj",
    device: "Urządzenie",
    timeline: "Oś czasu",
    purchases: "Wcześniejsze zakupy",
    revenue: "Łączny przychód",
    usedLastMonth: "Kredyty zużyte w ostatnim miesiącu",
    nextRenewal: "Następne odnowienie",
    usedSinceRefusal: "Kredyty zużyte od odmowy",
    balance: "Saldo kredytów",
    balanceAfterPurchase: "Saldo kredytów po zakupie",
    firstModel: "Pierwszy model",
    topModel: "Najczęściej używany model",
    abuse: "Sygnały",
    admin: "Admin",
  },
  value: {
    month: "{{number}}. miesiąc",
    year: "{{number}}. rok",
    endsOn: "kończy się {{date}}",
    partialPayment: "płatność częściowa",
    signupAt: "rejestracja {{date}}",
    paymentVia: "{{amount}} przez {{provider}}",
    none: "brak",
    unknown: "nieznane",
    noLanding: {
      api: "rejestracja przez API lub skrypt, bez wizyty w przeglądarce",
      noVisit: "brak zapisanej wizyty w przeglądarce",
      noLead: "brak powiązanego leada",
    },
    direct: "Bezpośrednio",
    firstVisit: "pierwsza wizyta {{date}}",
    signup: "rejestracja +{{duration}}",
    payment: "płatność +{{duration}}",
    purchases: "{{count}} przed tym",
    topModel: "{{model}} ({{credits}} kredytów)",
    openUser: "Otwórz użytkownika",
    openBilling: "Rozliczenia",
  },
  sourceKind: {
    search: "wyszukiwarka",
    ai: "asystent AI",
    referral: "kod polecający",
    campaign: "kampania",
    website: "strona",
    direct: "bezpośrednio",
  },
  abuse: {
    disposable: "jednorazowa domena e-mail",
    sharedNetwork: "dzieli sieć z {{count}} innymi kontami",
    hosting: "sieć hostingowa / VPN (ASN {{asn}})",
  },
  footer: "Wewnętrzny mail ops. Bez adresów IP, e-mail zamaskowany.",
};
