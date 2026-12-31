import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Provízia: čo skontrolovať",
    commission: "Zarobená provízia",
  },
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
      commissionAttribution: "Predaje, z ktorých vznikla provízia",
      commissionSummary: "Provízia podľa mien",
      productProfit: {
        label: "Čo ti zostane po nákupe",
        unknown:
          "Zatiaľ sa nedá porovnať žiadny produkt. Doplň chýbajúce nákupné ceny nižšie.",
        description:
          "Poradie v každej mene ukazuje, koľko zostane po odpočítaní nákladov na nákup. Najprv použijeme evidované náklady. Chýbajúce odhadneme podľa ceny za jednotku. Produkty bez výsledku sú naspodku. Nájom a mzdy neodpočítavame.",
        sales: "Predaj bez dane",
        cost: "Evidované náklady na nákup",
        missing: "Chýba nákupná cena",
        amount: "Zostávajúca suma",
        basis: "Základ výpočtu",
        estimated: "Odhad",
        recorded: "Evidované náklady",
        foreignCurrency: "Predaj v inej mene",
        addPrice: "Doplniť nákupnú cenu",
        editPrice: "Zmeniť nákupnú cenu",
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
        label: "Predajné objednávky na fakturáciu",
      },
      confirmedOrders: {
        label: "Potvrdené predajné objednávky",
      },
      soldAmount: {
        label: "Predaná suma",
      },
      salesByMonth: {
        label: "Predaje podľa mesiacov",
      },
      requestList: {
        label: "Dopyty zákazníkov",
      },
      draftOrderList: {
        label: "Rozpracované predajné objednávky",
      },
      orderToInvoiceList: {
        label: "Ktoré predajné objednávky fakturovať",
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
