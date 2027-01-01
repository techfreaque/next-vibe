import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Dobropisy v tomto zozname",
  },
  category: "Dobropisy od dodávateľov",
  tags: {
    vendorCredit: "Dobropisy od dodávateľov",
    ap: "Záväzky",
  },
  enums: {
    status: {
      draft: "Koncept",
      posted: "Zaúčtovaný",
      voided: "Stornovaný",
    },
    allocationKind: {
      bill: "Započítaný s faktúrou",
      refund: "Vrátená platba",
    },
  },
  errors: {
    validation: {
      title: "Skontrolujte dobropis",
      description: "Niektoré údaje chýbajú alebo sú mimo povoleného rozsahu.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description:
        "Prihláste sa, aby ste mohli pracovať s dobropismi od dodávateľov.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to neumožňuje.",
    },
    notFound: {
      title: "Dobropis sa nenašiel",
      description: "Dobropis neexistuje alebo patrí inej firme.",
    },
    server: {
      title: "Chyba servera",
      description: "Dobropis sa nepodarilo uložiť. Skúste to znova.",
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
      title: "V tomto stave to nejde",
      description:
        "Dobropis sa medzitým zmenil. Načítajte ho znova a skúste to ešte raz.",
    },
    notDraft: "Upravovať sa dajú len dobropisy v koncepte.",
    notPosted: "Najprv dobropis zaúčtujte.",
    noLines: "Pridajte aspoň jednu položku so sumou nad 0.",
    supplierRequired: "Vyberte dodávateľa alebo zadajte jeho názov.",
    vendorNotFound: "Tento dodávateľ nepatrí k firme.",
    billNotCreditable:
      "Dobropis sa dá vystaviť len k schváleným alebo uhradeným prijatým faktúram tejto firmy.",
    billLineMismatch: "Táto položka nie je na dobropisovanej faktúre.",
    billLimit: "Dobropis by presiahol celkovú sumu faktúry.",
    lineLimit:
      "Dobropis by prekročil to, čo na položke faktúry zostáva (množstvo alebo suma).",
    unitPriceTooHigh:
      "Dobropisovaná jednotková cena nemôže byť vyššia ako na faktúre.",
    invalidLine:
      "Každá položka potrebuje popis, množstvo nad 0, cenu od 0 a sadzbu dane od 0 do 100 %.",
    accountRequired:
      "Položky bez väzby na faktúru potrebujú nákladový účet, účet zásob alebo účet prijatého tovaru.",
    invalidAccount:
      "Použite aktívny nákladový účet, účet zásob, nákladov budúcich období, dlhodobého majetku alebo prijatého tovaru tejto firmy.",
    invalidProduct: "Tento produkt nie je v katalógu tejto firmy.",
    lineNotFound: "Táto položka nie je na dobropise.",
    originalPosting:
      "Zaúčtovanie dobropisovanej faktúry sa nepodarilo načítať. Skontrolujte účtovný zápis faktúry.",
    missingRate:
      "Pre túto menu chýba kurz k dátumu vystavenia. Najprv doplňte kurz.",
    posting:
      "Dobropis sa nepodarilo zaúčtovať. Skontrolujte, či je účtovné obdobie otvorené a účty existujú.",
    billNotOpen: "Na tejto faktúre už nič nezostáva na úhradu.",
    vendorMismatch: "Faktúra patrí inému dodávateľovi.",
    currencyMismatch: "Faktúra je v inej mene.",
    amountTooHigh: "Suma je vyššia ako zostatok dobropisu alebo faktúry.",
    amountInvalid: "Zadajte sumu nad 0 s najviac 2 desatinnými miestami.",
    refundAccount: "Vyberte aktívny bankový účet alebo pokladnicu tejto firmy.",
    liveAllocations:
      "Najprv zrušte započítania a vrátenia peňazí tohto dobropisu.",
    alreadyReversed: "Toto započítanie už bolo zrušené.",
    voidClosedPeriod:
      "Dobropis je zaúčtovaný v uzavretom období, preto ho nemožno stornovať. Opravu zaúčtujte ako novú faktúru alebo dobropis dodávateľa v aktuálnom období.",
    noPeriod: "Pre tento dátum nie je otvorené žiadne účtovné obdobie.",
    alreadyVoided: "Tento dobropis je už stornovaný.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, ktorá dobropis dostala.",
      placeholder: "Vyberte firmu",
    },
    creditNoteId: {
      label: "Dobropis",
      description: "Dobropis od dodávateľa.",
      placeholder: "Vyberte dobropis",
    },
    originalBillId: {
      label: "Dobropisovaná faktúra",
      description:
        "Prijatá faktúra, ktorú tento dobropis opravuje. Položky sa preberú z nej.",
      placeholder: "Vyberte faktúru",
    },
    vendorId: {
      label: "Dodávateľ",
      description: "Dodávateľ, ktorý dobropis vystavil.",
      placeholder: "Vyberte dodávateľa",
    },
    supplierName: {
      label: "Názov dodávateľa",
      description: "Tak, ako je uvedený na dobropise.",
      placeholder: "Dodávateľ s.r.o.",
    },
    supplierVatNumber: {
      label: "IČ DPH dodávateľa",
      description: "IČ DPH dodávateľa, ak je uvedené.",
      placeholder: "SK1234567890",
    },
    creditNoteNumber: {
      label: "Číslo dobropisu",
      description: "Číslo, ktoré dobropisu pridelil dodávateľ.",
      placeholder: "DB-2026-014",
    },
    issueDate: {
      label: "Dátum vystavenia",
      description: "Dátum na dobropise. Zaúčtuje sa k tomuto dátumu.",
    },
    currency: {
      label: "Mena",
      description: "Mena dobropisu.",
      placeholder: "EUR",
    },
    reason: {
      label: "Dôvod",
      description:
        "Prečo vám dodávateľ dobropisuje: vrátenie tovaru, zľava z ceny, bonus.",
      placeholder: "2 stoličky vrátené pre poškodenie",
    },
    lines: {
      label: "Položky",
      description:
        "Čo sa dobropisuje. Pri faktúre nechajte prázdne a dobropisuje sa všetko, čo je na nej ešte otvorené.",
    },
    originalBillLineId: {
      label: "Položka faktúry",
      description: "Položka faktúry, ktorú táto položka dobropisuje.",
    },
    description: {
      label: "Popis",
      description: "Čo sa dobropisuje.",
      placeholder: "Bonus za Q4",
    },
    accountId: {
      label: "Účet",
      description:
        "Účet, na ktorý sa dobropis zaúčtuje. Prázdne pri položke faktúry: účet z faktúry.",
      placeholder: "Vyberte účet",
    },
    productId: {
      label: "Produkt",
      description: "Produkt, ak existuje.",
    },
    quantity: {
      label: "Množstvo",
      description: "Koľko jednotiek sa dobropisuje.",
    },
    unitPrice: {
      label: "Jednotková cena (bez DPH)",
      description:
        "Cena bez DPH za jednotku. Prázdne pri položke faktúry: cena z faktúry.",
    },
    taxRate: {
      label: "Sadzba DPH",
      description: "Ako desatinné číslo, 0,23 pre 23 %.",
    },
    lineId: {
      label: "Položka",
      description: "Položka dobropisu, ktorá sa odstráni.",
    },
    billId: {
      label: "Faktúra",
      description: "Otvorená faktúra toho istého dodávateľa v tej istej mene.",
      placeholder: "Vyberte faktúru",
    },
    amount: {
      label: "Suma",
      description: "Suma v mene dobropisu.",
    },
    accountNodeId: {
      label: "Kam ti prišli vrátené peniaze?",
      description:
        "Vyber bankový účet alebo pokladňu. Ak pole necháš prázdne, použije sa hlavný bankový účet.",
      placeholder: "Vyber účet",
    },
    refundDate: {
      label: "Dátum vrátenia",
      description: "Kedy peniaze prišli.",
    },
    allocationId: {
      label: "Započítanie",
      description: "Započítanie alebo vrátenie peňazí, ktoré sa zruší.",
    },
    search: {
      label: "Hľadať",
      description: "Číslo dobropisu, dodávateľ alebo dôvod.",
      placeholder: "Hľadať dobropisy",
    },
    status: {
      label: "Stav",
      description: "Filtrovať podľa stavu.",
      placeholder: "Všetky stavy",
    },
    openOnly: {
      label: "Nie úplne započítané",
      description: "Len zaúčtované dobropisy so zostatkom.",
    },
    page: {
      label: "Strana",
      description: "Číslo strany.",
    },
    pageSize: {
      label: "Na stranu",
      description: "Počet dobropisov na stranu.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Číslo",
    supplierName: "Dodávateľ",
    supplierVatNumber: "IČ DPH",
    issueDate: "Dátum",
    currency: "Mena",
    status: "Stav",
    subtotal: "Bez DPH",
    taxAmount: "DPH",
    total: "Spolu",
    remaining: "Zostávajúci kredit u dodávateľa",
    allocated: "Odpočítané z faktúr",
    reason: "Dôvod",
    originalBillOpen: "Zostáva uhradiť na tejto faktúre",
    openAfterPosting: "Zostáva uhradiť po zaúčtovaní",
    originalBillNumber: "Dobropisovaná faktúra",
    journalEntryNumber: "Účtovný zápis",
    canWrite: "Dá sa upraviť",
    count: "Dobropisy",
    postedAt: "Zaúčtované",
    voidedAt: "Stornované",
    allocationKind: "Druh",
    billNumber: "Faktúra",
    amount: "Suma",
    allocatedAt: "Dátum",
    reversedAt: "Zrušené",
    billOpenAmount: "Na faktúre zostáva",
  },
  create: {
    title: "Nový dobropis od dodávateľa",
    titleShort: "Nový dobropis",
    description:
      "Zaevidujte dobropis od dodávateľa: k faktúre alebo ako samostatný bonus.",
    success: {
      title: "Dobropis uložený ako koncept",
      description: "Skontrolujte položky a potom ho zaúčtujte.",
    },
    widget: {
      fromBill: "K faktúre",
      free: "Ďalšie položky",
      billLines: "Položky faktúry",
      creditQuantity: "Dobropisované množstvo",
      quantityLimit: "Zadaj najviac {{quantity}}, teda množstvo z faktúry.",
      left: "Zostáva",
      addLine: "Pridať položku",
      removeLine: "Odstrániť",
      needsAmount: "Najprv zadajte sumu.",
      submit: "Uložiť koncept",
      openNote: "Otvoriť dobropis",
      back: "Späť",
      emptyLinesHint: "Zadajte, koľko kusov dodávateľ dobropisuje.",
      amountQuestion: "Koľko dodávateľ dobropisuje?",
      more: "Mena a IČ DPH",
      otherRate: "Iná sadzba",
    },
  },
  update: {
    title: "Upraviť dobropis",
    titleShort: "Upraviť",
    description: "Zmeňte číslo, dátum, IČ DPH alebo dôvod konceptu.",
    success: {
      title: "Dobropis upravený",
      description: "Koncept bol uložený.",
    },
    widget: {
      submit: "Uložiť",
    },
  },
  lineAdd: {
    title: "Pridať položku dobropisu",
    titleShort: "Pridať položku",
    description: "Pridajte položku do konceptu dobropisu od dodávateľa.",
    success: {
      title: "Položka pridaná",
      description: "Súčty sa prepočítali.",
    },
    widget: {
      submit: "Pridať položku",
    },
  },
  lineRemove: {
    title: "Odstrániť položku dobropisu",
    titleShort: "Odstrániť položku",
    description: "Odstráňte položku z konceptu dobropisu od dodávateľa.",
    success: {
      title: "Položka odstránená",
      description: "Súčty sa prepočítali.",
    },
    widget: {
      consequence: "Položka sa z konceptu vymaže.",
      submit: "Odstrániť položku",
    },
  },
  post: {
    title: "Zaúčtovať dobropis",
    titleShort: "Zaúčtovať",
    description:
      "Zaúčtujte dobropis: záväzky klesnú, náklad a DPH na vstupe sa opravia.",
    success: {
      title: "Dobropis zaúčtovaný",
      description: "Dobropis je už zaúčtovaný.",
    },
    widget: {
      consequence:
        "Zaúčtovaním sa dobropis odpočíta z dlžnej sumy na priradenej faktúre. Zvyšok môžeš zaevidovať ako vrátené peniaze alebo použiť na inú neuhradenú faktúru.",
      paidConsequence:
        "Táto faktúra je uhradená. Po zaúčtovaní môžeš zaevidovať vrátené peniaze alebo použiť dobropis na inú neuhradenú faktúru.",
      stockHint:
        "Dobropis nemení stav zásob. Vrátený tovar zaúčtujte ako skladový pohyb.",
      submit: "Zaúčtovať",
    },
  },
  allocate: {
    title: "Započítať dobropis s faktúrou",
    titleShort: "Započítať s faktúrou",
    description:
      "Započítajte zostatok dobropisu s otvorenou faktúrou toho istého dodávateľa.",
    success: {
      title: "Dobropis započítaný s faktúrou",
      description: "Suma na úhradu faktúry klesla.",
    },
    widget: {
      consequence:
        "Otvorená suma faktúry klesne o túto čiastku. Keď nič nezostane, faktúra je uhradená.",
      submit: "Započítať",
    },
  },
  refund: {
    title: "Zaevidovať vrátenie peňazí od dodávateľa",
    titleShort: "Vrátenie peňazí",
    description: "Dodávateľ vám vyplatil zostatok dobropisu.",
    success: {
      title: "Vrátenie zaúčtované",
      description: "Vrátené peniaze sú zaevidované na vybranom účte.",
    },
    widget: {
      reference: "Referencia z bankového výpisu (nepovinná)",
      amountLimit: "Zadaj najviac {{amount}}.",
      account: "Kam prišli peniaze?",
      chooseAccount: "Vyber bankový účet alebo pokladňu",
      consequence: "Vrátená suma sa odpočíta z dobropisu u tohto dodávateľa.",
      submit: "Zaúčtovať vrátenie",
    },
  },
  void: {
    title: "Stornovať dobropis",
    titleShort: "Stornovať",
    description:
      "Zrušte dobropis. Zaúčtovaný dobropis dostane stornovací zápis.",
    success: {
      title: "Dobropis stornovaný",
      description: "Zaúčtovanie bolo stornované.",
    },
    widget: {
      consequence:
        "Dobropis prestane platiť a jeho zaúčtovanie sa zruší. Najprv zrušte jeho použitie na faktúrach a vrátené platby.",
      submit: "Stornovať",
    },
  },
  allocationReverse: {
    title: "Zrušiť použitie dobropisu",
    titleShort: "Zrušiť",
    description:
      "Zrušte započítanie s faktúrou alebo vrátenie peňazí, aby bol zostatok dobropisu opäť voľný.",
    success: {
      title: "Použitie zrušené",
      description: "Zostatok dobropisu je opäť k dispozícii.",
    },
    widget: {
      consequence:
        "Ak sa dobropis použil na faktúru, tá je opäť otvorená. Ak išlo o vrátenie peňazí, zaúčtovanie na bankovom účte sa zruší.",
      submit: "Zrušiť",
    },
  },
  get: {
    title: "Dobropis od dodávateľa",
    titleShort: "Dobropis",
    description:
      "Jeden dobropis od dodávateľa s položkami, započítaniami a zápismi.",
    success: {
      title: "Dobropis načítaný",
      description: "Dobropis bol načítaný.",
    },
    widget: {
      select: "Otvoriť",
      back: "Späť",
      post: "Zaúčtovať",
      edit: "Upraviť",
      addLine: "Pridať položku",
      removeLine: "Odstrániť",
      void: "Stornovať",
      reverse: "Zrušiť",
      supplierAction: "Čo urobil dodávateľ?",
      billSettled:
        "Táto faktúra už je zaplatená. Ak ti peniaze prišli späť na účet, zaznamenaj tu vrátenie platby.",
      moneyReturned: "Zaznamenať vrátenie peňazí",
      creditApplied: "Odpočítal sumu z faktúry",
      openBill: "Otvoriť faktúru",
      viewCost: "Zobraziť skutočné náklady faktúry",
      openJournal: "Otvoriť zápis",
      supplier: "Dodávateľ",
      document: "Dobropis",
      tabLines: "Položky",
      tabAllocations: "Použité na",
      noLines: "Zatiaľ žiadne položky.",
      noAllocations: "Zatiaľ nezapočítaný.",
      colDescription: "Popis",
      colQuantity: "Mn.",
      colPrice: "Jedn. cena",
      colTax: "DPH",
      colTotal: "Spolu",
      actualCost: "Skutočná cena faktúry",
      returned: "Dostal si späť {{amount}}. Z dobropisu ostáva {{remaining}}.",
      accountFromBill: "Rovnaká kategória nákladov ako na faktúre",
      noValue: "-",
      stockHint: "Dobropis nemení stav zásob.",
    },
  },
  list: {
    title: "Dobropisy od dodávateľov",
    titleShort: "Dobropisy",
    description: "Dobropisy od dodávateľov: čo je započítané a čo zostáva.",
    success: {
      title: "Dobropisy načítané",
      description: "Zoznam bol načítaný.",
    },
    widget: {
      create: "Nový dobropis",
      empty: "Zatiaľ žiadne dobropisy od dodávateľov.",
      presetOpen: "Nie úplne započítané",
      presetDrafts: "Koncepty",
      noMatch: "Žiadne dobropisy s týmto stavom.",
    },
  },
  bill: {
    credited: "Dobropisované",
    creditNotes: "Dobropisy",
    createCreditNote: "Vytvoriť dobropis",
  },
};
