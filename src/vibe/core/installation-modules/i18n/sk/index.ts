import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Moduly",
  change: "Zmeniť modul",
  description: "Vyberte moduly, ktoré budú dostupné v tejto inštalácii.",
  loading: "Načítavajú sa moduly…",
  enabled: "Zapnutý",
  disabled: "Vypnutý",
  locked: "V tejto inštalácii sú dostupné všetky moduly.",
  requiredBy: "Používa ho {{names}}",
  requires: "Vyžaduje {{names}}",
  background:
    "Platby, automatické účtovanie a nevyhnutné úlohy fungujú aj po vypnutí modulov.",
  changeOn: "Zapnú sa aj moduly {{names}}.",
  changeOff: "Vypnú sa aj moduly {{names}}.",
  apply: "Použiť zmenu",
  cancel: "Zrušiť",
  reviewFirst: "Skontrolujte dotknuté moduly a potvrďte zmenu.",
  changed: "Nastavenia modulov sa zmenili. Skontrolujte ich a skúste to znova.",
  unavailable: "Nastavenia modulov nie sú dostupné.",
  denied:
    "Modul {{module}} je vypnutý. Správca ho môže zapnúť v časti Nastavenia > Moduly.",
  signInRequired: "Ak to chcete použiť, prihláste sa.",
  preview: "Skontrolovať zmenu",
  back: "Späť",
  continue: "Pokračovať",
  skip: "Zatiaľ preskočiť",
  retry: "Skúsiť znova",
  modules: {
    website: {
      name: "Webová stránka",
      description:
        "Verejné stránky, registrácia a používanie bez účtu. Po vypnutí vedie každá adresa na prihlásenie a používateľov vytvárate vy.",
    },
    creditSales: {
      name: "Predaj kreditov",
      description:
        "Všetci vidia ceny a balíky a kupujú si kredity. Po vypnutí každý pracuje s limitmi, ktoré nastavíte, a o viac požiada vás.",
    },
    invoicing: {
      name: "Zákazníci a faktúry",
      description: "Opakovaná fakturácia a pripomienky platieb fungujú ďalej.",
    },
    purchasing: {
      name: "Nákup a výdavky",
      description: "Evidujte nákupy, dodávateľské faktúry a výdavky.",
    },
    accounting: {
      name: "Účtovníctvo a dane",
      description: "Veďte účtovníctvo a pripravujte daňové priznania.",
    },
    bank: {
      name: "Banka",
      description: "Importujte a párujte bankové transakcie.",
    },
    stock: {
      name: "Sklad a produkty",
      description: "Spravujte produkty a sledujte stav zásob.",
    },
    pointOfSale: {
      name: "Predajné miesto",
      description: "Prijímajte platby a evidujte predaj pri pokladni.",
    },
    projects: {
      name: "Projekty",
      description: "Plánujte projekty a evidujte odpracovaný čas.",
    },
    people: {
      name: "Zamestnanci",
      description: "Spravujte zamestnancov, dovolenky a zmeny.",
    },
    assets: {
      name: "Majetok",
      description: "Evidujte majetok a odpisy.",
    },
    sales: {
      name: "Predaj a zmluvy",
      description: "Sledujte obchodné príležitosti a zmluvy.",
    },
    marketing: {
      name: "Záujemcovia a odporúčania",
      description: "Oslovujte záujemcov a odmeňujte odporúčania.",
    },
    newsletter: {
      name: "Newsletter",
      description: "Newslettery a série e-mailov, s prihlásením a odhlásením.",
    },
    support: {
      name: "Podpora a pošta",
      description: "Riešte žiadosti o podporu a spravujte zdieľanú poštu.",
    },
    documents: {
      name: "Dokumenty",
      description: "Ukladajte a vyhľadávajte firemné dokumenty.",
    },
    ai: {
      name: "Chat s AI",
      description: "Četujte s AI a tvorte multimédiá.",
    },
    reports: {
      name: "Prehľady",
      description: "Sledujte rozpočty a výsledky firmy.",
    },
    browser: {
      name: "Ovládanie prehliadača",
      description:
        "AI otvára stránky v skutočnom prehliadači, kliká a vypĺňa formuláre.",
      danger:
        "Koná so všetkými prihláseniami uloženými v tomto prehliadači. Môžu to používať len správcovia.",
    },
    desktop: {
      name: "Ovládanie počítača",
      description:
        "AI vidí obrazovku tohto počítača a používa jeho myš a klávesnicu.",
      danger:
        "Môže na tomto počítači všetko otvoriť, prečítať aj zmeniť. Počítač musí mať obrazovku. Môžu to používať len správcovia.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Objednávky a inštalácie Vibewerk Cloud. Len na stránke Vibewerk.",
    },
  },
};
