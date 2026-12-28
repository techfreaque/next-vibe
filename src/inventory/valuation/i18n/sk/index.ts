import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "zasoby",
    valuation: "ocenenie",
    ageing: "starnutie",
  },
  buckets: {
    "0-30": "0–30 dní",
    "31-60": "31–60 dní",
    "61-90": "61–90 dní",
    "91-180": "91–180 dní",
    "180+": "180+ dní",
  },
  expiryStatus: {
    EXPIRED: "Expirované",
    EXPIRING_SOON: "Čoskoro expiruje",
    OK: "Platné",
    NONE: "Bez expirácie",
  },
  lotStatus: {
    OPEN: "Otvorená",
    DEPLETED: "Vyčerpaná",
    EXPIRED: "Expirovaná",
    QUARANTINED: "Karanténa",
  },
  report: {
    title: "FIFO ocenenie a starnutie zásob",
    titleShort: "Ocenenie a vek",
    description:
      "Akú hodnotu majú šarže, ako dlho sú na sklade a ktoré čoskoro exspirujú.",
    success: "Prehľad ocenenia zásob načítaný",
    empty: "Zatiaľ žiadny tovar prijatý po šaržiach",
    pickCompany:
      "Vyberte spoločnosť na zobrazenie FIFO ocenenia a starnutia zásob.",
    back: "Späť",
    receiveLotAction: "Prijať šaržu",
    consumeFifoAction: "Vydať FIFO",
    stocktakeAction: "Inventúra",
    totalValueLabel: "FIFO hodnota ({{currency}})",
    openQtyLabel: "Otvorené kusy ({{currency}})",
    expiringSoonLabel: "Čoskoro expiruje (≤ {{days}} d.)",
    expiredLabel: "Expirované šarže",
    ageingSection: "Veková štruktúra zásob ({{currency}})",
    expiryAlertSection: "Upozornenia na expiráciu",
    expiryAlertEmpty:
      "Žiadne šarže nie sú expirované ani neexpirujú do {{days}} dní.",
    warehouseSection: "Ocenenie podľa skladu",
    productSection: "Ocenenie podľa produktu",
    lotSection: "Otvorené FIFO šarže",
    daysLeft: "zostáva {{days}} d.",
    daysPast: "{{days}} d. po expirácii",
    emptyHint:
      "Tento prehľad ukazuje vek šarží a ktoré exspirujú. Hodnotu ostatných zásob nájdete v stave zásob.",
    stockLevels: "Stav zásob",
  },
  fields: {
    companyId: "Spoločnosť",
    warehouseId: "Sklad",
    productId: "Produkt",
    asOfDate: "Ku dňu",
    expiringWithinDays: "Expiruje do (dní)",
    currency: "Mena",
    bucket: "Veková skupina",
    quantity: "Množstvo",
    value: "FIFO hodnota",
    share: "Podiel",
    lotCount: "Šarže",
    warehouseName: "Sklad",
    productName: "Produkt",
    lotNumber: "Číslo šarže",
    serialNumber: "Sériové č.",
    binCode: "Pozícia",
    receivedAt: "Prijaté",
    expiresAt: "Expirácia",
    ageDays: "Vek (dni)",
    unitCost: "Jedn. cena",
    weightedUnitCost: "Vážená jedn. cena",
    expiryStatus: "Stav expirácie",
    status: "Stav",
    currencySummaries: "Súhrny podľa meny",
    warehouseSummaries: "Súhrny podľa skladu",
    productSummaries: "Súhrny podľa produktu",
    lots: "Vrstvy šarží",
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre prístup k oceneniu zásob.",
    },
    validation: {
      title: "Neplatné filtre",
      description: "Skontrolujte spoločnosť, dátum a okno expirácie.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Nemáte oprávnenie zobraziť ocenenie zásob tejto spoločnosti.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Zvolený sklad alebo spoločnosť neboli nájdené.",
    },
    conflict: {
      title: "Konflikt ocenenia",
      description: "Ocenenie zásob pre túto požiadavku nemožno zosúladiť.",
    },
    server: {
      title: "Chyba servera",
      description: "Ocenenie zásob teraz nemožno vypočítať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Pri výpočte ocenenia nastala chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Spojenie bolo prerušené.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny filtrov.",
    },
    invalidDate: "Zadajte platný kalendárny dátum (RRRR-MM-DD).",
  },
};
