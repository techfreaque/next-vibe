import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platba",
    dashboard: "prehľad",
  },
  title: "Obchodné doklady",
  get: {
    title: "Prehľad platieb",
    titleShort: "Prehľad",
    description: "Prehľad vydaných a prijatých faktúr a úhrad",
    companyId: {
      label: "Firma",
      description: "Firma, ktorej údaje sa zobrazia v prehľade",
    },
    period: "Obdobie",
    noCompany:
      "Zatiaľ nepatríte do žiadnej firmy. Založte si ju alebo požiadajte o pozvánku.",
    actions: {
      newQuote: "Nová cenová ponuka",
      newInvoice: "Nová faktúra",
    },
    links: {
      invoices: "Všetky faktúry",
      quotes: "Cenové ponuky",
      bills: "Dodávateľské faktúry",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné parametre požiadavky",
      },
      network: {
        title: "Chyba siete",
        description: "Chyba sieťového pripojenia",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Musíte byť členom tejto firmy.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Firma sa nenašla",
      },
      server: {
        title: "Chyba servera",
        description: "Nastala interná chyba servera.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Údaje sa medzičasom zmenili.",
      },
    },
    success: {
      title: "Úspech",
      description: "Údaje prehľadu boli načítané.",
    },
  },
};
