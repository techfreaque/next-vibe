import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Zostatok",
    threshold: "Limit",
    elapsed: "Uplynulé hodiny",
    runway: "Odhad zostávajúcich hodín",
    spend: "Výdavky",
    cost: "Náklady poskytovateľa",
    charged: "Prijaté od zákazníkov",
    billed: "Účtované kredity",
    count: "Objednávky bez platby",
    rate: "Podiel",
    average: "Nedávny denný priemer",
    disputes: "Spory",
    refunds: "Vrátené platby",
    cancellations: "Ukončené platené predplatné",
    cap: "Strop výdavkov",
    margin: "Čistá marža",
    ledger: "Evidované náklady",
    unexplained: "Nevysvetlený rozdiel",
    unavailable: "Zostatok u poskytovateľa sa nepodarilo načítať.",
    emptyHosts:
      "{{provider}} už nemá kredit u vlastných hostiteľov: {{hosts}}. Aktuálna cena vstupu a výstupu za 1 mil. tokenov: {{prices}}. Náš zostatok je v poriadku, napíš do {{provider}}.",
    exhausted:
      "Poskytovateľ odmieta požiadavky, pretože jeho limit je vyčerpaný.",
    topUp:
      "Over zostatok a limit API kľúča. Podľa potreby dobi zostatok alebo zvýš limit.",
  },
  action: "Čo urobiť",
  buyers: "Kupujúci",
  paid: "Zaplatené objednávky",
  declined: "Zamietnutia bankou",
  sincePaid: "Hodiny od poslednej platby",
  margins: "Skontrolujte ceny a poplatky pri hlavných zdrojoch nákladov.",
  spend: "Porovnajte výdavky poskytovateľa so záznamami o spotrebe.",
  refunds: "Overte, či majú refundácie spoločnú príčinu.",
  disputes: "Otvorte sporné platby a skontrolujte lehoty na odpoveď.",
  cancellations:
    "Overte, prečo sa platené obdobia skončili. Skontrolujte aj neúspešné obnovenia a uplynutie predplatených období.",
  billing: "Porovnajte faktúru poskytovateľa so záznamami o spotrebe.",
  checkout: "Skontrolujte platbu kartou a platobné webhooky.",
  checkoutDeclined:
    "Skontrolujte, čo spája nedokončené nákupy. Niektoré pokusy sa dostali do banky.",
};
