import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachBillFile: "Priložiť súbor alebo fotku faktúry",
  list: {
    search: "Dodávateľ, číslo faktúry alebo súbor",
    title: "Archív dokladov",
    description: "Originálne súbory faktúr od dodávateľov, bezpečne uložené.",
    empty: "Za tento rok tu zatiaľ nie sú žiadne doklady.",
  },
  register: {
    title: "Archivovať originál",
    description:
      "Vyberte pôvodný súbor PDF, XML, JPG alebo PNG s veľkosťou najviac 2 MiB.",
  },
  original: {
    title: "Skontrolovať a stiahnuť",
    description: "Pred stiahnutím overte neporušenosť súboru.",
    provenance: "Údaje o archivácii",
  },
  export: {
    title: "Stiahnuť celý rok",
    description:
      "Stiahnite si časti ZIP s originálmi, zoznamom súborov a kontrolnými súčtami SHA-256.",
    more: "Uložte túto časť a pokračujte ďalšou.",
    complete: "Toto je posledná časť.",
  },
  hold: {
    title: "Uchovávanie a právna blokácia",
    description: "Uveďte dôvod zmeny a prípadnú značku spisu.",
    clear: "Bez aktívnej právnej blokácie",
  },
  retention: {
    unconfirmed: "Ešte treba potvrdiť, dokedy máš doklad uchovať.",
    jurisdiction:
      "Overte príslušnú jurisdikciu a pravidlá uchovávania. Dovtedy originál uchovajte.",
    date: "Overte predpis účinný ku dňu dokladu. Dovtedy originál uchovajte.",
    category:
      "Nechajte účtovníka overiť druh dokladu a účtovné obdobie. Dovtedy originál uchovajte.",
    extensions:
      "Nechajte účtovníka overiť, či DPH, kontrola alebo iné povinnosti nepredlžujú minimálnu lehotu.",
    vatAct: "Zákon o DPH, § 76",
  },
  actions: {
    back: "Späť",
    search: "Hľadať",
    first: "Prvá strana",
    next: "Pokračovať",
    saved: "Uložené v archíve",
    reused: "Tento súbor je už k faktúre priradený.",
    download: "Stiahnuť súbor",
    downloadStarted: "Sťahovanie sa začalo. Skontroluj stiahnuté súbory.",
    openBill: "Otvoriť dodávateľskú faktúru",
    place: "Nastaviť právnu blokáciu",
    release: "Zrušiť právnu blokáciu",
    browserFiles: "Originály môžete nahrať a stiahnuť vo webovej aplikácii.",
  },
  fields: {
    company: "Spoločnosť",
    bill: "Dodávateľská faktúra",
    id: "ID originálu",
    sequence: "Poradové číslo",
    date: "Dátum faktúry",
    year: "Rok",
    supplier: "Dodávateľ",
    amount: "Suma",
    currency: "Mena",
    filename: "Názov súboru",
    file: "Pôvodný súbor",
    format: "Zistený formát",
    bytes: "Veľkosť v bajtoch",
    digest: "Kontrolný súčet SHA-256",
    country: "Krajina registrácie spoločnosti",
    profile: "Profil uchovávania",
    act: "Právny základ",
    minimumThrough: "Uchovávať najmenej do",
    review: "Kontrola lehoty uchovávania",
    held: "Právna blokácia je aktívna",
    recordedAt: "Čas zápisu v databáze (UTC)",
    actor: "Zapísal(a)",
    formerMember: "Niekto, kto tu už nie je",
    platform: "Platforma zápisu",
    search: "Dodávateľ, číslo faktúry, dátum, suma alebo názov súboru",
    accountingDocument:
      "Tento originál je účtovným dokladom k zaúčtovanej faktúre.",
    reused: "Už archivovaný originál",
    count: "Originály v tejto časti",
    reason: "Dôvod alebo značka spisu",
  },
  errors: {
    forbidden: "Vaša rola v spoločnosti túto operáciu v archíve neumožňuje.",
    missing: "Zodpovedajúci záznam ani originál nie je dostupný.",
    invalid: "Skontrolujte údaje a použite podporovaný súbor do 2 MiB.",
    conflict:
      "Blokácia sa zmenila. Znova otvorte originál a overte aktuálny stav.",
    integrity:
      "Uložený súbor neprešiel kontrolou integrity. Kontaktujte správcu archívu.",
    server: "Operáciu v archíve sa nepodarilo dokončiť.",
    unsaved: "Vaše zmeny nie sú uložené.",
  },
};
