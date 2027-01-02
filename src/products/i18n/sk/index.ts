import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "kus",
    box: "škatuľa",
    hour: "hodina",
    pack: "balenie",
    license: "licencia",
    month: "mesiac",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Položka",
    section: "Oddiel",
    unit: "Jednotka",
    noUnit: "Bez jednotky",
    shape: "Čísla položiek, jednotky a oddiely",
    units: {
      H87: "ks",
      HUR: "hod.",
      DAY: "deň",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "sada",
      LS: "paušál",
      C62: "jedn.",
    },
    counted: {
      DAY: { one: "deň", few: "dni", many: "dňa", other: "dní" },
      HUR: { one: "hod.", few: "hod.", many: "hod.", other: "hod." },
      SET: { one: "sada", few: "sady", many: "sady", other: "sád" },
      C62: { one: "jedn.", few: "jedn.", many: "jedn.", other: "jedn." },
    },
    searchProduct: "Názov alebo číslo tovaru",
    noProduct: "Nenašiel sa žiadny produkt.",
    supplierPrice: "Cena dodávateľa",
    supplierPricesOnSave: "Ceny dodávateľa sa doplnia pri uložení",
    item: "Tovar alebo služba",
    itemExample: "O čo ide?",
    quantity: "Množstvo",
    unitPrice: "Cena za kus bez dane",
    discount: "Zľava %",
    taxRate: "DPH",
    otherRate: "Iná sadzba",
    total: "Spolu",
    net: "Bez DPH",
    add: "Pridať položku",
    remove: "Odstrániť položku",
    empty: "Zatiaľ žiadne položky. Dajú sa doplniť aj neskôr.",
    invalid: {
      description: "Napíšte, o čo ide.",
      quantity: "Množstvo musí byť väčšie ako 0.",
      unitPrice: "Zadajte cenu.",
      discount: "Skontrolujte zľavu.",
      taxRate: "Skontrolujte sadzbu DPH.",
    },
    pick: "Vybrať produkt",
    linked: "Zo zoznamu produktov",
    unlink: "Odpojiť",
    listPrice: "Cenníková cena",
    noListPrice: "Zatiaľ bez cenníkovej ceny: napíšte cenu",
    pricesLoading: "Načítavajú sa ceny…",
    pricesOnSave: "Cenníkové ceny sa doplnia pri uložení",
  },

  // Product category
  category: "Produkty",

  // Enums
  enums: {
    productType: {
      service: "Služba",
      physical: "Tovar",
      digital: "Digitálny produkt",
    },
  },

  // Product summary (single source of truth)
  summary:
    "Bezplatné mesačné kredity: {{freeCredits}} bez účtu, {{freeCreditsSignedIn}} s bezplatným účtom a {{freeCreditsMax}} s účtom a odberom newslettera. Štyri mesačné plány ponúkajú {{subCredits}} kreditov za {{subPrice}}, {{plusCredits}} za {{plusPrice}}, {{proCredits}} za {{proPrice}} a {{ultraCredits}} za {{ultraPrice}}. Predplatitelia si môžu kedykoľvek dokúpiť balík ({{packCredits}} kreditov za {{packPrice}}). Kredity z balíkov neprepadnú.",

  // Free tier product
  free: {
    name: "Bezplatný plán",
    description: "Začni s bezplatnými kreditmi. Platobnú kartu nepotrebuješ.",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "Mesačné kredity: {{subCredits}}. Dostupné sú všetky četové modely ({{modelCount}}).",
    longDescription:
      "Mesačné predplatné s {{subCredits}} kreditmi pre všetky četové modely ({{modelCount}})",
    price: "Cena mesačného predplatného",
    cta: "Predplatiť si",
    features: {
      credits: "Kredity mesačne: {{subCredits}}",
      allModels: "Všetky četové modely ({{modelCount}})",
      allFeatures: "Všetky funkcie v cene",
      cancel: "Predplatné môžeš kedykoľvek zrušiť",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Balík kreditov",
    description:
      "Dostupný iba s aktívnym predplatným. Kredity z balíka nestrácajú platnosť.",
    longDescription:
      "Míňajú sa ti kredity pred obnovením predplatného? Dokúp si balík. Kredity z balíka pribudnú k mesačným kreditom a nikdy neprepadnú.",
    features: {
      credits: "Kredity v balíku: {{packCredits}}",
      allModels: "V cene sú všetky četové modely ({{modelCount}})",
      allFeatures: "Všetky funkcie v cene",
      multiple: "Kúpiť viac balíkov",
      permanent: "Kredity nikdy neprepadnú",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "Veľký balík kreditov (ukončený predaj)",
    description:
      "Balík už nie je v predaji. Zakúpené kredity zostávajú platné.",
  },
};
