import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vyber si, koľko potrebuješ",
  subtitle:
    "Každé predplatné má všetky modely na čet ({{count}}), k tomu obrázky, video a hudbu. Líši sa len množstvo.",
  creditsMonthly: "{{credits}} kreditov mesačne",
  forWhom: {
    starter: "Na pár četov týždenne",
    plus: "Na čet každý deň",
    pro: "Na dlhé čety, obrázky a video každý deň",
    ultra: "Na prácu po celý deň",
  },
  usageHint:
    "Kredity minuté za posledných 30 dní: {{count}}. {{plan}} na to stačí.",
  perMonth: "mesačne",
  perYear: "ročne",
  perMonthPrice: "{{price}} mesačne",
  paysNow: "Teraz platíš {{price}}",
  yearly: "Ročne: {{price}} namiesto {{regular}}",
  buyMonth: "{{plan}} za {{price}} mesačne",
  buyYear: "{{plan}} za {{price}} ročne",
  opening: "Otvárame platobnú stránku",
  next: "Nasleduje platobná stránka Whop. Visa, Mastercard a ďalšie.",
  nextGuest:
    "Najprv si založíš bezplatný účet, potom zaplatíš na stránke Whop. Tvoj výber zostane.",
  renewsMonth:
    "Obnovuje sa každý mesiac, kým ho nezrušíš. Do 18 rokov len so súhlasom rodiča alebo zákonného zástupcu.",
  renewsYear:
    "Obnovuje sa každý rok, kým ho nezrušíš. Do 18 rokov len so súhlasom rodiča alebo zákonného zástupcu.",
  crypto: "Zaplatiť kryptomenou",
  upi: "Zaplatiť cez UPI alebo kryptomenou",
  login: "Prihlásiť sa",
  startFree: "Začať zadarmo, kredity na úvod: {{credits}}",
  upgradeMonth: "Prejsť na {{plan}} za {{price}} mesačne",
  upgradeYear: "Prejsť na {{plan}} za {{price}} ročne",
  switchOn: "Prejsť na {{plan}} dňa {{date}}",
  switchYear: "Platiť {{plan}} raz ročne: {{price}}",
  switchMonth: "Platiť {{plan}} mesačne: {{price}}",
  afterPaidOnce: "Nový plán si vyberieš, keď tento skončí.",
  yourPlan: "Tvoje predplatné",
  yourPlanUntil: "Tvoje predplatné do {{date}}",
  startsOn: "Od {{date}}",
  packNote: "Kredity navyše k predplatnému. Nikdy nevypršia.",
  packBuy: "Kúpiť {{credits}} kreditov za {{price}}",
  packBuyShort: "Kúpiť za {{price}}",
  tryAgain: "Skúsiť znova",
  cryptoFrom: "Kryptomenou sa dá platiť od {{credits}} kreditov.",
  method: "Ako chceš zaplatiť?",
  cryptoPacks: "Kryptomenou: {{credits}} kreditov za {{price}}",
  cryptoPlan: "Kryptomenou: {{plan}} za {{price}}",
  cryptoPlanMin:
    "Kryptomenou sa dá platiť od {{price}}. Vyber si väčší plán alebo zaplať na rok.",
  changeNeedsCard:
    "Na zmenu predplatného treba kartu. Balíky kreditov kúpiš aj za kryptomeny.",
  member: {
    endsOn: "{{plan}} sa končí {{date}}",
    keep: "Nechať si {{plan}}",
    cantKeep:
      "Toto zrušenie sa už nedá vziať späť. Keď sa {{plan}} skončí, môžeš si ho znova vziať v záložke Predplatné.",
    cantKeepHere:
      "Už sa to nedá vziať späť. Keď sa {{plan}} skončí, môžeš si ho znova vziať tu.",
    keepNote: "Ak si ho necháš, dnes neplatíš nič. Potom sa obnoví {{date}}.",
    keepNotePrice:
      "Ak si ho necháš, dnes neplatíš nič a {{date}} zaplatíš {{price}}.",
    kept: "{{plan}} pokračuje a obnoví sa {{date}}.",
    keepFailed:
      "Nepodarilo sa to. {{plan}} sa stále končí v uvedený deň. Skús to znova.",
    endedOn: "{{plan}} sa skončil {{date}}",
    endedNote:
      "Zvyšné kredity z predplatného sa skončili s ním. Kredity z balíkov a bezplatné kredity stále platia.",
    again: "Znova si vziať {{plan}}",
    failed: "Posledná platba neprešla",
    cancelTitle: "Zrušiť {{plan}}?",
    cancelBody:
      "{{plan}} aj jeho kredity máš do {{date}}. Nič ďalšie ti nestrhneme.",
  },
  faq: {
    title: "Skôr než zaplatíš",
    unusedQ: "Čo bude s kreditmi, ktoré neminiem?",
    unusedA:
      "Kredity z predplatného končia so zaplateným mesiacom. Kredity z balíkov nevypršia nikdy.",
    runOutQ: "A keď sa minú skôr?",
    runOutA:
      "Dokúp si {{packCredits}} kreditov za {{packPrice}}, koľkokrát chceš. Potrebuješ na to bežiace predplatné.",
    cancelQ: "Ako ho zruším?",
    cancelA:
      "Na karte Prehľad ťukni na „Zrušiť predplatné“ a potvrď. Predplatné beží do konca zaplateného mesiaca alebo roka.",
    addsQ: "Čo mám navyše oproti bezplatnému účtu?",
    addsA:
      "Viac kreditov, a len tvojich. Používatelia zadarmo sa delia o jednu zásobu a tá sa minie. K tomu API kľúče pre vlastné aplikácie a balíky, ktoré nevypršia. Modely sú rovnaké.",
    chatsQ: "Kto vidí moje čety?",
    chatsA:
      "Poskytovateľ vybraného modelu dostane to, čo potrebuje na odpoveď, podľa vlastných podmienok. Tvoj e-mail ani ID účtu mu neposielame. Na tvojich četoch netrénujeme AI a nepredávame ich.",
    payCryptoA:
      "Kryptomenou cez NOWPayments. Platba kartou je pre tento účet vypnutá.",
    freeQ: "Čo ostáva zadarmo?",
    freeA:
      "{{freeCreditsSignedIn}} kreditov mesačne s účtom, {{freeCreditsMax}} s newslettrom.",
  },
  links: {
    prices: "Cena každého modelu",
  },
};
