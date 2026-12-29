import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "Podľa hodnoty",
      quantity: "Podľa množstva",
      weight: "Podľa hmotnosti",
    },
  },
  tags: {
    inventory: "sklad",
    landedCost: "vedľajšie obstarávacie náklady",
  },
  list: {
    page: "Strana",
    pageSize: "Záznamov na stranu",
    search: "Hľadať podľa referencie alebo dodávateľa",
    eligibleLots: "Šarže na rozpočítanie nákladov",
    title: "Vedľajšie obstarávacie náklady",
    titleShort: "Vedľajšie náklady",
    description:
      "Doprava, clo a ďalšie náklady na obstaranie pripočítané k prijatému tovaru. Kusy na sklade dostanú vyššiu jednotkovú cenu, už predané kusy idú do nákladov na predaný tovar.",
    success: "Vedľajšie náklady načítané",
    add: "Pripočítať dopravu alebo clo",
    addCost: "Pridať náklad",
    empty: "Zatiaľ žiadne vedľajšie náklady",
    emptyMessage:
      "Priraďte faktúru za dopravu alebo clo k dodávke a uvidíte skutočnú cenu svojich zásob.",
    booked: "Zaúčtované",
    notBooked: "Nezaúčtované",
  },
  allocate: {
    openAllocation: "Otvoriť rozpočítanie",
    retry: "Skúsiť znova",
    noMatchingLots: "Vyhľadávaniu nezodpovedá žiadna šarža.",
    title: "Pripočítať dopravu alebo clo k zásobám",
    titleShort: "Pripočítať vedľajší náklad",
    description:
      "Doprava, clo alebo manipulácia predražujú tovar. Vyberte, ktorého tovaru sa týkajú.",
    success: "Vedľajší náklad uložený",
    done: "{{reference}} pripočítané k zásobám",
    previewTitle: "Zatiaľ nezaúčtované. Skontrolujte rozdelenie.",
    summary:
      "{{inventory}} na zásoby na sklade, {{cogs}} do nákladov na predaný tovar, z účtu {{account}}.",
    sourceSection: "Náklad",
    lotsSection: "Tovar",
    bookingSection: "Účet, dátum a poznámka",
    defaultReference: "Vedľajší náklad",
    journalDescription: "Vedľajší náklad {{reference}}",
    cogsDescription: "Vedľajší náklad {{reference}} na už predaný tovar",
    skip: {
      noPeriods:
        "Nezaúčtované: táto firma nevedie účtovné obdobia. Jednotkové náklady sa zvýšili.",
    },
    errors: {
      billNotFound: "Táto dodávateľská faktúra vo firme neexistuje.",
      billNotBooked:
        "K zásobám sa dajú pripočítať len prijaté, schválené alebo zaplatené faktúry. Najprv faktúru prijmite.",
      billFullyAllocated:
        "Suma bez DPH z tejto faktúry je už celá pripočítaná k zásobám.",
      amountRequired: "Zadajte sumu alebo vyberte faktúru za dopravu či clo.",
      overBill:
        "Suma je vyššia ako zostatok faktúry: {{remaining}} {{currency}}.",
      badLots:
        "Šarže sa nedali prečítať. Jedna šarža na riadok, voliteľne s hmotnosťou: LOT-001 = 120.",
      noLots:
        "Nenašli sa žiadne šarže. Zadajte číslo príjemky alebo čísla šarží.",
      lotNotFound: "Šarža {{lot}} v tejto firme neexistuje.",
      lotAmbiguous: "Číslo šarže {{lot}} existuje viackrát. Použite ID šarže.",
      weightMissing: "Pri šarži {{lot}} chýba hmotnosť.",
      noLotValue:
        "Šarža {{lot}} nemá cenu v mene firmy. Rozpočítajte podľa množstva alebo hmotnosti.",
      zeroBasis: "Všetky šarže majú nulovú hodnotu, množstvo alebo hmotnosť.",
      badAccount: "Na tento účet sa v tejto firme nedá účtovať.",
      accountRequired:
        "Vyberte účet, na ktorý bola zaúčtovaná doprava alebo clo. Faktúra nemá zaúčtovaný nákladový riadok, z ktorého by sa dal vziať.",
      periodClosed:
        "Účtovné obdobie pre tento dátum je uzavreté. Vyberte dátum v otvorenom období.",
      noPeriod:
        "Tento dátum nepokrýva žiadne účtovné obdobie. Najprv ho otvorte.",
      missingAccounts:
        "Najprv si v účtovom rozvrhu založte účet zásob a účet nákladov na predaný tovar.",
      postingFailed: "Účtovný zápis sa nepodarilo zaúčtovať.",
    },
    action: "Pripočítať k hodnote tovaru",
    lotsQuestion: "Ktorého tovaru sa náklady týkajú?",
    lotsSearch: "Produkt, šarža alebo dodávka",
    noLotsYet:
      "Zatiaľ neprišiel tovar so šaržou. Najprv zapíšte príjem s číslom šarže.",
    lotLine:
      "{{lot}}, prijaté {{date}}, zostáva {{left}} z {{received}}, {{value}}",
    weight: "Hmotnosť {{lot}}",
  },
  fields: {
    companyId: "Firma",
    currency: "Mena",
    allocations: "Pripočítané náklady",
    lots: "Šarže",
    billId: "Faktúra za dopravu alebo clo",
    billIdHint:
      "Faktúra, z ktorej náklad pochádza. Ak nezadáte sumu, použije sa jej suma bez DPH.",
    amount: "Suma",
    amountHint: "Suma bez DPH v mene firmy.",
    method: "Rozpočítať podľa",
    methodHint: "Podľa nákupnej hodnoty, počtu kusov alebo zadanej hmotnosti.",
    receipt: "Alebo celá dodávka",
    receiptHint: "Číslo príjmu tovaru. Každý jeho tovar dostane podiel.",
    lotsInput: "Šarže",
    lotsInputHint:
      "Čísla alebo ID šarží, jedno na riadok. Pri rozpočítaní podľa hmotnosti pridajte hmotnosť: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Náklad zaúčtovaný na",
    counterAccountIdHint:
      "Kde je doprava alebo clo teraz zaúčtované. Prázdne použije nákladový účet z faktúry.",
    reference: "Referencia",
    referenceHint:
      "Zobrazí sa v účtovnom zápise. Prázdne použije číslo faktúry.",
    date: "Dátum zaúčtovania",
    dateHint: "Prázdne znamená dnes.",
    datePlaceholder: "2026-12-31",
    note: "Poznámka",
    preview: "Len náhľad",
    previewHint: "Ukáže rozpočítanie bez zaúčtovania. Vypnite a zaúčtujte.",
    inventoryAmount: "Na zásoby",
    cogsAmount: "Do nákladov na predaný tovar",
    journalEntry: "Účtovný zápis",
    skipReason: "Nezaúčtované, lebo",
    supplier: "Dodávateľ",
    lotCount: "Šarže",
    lotNumber: "Šarža",
    product: "Produkt",
    warehouse: "Sklad",
    receivedAt: "Prijaté",
    onHand: "Na sklade / prijaté",
    unitCost: "Jednotková cena",
    landedSoFar: "Doteraz pripočítané",
    basis: "Základ",
    unitCostChange: "Jednotková cena pred → po",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Treba sa prihlásiť",
      description: "Pokračujte po prihlásení.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Na účtovanie vedľajších nákladov potrebujete v tejto firme rolu účtovníka, administrátora alebo vlastníka.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Táto firma alebo šarža neexistuje.",
    },
    server: {
      title: "Niečo sa pokazilo",
      description: "Nič sa neuložilo. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Stalo sa niečo neočakávané. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte zmeny, ktoré ešte nie sú uložené.",
    },
    conflict: {
      title: "Teraz to nejde",
      description:
        "Obdobie je uzavreté alebo sa údaje zmenili. Načítajte stránku znova a skúste to ešte raz.",
    },
  },
};
