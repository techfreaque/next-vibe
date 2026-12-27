import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Moduly",
  change: "Zmeniť modul",
  description: "Vyberte moduly, ktoré budú dostupné v tejto inštalácii.",
  loading: "Načítavajú sa moduly…",
  enabled: "Zapnutý",
  disabled: "Vypnutý",
  locked: "V tejto inštalácii sú dostupné všetky moduly.",
  requiredBy: "Používajú ho moduly {{names}}.",
  requires: "Vyžaduje moduly {{names}}.",
  background:
    "Spracovanie platieb, automatické účtovanie a povinné úlohy pokračujú na pozadí.",
  changeOn: "Zapnú sa aj moduly {{names}}.",
  changeOff: "Vypnú sa aj moduly {{names}}.",
  apply: "Použiť zmenu",
  cancel: "Zrušiť",
  reviewFirst: "Skontrolujte dotknuté moduly a potvrďte zmenu.",
  changed: "Nastavenia modulov sa zmenili. Skontrolujte ich a skúste to znova.",
  unavailable: "Nastavenia modulov nie sú dostupné.",
  denied:
    "Modul {{module}} je vypnutý. Správca ho môže zapnúť v časti Nastavenia > Moduly.",
  preview: "Skontrolovať zmenu",
  modules: {
    invoicing: {
      name: "Zákazníci a faktúry",
      description:
        "Spravujte údaje o zákazníkoch, posielajte faktúry a sledujte neuhradené sumy.",
    },
    purchasing: {
      name: "Nákup a výdavky",
      description:
        "Vytvárajte objednávky, evidujte faktúry od dodávateľov a spravujte výdavky.",
    },
    accounting: {
      name: "Účtovníctvo a dane",
      description:
        "Veďte účtovníctvo, kontrolujte finančné výkazy a pripravujte daňové priznania.",
    },
    bank: {
      name: "Banka",
      description:
        "Importujte pohyby, párujte bankové transakcie a spravujte pokladňu.",
    },
    stock: {
      name: "Sklad a produkty",
      description:
        "Spravujte produkty, sledujte zásoby a evidujte skladové pohyby.",
    },
    pointOfSale: {
      name: "Predajné miesto",
      description: "Prijímajte platby a evidujte predaj pri pokladni.",
    },
    projects: {
      name: "Projekty",
      description:
        "Plánujte projekty, prideľujte úlohy a evidujte odpracovaný čas.",
    },
    people: {
      name: "Zamestnanci",
      description:
        "Spravujte údaje zamestnancov, neprítomnosť a pracovné rozvrhy.",
    },
    assets: {
      name: "Majetok",
      description: "Veďte evidenciu majetku a sledujte odpisy.",
    },
    sales: {
      name: "Predaj a zmluvy",
      description:
        "Sledujte obchodné príležitosti, zmluvy so zákazníkmi a provízie.",
    },
    marketing: {
      name: "Newsletter a záujemcovia",
      description:
        "Spravujte zoznamy adresátov, posielajte newsletter a kontaktujte záujemcov.",
    },
    support: {
      name: "Podpora a pošta",
      description:
        "Odpovedajte na požiadavky o pomoc a spravujte spoločné schránky.",
    },
    documents: {
      name: "Dokumenty",
      description: "Ukladajte a vyhľadávajte firemné dokumenty.",
    },
    ai: {
      name: "Chat s AI",
      description:
        "Rozprávajte sa s AI, nastavujte asistentov a tvorte multimédiá.",
    },
    reports: {
      name: "Prehľady",
      description: "Sledujte výsledky firmy, rozpočty a vývoj financií.",
    },
  },
};
