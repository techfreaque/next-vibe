import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Dane", vatReturn: "Daňové priznanie k DPH" },
  title: "Návrh priznania k DPH",
  titleShort: "Návrh DPH",
  description:
    "Pripravte návrh priznania k DPH a vyexportujte údaje na kontrolu.",
  company: {
    label: "Firma",
    description: "Firma, pre ktorú pripravujete priznanie",
  },
  period: {
    label: "Zdaňovacie obdobie",
    description:
      "Mesiac alebo štvrťrok. Nemecké malé podniky môžu zadať aj kalendárny rok.",
    month: "{{month}} {{year}}",
    quarter: "{{quarter}}. štvrťrok {{year}}",
  },
  disclaimer: "Pred podaním priznania cez daňový portál si skontrolujte sumy.",
  summary: "{{company}}, od {{from}} do {{to}}",
  formats: {
    DE_UST_ANNUAL: "Ročné priznanie k nemeckej DPH (§ 13b)",
    SK_DPH: "Podklad k priznaniu DPH (vzor DPHv25)",
    DE_USTVA: "Nemecké priznanie k DPH (UStVA)",
    DE_EUR_SMALL_BUSINESS: "Prehľad EÜR (§ 19 UStG malý podnikateľ)",
    AT_UVA: "Rakúske priznanie k DPH (U30)",
    AT_EA_SMALL_BUSINESS: "Prehľad príjmov a výdavkov (§ 6 ods. 1 Z 27 UStG)",
    GENERIC_VAT: "Prehľad DPH podľa sadzieb",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Podajte ročné priznanie cez ELSTER. Pred podaním skontrolujte predpísané preddavky.",
    SK_DPH: "Lehota: do 25. dňa nasledujúceho mesiaca, elektronicky.",
    DE_USTVA: "Lehota: do 10. dňa nasledujúceho mesiaca cez ELSTER.",
    DE_EUR_SMALL_BUSINESS: "Ročný prehľad EÜR k dani z príjmov.",
    AT_UVA:
      "Lehota: do 15. dňa druhého nasledujúceho mesiaca cez FinanzOnline.",
    AT_EA_SMALL_BUSINESS: "Ročný prehľad príjmov a výdavkov.",
    GENERIC_VAT: "Skontrolujte zákonnú lehotu daňového úradu vašej krajiny.",
  },
  smallBusiness: {
    title: "Priznanie k DPH nie je potrebné (oslobodenie malého podnikateľa)",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Firma nie je platiteľom DPH.",
      DE_USTVA: "Pravidelné podanie UStVA sa nevyžaduje.",
      DE_EUR_SMALL_BUSINESS:
        "Oslobodenie podľa § 19 sa vzťahuje na predaj. Daň podľa § 13b priznajte za dotknuté obdobia. Dole je prehľad EÜR.",
      AT_UVA: "Pravidelné podanie UVA sa nevyžaduje.",
      AT_EA_SMALL_BUSINESS:
        "Firma uplatňuje oslobodenie malého podnikateľa podľa § 6 ods. 1 Z 27 UStG. Nižšie nájdete prehľad príjmov a výdavkov.",
      GENERIC_VAT: "Pre tento daňový režim nie je priznanie k DPH potrebné.",
    },
  },
  xmlSection: {
    SK_DPH: "Kontrolný výkaz (KV DPH)",
    DE_USTVA: "ELSTER UStVA XML",
    DE_EUR_SMALL_BUSINESS: "XML export",
    AT_UVA: "FinanzOnline UVA XML (U30)",
    AT_EA_SMALL_BUSINESS: "XML export",
    GENERIC_VAT: "XML export",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Tento prehľad je dostupný iba vo formáte CSV.",
      draftOnly: "Na kontrolu si môžete stiahnuť neoverený pracovný súbor XML.",
      unsupportedPeriod:
        "Pre toto obdobie nemáme podporovanú schému XML. Použite tlačivo platné pre vybrané obdobie.",
      validatorUnavailable:
        "Overenie XML momentálne nefunguje. Skúste to neskôr.",
      schemaUnavailable:
        "Miestna schéma XML nie je dostupná. Skúste to neskôr.",
      invalid:
        "Súbor XML nezodpovedá schéme XSD. Skontrolujte údaje firmy a transakcie.",
      valid:
        "Súbor XML prešiel kontrolou schémy XSD. Pred podaním skontrolujte sumy.",
    },
  },
  headline: {
    title: "V skratke",
    outputVat: "DPH na výstupe",
    outputVatHint: "Účtovaná zákazníkom vrátane prenosu daňovej povinnosti",
    inputVat: "DPH na vstupe",
    inputVatHint: "Odpočítateľná z dodávateľských faktúr",
    netDue: "Daň na úhradu",
    refund: "Nadmerný odpočet",
  },
  reconciliation: {
    title: "Kontrola DPH",
    summary: "Skontrolujte {{affected}} z {{checked}} dokladov a zápisov.",
    empty:
      "Za toto obdobie nemáme údaje zo zaúčtovaných vydaných ani prijatých faktúr.",
    scope:
      "Doklady porovnávame s účtovným denníkom. Rozdiely uvádzame v absolútnych sumách v príslušnej mene. Pred podaním si overte doklady.",
    profileUnavailable: "Pre krajinu tejto firmy nemáme profil DPH.",
    sourceDelta: "Rozdiely na dokladoch {{amount}}",
    inputDelta: "Rozdiely v DPH na vstupe {{amount}}",
    outputDelta: "Rozdiely v DPH na výstupe {{amount}}",
    reversal: "Storno",
    taxDate: "Dátum pre DPH {{date}}",
    line: "Položka {{number}}",
    openJournal: "Otvoriť zápis v denníku",
    document: {
      invoice: "Vydaná faktúra",
      creditNote: "Dobropis",
      bill: "Prijatá faktúra",
      expenseReport: "Výkaz výdavkov",
      supplierCreditNote: "Dobropis od dodávateľa",
    },
    reason: {
      sourceAmount: "Vypočítaná DPH sa líši od sumy evidovanej pri položke.",
      postedAmount: "Zaúčtovaná DPH sa líši od sumy vyplývajúcej z dokladu.",
      unresolvedRate: "Overte sadzbu DPH pre príslušnú krajinu a dátum.",
      missingHistory:
        "Overte vtedajší režim DPH alebo údaje potrebné na výpočet.",
      missingLines: "Na doklade chýbajú položky na kontrolu.",
      sourceTotals:
        "Položky nesedia so základom dane alebo so súčtami na doklade.",
      missingPosting: "K dokladu chýba zaúčtovaný zápis.",
      postingLink: "Overte prepojenie dokladu so zápisom v denníku.",
      postingPeriod: "Dátum zápisu je mimo priradeného účtovného obdobia.",
      postingCurrency: "Zaúčtovaná DPH je v inej mene ako podklad.",
      reversalLink: "Overte prepojenie na pôvodný zápis v denníku.",
      reverseCharge:
        "Overte základ dane, sadzbu, dátum alebo nárok na odpočet pri prenesení daňovej povinnosti.",
      reversalAmount: "Storno DPH sa líši od pôvodných zápisov.",
    },
    amount: {
      source: "Vypočítané {{expected}} · Evidované {{actual}}",
      input: "Očakávaná DPH na vstupe {{expected}} · Zaúčtované {{actual}}",
      output: "Očakávaná DPH na výstupe {{expected}} · Zaúčtované {{actual}}",
      review: "Očakávané {{expected}} · Evidované {{actual}}",
    },
  },
  xmlValidation: {
    title: "XML na podanie",
    schema: "Schéma",
    worksheetOutOfPeriod:
      "Podklad vychádza zo vzoru DPHv25, ktorý platí od júla 2025. Overte si, ktoré tlačivo platí pre vybrané obdobie.",
  },
  lines: {
    title: "Riadky priznania",
    line: "Riadok",
    meaning: "Význam",
    rate: "Sadzba",
    form: {
      deKz81: "Zdaniteľné predaje so sadzbou 19 %",
      deKz86: "Zdaniteľné predaje so sadzbou 7 %",
      deKz41: "Oslobodené dodania tovaru firmám v EÚ",
      deKz43: "Iné oslobodené predaje s odpočtom dane (vývoz)",
      deKz45: "Predaje nezdaniteľné v Nemecku (služby firmám v EÚ)",
      deKz48: "Oslobodené predaje bez odpočtu dane",
      deKz46: "Služby od dodávateľov z EÚ (DPH platíte vy)",
      deKz84:
        "Iné nákupy, pri ktorých DPH platíte vy (prenesenie daňovej povinnosti)",
      deKz66: "Odpočítateľná DPH z faktúr dodávateľov",
      deKz67: "Odpočítateľná DPH z nákupov s prenesením daňovej povinnosti",
      deKz83: "DPH na úhradu alebo na vrátenie",
      deKz846: "Služby od dodávateľov z EÚ (DPH platíte vy)",
      deKz877:
        "Iné nákupy, pri ktorých DPH platíte vy (prenesenie daňovej povinnosti)",
      deZeile74: "Súčet DPH z prenesenia daňovej povinnosti pred preddavkami",
      eurRevenue: "Príjmy z podnikania spolu",
      eurExpenses: "Výdavky na podnikanie spolu",
      eurResult: "Zisk alebo strata",
      atKz000: "Celková čistá hodnota všetkých predajov",
      atKz011: "Oslobodený vývoz",
      atKz017: "Oslobodené dodania tovaru firmám v EÚ",
      atKz022: "Predaje so základnou sadzbou 20 %",
      atKz029: "Predaje so zníženou sadzbou 10 %",
      atKz006: "Predaje so zníženou sadzbou 13 %",
      atKz057: "DPH, ktorú dlhujete z nákupov s prenesením daňovej povinnosti",
      atKz060: "Odpočítateľná DPH spolu",
      atKz095: "DPH na úhradu alebo na vrátenie",
      outRate: "Zdaniteľné predaje so sadzbou {{rate}} %",
      outZero: "Predaje s nulovou sadzbou, vývoz a oslobodené predaje",
      reverseCharge:
        "Nákupy, pri ktorých DPH platíte vy (prenesenie daňovej povinnosti)",
      outTotal: "Daň na výstupe spolu",
      inputVat: "Odpočítateľná DPH",
      netPayable: "DPH na úhradu",
      netRefundable: "DPH na vrátenie",
    },
    base: "Základ dane",
    amount: "Suma",
    r01: "Základ dane, sadzba 19 %",
    r02: "Daň, sadzba 19 %",
    r01a: "Základ dane, sadzba 5 %",
    r02a: "Daň, sadzba 5 %",
    r03: "Základ dane, sadzba 23 %",
    r04: "Daň, sadzba 23 %",
    r09: "Platiteľ je osobou povinnou platiť daň (§ 69), základ dane 19 %",
    r10: "Platiteľ je osobou povinnou platiť daň (§ 69), daň 19 %",
    r09a: "Platiteľ je osobou povinnou platiť daň (§ 69), základ dane 5 %",
    r10a: "Platiteľ je osobou povinnou platiť daň (§ 69), daň 5 %",
    r09b: "Platiteľ je osobou povinnou platiť daň (§ 69), základ dane 23 %",
    r10b: "Platiteľ je osobou povinnou platiť daň (§ 69), daň 23 %",
    r13: "Dodanie tovarov a služieb oslobodené od dane",
    r14: "z toho dodanie tovaru do iného členského štátu (§ 43)",
    r15: "z toho vývoz tovaru (§ 46, § 47)",
    r17: "Daň celkom",
    r18: "Odpočítanie dane, sadzba 19 %",
    r18a: "Odpočítanie dane, sadzba 5 %",
    r19: "Odpočítanie dane, sadzba 23 %",
    r20: "z toho z tuzemských faktúr, sadzba 19 %",
    r20a: "z toho z tuzemských faktúr, sadzba 5 %",
    r21: "z toho z tuzemských faktúr, sadzba 23 %",
    r24: "Oprava základu dane (dobropisy, § 25)",
    r25: "Oprava dane (dobropisy, § 25)",
    r32: "Vlastná daňová povinnosť",
    r33: "Nadmerný odpočet",
  },
  sections: {
    title: "Kontrolný výkaz",
    section: "Časť",
    count: "Riadky",
    A1: "A.1 Vyhotovené faktúry pre platiteľov DPH",
    A2: "A.2 Vyhotovené faktúry s tuzemským prenesením daňovej povinnosti",
    B1: "B.1 Prijaté faktúry, daň platíte vy",
    B2: "B.2 Prijaté tuzemské faktúry s odpočítaním dane",
    B31: "B.3.1 Prijaté zjednodušené faktúry (súhrnne)",
    C1: "C.1 Vyhotovené opravné faktúry",
    C2: "C.2 Prijaté opravné faktúry",
    D1: "D.1 Tržby z pokladnice",
    D2: "D.2 Ostatné plnenia (odberatelia bez IČ DPH)",
  },
  warnings: {
    unclassifiedReverseCharge:
      "Pred podaním overte základ v EUR a krajinu dodávateľa pri {{count}} zápisoch s prenesením dane.",
    noVatId:
      "Firma nemá platné IČ DPH. Doplňte ho v nastaveniach firmy pred podaním.",
    noTaxId:
      "Firma nemá vyplnené daňové číslo. Doplňte ho v nastaveniach firmy pred exportom.",
    customerVatIds:
      "{{count}} faktúr pre odberateľov bez IČ DPH sa uvádza v časti D.2.",
    unmappedRates:
      "{{count}} riadkov má neštandardnú sadzbu a nie sú v priradených riadkoch. Skontrolujte ich.",
    b32Required:
      "Odpočítaná daň zo zjednodušených faktúr dosiahla 3 000 EUR. Pred podaním ich uveďte v časti B.3.2 podľa dodávateľov.",
  },
  actions: {
    downloadValidatedXml: "Stiahnuť overený XML súbor",
    downloadDraftXml: "Stiahnuť pracovný XML súbor",
    copyValidatedXml: "Skopírovať overený XML",
    copyDraftXml: "Skopírovať pracovný XML",
    downloadEur: "Stiahnuť CSV pre EÜR",
    openFilings: "Otvoriť register podaní",
    openPortal: "Otvoriť {{portal}}",
    downloadXml: "Stiahnuť XML",
    downloadCsv: "Stiahnuť CSV",
    openCompanySettings: "Otvoriť nastavenia firmy",
    showXml: "Zobraziť XML",
    hideXml: "Skryť XML",
    copy: "Kopírovať",
    copied: "Skopírované",
    copyError: "Kopírovanie zlyhalo. Označte text a skopírujte ho ručne.",
    openLedgerVat: "Otvoriť DPH v hlavnej knihe",
    openJournal: "Otvoriť denník",
  },
  back: "Späť",
  loading: "Pripravuje sa návrh priznania k DPH…",
  pickCompany:
    "Vyberte firmu, pre ktorú chcete pripraviť návrh priznania k DPH.",
  empty: "V tomto období nie sú žiadne relevantné doklady.",
  errors: {
    validation: {
      title: "Neplatná požiadavka",
      description: "Vyberte firmu a platný mesiac alebo štvrťrok.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste mohli pripraviť priznanie k DPH.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Nie ste členom tejto firmy.",
    },
    notFound: {
      title: "Firma sa nenašla",
      description: "Firma neexistuje alebo je neaktívna.",
    },
    conflict: {
      title: "Konflikt",
      description: "Údaje sa počas prípravy zmenili. Skúste to znova.",
    },
    server: {
      title: "Priznanie sa nepripravilo",
      description: "Priznanie k DPH sa nepodarilo pripraviť. Skúste to znova.",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv uložte alebo zahoďte zmeny.",
    },
  },
  success: {
    title: "Priznanie k DPH pripravené",
    description: "Riadky a exportné súbory zodpovedajú uloženým dokladom.",
  },
};
