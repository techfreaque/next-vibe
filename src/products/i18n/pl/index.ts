import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "sztuka",
    box: "pudełko",
    hour: "godzina",
    pack: "opakowanie",
    license: "licencja",
    month: "miesiąc",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Pozycja",
    section: "Dział",
    unit: "Jednostka",
    noUnit: "Bez jednostki",
    shape: "Pozycje, jednostki i działy",
    units: {
      H87: "szt.",
      HUR: "godz.",
      DAY: "dzień",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "kpl.",
      LS: "ryczałt",
      C62: "jedn.",
    },
    counted: {
      DAY: { one: "dzień", few: "dni", many: "dni", other: "dnia" },
      HUR: { one: "godz.", few: "godz.", many: "godz.", other: "godz." },
      SET: { one: "kpl.", few: "kpl.", many: "kpl.", other: "kpl." },
      C62: { one: "jedn.", few: "jedn.", many: "jedn.", other: "jedn." },
    },
    searchProduct: "Nazwa lub numer artykułu",
    noProduct: "Nie znaleziono produktu.",
    supplierPrice: "Cena dostawcy",
    supplierPricesOnSave: "Ceny dostawcy zostaną dodane przy zapisie",
    item: "Towar lub usługa",
    itemExample: "Co to jest?",
    quantity: "Ilość",
    unitPrice: "Cena za sztukę bez podatku",
    discount: "Rabat %",
    taxRate: "VAT",
    otherRate: "Inna stawka",
    total: "Razem",
    net: "Netto",
    add: "Dodaj pozycję",
    remove: "Usuń pozycję",
    empty: "Nie ma jeszcze pozycji. Można je dodać także później.",
    invalid: {
      description: "Wpisz, czego dotyczy pozycja.",
      quantity: "Ilość musi być większa od 0.",
      unitPrice: "Podaj cenę.",
      discount: "Sprawdź rabat.",
      taxRate: "Sprawdź stawkę VAT.",
    },
    pick: "Wybierz produkt",
    linked: "Z listy produktów",
    unlink: "Odłącz",
    listPrice: "Cena z cennika",
    noListPrice: "Brak ceny w cenniku: wpisz cenę",
    pricesLoading: "Wczytuję ceny…",
    pricesOnSave: "Ceny z cennika zostaną dodane przy zapisie",
  },

  // Product category
  category: "Produkty",

  // Enums
  enums: {
    productType: {
      service: "Usługa",
      physical: "Towar",
      digital: "Cyfrowy",
    },
  },

  // Product summary (single source of truth)
  summary:
    "Oferujemy plan Darmowy (bez konta: {{freeCredits}} kredytów/miesiąc, darmowe konto: {{freeCreditsSignedIn}}, konto z newsletterem: {{freeCreditsMax}}) i cztery plany miesięczne: {{subPrice}} za {{subCredits}} kredytów, {{plusPrice}} za {{plusCredits}}, {{proPrice}} za {{proCredits}} i {{ultraPrice}} za {{ultraCredits}}. Subskrybenci doładują konto w każdej chwili pakietami kredytów ({{packPrice}} za {{packCredits}} kredytów), które nigdy nie wygasają.",

  // Free tier product
  free: {
    name: "Darmowy plan",
    description: "Zacznij z darmowymi kredytami - bez karty kredytowej",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} kredytów miesięcznie ze wszystkimi {{modelCount}} modelami do czatu",
    longDescription:
      "Miesięczna subskrypcja z {{subCredits}} kredytów na wszystkie {{modelCount}} modeli do czatu",
    price: "Ceny subskrypcji miesięcznej",
    cta: "Subskrybuj teraz",
    features: {
      credits: "{{subCredits}} kredytów miesięcznie",
      allModels: "Wszystkie {{modelCount}} modeli do czatu",
      allFeatures: "Wszystkie funkcje włączone",
      cancel: "Anuluj w dowolnym momencie",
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
    name: "Pakiet kredytów",
    description:
      "Dostępny tylko z aktywną subskrypcją. Kredyty z pakietów nie tracą ważności.",
    longDescription:
      "Kończą się kredyty przed odnowieniem? Dokup pakiet. Pakiety dochodzą do kredytów miesięcznych i nigdy nie wygasają.",
    features: {
      credits: "{{packCredits}} kredytów na pakiet",
      allModels: "Wszystkie {{modelCount}} modeli do czatu włączone",
      allFeatures: "Wszystkie funkcje włączone",
      multiple: "Kup wiele pakietów",
      permanent: "Kredyty nigdy nie wygasają",
    },
  },

  // Duży pakiet kredytów: wycofany, widoczny tylko w starych zakupach.
  creditPackLarge: {
    name: "Duży pakiet kredytów (wycofany)",
    description: "Już niedostępny. Kupione kredyty zostają ważne.",
  },
};
