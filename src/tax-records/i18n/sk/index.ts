import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Späť",
  save: "Uložiť",
  fields: {
    company: "Subjekt",
    year: "Kalendárny rok",
    month: "Mesiac",
    monthHelp: "Na zobrazenie celého kalendárneho roka nechajte pole prázdne.",
    page: "Strana",
    id: "Identifikátor záznamu",
    cashDate: "Dátum prijatia alebo úhrady",
    classification: "Zaradenie",
    amount: "Suma",
    amountHelp:
      "Zadajte kladnú sumu s najviac štyrmi desatinnými miestami. Ako oddeľovač použite bodku.",
    currency: "Kód meny",
    reference: "Odkaz na doklad",
    referenceHelp:
      "Uveďte číslo dokladu, bankovej platby alebo iného podkladu. Každá platba alebo časť platby musí mať vlastnú referenciu.",
    from: "Od",
    until: "Pred",
    method: "Spôsob evidencie",
    wholeYear: "Celý rok",
  },
  methods: {
    actual: "Preukázateľné výdavky",
    flatRate: "Paušálne výdavky",
  },
  classes: {
    taxableIncome: "Zdaniteľný príjem",
    otherIncome: "Ostatný príjem",
    deductible: "Daňový výdavok",
    nonDeductible: "Nedaňový výdavok",
    paidContribution: "Uplatniteľné zaplatené odvody",
  },
  list: {
    title: "Daňová evidencia",
    description:
      "Evidujte prijaté príjmy a uhradené výdavky. Skontrolujte si súčty za mesiac alebo kalendárny rok.",
    ledger:
      "Výber platí pre ručne zadané záznamy. Faktúry, banka a pokladnica naďalej používajú existujúce účtovníctvo.",
    total: "Nájdené záznamy",
    legalSources: "Oficiálne znenie zákona",
    sourceLink: "Zákon o dani z príjmov, znenie {{version}}",
    transactions: "Príjmy a úhrady",
    recordCount: "Počet nájdených záznamov: {{count}}",
    chooseCompany: "Vyberte subjekt, ktorého evidenciu chcete zobraziť.",
    empty: "V tomto období zatiaľ nie sú žiadne záznamy",
    emptyHint: "Zapíšte každý príjem a výdavok s dátumom a číslom dokladu.",
    noMethod: "Zvoľte spôsob evidencie na tento rok.",
    summary: "Súčty podľa meny",
    income: "Všetky prijaté príjmy",
    taxableIncome: "Prijaté zdaniteľné príjmy",
    flatRateConditional:
      "Slovenský profil podporuje paušálne výdavky za rok 2026 pre fyzické osoby, ktoré spĺňajú zákonné podmienky.",
    flatRateUnverified:
      "Pre krajinu subjektu a zvolený rok nemáme overené pravidlá pre paušálne výdavky. Preukázateľné výdavky môžete evidovať ručne.",
    estimate: "Ročný odhad paušálnych výdavkov",
    estimateScope:
      "Vychádza z tu zaevidovaných platieb a vášho potvrdenia podmienok. Pri príprave priznania použite úplnú evidenciu.",
    estimateBlocked:
      "Odhad sa nedá vypočítať. Skontrolujte profil krajiny a zistite, či treba oprávnené príjmy alebo odvody prepočítať na eurá.",
    annualOnly:
      "Ak chcete zobraziť ročný odhad paušálnych výdavkov, vymažte výber mesiaca.",
    allowance: "Výdavky percentom z príjmov",
    deduction: "Odhad celkových uplatniteľných výdavkov",
  },
  method: {
    title: "Zvoliť spôsob evidencie",
    description:
      "Zvoľte spôsob evidencie raz na celý kalendárny rok. Príjmy a úhrady potom zapisujte tu.",
    confirmEligibility: "Potvrdzujem splnenie podmienok za celý zvolený rok",
    eligibilityDetails:
      "Potvrďte, že ako fyzická osoba dosahujete v bežnom kalendárnom zdaňovacom období príjmy podľa § 6 ods. 1 alebo 2, platiteľom DPH ste najviac časť roka a pri týchto príjmoch uplatníte paušálne výdavky.",
    eligibilityReference: "Doklad o splnení podmienok",
    saved: "Spôsob evidencie je uložený",
  },
  entry: {
    title: "Pridať príjem alebo úhradu",
    description:
      "Zadajte dátum prijatia peňazí alebo úhrady a uveďte príslušný doklad.",
    eligibleIncomeHelp:
      "Zaraďte sem len zdaniteľné príjmy podľa § 6 ods. 1 alebo 2.",
    contributionHelp:
      "Sem patria preukázateľne zaplatené povinné odvody na sociálne alebo zdravotné poistenie súvisiace s oprávnenými príjmami, ak ste ich nezahrnuli do základu dane v skoršom období.",
    saved: "Záznam je uložený",
  },
  errors: {
    invalid: "Skontrolujte dátum, sumu a odkaz na doklad.",
    forbidden:
      "Na túto akciu potrebujete aktívne členstvo v subjekte a príslušné oprávnenie.",
    methodRequired:
      "Správca subjektu musí najprv zvoliť spôsob evidencie pre rok tejto platby.",
    methodConflict:
      "Pre tento rok už existuje iný spôsob evidencie alebo iný odkaz na doklad.",
    server: "Daňovú evidenciu sa nepodarilo spracovať.",
    unsaved: "Pred odchodom zmeny uložte alebo zahoďte.",
    profile:
      "Pre krajinu subjektu a tento rok nie je paušálna metóda k dispozícii.",
    eligibility:
      "Potvrďte splnenie podmienok pre paušálne výdavky a uveďte odkaz na doklad.",
    classification:
      "Pri zvolenom spôsobe evidencie toto zaradenie nie je dostupné.",
    centPrecision:
      "Oprávnené príjmy a odvody v eurách zadávajte najviac na dve desatinné miesta.",
  },
};
