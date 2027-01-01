import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Platby",
  subCategory: "Platobné podmienky",
  tags: {
    paymentTerms: "platobné podmienky",
  },
  defaults: {
    immediate: "Splatné ihneď",
    days14: "Splatnosť 14 dní",
    days30: "Splatnosť 30 dní",
    days30Discount2: "Splatnosť 30 dní, pri úhrade do 10 dní skonto 2 %",
    half30: "50 % ihneď, 50 % do 30 dní",
  },
  describe: {
    now: "{{percent}} % ihneď",
    days: "{{percent}} % do {{days}} dní",
    endOfMonth: "{{percent}} % ku koncu mesiaca po {{days}} dňoch",
    discount: "Skonto {{discount}} % pri úhrade do {{days}} dní",
  },
  schedule: {
    heading: "Platobné podmienky: {{name}}",
    instalment: "{{amount}} splatné {{date}}",
    discount:
      "Pri úhrade do {{date}} zaplatíte {{amount}} (skonto {{percent}} %)",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, ku ktorej tieto platobné podmienky patria.",
      placeholder: "Vyberte firmu",
    },
    termId: {
      label: "Platobné podmienky",
      description: "Platobné podmienky, ktoré chcete zmeniť.",
    },
    name: {
      label: "Názov",
      description:
        "Zobrazuje sa na faktúrach a v zoznamoch na výber, napr. Splatnosť 30 dní.",
      placeholder: "Splatnosť 30 dní",
    },
    note: {
      label: "Text na dokladoch",
      description:
        "Tlačí sa na faktúry. Ak ho necháte prázdny, vytlačia sa splátky.",
      placeholder: "Splatné do 30 dní bez zrážok.",
    },
    lines: {
      label: "Splátky",
      description:
        "Každá splátka je podiel z celkovej sumy splatný po určitom počte dní. Podiely spolu dávajú 100 %.",
    },
    percent: { label: "Podiel (%)" },
    days: { label: "Dni" },
    endOfMonth: { label: "Koniec mesiaca" },
    discountPercent: { label: "Skonto (%)" },
    discountDays: { label: "Dni na skonto" },
  },
  response: {
    id: "ID",
    name: "Názov",
    summary: "Splátky",
    note: "Text na dokladoch",
    isActive: "Aktívne",
    isDefault: "Predvolené",
    canWrite: "Môžete upravovať",
    lineCount: "Splátky",
  },
  list: {
    title: "Platobné podmienky",
    titleShort: "Platobné podmienky",
    description: "Splatnosti, splátky a skontá, ktoré používajú vaše faktúry.",
    success: {
      title: "Platobné podmienky načítané",
      description: "Zobrazujú sa platobné podmienky firmy.",
    },
    widget: {
      add: "Nové platobné podmienky",
      edit: "Upraviť",
      archive: "Archivovať",
      empty: "Zatiaľ žiadne platobné podmienky.",
      standardBadge: "Predvolené",
    },
  },
  create: {
    title: "Nové platobné podmienky",
    titleShort: "Nové podmienky",
    description: "Nastavte splátky a prípadne skonto.",
    success: {
      title: "Platobné podmienky vytvorené",
      description: "Môžete ich vybrať pri kontakte alebo faktúre.",
    },
  },
  update: {
    title: "Upraviť platobné podmienky",
    titleShort: "Upraviť podmienky",
    description:
      "Zmeny platia pre nové faktúry. Vystavené faktúry si ponechajú svoj splátkový kalendár.",
    success: {
      title: "Platobné podmienky uložené",
      description: "Nové faktúry použijú zmenené podmienky.",
    },
  },
  archive: {
    title: "Archivovať platobné podmienky",
    titleShort: "Archivovať",
    description: "Skryje tieto podmienky v zoznamoch na výber.",
    success: {
      title: "Platobné podmienky archivované",
      description: "V zoznamoch na výber sa už nezobrazujú.",
    },
    widget: {
      consequence:
        "Kontakty s týmito podmienkami si ich ponechajú, kým nevyberiete iné. Vystavené faktúry sa nezmenia.",
    },
  },
  lineEditor: {
    add: "Pridať splátku",
    remove: "Odstrániť",
    total: "Spolu: {{percent}} %",
  },
  widget: {
    back: "Späť",
    cancel: "Zrušiť",
    create: "Vytvoriť",
    save: "Uložiť",
  },
  errors: {
    sumNot100: "Podiely splátok musia spolu dávať presne 100 %.",
    discountDays: "Lehota na skonto nesmie byť dlhšia ako splatnosť splátky.",
    termNotFound: "Tieto platobné podmienky v tejto firme neexistujú.",
    noCompany: "Zatiaľ nie ste členom žiadnej firmy.",
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré hodnoty chýbajú alebo sú mimo povoleného rozsahu.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste mohli spravovať platobné podmienky.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Vaša rola v tejto firme neumožňuje meniť platobné podmienky.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tieto platobné podmienky v tejto firme neexistujú.",
    },
    server: {
      title: "Chyba servera",
      description: "Platobné podmienky sa nepodarilo spracovať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv uložte alebo zahoďte zmeny.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Platobné podmienky medzitým niekto zmenil. Obnovte stránku a skúste to znova.",
    },
  },
  missedDiscount: {
    late: "Skonto platilo len do {{date}} a platba prišla neskôr. Zvyšok zostáva otvorený.",
    short: "Na skonto sa zaplatilo príliš málo. Zvyšok zostáva otvorený.",
  },
};
