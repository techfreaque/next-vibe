import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Faktúry v tomto zozname",
  },
  duplicates: {
    scheduled: "Pravidelná kontrola",
    current: "Aktuálne zhody",
    lastScheduled: "Posledná pravidelná kontrola {{when}}",
    moreScheduled: "Úplný zoznam nájdete v aktuálnych zhodách.",
    scheduleDescription: "Hľadá známky duplicity v dodávateľských faktúrach.",
    companiesReviewed: "Skontrolované firmy",

    report: "Kontrola duplicít",
    backToBills: "Späť na faktúry",
    chooseCompany: "Vyberte firmu, ktorej faktúry chcete skontrolovať.",
    matches: "Nájdené zhody",
    empty: "Nenašli sa žiadne známky duplicity.",
    exact: "Presná zhoda",
    possible: "Možná duplicita",
    sameOriginal: "Totožný originál v archíve",
    sameReference: "Rovnaký dodávateľ a číslo faktúry",
    similarReference: "Podobné číslo faktúry",
    sameAmountAndDate: "Rovnaká suma a blízke dátumy",
    noReference: "Bez čísla faktúry",
    reversed: "Zaúčtovanie stornované",
    archived: "Originál v archíve",
    source: {
      manual: "Ručne zadané",
      mailbox: "Doručená pošta",
      imported: "Účtovný import",
      bank: "Bankový výpis",
      purchaseOrder: "Objednávka",
      supplierEvidence: "Doklad od dodávateľa",
    },
    postedConflict:
      "Totožná faktúra už bola zaúčtovaná. Doklady porovnáte v kontrole duplicít.",
    previous: "Predchádzajúca strana",
    next: "Ďalšia strana",
  },
  collection: {
    total: "Spolu",
    dateFrom: "Dátum faktúry od",
    dateTo: "Dátum faktúry do",
    unpaid: "Neuhradené",
    needsReview: "Na kontrolu",
    dueWeek: "Splatné do 7 dní",
  },
  tags: {
    payment: "platba",
    bill: "prijatá faktúra",
    ap: "záväzky",
  },
  get: {
    title: "Dodávateľské faktúry",
    titleShort: "Dodávateľské faktúry",
    description:
      "Vyhľadávajte podľa čísla faktúry, dodávateľa alebo ID. Filtrujte podľa firmy alebo stavu.",
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte nastavenie filtrov.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa a zobrazte faktúry.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nie ste členom tejto firmy.",
      },
      conflict: { title: "Konflikt", description: "Konflikt údajov" },
      server: {
        title: "Chyba servera",
        description: "Faktúry sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie.",
      },
      notFound: { title: "Nenašlo sa", description: "Firma sa nenašla" },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Faktúry boli načítané",
      description: "Prijaté faktúry boli načítané.",
    },
    response: {
      totalCount: "Spolu",
      id: "ID",
      supplierName: "Dodávateľ",
      billNumber: "Číslo faktúry",
      billDate: "Dátum vystavenia",
      dueDate: "Dátum splatnosti",
      currency: "Mena",
      billTotal: "Pôvodná suma faktúry",
      actualCost: "Náklady po dobropisoch",
      openAmount: "Zostáva zaplatiť",
      openShort: "{{amount}} neuhradené",
      status: "Stav",
      createdAt: "Vytvorené",
    },
  },
  companyId: {
    label: "Firma",
    description: "Filtrovať podľa firmy",
    placeholder: "UUID firmy",
  },
  search: {
    label: "Hľadať doklady",
    description: "Číslo faktúry, dodávateľ alebo suma",
    placeholder: "Číslo, dodávateľ, suma",
  },
  status: {
    label: "Stav",
    description: "Filtrovať podľa stavu faktúry",
    placeholder: "Všetky stavy",
  },
  page: { label: "Strana", description: "Číslo strany" },
  pageSize: {
    label: "Počet na strane",
    description: "Počet výsledkov na strane",
  },
  enums: {
    billStatus: {
      AWAITING_BANK: "Zaplatené, čaká na výpis z banky",
      DRAFT: "Koncept",
      RECEIVED: "Prijatá",
      APPROVED: "Schválená",
      PAID: "Zaplatená",
      DISPUTED: "Sporná",
      VOIDED: "Stornovaná",
    },
  },
  widget: {
    incomingBills: "Faktúry z e-mailov",
    filters: "Filtre",
    pageCount: "Počet strán",
    back: "Späť",
    title: "Dodávateľské faktúry",
    newBill: "Evidovať prijatú faktúru",
    loading: "Načítavajú sa prijaté faktúry…",
    empty: {
      title: "Žiadne prijaté faktúry",
      hint: "Po doručení faktúry od dodávateľa ju zaevidujte.",
      cta: "Evidovať prijatú faktúru",
    },
    company: {
      select: "Vybrať firmu",
      selected: "Vybraná firma",
    },
    due: "Splatné",
    overdue: "Po splatnosti",
    view: "Zobraziť",
  },
};
