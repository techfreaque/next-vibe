import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "nákup",
    vendorPrice: "cena dodávateľa",
  },
  fields: {
    companyId: {
      label: "Spoločnosť",
      description: "Spoločnosť, ktorej cenníky dodávateľov spravujete.",
      placeholder: "Vyberte spoločnosť",
    },
    vendorId: {
      label: "Dodávateľ",
      description: "Dodávateľ, od ktorého tento produkt nakupujete.",
      placeholder: "Vyberte dodávateľa",
    },
    productId: {
      label: "Produkt",
      description: "Produkt, ktorý od tohto dodávateľa nakupujete.",
      placeholder: "Vyberte produkt",
    },
    vendorProductCode: {
      label: "Kód produktu dodávateľa",
      description:
        "Vlastné katalógové číslo dodávateľa. Uvádza sa na objednávke.",
      placeholder: "napr. ACM-4711",
    },
    vendorProductName: {
      label: "Názov produktu u dodávateľa",
      description: "Názov, pod ktorým dodávateľ tento produkt predáva.",
      placeholder: "napr. Kancelárska stolička, čierna",
    },
    currency: {
      label: "Mena",
      description: "Mena ceny. Predvolene mena dodávateľa.",
      placeholder: "EUR",
    },
    price: {
      label: "Jednotková cena",
      description: "Cena bez DPH za jednotku od tohto množstva.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Minimálne množstvo",
      description:
        "Cena platí od tohto množstva. Doplnenie zásob nikdy neobjedná menej.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Dodacia lehota (dni)",
      description: "Počet dní od objednávky po dodanie.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Preferovaný dodávateľ",
      description:
        "Doplnenie zásob objednáva najprv u tohto dodávateľa. Pre jeden produkt môže byť preferovaný iba jeden dodávateľ.",
    },
    validFrom: {
      label: "Platí od",
      description: "Prvý deň platnosti ceny. Prázdne: platí už teraz.",
    },
    validTo: {
      label: "Platí do",
      description:
        "Posledný deň platnosti ceny. Prázdne: bez dátumu ukončenia.",
    },
    search: {
      label: "Hľadať",
      description: "Dodávateľ, produkt alebo kód produktu dodávateľa.",
      placeholder: "Hľadať ceny",
    },
    includeArchived: {
      label: "Zobraziť archivované",
      description: "Zobraziť aj archivované ceny.",
    },
    priceId: {
      label: "Cena dodávateľa",
      description: "Cena dodávateľa, ktorú chcete zmeniť.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Dodávateľ",
    productName: "Produkt",
    isActive: "Aktívna",
    canWrite: "Možno upraviť",
    total: "Ceny",
  },
  list: {
    title: "Cenníky dodávateľov",
    titleShort: "Cenníky dodávateľov",
    description:
      "Koľko si každý dodávateľ účtuje za produkt, od akého množstva a ako rýchlo dodá.",
    success: {
      title: "Cenníky dodávateľov načítané",
      description: "Ceny dodávateľov sú aktuálne.",
    },
    widget: {
      import: "Importovať DATANORM",
      add: "Pridať cenu dodávateľa",
      edit: "Upraviť",
      archive: "Archivovať",
      empty:
        "Zatiaľ žiadne ceny dodávateľov. Pridajte prvú, aby nákupné objednávky a doplnenie zásob vedeli, koľko platiť.",
      preferred: "Preferovaný",
      archived: "Archivovaná",
      expired: "Neplatná",
      fromQuantity: "od {{quantity}}",
      leadTime: "{{days}} dní",
      validRange: "{{from}} až {{to}}",
      validFromOnly: "od {{from}}",
      validToOnly: "do {{to}}",
      always: "Bez obmedzenia",
      noCompany: "Zatiaľ nie ste členom žiadnej spoločnosti.",
      panelTitle: "Cenníky dodávateľov",
    },
  },
  create: {
    title: "Pridať cenu dodávateľa",
    titleShort: "Nová cena dodávateľa",
    description:
      "Zaznamenajte, koľko si dodávateľ účtuje za produkt. Používajú ju riadky nákupných objednávok a doplnenie zásob.",
    success: {
      title: "Cena dodávateľa uložená",
      description:
        "Nové riadky objednávok pre tento produkt použijú túto cenu.",
    },
  },
  update: {
    title: "Upraviť cenu dodávateľa",
    titleShort: "Upraviť cenu",
    description: "Zmeňte cenu, množstvo, dodaciu lehotu alebo platnosť.",
    success: {
      title: "Cena dodávateľa aktualizovaná",
      description: "Zmena platí pre nové riadky objednávok.",
    },
  },
  archive: {
    title: "Archivovať cenu dodávateľa",
    titleShort: "Archivovať",
    description: "Túto cenu už nepoužívať pre nové objednávky.",
    consequence:
      "Existujúce nákupné objednávky si ponechajú svoje ceny. Nové riadky a doplnenie zásob túto cenu ignorujú.",
    success: {
      title: "Cena dodávateľa archivovaná",
      description: "Nové objednávky túto cenu už nepoužívajú.",
    },
  },
  widget: {
    back: "Späť",
    cancel: "Zrušiť",
    create: "Uložiť cenu",
    save: "Uložiť zmeny",
    more: "Kód dodávateľa, minimálne množstvo a dátumy",
  },
  datanorm: {
    title: "Import katalógu DATANORM",
    titleShort: "DATANORM",
    description:
      "Načítajte artikle, ceny a tovarové skupiny od veľkoobchodu. Pred uložením vidíte, čo sa zmení.",
    enter: "Importovať",
    entered: "Importované",
    version: "Verzia DATANORM",
    articles: "Artikle",
    changeNew: "Nové",
    changePrice: "Nová cena",
    changeSame: "Bez zmeny",
    changeArchived: "Archivované",
    changeNumber: "Nové číslo",
    charset: "Kódovanie",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset:
      "Prečítané ako {{charset}}. Skontrolujte diakritiku v zozname nižšie.",
    tiers: "Množstevné ceny",
    categories: "Tovarové skupiny",
    unknown: "Neznáme artikle",
    withoutPrice: "Bez ceny",
    withoutListPrice: "Bez cenníkovej ceny",
    withoutDiscount: "Bez zľavy",
    missingGroups: "Zľavové skupiny bez zľavy",
    unreadable: "Nečitateľné riadky",
    choose: "Vybrať súbory",
    other: "Vybrať iné súbory",
    done: "Katalóg je importovaný.",
    show: "Zobraziť ceny dodávateľa",
    summary: "Výsledok",
    check: "Čo sa zmení",
    nothing: "Nič sa nemení.",
    noteDiscount:
      "Artikle s cenníkovou cenou bez zľavy: {{count}} (skupiny: {{groups}}). Nové sa uložia za cenníkovú cenu. Pridajte súbor .RAB a získate svoju cenu.",
    noteListPrice:
      "Nové artikle bez cenníkovej ceny: {{count}}. Predajná cena ostáva 0, kým ju nezadáte.",
    notePrice: "Nové artikle bez ceny sa vynechajú: {{count}}.",
    noteUnknown:
      "Cenové riadky k artiklom, ktoré tento dodávateľ ešte neposlal: {{count}}. Najprv importujte DATANORM.001.",
    noteUnreadable: "Nečitateľné riadky sa vynechajú: {{count}} ({{lines}})",
    noteKept: "Názvy a predajné ceny existujúcich produktov sa nemenia.",
    unit: "Jednotka",
    listPrice: "Cenníková cena",
    yourPrice: "Vaša cena",
    change: "Zmena",
    more: "Zobrazené sú prvé artikle: {{count}}.",
    import: "Importovať teraz",
    entering: "Importuje sa…",
    files: {
      label: "Súbory DATANORM",
      description:
        "Súbory z veľkoobchodu: DATANORM.001 a ak ich máte, .RAB, .WRG a DATPREIS. Vyberte ich všetky naraz.",
    },
    success: {
      title: "Súbory prečítané",
      description: "Výsledok ukazuje, čo sa zmenilo.",
    },
    errors: {
      tooLarge:
        "Súbory sú príliš veľké alebo ich je priveľa. Importujte ich menej naraz.",
      notDatanorm: "Toto nie sú súbory DATANORM 4 ani 5.",
      noArticles: "Súbory neobsahujú artikle ani ceny.",
      partial:
        "Import sa zastavil v polovici. Importujte rovnaké súbory znova: nič sa nepridá dvakrát.",
      tooMany: "Viac ako {{max}} artiklov. Importujte katalóg po častiach.",
    },
  },
  errors: {
    validation: {
      title: "Skontrolujte cenu",
      description: "Jedno alebo viac polí chýba alebo je neplatných.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste mohli spravovať ceny dodávateľov.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Potrebujete oprávnenie na zápis v nákupe tejto spoločnosti.",
    },
    notFound: {
      title: "Cena dodávateľa sa nenašla",
      description:
        "Táto cena dodávateľa neexistuje alebo patrí inej spoločnosti.",
    },
    server: {
      title: "Chyba servera",
      description: "Cenu dodávateľa sa nepodarilo uložiť. Skúste to znova.",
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
      title: "Konflikt",
      description:
        "Cena dodávateľa sa medzitým zmenila. Načítajte stránku znova a skúste to ešte raz.",
    },
    vendorNotFound:
      "Tento dodávateľ neexistuje, je neaktívny alebo patrí inej spoločnosti.",
    productNotFound: "Tento produkt neexistuje alebo patrí inej spoločnosti.",
    invalidValidity: "Dátum ukončenia nesmie byť skôr ako dátum začiatku.",
    noCompany: "Zatiaľ nie ste členom žiadnej spoločnosti.",
  },
};
