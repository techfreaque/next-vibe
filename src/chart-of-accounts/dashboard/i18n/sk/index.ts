import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Účtovníctvo",
  },
  title: "Prehľad účtovníctva",
  get: {
    title: "Prehľad účtovníctva",
    titleShort: "Prehľad",
    description:
      "Zobraziť neuhradené zostatky, hotovosť, zisk a aktuálne účtovné obdobie.",
    companyId: {
      label: "Firma",
      description: "Firma, ktorej prehľad sa má zobraziť",
    },
    period: "Obdobie",
    selectCompany: {
      title: "Vyberte spoločnosť, ktorej účtovníctvo chcete zobraziť.",
      message:
        "Vyberte vyššie spoločnosť, aby sa zobrazili zostatky, otvorené obdobie a skratky.",
      action: "Spravovať firmy",
    },
    setup: {
      title: "Nastavte si účtovníctvo",
      message:
        "Pred evidovaním transakcií pripravte účty a daňové nastavenia svojej firmy.",
      askAdmin: "Požiadajte správcu firmy, aby nastavil účtovníctvo.",
      action: "Začať nastavenie",
    },
    actions: {
      newExpense: "Zapísať výdavok",
      newEntry: "Nový zápis",
      createPeriod: "Vytvoriť obdobie",
    },
    groups: {
      daily: "Denná práca a kontrola",
      reports: "Finančné výkazy",
      setup: "Nastavenie a exporty",
    },
    links: {
      bills: "Dodávateľské faktúry",
      invoices: "Faktúry",
      bank: "Párovanie banky",
      journalEntries: "Účtovné zápisy",
      postingReview: "Kontrola zaúčtovania",
      periods: "Účtovné obdobia",
      supplierEvidence: "Doklady dodávateľov",
      profitLoss: "Výkaz ziskov a strát",
      trialBalance: "Obratová predvaha",
      balanceSheet: "Súvaha",
      receivablesAging: "Pohľadávky po splatnosti",
      payablesAging: "Záväzky po splatnosti",
      vatReturn: "Návrh DPH a export",
      taxReport: "Daňový prehľad",
      statutoryStatements: "Účtovná závierka (návrh)",
      journalExport: "Export denníka",
      chartOfAccounts: "Účtový rozvrh",
      exchangeRates: "Výmenné kurzy",
      companies: "Firmy",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Vyžaduje sa prihlásenie",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte zadané údaje.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "K tejto spoločnosti nemáte prístup.",
      },
      server: {
        title: "Chyba servera",
        description: "Prehľad sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt údajov",
      },
      network: {
        title: "Chyba siete",
        description: "Server sa nepodarilo kontaktovať",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Firma sa nenašla",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Prehľad sa načítal",
      description: "Prehľad účtovníctva je pripravený.",
    },
  },
};
