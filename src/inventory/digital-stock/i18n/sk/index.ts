import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zásoby",
  tags: {
    inventory: "zásoby",
    digital: "digitálne zásoby",
  },
  get: {
    title: "Digitálne zásoby",
    titleShort: "Digitálne zásoby",
    description:
      "Predplatený kredit u každého poskytovateľa AI vedený ako zásoba: zostatok, hodnota, bod objednávky a dobitia a spotreba v každom mesiaci. K tomu plány a balíky, ktoré predávate, s počtom predaných kusov.",
    success: "Digitálne zásoby načítané",
    back: "Späť",
    pickCompany: "Vyberte firmu, aby ste videli jej digitálne zásoby.",
    walletsSection: "Kredit u poskytovateľov",
    walletsHint:
      "Zostatky pochádzajú z hodinových odčítaní u poskytovateľov. Bod objednávky = hranica upozornenia na nízky zostatok.",
    walletsEmpty:
      "Táto firma nemá účty u poskytovateľov. Zobrazia sa, keď jej vo Financiách priradíte poskytovateľa.",
    movementsSection: "Pohyby po mesiacoch",
    movementsHint:
      "Namerané mesiace sčítavajú hodinové odčítania a končia na spočítanom zostatku. Odhadované mesiace berú dobitia z faktúr a bankových riadkov. Prvé odčítanie je inventúra: spotrebu, ktorú náš záznam nezachytil, rozdelíme na tieto mesiace podľa dobití.",
    allProviders: "Všetci poskytovatelia",
    productsSection: "Digitálne produkty",
    productsHint:
      "Digitálne položky v katalógu. Plány a balíky kreditov sa tam zapisujú z cenníka. Predané kusy počítajú zaplatené riadky faktúr v danom roku.",
    productsEmpty: "V katalógu tejto firmy nie sú digitálne produkty.",
    tieHint:
      "Kredit u poskytovateľov má hodnotu {{value}}. Účet nákladov budúcich období ukazuje {{ledger}}: {{gap}} kreditu je stále zaúčtovaných ako náklad.",
    tieOk:
      "Účet nákladov budúcich období sa zhoduje s kreditom u poskytovateľov.",
    autoTopUp: "Automatické dobitie",
    retired: "Vyradené",
    noValue: "Kredity z plánu, bez peňažnej hodnoty",
    creditsUnit: "kredity",
  },
  fields: {
    companyId: "Firma",
    year: "Rok",
    currency: "Mena",
    walletValue: "Kredit spolu",
    prepaidLedgerBalance: "Preddavky v účtovníctve",
    unbookedPrepaid: "Ešte nezaúčtované",
    lowCount: "Nízke alebo prázdne",
    wallets: "Účty",
    movements: "Pohyby",
    products: "Produkty",
    provider: "Poskytovateľ",
    balance: "Zostatok",
    value: "Hodnota",
    reorderPoint: "Bod objednávky",
    status: "Stav",
    lastReading: "Posledné odčítanie",
    receipts: "Dobitia",
    issues: "Spotreba",
    month: "Mesiac",
    opening: "Počiatočný stav",
    adjustments: "Inventúrny rozdiel",
    closing: "Konečný stav",
    closingValue: "Hodnota na konci",
    basis: "Zdroj",
    product: "Produkt",
    sku: "SKU",
    interval: "Fakturácia",
    prices: "Ceny",
    unitsSold: "Predané",
    revenue: "Fakturované",
    lastSold: "Posledný predaj",
  },
  status: {
    ok: "Na sklade",
    low: "Nízke",
    out: "Prázdne",
    unknown: "Bez odčítania",
  },
  basis: {
    measured: "Namerané",
    estimated: "Odhadované",
  },
  interval: {
    MONTHLY: "Mesačne",
    YEARLY: "Ročne",
    oneTime: "Jednorazovo",
  },
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte firmu a rok.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste videli digitálne zásoby.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Zásoby tejto firmy nemôžete vidieť.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Firma neexistuje alebo je neaktívna.",
    },
    conflict: {
      title: "Konflikt",
      description: "Údaje sa zmenili, načítajte znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Digitálne zásoby sa nepodarilo vypočítať.",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Stalo sa niečo neočakávané.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
  },
};
