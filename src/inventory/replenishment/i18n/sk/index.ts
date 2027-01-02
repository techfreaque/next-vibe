import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "sklad",
    replenishment: "doplnenie zásob",
    reorderRule: "minimálna zásoba",
  },
  fields: {
    companyId: {
      label: "Spoločnosť",
      description: "Spoločnosť, ktorej zásoby dopĺňate.",
      placeholder: "Vyberte spoločnosť",
    },
    warehouseId: {
      label: "Sklad",
      description: "Sklad, pre ktorý sa tovar objednáva.",
      placeholder: "Vyberte sklad",
    },
    productId: {
      label: "Produkt",
      description: "Produkt, na ktorý sa pravidlo vzťahuje.",
      placeholder: "Vyberte produkt",
    },
    vendorId: {
      label: "Dodávateľ",
      description: "Zobraziť iba produkty objednávané u tohto dodávateľa.",
      placeholder: "Vyberte dodávateľa",
    },
    noVendor: {
      label: "Bez dodávateľa",
      description: "Zobraziť iba produkty bez platnej ceny dodávateľa.",
    },
    search: {
      label: "Hľadať",
      description: "Názov produktu, SKU alebo sklad.",
      placeholder: "Hľadať produkty",
    },
    reorderPoint: {
      label: "Minimálna zásoba",
      description:
        "Objednať, keď predpokladaná zásoba (na sklade mínus rezervované plus objednané) klesne pod túto hodnotu. Prázdne pole pravidlo odstráni.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Objednávacie množstvo",
      description:
        "Toľko sa objedná najmenej. Ak chýba do minimálnej zásoby viac, doplnenie zásob objedná viac.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Riadky na objednanie",
      description:
        "Riadky prehľadu, ktoré sa objednajú. Prázdne pole objedná každý riadok s dodávateľom.",
    },
  },
  response: {
    id: "ID",
    productName: "Produkt",
    sku: "SKU",
    warehouseName: "Sklad",
    onHand: "Na sklade",
    reserved: "Rezervované",
    onOrder: "Objednané alebo na ceste",
    projected: "Po dodaní",
    reorderPoint: "Minimum",
    reorderQuantity: "Objednávacie množstvo",
    suggestedQuantity: "Objednať",
    vendorName: "Dodávateľ",
    unitPrice: "Jednotková cena",
    currency: "Mena",
    leadTimeDays: "Dodacia lehota (dni)",
    expectedDate: "Očakávané dodanie",
    noVendor: "Bez dodávateľa",
    canWrite: "Možno upraviť",
    hasRule: "Pravidlo nastavené",
  },
  report: {
    title: "Čo doobjednať",
    titleShort: "Čo doobjednať",
    description: "Produkty pod minimom, koľko objednať a od koho.",
    success: {
      title: "Prehľad doplnenia zásob načítaný",
      description: "Tieto produkty treba objednať.",
    },
    widget: {
      configuredQuantity: "Nastavené množstvo objednávky: {{quantity}}",
      orderAll: "Objednať všetko",
      order: "Objednať",
      empty:
        "Nie je čo doobjednať. Každý produkt s pravidlom je nad svojím minimom.",
      noVendor: "Bez dodávateľa",
      noCompany: "Zatiaľ nie ste členom žiadnej spoločnosti.",
      onOrderNote:
        "Zoznam zahŕňa produkty s minimálnou zásobou. Počítajú sa otvorené objednávky, koncepty aj prebiehajúce presuny.",
      presetNoVendor: "Bez dodávateľa",
      rules: "Pravidlá doobjednania",
      vendorPrices: "Cenníky dodávateľov",
      leadTime: "{{days}} dní",
      addPrice: "Pridať cenu dodávateľa",
    },
  },
  order: {
    title: "Objednať tieto produkty",
    titleShort: "Objednať",
    description: "Vznikne jeden koncept na dodávateľa a sklad.",
    consequence:
      "Koncepty sa neodosielajú. Skontrolujte ich a odošlite v module Nákup.",
    success: {
      title: "Koncepty nákupných objednávok vytvorené",
      description: "Ďalší krok: skontrolovať a odoslať v module Nákup.",
    },
    response: {
      orders: "Koncepty nákupných objednávok",
      poId: "Nákupná objednávka",
      poNumber: "Číslo objednávky",
      vendorName: "Dodávateľ",
      warehouseName: "Sklad",
      lineCount: "produkty",
      total: "Spolu",
      currency: "Mena",
      withoutVendor: "Neobjednané: chýba dodávateľ",
    },
    widget: {
      net: "{{amount}} bez DPH",
      gross: "{{amount}} s DPH",
      createdOne: "Jeden koncept objednávky je pripravený",
      created: "Vytvorené koncepty objednávok: {{count}}",
      none: "Nie je čo objednať. Každý produkt s pravidlom je pokrytý.",
      open: "Otvoriť",
      skipped: "Preskočené, najprv pridajte cenu dodávateľa:",
      submit: "Vytvoriť koncepty objednávok",
      submitOne: "Vytvoriť koncept objednávky",
      products: {
        one: "{{count}} produkt",
        few: "{{count}} produkty",
        many: "{{count}} produktu",
        other: "{{count}} produktov",
      },
    },
  },
  reorderRuleList: {
    title: "Pravidlá doobjednania",
    titleShort: "Pravidlá doobjednania",
    description:
      "Minimálna zásoba a objednávacie množstvo pre každý produkt a sklad. Podľa nich doplnenie zásob navrhuje objednávky.",
    success: {
      title: "Pravidlá doobjednania načítané",
      description: "Pravidlá doobjednania sú aktuálne.",
    },
    widget: {
      add: "Pridať pravidlo",
      edit: "Upraviť",
      remove: "Odstrániť",
      empty:
        "Zatiaľ žiadne pravidlá doobjednania. Pridajte prvé, aby doplnenie zásob vedelo, kedy objednať.",
      noCompany: "Zatiaľ nie ste členom žiadnej spoločnosti.",
      below: "Pod minimom",
    },
  },
  reorderRuleSet: {
    title: "Nastaviť pravidlo doobjednania",
    titleShort: "Pravidlo doobjednania",
    description:
      "Nastavte minimálnu zásobu a objednávacie množstvo produktu v sklade.",
    success: {
      title: "Pravidlo doobjednania uložené",
      description:
        "Doplnenie zásob počíta s novou minimálnou zásobou a objednávacím množstvom.",
    },
  },
  widget: {
    back: "Späť",
    cancel: "Zrušiť",
    save: "Uložiť pravidlo",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Jedno alebo viac polí chýba alebo je neplatných.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste mohli spravovať doplnenie zásob.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Potrebujete oprávnenie na zápis v sklade tejto spoločnosti.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Tento záznam neexistuje alebo patrí inej spoločnosti.",
    },
    server: {
      title: "Chyba servera",
      description: "Požiadavka zlyhala. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Údaje sa medzitým zmenili. Načítajte stránku znova a skúste to ešte raz.",
    },
    noVendor:
      "Chýba cena dodávateľa pre: {{products}}. Najprv pridajte cenu dodávateľa a potom objednajte znova.",
    warehouseNotFound:
      "Tento sklad neexistuje, je neaktívny alebo patrí inej spoločnosti.",
    productNotFound: "Tento produkt neexistuje alebo patrí inej spoločnosti.",
    invalidRule: "Objednávacie množstvo vyžaduje minimálnu zásobu.",
    noCompany: "Zatiaľ nie ste členom žiadnej spoločnosti.",
    orderFailed:
      "Koncept objednávky pre {{vendor}} sa nepodarilo vytvoriť: {{reason}}",
  },
};
