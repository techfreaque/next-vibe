import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Predaj",
  tags: {
    sales: "predaj",
    dashboard: "prehľad",
  },
  get: {
    title: "Prehľad predaja",
    titleShort: "Prehľad",
    description:
      "Otvorené ponuky, objednávky na expedíciu a na fakturáciu a čo ste predali tento mesiac.",
    companyId: {
      label: "Firma",
      description: "Firma, ktorej predaj chcete vidieť.",
    },
    response: {
      selectedCompanyId: "Firma",
      canWrite: "Môže vytvárať ponuky a objednávky",
      openQuoteCount: "Otvorené ponuky",
      toDeliverCount: "Na expedíciu",
      toInvoiceCount: "Na fakturáciu",
      confirmedThisMonthCount: "Objednávky tento mesiac",
      moneyByCurrency: "Sumy podľa meny",
      salesByMonth: "Predaje podľa mesiacov tento rok",
      recent: "Najnovšie objednávky a ponuky",
    },
    widget: {
      workQueue: "Úlohy predaja",
      invoiceWork: "Objednávky na fakturáciu: {{count}}",
      invoiceWorkHelp: "Skontrolujte objednávku a vystavte faktúru.",
      reviewOrders: "Skontrolovať objednávky",
      invoices: "Faktúry",
      requests: "Dopyty",
      drafts: "Rozpracované objednávky",
      openRequest: "Otvoriť dopyt",
      allRequests: "Všetky dopyty",
      reviewOrder: "Skontrolovať objednávku",
      loading: "Načítavam predaj...",
      noCompany:
        "Zatiaľ nepatríte do žiadnej firmy. Založte si ju alebo požiadajte o pozvánku.",
      kpiOpenQuotes: "Otvorené ponuky",
      kpiToDeliver: "Na expedíciu",
      kpiToInvoice: "Na fakturáciu",
      kpiConfirmedThisMonth: "Objednávky tento mesiac",
      openQuotesValue: "V ponukách, zatiaľ bez objednávky",
      salesThisMonth: "Predané tento mesiac",
      recent: "Najnovšie objednávky a ponuky",
      noRecent: "Zatiaľ žiadne ponuky ani objednávky. Začnite ponukou.",
      colNumber: "Číslo",
      colKind: "Druh",
      colCustomer: "Zákazník",
      colDate: "Dátum",
      colTotal: "Spolu",
      kindQuote: "Ponuka",
      kindOrder: "Objednávka",
      newQuote: "Nová ponuka",
      newOrder: "Nová objednávka",
      allOrders: "Všetky objednávky",
      allQuotes: "Všetky ponuky",
      salesByMonth: "Predaje podľa mesiacov (tento rok)",
      noSalesThisYear: "Tento rok zatiaľ nie sú žiadne predaje.",
      colMonth: "Mesiac",
      colSales: "Predaje",
      allSales: "Všetky predaje",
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
