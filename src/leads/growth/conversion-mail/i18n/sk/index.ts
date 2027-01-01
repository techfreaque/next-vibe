import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Skontrolujte riziko platby",
    reason: "Otvorte prehľad platieb a skontrolujte označené správanie.",
    none: "Netreba zasahovať.",
  },
  category: "Ops upozornenia",
  template: {
    subscription: {
      name: "Nové predplatné (ops)",
      description:
        "Ops mail k novým, vráteným, presunutým a zmeneným plánom so zdrojom a tržbami.",
    },
    pack: {
      name: "Nákup balíka kreditov (ops)",
      description:
        "Ops mail ku každému predaju balíka so zdrojom a celkovými tržbami.",
    },
  },
  title: {
    subscriptionNew: "Nové predplatné",
    subscriptionReturning: "Vracajúci sa predplatiteľ",
    subscriptionRenewal: "Predplatné obnovené",
    subscriptionRefused: "Obnovenie zamietnuté",
    subscriptionRecovered: "Obnovenie nakoniec zaplatené",
    subscriptionLost: "Obnovenie stratené",
    subscriptionSwitch: "Plán presunutý k novému poskytovateľovi",
    subscriptionChange: "Zmena plánu",
    pack: "Predaný balík kreditov",
  },
  subject: {
    purchaseCluster:
      "Možná séria podvodov: {{payments}} platieb, {{names}} mien",
    subscriptionNew:
      "Nové predplatné: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Návrat predplatného: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Obnovenie: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRefused:
      "Obnovenie zamietnuté: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRecovered:
      "Obnovenie nakoniec zaplatené: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionLost:
      "Obnovenie stratené: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Presun: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Zmena plánu: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Balík: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  refusal: {
    subscriptionRefused: "Netreba nič robiť. Zaplatiť sa dá do {{date}}.",
    subscriptionRecovered: "Nakoniec zaplatené. Termín bol do {{date}}.",
    subscriptionLost: "Stratené. Termín bol do {{date}}.",
    text: "Prvé zamietnutie {{date}}. Dôvod banky: {{reason}}",
  },
  reason: {
    funds: "málo peňazí alebo prekročený limit karty",
    bankDeclined: "banka zamietla bez udania dôvodu",
    notAllowed: "karta túto platbu nedovoľuje",
    security: "zablokované pre bezpečnostné riziko",
    cardDetails: "nesprávne alebo neplatné údaje karty",
    verificationFailed: "overenie v banke zlyhalo",
    verificationExpired: "čas na overenie v banke vypršal",
    reviewVoided: "zastavila to kontrola rizika, naša alebo poskytovateľa",
    other: "iný dôvod",
    none: "žiadny neuvedený",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Držitelia kariet pri pokusoch o platbu",
    failed: "Zamietnutá",
    open: "Otvorená",
    paid: "Zaplatená",
    refunded: "Vrátená",
  },
  section: {
    who: "Kto",
    source: "Odkiaľ prišiel",
    value: "Hodnota",
    risk: "Riziko",
  },
  row: {
    user: "Používateľ",
    offer: "Kúpil",
    payment: "Platba",
    previous: "Predtým",
    firstSource: "Prvý kontakt",
    landing: "Vstupná stránka",
    referrer: "Odkazujúca stránka",
    lastCampaign: "Posledný kontakt z kampane",
    lastPage: "Posledná stránka pred platbou",
    signupPath: "Registrácia",
    localeCountry: "Jazyk / krajina",
    device: "Zariadenie",
    timeline: "Časová os",
    purchases: "Predchádzajúce nákupy",
    revenue: "Celkové tržby",
    usedLastMonth: "Kredity minuté za posledný mesiac",
    nextRenewal: "Ďalšie obnovenie",
    usedSinceRefusal: "Kredity minuté od zamietnutia",
    balance: "Zostatok kreditov",
    balanceAfterPurchase: "Zostatok kreditov po nákupe",
    firstModel: "Prvý model",
    topModel: "Najpoužívanejší model",
    abuse: "Signály",
    admin: "Admin",
  },
  value: {
    month: "{{number}}. mesiac",
    year: "{{number}}. rok",
    endsOn: "končí {{date}}",
    partialPayment: "čiastočná platba",
    signupAt: "registrácia {{date}}",
    paymentVia: "{{amount}} cez {{provider}}",
    none: "žiadne",
    unknown: "neznáme",
    noLanding: {
      api: "registrácia cez API alebo skript, bez návštevy v prehliadači",
      noVisit: "žiadna návšteva v prehliadači nezaznamenaná",
      noLead: "žiadny prepojený lead",
    },
    direct: "Priamo",
    firstVisit: "prvá návšteva {{date}}",
    signup: "registrácia +{{duration}}",
    payment: "platba +{{duration}}",
    purchases: "{{count}} pred týmto",
    topModel: "{{model}} ({{credits}} kreditov)",
    openUser: "Otvoriť používateľa",
    openBilling: "Fakturácia",
  },
  sourceKind: {
    search: "vyhľadávač",
    ai: "AI asistent",
    referral: "odporúčací kód",
    campaign: "kampaň",
    website: "web",
    direct: "priamo",
  },
  abuse: {
    disposable: "jednorazová e-mailová doména",
    sharedNetwork: "zdieľa sieť s {{count}} ďalšími účtami",
    hosting: "hostingová / VPN sieť (ASN {{asn}})",
  },
  footer: "Interný ops mail. Žiadne IP adresy, e-mail maskovaný.",
};
