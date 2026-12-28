import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Súhrnný výkaz DPH",
  description:
    "Predaj firmám v iných krajinách EÚ, jeden riadok na IČ DPH zákazníka.",
  company: "Firma",
  coverage:
    "Počítajú sa len faktúry vystavené tu. Predaj zaznamenaný inde doplňte sami.",
  chooseCompany: "Vyberte firmu, ktorej dodania chcete skontrolovať.",
  jurisdiction: "Daňová jurisdikcia",
  period: "Vykazovacie obdobie",
  periodFormat: "Zadajte mesiac (2026-10) alebo štvrťrok (2026-Q4).",
  issuer: "Vaše IČ DPH, ak ich máte viac",
  loaded: "Súhrnný výkaz je načítaný",
  back: "Späť",
  vatReturn: "Priznanie k DPH",
  dateRange: "Od {{from}} do {{to}}",
  filingVatId: "Predané pod IČ DPH {{vatId}}",
  groups: "Dodania podľa odberateľa",
  unresolved: "Faktúry na preverenie",
  noGroups: "V tomto období žiadny predaj firmám v EÚ",
  vies: "IČ DPH pochádzajú z faktúr. V registri EÚ (VIES) neboli overené.",
  originalInvoice: "Pôvodná faktúra",
  tags: {
    tax: "Dane",
    eu: "Dodania v rámci EÚ",
  },
  categories: {
    goods: "Dodanie tovaru do EÚ",
    services: "Služby s prenesením daňovej povinnosti",
    triangular: "Trojstranný obchod",
  },
  availability: {
    review:
      "Po kontrole podkladov môžete pripraviť XML slovenského súhrnného výkazu.",
    unresolved:
      "Najprv vyriešte faktúry nižšie, potom sa dá pripraviť súbor XML.",
    empty: "Za toto obdobie netreba nič nahlásiť.",
    roundingReview:
      "Po započítaní opráv alebo po zaokrúhlení je hodnota dodaní nulová. Pred ručným podaním preverte doklady.",
    profile:
      "Pre túto krajinu tu nájdete sumy a podáte ich sami na webe daňového úradu. Hotový súbor nie je k dispozícii.",
    jurisdiction: "Firma nemá nastavenú daňovú jurisdikciu v EÚ.",
    period: "Pre toto obdobie nie je k dispozícii úradný formulár.",
    frequency:
      "Skontrolujte periodicitu podávania a registráciu pre DPH v tomto období.",
    open: "Zvolené vykazovacie obdobie ešte neskončilo.",
    schema: "Úradná slovenská schéma XML nie je k dispozícii.",
  },
  issues: {
    snapshot: "Chýbajú daňové údaje uložené pri vystavení tejto faktúry.",
    original:
      "Tento dobropis nie je jasne prepojený s faktúrou, ktorú opravuje.",
    issuer:
      "Na tejto faktúre chýba vaše IČ DPH alebo jeho krajina, prípadne sa nezhodujú.",
    recipient: "Chýba IČ DPH zákazníka alebo nezodpovedá predaju v EÚ.",
    regime: "Daňové posúdenie nezodpovedá režimu platnému ku dňu dodania.",
    void: "Vystavená faktúra bola stornovaná. Preverte opravu základu dane.",
    notice: "Chýba doklad o tom, kedy bola oprava oznámená odberateľovi.",
    amount: "Suma faktúry nesedí s položkami bez DPH.",
    currency: "Pre túto faktúru chýba kurz na eurá.",
    advance:
      "Pri službe je zaevidovaná platba vopred. Skontrolujte sumy a dátumy vzniku daňovej povinnosti.",
    taxPoint: "Nie je doložený deň vzniku daňovej povinnosti.",
  },
  filing: {
    title: "Pripraviť XML súhrnného výkazu",
    description:
      "Vytvorte riadny súhrnný výkaz SVDPHv20 zo skontrolovaných faktúr.",
    reference: "Odkaz na podklady k výkazu",
    confirm:
      "Podklady pre riadny výkaz za toto IČ DPH a obdobie som odsúhlasil.",
    checklist:
      "Preverte registrácie ku dňu dodania, doklady o dodaní, oznámenia o opravách, platby vopred pri službách a periodicitu podávania. Skontrolujte úplnosť vrátane transakcií mimo fakturácie. Pri režime call-off stock, premiestnení vlastného tovaru, daňovom zastúpení a opravných či dodatočných výkazoch použite úradný formulár.",
    download: "Stiahnuť XML",
    copy: "Skopírovať XML",
    copied: "XML je skopírované",
    copyError: "XML sa nepodarilo skopírovať",
    ready: "Overený súbor XML SVDPHv20",
    evidence: "Podklady k výkazu",
    prepare: "Overiť a vytvoriť XML",
  },
  errors: {
    validation: "Skontrolujte obdobie, IČ DPH a podklady k výkazu.",
    unauthorized: "Prihláste sa, aby ste mohli zobraziť súhrnný výkaz.",
    forbidden: "Nemáte prístup k tejto firme alebo úkonu.",
    notFound: "Firma nie je dostupná.",
    conflict: "Podklady sa zmenili. Načítajte výkaz znova.",
    server: "Súhrnný výkaz sa nepodarilo pripraviť.",
    network: "Skontrolujte pripojenie a skúste to znova.",
    unknown: "Požiadavku sa nepodarilo dokončiť.",
    unsaved: "Máte neuložené zmeny.",
    tooMany: "Výber obsahuje priveľa faktúr.",
    review: "Potvrďte kontrolu a uveďte odkaz na podklady k výkazu.",
    xml: "XML neprešlo kontrolou úradnej schémy. Súbor sa nevytvoril.",
  },
};
