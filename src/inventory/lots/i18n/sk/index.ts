import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "zasoby",
    lots: "sarze",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Šarža / Dávka",
    SERIAL: "Sériové číslo",
  },
  status: {
    OPEN: "Otvorená",
    DEPLETED: "Vyčerpaná",
    EXPIRED: "Expirovaná",
    QUARANTINED: "Karanténa",
  },
  expiryStatus: {
    EXPIRED: "Expirovaná",
    EXPIRING_SOON: "Čoskoro expiruje",
    OK: "Platná",
    NONE: "Bez expirácie",
  },
  list: {
    title: "Šarže a sériové čísla",
    titleShort: "Šarže",
    description:
      "Prehľad šarží, sériových kusov, skladových pozícií, vrstiev FIFO a dátumov expirácie.",
    success: "Šarže načítané",
    empty: "Vybraným filtrom nezodpovedajú žiadne vrstvy.",
    receiveAction: "Prijať šaržu",
    consumeAction: "Vydať FIFO",
    back: "Späť",
    allStatuses: "Všetky stavy",
    allTrackingTypes: "Všetky typy",
    totalLabel: "Šarže spolu",
    openLabel: "Otvorené šarže",
    expiringLabel: "Čoskoro expirujú",
    expiredLabel: "Expirované",
  },
  receive: {
    title: "Prijať šaržu / sériové číslo",
    titleShort: "Prijať šaržu",
    description:
      "Zaevidujte príjem šarže alebo sériového čísla s voliteľnou pozíciou a expiráciou.",
    success: "Vrstva šarže prijatá",
    receivedNotice:
      "Prijatá šarža {{lotNumber}} ({{quantity}} ks) do {{warehouseName}}.",
    submitAction: "Prijať šaržu",
    sectionTitle: "Údaje šarže a nákladov",
    backToList: "Všetky šarže",
    receiveAnother: "Prijať ďalšiu",
  },
  consume: {
    title: "Vydať zásoby (FIFO)",
    titleShort: "Výdaj FIFO",
    description:
      "Deterministicky spotrebujte najstaršie otvorené vrstvy FIFO a zaevidujte náklady.",
    success: "FIFO výdaj zaevidovaný",
    consumedNotice:
      "Vydaných {{quantity}} ks z {{sliceCount}} vrstiev za {{totalCost}}.",
    replayNotice:
      "Idempotentné opakovanie: vrátená existujúca FIFO alokácia pre kľúč {{idempotencyKey}}.",
    submitAction: "Vydať FIFO",
    sectionTitle: "Údaje výdaja",
    slicesTitle: "Alokované vrstvy FIFO",
    backToList: "Všetky šarže",
    consumeAnother: "Nový FIFO výdaj",
  },
  fields: {
    counterAccountId: "Protiúčet",
    counterAccountIdHint:
      "Účet, ktorý sa účtuje oproti zásobám. Nechajte prázdne pre predvolený účet predaného tovaru.",
    valuation: "Zaúčtovanie",
    valuationPosted: "Zaúčtované",
    valuationJournalEntryId: "Účtovný zápis",
    valuationReason: "Nezaúčtované, pretože",
    id: "ID šarže",
    companyId: "Spoločnosť",
    warehouseId: "Sklad",
    warehouseName: "Sklad",
    productId: "Produkt",
    productName: "Produkt",
    productSku: "SKU",
    binId: "Pozícia",
    binCode: "Pozícia",
    trackingType: "Typ sledovania",
    lotNumber: "Číslo šarže",
    serialNumber: "Sériové číslo",
    receivedAt: "Prijaté dňa",
    expiresAt: "Expirácia",
    initialQty: "Počiatočné mn.",
    remainingQty: "Zostávajúce mn.",
    quantity: "Množstvo",
    unitCostCents: "Jedn. cena (centy)",
    unitCost: "Jednotková cena",
    totalCostCents: "Celková cena (centy)",
    totalValue: "Hodnota vrstvy",
    weightedUnitCostCents: "Vážené jedn. COGS (centy)",
    currency: "Mena",
    sourceReference: "Zdrojová referencia",
    movementReference: "Referencia pohybu",
    idempotencyKey: "Idempotency kľúč",
    issuedAt: "Vydané dňa",
    includeExpired: "Zahrnúť expirované",
    notes: "Poznámky",
    status: "Stav",
    expiryStatus: "Expirácia",
    daysUntilExpiry: "Dní do expirácie",
    expiringWithinDays: "Expiruje do (dní)",
    asOfDate: "Ku dňu",
    movementId: "ID pohybu",
    quantityOnHand: "Stav na sklade",
    idempotentReplay: "Idempotentné opakovanie",
    lots: "Šarže",
    slices: "FIFO vrstvy",
    total: "Spolu",
    createdAt: "Vytvorené",
  },
  placeholders: {
    lotNumber: "napr. LOT-2026-001",
    serialNumber: "Povinné pre SERIAL (jedinečné na produkt)",
    expiresAt: "RRRR-MM-DD",
    sourceReference: "napr. PO-2026-0142",
    movementReference: "napr. SO-2026-0388",
    idempotencyKey: "Jedinečný kľúč proti duplicitnému výdaju",
    notes: "Voliteľná skladová poznámka",
  },
  errors: {
    missingRate:
      "Pre menu šarže a tento dátum chýba kurz. Doplňte kurz a skúste to znova.",
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre prístup k šaržiam.",
    },
    validation: {
      title: "Neplatné údaje šarže",
      description: "Skontrolujte množstvá, sériové čísla, náklady a dátumy.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie spravovať šarže tejto spoločnosti.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Sklad, produkt, pozícia alebo šarža neboli nájdené.",
    },
    conflict: {
      title: "Skladový konflikt",
      description:
        "Nedostatok dostupných FIFO vrstiev alebo duplicitné sériové číslo.",
    },
    server: {
      title: "Chyba servera",
      description: "Operáciu so šaržami teraz nemožno spracovať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Pri spracovaní šarží nastala chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Spojenie bolo prerušené.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "V tomto formulári máte neuložené zmeny.",
    },
    serialRequiresOne:
      "Sériové položky musia mať množstvo 1 a neprázdne sériové číslo.",
    duplicateSerial:
      "Toto sériové číslo je už pre vybraný produkt v spoločnosti zaregistrované.",
    invalidBin: "Vybraná pozícia nepatrí do zvoleného skladu.",
    invalidDate: "Zadajte platný kalendárny dátum (RRRR-MM-DD).",
    insufficientFifoStock:
      "Nedostatok otvorených FIFO vrstiev na pokrytie požadovaného množstva.",
    mixedCurrency:
      "Dostupné FIFO vrstvy majú rozdielne meny a nemožno ich spojiť.",
  },
};
