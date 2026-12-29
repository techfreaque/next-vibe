import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Skontrolovať DPH dodávateľa",
    useSupplierVat: "Použiť DPH z faktúry dodávateľa",
    help: "Vyberte DPH z faktúry alebo výpočet dane z bankovej úhrady pri prenesení daňovej povinnosti. Kontrolou nevzniká nárok na odpočet DPH.",
    reason: "Dôvod daňového posúdenia",
    reasonRequired: "Uveďte dôvod daňového posúdenia.",
    unavailable:
      "Kontrola vyžaduje faktúru s DPH prepojenú so zaúčtovanou bankovou úhradou.",
    save: "Uložiť kontrolu DPH",
    saved: "Kontrola DPH je uložená.",
  },
  approvalIntent: "Úkon s faktúrou",
  statusChanged:
    "Stav faktúry sa zmenil. Znova ju otvorte a skontrolujte jej aktuálny stav.",
  approveNow: "Schváliť hneď",
  approveNowHelp: "Zaúčtuje koncept v jednom kroku, nielen zaznamená prijatie.",
  receiveOnly: "Iba označiť ako prijatú",
  receiveBill: "Označiť faktúru ako prijatú",
  supplierDocument: {
    confirmMissing: "Potvrdzujem, že dodávateľský doklad nie je k dispozícii",
    confirmSeparate: "Potvrdzujem, že ide o samostatný výdavok",
    missingHelp:
      "Skontrolujte bankový doklad. Po schválení sa zaúčtuje celá suma bez odpočtu DPH.",
    required:
      "Priraďte dodávateľský doklad alebo potvrďte, že nie je k dispozícii. Na schválenie podľa bankového dokladu potrebujete overenú celú sumu bez zaúčtovania DPH.",
    possibleDuplicate:
      "Návrh z banky alebo dodávateľský doklad má podobné údaje. Priraďte doklad alebo potvrďte, že ide o samostatný výdavok.",
  },
  threeWayMatch: {
    accept: "Akceptovať cenový rozdiel voči objednávke",
    acceptHelp:
      "Cena na faktúre sa líši od objednanej ceny o viac ako 2%. Najprv to overte u dodávateľa.",
    foreignLine:
      'Položka "{{line}}" odkazuje na položku objednávky inej firmy alebo v inej mene.',
    quantity:
      'Položka "{{line}}" fakturuje viac, než sa prijalo a ešte nevyfakturovalo. Najprv prijmite tovar na sklad alebo znížte množstvo.',
    price:
      'Položka "{{line}}" sa líši od objednanej ceny o viac ako 2%. Na schválenie potvrďte cenový rozdiel.',
    missingRate:
      "Pre menu faktúry chýba kurz k dátumu faktúry. Doplňte kurz a schváľte znova.",
    priceDifferenceLine: "Cenový rozdiel: {{line}}",
  },
  reverseCharge: {
    automatic:
      "Pre tohto dodávateľa je nastavená nemecká DPH 19 %. Overte dátum vykázania a prípadne aj základ v EUR.",
    eurBase: "Základ dane v EUR podľa kurzu v § 16 ods. 6 UStG",
    taxDate: "Dátum vykázania DPH podľa § 13b, ak sa líši od dátumu faktúry",
    review:
      "Skontrolujte krajinu dodávateľa. Ak faktúra obsahuje daň, zadajte overený základ dane a sadzbu.",
    title: "Prenesenie daňovej povinnosti (voliteľné)",
    base: "Základ dane v mene faktúry",
    rate: "Sadzba DPH (%)",
    help: "Pri prijatej faktúre nemeckého malého podniku vyplňte obidve hodnoty až po potvrdení prenosu daňovej povinnosti. DPH sa zaúčtuje do nákladov a ako záväzok voči daňovému úradu.",
    invalid:
      "Zadajte potvrdený základ a sadzbu dane pre prijatú faktúru v nemeckom režime malého podniku.",
    cost: "Neodpočítateľná DPH pri prenesení daňovej povinnosti",
  },
  existingBooking: {
    title: "Platba je už zaúčtovaná",
    choice: "Banková platba k tejto faktúre",
    choiceHelp:
      "K tejto faktúre sedí viac zaúčtovaných platieb. Vyberte tú správnu.",
    chooseRequired:
      "Sedí viac zaúčtovaných platieb. Vyberte jednu a schváľte znova.",
    choiceUnavailable:
      "Táto platba už k faktúre nesedí. Načítajte faktúru znova a vyberte ešte raz.",
    onApproval:
      "Zaplatená {{date}} ({{amount}}) a už zaúčtovaná z banky. Schválením sa faktúra pripojí k tomuto zápisu ako doklad. Nič sa nezaúčtuje dvakrát.",
    linkedResult:
      "Faktúra pripojená k platbe z {{date}} ({{amount}}). Bez nového zápisu.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: { payment: "platba", bill: "prijatá faktúra", ap: "záväzky" },
  enums: {
    billSettlement: {
      LEDGER: "Zaúčtovaná ako dodávateľská faktúra",
      EXISTING_BOOKING: "Pripojená k bankovému zápisu",
    },
    billStatus: {
      DRAFT: "Koncept",
      RECEIVED: "Prijatá",
      APPROVED: "Schválená",
      PAID: "Zaplatená",
      DISPUTED: "Sporná",
      VOIDED: "Stornovaná",
    },
  },
  post: {
    title: "Schváliť faktúru",
    titleShort: "Schváliť faktúru",
    description: "Skontroluj faktúru od dodávateľa a schváľ ju na úhradu.",
    billId: {
      label: "ID dodávateľskej faktúry",
      description: "Dodávateľská faktúra na schválenie",
    },
    errors: {
      existingPosting:
        "Pred schválením faktúry skontrolujte a zosúlaďte jej existujúci účtovný zápis.",
      lineTotalsReview:
        "Položky sa nezhodujú s evidovanou sumou bez DPH, DPH alebo sumou s DPH. Pred schválením skontrolujte originál dodávateľskej faktúry.",
      billLines:
        "Pridajte položky s kladnou celkovou sumou a použite aktívne nákladové účty tejto firmy.",
      posting:
        "Skontrolujte celkové sumy faktúry, menu firmy, účtovné obdobie a účty na zaúčtovanie.",
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné ID faktúry",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na schvaľovanie dodávateľských faktúr sa prihláste",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Vyžaduje sa rola účtovníka alebo správcu.",
      },
      conflict: {
        title: "Už schválené",
        description: "Dodávateľská faktúra je už schválená alebo uhradená",
      },
      server: {
        title: "Chyba servera",
        description: "Dodávateľskú faktúru sa nepodarilo schváliť",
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
      title: "Dodávateľská faktúra schválená",
      description: "Faktúra prešla do ďalšieho stavu.",
    },
    response: {
      status: "Nový stav",
      journalEntryId: "ID účtovného zápisu",
    },
    widget: {
      back: "Späť",
      submit: "Schváliť faktúru",
      confirmTitle: "Schváliť túto faktúru?",
      confirmDescription:
        "Faktúra sa zaúčtuje ako náklad a potom je pripravená na úhradu. Žiadne peniaze sa neodosielajú.",
      confirmButton: "Áno, schváliť",
      cancelButton: "Zrušiť",
      approved: "Stav faktúry bol aktualizovaný.",
    },
  },
};
