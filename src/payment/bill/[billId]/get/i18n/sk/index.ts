import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "platba", bill: "prijatá faktúra", ap: "záväzky" },
  get: {
    title: "Údaje prijatej faktúry",
    titleShort: "Údaje prijatej faktúry",
    description: "Načítať dodávateľskú faktúru so všetkými položkami",
    billId: {
      label: "ID dodávateľskej faktúry",
      description: "Prijatá faktúra na načítanie",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné ID faktúry",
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
        description: "Faktúru sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie.",
      },
      notFound: {
        title: "Faktúra sa nenašla",
        description: "Faktúra neexistuje.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Faktúra bola načítaná",
      description: "Údaje faktúry boli načítané.",
    },
    response: {
      id: "ID",
      companyId: "ID firmy",
      supplierName: "Dodávateľ",
      supplierVatNumber: "IČ DPH dodávateľa",
      billNumber: "Číslo dodávateľskej faktúry",
      billDate: "Dátum vystavenia",
      dueDate: "Dátum splatnosti",
      currency: "Mena",
      subtotal: "Medzisúčet",
      taxAmount: "DPH",
      total: "Spolu",
      status: "Stav",
      notes: "Poznámky",
      journalEntryId: "Účtovný zápis",
      paidAt: "Dátum úhrady",
      amountPaid: "Doteraz uhradené",
      openAmount: "Zostáva uhradiť",
      createdAt: "Vytvorené",
      updatedAt: "Aktualizované",
      lines: "Položky",
      lineId: "ID položky",
      lineDescription: "Opis",
      quantity: "Množstvo",
      unitPrice: "Jednotková cena",
      expectedVendorTierUnitPrice:
        "Aktuálna jednotková cena dodávateľa pre množstevné pásmo",
      taxRate: "Sadzba DPH",
      lineTaxAmount: "DPH",
      lineTotal: "Spolu",
    },
  },
  enums: {
    existingBooking: {
      LINKED: "Doklad k zaúčtovanej platbe",
      ON_APPROVAL: "Platba je už zaúčtovaná",
      CHOOSE: "Vyberte platbu",
    },
    billStatus: {
      DRAFT: "Koncept",
      RECEIVED: "Prijatá",
      APPROVED: "Schválená",
      PAID: "Zaplatené",
      DISPUTED: "Sporná",
      VOIDED: "Stornovaná",
    },
  },
  widget: {
    existingBooking: {
      linked:
        "Zaplatená {{date}} ({{amount}}). Platba už bola zaúčtovaná, faktúra je k nej pripojená ako doklad. Nič sa nezaúčtovalo dvakrát.",
      onApproval:
        "Zaplatená {{date}} ({{amount}}) a už zaúčtovaná z banky. Schválením sa faktúra pripojí k tomuto zápisu namiesto nového zaúčtovania.",
      choose:
        "Sedí viac zaúčtovaných platieb, najbližšia {{date}} ({{amount}}). Správnu vyberiete pri schvaľovaní.",
      journal: "Zápis: {{numbers}}",
    },
    vendorTierDifference:
      "Jednotková cena na faktúre ({{bill}}) sa líši od aktuálnej ceny dodávateľa pre toto množstevné pásmo ({{tier}}).",
    lineReviewRequired:
      "Súčet položiek sa líši od evidovanej sumy. Pred úpravou alebo schválením skontrolujte pôvodnú dodávateľskú faktúru.",
    removeAction: "Odstrániť",
    removeLine: "Odstrániť {{description}}",
    grossTotal: "Celkom s daňou",
    taxPending:
      "Daň účtovaná dodávateľom zatiaľ nie je známa. Pred prijatím alebo zaúčtovaním faktúry potvrďte sumu podľa dokladu.",
    confirmSupplierTax: "Potvrdiť daň dodávateľa",
    bankDocumentMissing:
      "Dodávateľský doklad chýba. Priraďte ho tu alebo pri schvaľovaní potvrďte celú sumu podľa bankového dokladu.",
    bankDocumentTaxReview:
      "Dodávateľský doklad je priradený po zaúčtovaní. Prípadnú daňovú alebo účtovnú opravu posúďte samostatne. Pôvodný zápis zostáva v platnosti.",
    linkBankDocument: "Priradiť dodávateľský doklad",
    inputVat: "Odpočet DPH",
    taxIncludedCost: "DPH zahrnutá v nákladoch",
    reverseCharge: "Splatná DPH pri prenesení daňovej povinnosti",

    markReceived: "Označiť ako prijatú",
    back: "Späť",
    submit: "Vyhľadať prijatú faktúru",
    billNumber: "Faktúra",
    supplier: "Dodávateľ",
    overdue: "Po splatnosti",
    billDate: "Dátum vystavenia",
    dueDate: "Splatné",
    paidAt: "Zaplatené",
    journalEntry: "Účtovný zápis",
    lineItems: "Položky",
    description: "Opis",
    qty: "Množstvo",
    unitPrice: "Jednotková cena",
    tax: "DPH",
    total: "Spolu",
    subtotal: "Medzisúčet",
    approveBill: "Schváliť dodávateľskú faktúru",
    payBill: "Uhradiť prijatú faktúru",
    addLine: "Pridať položku",
    accountingEvidence: "Účtovné zápisy",
    approvalJournal: "Zaúčtovanie faktúry",
    settlementJournal: "Zaúčtovanie úhrady",
    payments: "Platby",
    reversePayment: "Stornovať platbu",
    paymentReversed: "stornovaná",
    applyAdvance: "Zúčtovať preddavok",
    voidBill: "Stornovať faktúru",
    approveConfirmTitle: "Schváliť túto dodávateľskú faktúru?",
    approveConfirmDescription:
      "Stav faktúry prejde do ďalšej fázy. Po schválení sa vytvorí účtovný zápis. Túto akciu nemožno vrátiť späť.",
    approveConfirmProceed: "Áno, schváliť",
    approveConfirmCancel: "Zrušiť",
    status: {
      draft: "Koncept",
      received: "Prijatá",
      approved: "Schválená",
      paid: "Zaplatené",
      disputed: "Sporná",
      voided: "Stornovaná",
    },
  },
};
