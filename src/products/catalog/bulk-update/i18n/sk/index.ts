import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "produkty",
  },
  enums: {
    productType: {
      service: "Služba",
      physical: "Fyzický tovar",
      digital: "Digitálny produkt",
    },
  },
  title: "Upraviť vybrané produkty",
  titleShort: "Upraviť produkty",
  description:
    "Nastavte jedno pole naraz vo viacerých produktoch: typ, kategória, aktívny, jednotka, mena alebo sadzba dane.",
  success: {
    title: "Produkty aktualizované",
    description: "Pri každom vybranom produkte vidíte, či sa zmenil.",
  },
  fields: {
    ids: "Produkty",
    type: "Typ",
    categoryId: "Kategória",
    isActive: "Aktívny",
    isActiveHint:
      "Neaktívne produkty zostanú na starších dokladoch, na nových sa už neukážu.",
    unit: "Jednotka",
    unitPlaceholder: "napr. kus, hodina, kg",
    currency: "Mena",
    defaultTaxRate: "Predvolená sadzba dane",
    defaultTaxRateHint: "Ako podiel: 0,2 znamená 20 %.",
  },
  response: {
    updated: "Zmenené",
    failed: "Nezmenené",
    results: "Výsledok pre každý produkt",
  },
  errors: {
    noChange: "Vyberte jedno pole, ktoré chcete zmeniť.",
    validation: {
      title: "Skontrolujte hodnotu",
      description: "Hodnota chýba alebo má nesprávny formát.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Najprv sa prihláste",
      description: "Produkty patria k účtu.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Na zmenu firemných produktov potrebujete práva správcu.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Niektoré produkty neexistujú.",
    },
    server: {
      title: "Chyba servera",
      description: "Na našej strane sa niečo pokazilo. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Skúste to znova alebo obnovte stránku.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Iná zmena bola rýchlejšia. Obnovte stránku a skúste to znova.",
    },
  },
};
