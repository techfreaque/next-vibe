import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Účtovníctvo",
  },
  get: {
    title: "Čísla z účtovníctva",
    titleShort: "Čísla",
    description:
      "Stav pokladnice a bánk, zisk a stav kníh ako čísla pre prehľady.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej prehľad sa má zobraziť",
      },
      range: "Obdobie",
      figures: "Len tieto čísla",
    },
    figures: {
      cashBalance: {
        label: "Pokladnica a bankové účty",
        description:
          "Zaúčtovaný stav všetkých pokladníc a bankových účtov k dnešku",
        lastPosted:
          "Posledný zaúčtovaný pokladničný/bankový zápis: {{timestamp}}",
      },
      profit: {
        label: "Zisk",
        description: "Výnosy mínus náklady zo zaúčtovaných zápisov do dneška",
      },
      income: {
        label: "Výnosy",
        description: "Zaúčtované výnosy do dneška",
      },
      costs: {
        label: "Náklady",
        description: "Zaúčtované náklady do dneška",
      },
      resultByMonth: {
        label: "Výnosy a náklady po mesiacoch",
        description: "Zaúčtované výnosy, náklady a zisk za každý mesiac",
      },
      books: {
        label: "Stav kníh",
        description:
          "Dnes otvorené obdobie a zápisy, ktoré ešte nie sú zaúčtované",
        currentPeriod: "Aktuálne obdobie",
        noPeriod: "Nie je otvorené žiadne obdobie",
        noPeriodHint: "Pred zaúčtovaním zápisov otvorte účtovné obdobie.",
        reviewPeriods: "Skontrolovať a uzavrieť",
        drafts: "Nezaúčtované návrhy",
      },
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
      title: "Úspech",
      description: "Údaje prehľadu boli načítané.",
    },
  },
};
