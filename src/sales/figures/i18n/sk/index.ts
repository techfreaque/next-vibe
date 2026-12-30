import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "predaj",
  },
  get: {
    title: "Čísla predaja",
    titleShort: "Čísla",
    description:
      "Otvorené ponuky, objednávky, predaj a čakajúce doklady ako čísla pre prehľady.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej predaj chcete vidieť.",
      },
      range: "Obdobie",
      figures: "Len tieto čísla",
    },
    figures: {
      commissionAttribution: "Provízie podľa obchodníkov",
      commissionSummary: "Spolu",
      productProfit: {
        unknown:
          "Hrubý zisk sa nedá vypočítať. Pri žiadnom produkte nie sú za toto obdobie evidované náklady na všetky predaje a vratky.",
        label: "Hrubý zisk podľa zaúčtovaných nákladov na tovar",
        description:
          "Predaj pred daňou po dobropisoch mínus evidované náklady na tovar. Zisk sa zobrazí len pri zodpovedajúcom pokladničnom skladovom pohybe v mene firmy ku každému predaju a vráteniu produktu. Faktúry nie sú priamo prepojené so skladovými nákladmi. Režijné náklady sa nezapočítavajú.",
        sales: "Čistý predaj",
        cost: "Evidované náklady na tovar",
        missing: "Predaje alebo vratky bez priradených nákladov",
      },
      productRevenue: {
        label: "Tržby z predaja pred daňou po odpočítaní dobropisov",
        description:
          "Zoradí produkty podľa meny a zaúčtovaného predaja z faktúr a pokladne za zvolené obdobie po odpočítaní dobropisov a vratiek. Náklady sa nezapočítavajú. Dobropisy bez produktu sa zobrazujú samostatne.",
        product: "Produkt",
        rank: "Poradie",
        unallocated: "Dobropisy bez produktu",
      },
      openQuotes: {
        label: "Otvorené ponuky",
      },
      quotedAmount: {
        label: "V ponukách, zatiaľ bez objednávky",
      },
      ordersToShip: {
        label: "Na expedíciu",
      },
      ordersToInvoice: {
        label: "Na fakturáciu",
      },
      confirmedOrders: {
        label: "Objednávky",
      },
      soldAmount: {
        label: "Predané",
      },
      salesByMonth: {
        label: "Predaje podľa mesiacov",
      },
      requestList: {
        label: "Dopyty",
      },
      draftOrderList: {
        label: "Rozpracované objednávky",
      },
      orderToInvoiceList: {
        label: "Na fakturáciu",
      },
      latestDocuments: {
        label: "Najnovšie objednávky a ponuky",
      },
      commission: {
        label: "Provízia",
        description: "Zárobok obchodníkov za obdobie",
      },
      commissionByPerson: {
        label: "Provízia podľa obchodníka",
        description: "Predaj a provízia každej osoby za obdobie",
      },
    },
    columns: {
      salesperson: "Obchodník",
      number: "Číslo",
      kind: "Druh",
      customer: "Zákazník",
      date: "Dátum",
      total: "Spolu",
      sales: "Predaje",
      request: "Dopyt",
      stage: "Fáza",
      status: "Stav",
      value: "Hodnota",
    },
    kinds: {
      quote: "Ponuka",
      order: "Objednávka",
    },
    links: {
      quotes: "Všetky ponuky",
      orders: "Všetky objednávky",
      sales: "Všetky predaje",
      requests: "Všetky dopyty",
    },
    errors: {
      validation: {
        title: "Skontrolujte údaje",
        description: "ID firmy nie je platné.",
      },
      unauthorized: {
        title: "Najprv sa prihláste",
        description: "Prihláste sa, aby ste videli svoj predaj.",
      },
      forbidden: {
        title: "Do tejto firmy nemáte prístup",
        description: "Nie ste členom tejto firmy.",
      },
      conflict: {
        title: "Údaje sa zmenili",
        description:
          "Počas načítania sa niečo zmenilo. Načítajte prehľad znova.",
      },
      server: {
        title: "Predaj sa nepodarilo načítať",
        description: "Server nenačítal prehľad. Skúste to znova.",
      },
      unknown: {
        title: "Niečo sa pokazilo",
        description: "Prehľad sa nepodarilo načítať. Skúste to znova.",
      },
      network: {
        title: "Bez pripojenia",
        description: "Skontrolujte internetové pripojenie a skúste to znova.",
      },
      notFound: {
        title: "Firma sa nenašla",
        description: "Táto firma neexistuje alebo bola odstránená.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv zmeny uložte alebo zahoďte.",
      },
    },
    success: {
      title: "Prehľad predaja načítaný",
      description: "Vaše aktuálne ponuky a objednávky.",
    },
  },
};
