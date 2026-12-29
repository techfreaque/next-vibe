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
    period: "Obdobie",
    noCompany:
      "Zatiaľ nepatríte do žiadnej firmy. Založte si ju alebo požiadajte o pozvánku.",
    actions: {
      newQuote: "Nová ponuka",
      newOrder: "Nová objednávka",
    },
    links: {
      sales: "Všetky predaje",
      orders: "Všetky objednávky",
      quotes: "Všetky ponuky",
      invoices: "Faktúry",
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
