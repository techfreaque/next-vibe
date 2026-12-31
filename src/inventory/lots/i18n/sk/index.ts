import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lotValueByCurrency: "Hodnota šarží",
  },
  tags: {
    inventory: "zasoby",
    lots: "sarze",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Šarža",
    SERIAL: "Sériové číslo",
  },
  status: {
    OPEN: "Na sklade",
    DEPLETED: "Spotrebovaná",
    EXPIRED: "Expirovaná",
    QUARANTINED: "Zablokovaná",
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
      "Každá dodávka s číslom šarže: koľko z nej zostáva, čo stála a kedy exspiruje.",
    success: "Šarže načítané",
    empty: "Zatiaľ žiadne šarže",
    receiveAction: "Prijať šaržu",
    consumeAction: "Vydať tovar",
    back: "Späť",
    openLabel: "Na sklade",
    expiringLabel: "Po exspirácii alebo tesne pred ňou",
    emptyHint:
      "Prijmite tovar s číslom šarže alebo sériovým číslom. Potom uvidíte, čo exspiruje a čo zostáva.",
  },
  receive: {
    title: "Prijať šaržu alebo sériové číslo",
    titleShort: "Prijať šaržu",
    description:
      "Naskladní dodanú šaržu alebo jeden očíslovaný kus s nákladmi a dátumom expirácie.",
    success: "Naskladnené",
    receivedNotice:
      "Prijatá šarža {{lotNumber}} ({{quantity}} ks) do {{warehouseName}}.",
    submitAction: "Prijať šaržu",
    sectionTitle: "Čo prišlo",
    backToList: "Všetky šarže",
    receiveAnother: "Prijať ďalšiu",
    moreTitle: "Ďalšie údaje",
  },
  consume: {
    title: "Vydať najprv najstarší tovar",
    titleShort: "Vydať tovar",
    description: "Odoberie tovar z najstarších šarží a zaúčtuje jeho cenu.",
    success: "Tovar vydaný",
    consumedNotice:
      "Vydané {{quantity}} zo šarží: {{sliceCount}}, cena {{totalCost}}.",
    replayNotice:
      "Idempotentné opakovanie: vrátená existujúca FIFO alokácia pre kľúč {{idempotencyKey}}.",
    submitAction: "Vydať",
    sectionTitle: "Čo vydávate?",
    slicesTitle: "Z týchto šarží",
    backToList: "Všetky šarže",
    consumeAnother: "Ďalší výdaj",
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
    trackingType: "Sledované podľa",
    lotNumber: "Číslo šarže",
    serialNumber: "Sériové číslo",
    receivedAt: "Prijaté dňa",
    expiresAt: "Dátum exspirácie",
    initialQty: "Prijaté",
    remainingQty: "Na sklade",
    quantity: "Množstvo",
    unitCostCents: "Jedn. cena (centy)",
    unitCost: "Jednotková cena",
    totalCostCents: "Celková cena (centy)",
    totalValue: "Hodnota",
    weightedUnitCostCents: "Vážené jedn. COGS (centy)",
    currency: "Mena",
    sourceReference: "Doklad",
    movementReference: "Referencia",
    idempotencyKey: "Idempotency kľúč",
    issuedAt: "Vydané dňa",
    includeExpired: "Použiť aj šarže po expirácii",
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
    slices: "Použité šarže",
    total: "Spolu",
    createdAt: "Vytvorené",
    search: "Hľadať",
  },
  placeholders: {
    lotNumber: "napr. LOT-2026-001",
    serialNumber: "Len pre jeden kus s vlastným číslom",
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
      title: "Nedá sa",
      description:
        "Na sklade nie je dosť tovaru alebo sa sériové číslo už používa.",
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
      "V sklade nie je toľko tohto produktu. Zadajte menšie množstvo alebo najprv prijmite tovar.",
    mixedCurrency:
      "Tieto šarže boli kúpené v rôznych menách. Vydajte menšie množstvo, aby sa týkalo len jednej meny.",
  },
};
