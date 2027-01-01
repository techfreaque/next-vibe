import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ryzyko płatności",
  whopScore: "Ocena ryzyka Whop: {{score}}",
  threeDsUnverified: "Brak potwierdzenia 3D Secure",
  countryMismatch: "Niezgodny kraj rozliczenia",
  crossContinent: "Adres rozliczeniowy i kupujący są na różnych kontynentach",
  avsFailed:
    "Operator płatności nie potwierdził kodu pocztowego rozliczeniowego",
  avsStreetFailed:
    "Ulica nie zgadza się z adresem rozliczeniowym (często to tylko zapis)",
  addressMismatch: "Niespójny adres rozliczeniowy w USA",
  rapidLadder: "Seria zakupów tuż po rejestracji",
  lowUsage:
    "Niewielkie zużycie przed podniesieniem planu ({{credits}} kredytów)",
  assessmentScore: "Ryzyko płatności {{score}}/100",
  attemptActivity: {
    attemptWindow: "Blokady i odmowy w ostatnich {{minutes}} min",
    identityWindow: "Karty i konta z ostatnich {{days}} dni",
    processorBlockedAttempts: "Blokady operatora płatności",
    hardFraudDeclines: "Definitywne odmowy z powodu podejrzenia oszustwa",
    softDeclines: "Tymczasowe odmowy",
    cardProblemDeclines: "Odmowy z powodu problemów z kartą",
    otherDeclines: "Pozostałe odmowy",
    recentCardCount: "Różne karty",
    recentWhopAccountCount: "Powiązane profile Whop",
    differentCardholderNames:
      "Dane imienne posiadaczy różnią się między kartami",
    yes: "Tak",
    no: "Nie",
  },
  level: {
    low: "Niskie ryzyko",
    highUnclear: "Wysokie ryzyko, sprawa niejasna",
    clear: "Wyraźne ryzyko",
  },
  action: {
    none: "Brak działań",
    identityReview: "Wymagana weryfikacja tożsamości",
    refundReview: "Zwrot do rozpatrzenia",
    refunded: "Wykonano zwrot zapobiegawczy",
    refundFailed: "Nie udało się wykonać zwrotu zapobiegawczego",
  },
  signal: {
    scriptSignup: "Rejestracja nosi ślady automatyzacji",
    scriptCardAbuse:
      "Automatyczna rejestracja z sieci hostingowej, kilka kart i podwyższone ryzyko w Whop",
    cardholderNameMismatch: "Dane posiadacza karty wymagają weryfikacji",
    sameAmountAfterInsufficientFunds:
      "Po odmowie z powodu braku środków zapłacono tę samą kwotę: obniża ryzyko",
    lowerAfterInsufficientFunds:
      "Niższa kwota po odmowie z powodu braku środków: podnosi ryzyko",
    rapidCards: "Użyto kilku różnych kart w krótkim czasie",
    purchaseCluster:
      "Różni posiadacze kart przy próbach opłacenia drogich subskrypcji w krótkim czasie",
    processor: "Ocena operatora płatności",
    threeDs: "Brak potwierdzenia 3D Secure",
    paymentCountry: "Niezgodny kraj płatności",
    disposableEmail: "Jednorazowy adres e-mail",
    newEmailDomain: "Domena e-mail od niedawna w serwisie",
    emailCountry: "Inny kraj domeny e-mail i karty",
    address: "Problem z weryfikacją adresu rozliczeniowego",
    addressStreet: "Ulica rozliczeniowa się nie zgadza",
    billingName: "Nietypowa nazwa w danych rozliczeniowych",
    ladder: "Seria zakupów tuż po rejestracji",
    lowUsage: "Niewielkie zużycie kredytów przed zakupem",
    fastPayment: "Szybka płatność po rejestracji",
    earlyUpsell:
      "Upgrade lub pakiet w pierwszej dobie, weryfikacja karty nieudana",
    repeatedPayments: "Kilka płatności w krótkim czasie",
    sameCardRecovered: "Płatność tą samą kartą po tymczasowym odrzuceniu",
    paymentIdentities: "Kilka kart lub kont u operatora",
    cardNameChurn: "Ta sama karta użyta na różne nazwiska",
    cardTesting: "Testowanie kart: nieudane próby na kilka nazwisk",
    sharedCardRing:
      "Jedna karta z kilkoma wpisanymi nazwiskami lub krajami rozliczenia na powiązanych kontach",
    changingBuyer:
      "Jedno konto podało w ciągu kilku minut kilka adresów z różnymi nazwiskami lub krajami",
    stolenCardRun:
      "Kilka kart w ciągu paru minut po odmowie z powodu oszustwa, z innego kraju i bez 3D Secure",
    whopProfileNames: "Różne dane posiadacza karty na kontach Whop kupującego",
    processorBlocks: "Blokady operatora płatności",
    relatedAccounts: "Powiązane konta",
    priorRefunds: "Wcześniejsze zwroty",
    priorDisputes: "Wcześniejsze spory",
    confirmedFraud: "Wcześniejsze obciążenia zwrotne z powodu oszustwa",
    packUnusedSubscription:
      "Pakiet kredytów do nowego planu, który prawie nie był używany",
    stolenCard:
      "Karta, adres rozliczeniowy i IP z trzech krajów, bez 3D Secure",
    foreignCardNewAccount:
      "Karta z innego kraju niż adres rozliczeniowy, nowe konto, bez 3D Secure",
    missingEvidence: "Brak danych do oceny ryzyka płatności",
  },
};
