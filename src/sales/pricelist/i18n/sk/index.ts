import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Predaj",
  tags: {
    sales: "predaj",
    pricelist: "cenník",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, ku ktorej tento cenník patrí.",
      placeholder: "Vyberte firmu",
    },
    pricelistId: {
      label: "Cenník",
      description: "Cenník, ktorý chcete otvoriť alebo zmeniť.",
    },
    itemId: {
      label: "Cenové pravidlo",
      description: "Cenové pravidlo, ktoré sa má odstrániť.",
    },
    name: {
      label: "Názov",
      description: "Napríklad Veľkoobchod alebo VIP zákazníci.",
      placeholder: "Veľkoobchod",
    },
    currency: {
      label: "Mena",
      description: "Platí len pre ponuky, objednávky a faktúry v tejto mene.",
      placeholder: "EUR",
    },
    isDefault: {
      label: "Predvolený cenník firmy",
      description:
        "Použije sa pre zákazníkov bez vlastného cenníka. Jeden predvolený na menu.",
    },
    productId: {
      label: "Produkt",
      description:
        "Nechajte prázdne a pravidlo bude platiť pre všetky produkty.",
      placeholder: "Všetky produkty",
    },
    minQuantity: {
      label: "Od množstva",
      description: "Pravidlo platí od tohto množstva na položku.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Pevná jednotková cena",
      description: "Cena bez DPH za kus. Zadajte buď túto cenu, alebo zľavu.",
      placeholder: "80,00",
    },
    discountPercent: {
      label: "Zľava z cenníkovej ceny (%)",
      description: "Percentuálna zľava z cenníkovej ceny produktu.",
      placeholder: "10",
    },
    validFrom: {
      label: "Platí od",
      description: "Prvý deň platnosti pravidla. Bez dátumu platí hneď.",
      placeholder: "Vyberte dátum",
    },
    validTo: {
      label: "Platí do",
      description:
        "Posledný deň platnosti pravidla. Bez dátumu platí natrvalo.",
      placeholder: "Vyberte dátum",
    },
    sortOrder: {
      label: "Poradie",
      description:
        "Rozhoduje medzi rovnocennými pravidlami: nižšie číslo má prednosť.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Názov",
    currency: "Mena",
    isDefault: "Predvolený",
    isActive: "Aktívny",
    itemCount: "Pravidlá",
    canWrite: "Môžete upraviť",
    items: "Cenové pravidlá",
    product: "Produkt",
    allProducts: "Všetky produkty",
    minQuantity: "Od mn.",
    price: "Cena",
    validity: "Platnosť",
    always: "Vždy",
  },
  prices: {
    title: "Koľko platí zákazník",
    titleShort: "Overiť cenu",
    description:
      "Cena, ktorú dostane položka ponuky, objednávky alebo faktúry, s cenníkom zákazníka a množstevnými zľavami.",
    customer: "Zákazník",
    customerHint: "Prázdne = cena bez zákazníka.",
    items: "Produkty",
    itemsHint: "Produkt a množstvo každej položky.",
    quantity: "Množstvo",
    none: "Bez ceny",
  },
  list: {
    title: "Cenníky",
    titleShort: "Cenníky",
    description:
      "Zákaznícke a množstevné ceny. Nové položky ponúk, objednávok a faktúr preberajú cenu z cenníka zákazníka.",
    success: {
      title: "Cenníky načítané",
      description: "Tu sú cenníky firmy.",
    },
    widget: {
      add: "Nový cenník",
      empty:
        "Zatiaľ žiadne cenníky. Položky používajú cenníkovú cenu produktu.",
      defaultBadge: "Predvolený",
    },
  },
  get: {
    title: "Cenník",
    titleShort: "Cenník",
    description: "Cenové pravidlá jedného cenníka.",
    success: {
      title: "Cenník načítaný",
      description: "Tu je cenník a jeho pravidlá.",
    },
    widget: {
      addItem: "Pridať cenové pravidlo",
      edit: "Upraviť",
      archive: "Archivovať",
      remove: "Odstrániť",
      noItems: "Zatiaľ žiadne cenové pravidlá.",
      discount: "Zľava {{percent}} % z cenníkovej ceny",
      fromTo: "od {{from}} do {{to}}",
      from: "od {{date}}",
      until: "do {{date}}",
      archived: "Archivovaný",
    },
  },
  create: {
    title: "Nový cenník",
    titleShort: "Nový cenník",
    description: "Pomenujte ho a vyberte menu. Cenové pravidlá pridáte potom.",
    success: {
      title: "Cenník vytvorený",
      description:
        "Pridajte cenové pravidlá a potom cenník priraďte zákazníkom.",
    },
    widget: {
      openPricelist: "Otvoriť cenník",
    },
  },
  update: {
    title: "Upraviť cenník",
    titleShort: "Upraviť",
    description: "Premenujte ho alebo ho nastavte ako predvolený pre firmu.",
    success: {
      title: "Cenník uložený",
      description: "Nové položky používajú upravený cenník.",
    },
  },
  archive: {
    title: "Archivovať cenník",
    titleShort: "Archivovať",
    description: "Nové položky už tento cenník nebudú používať.",
    success: {
      title: "Cenník archivovaný",
      description:
        "Nové položky používajú cenníkovú cenu alebo predvolený cenník firmy.",
    },
    widget: {
      consequence:
        "Existujúce ponuky, objednávky a faktúry si ponechajú svoje ceny. Zákazníci s týmto cenníkom prejdú na predvolený cenník firmy.",
    },
  },
  itemAdd: {
    title: "Pridať cenové pravidlo",
    titleShort: "Pridať pravidlo",
    description:
      "Pevná cena alebo zľava z cenníkovej ceny, pre jeden produkt alebo všetky.",
    success: {
      title: "Cenové pravidlo pridané",
      description: "Odteraz platí pre nové položky.",
    },
  },
  itemRemove: {
    title: "Odstrániť cenové pravidlo",
    titleShort: "Odstrániť pravidlo",
    description: "Vymaže toto pravidlo z cenníka.",
    success: {
      title: "Cenové pravidlo odstránené",
      description: "Existujúce doklady si ponechajú svoje ceny.",
    },
    widget: {
      consequence:
        "Existujúce ponuky, objednávky a faktúry si ponechajú svoje ceny.",
    },
  },
  widget: {
    back: "Späť",
    cancel: "Zrušiť",
    create: "Vytvoriť",
    save: "Uložiť",
  },
  errors: {
    noCompany: "Zatiaľ nie ste členom žiadnej firmy.",
    pricelistNotFound: "Tento cenník v tejto firme neexistuje.",
    itemNotFound: "Toto cenové pravidlo v tomto cenníku neexistuje.",
    priceOrDiscount: "Zadajte buď pevnú cenu, alebo zľavu, nie oboje.",
    validity: "Dátum konca nesmie byť skôr ako dátum začiatku.",
    productNotFound: "Tento produkt v tejto firme neexistuje.",
    archived: "Archivované cenníky sa nedajú meniť.",
    invalidCurrency: "Táto mena nie je podporovaná.",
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
      description: "Prihláste sa, ak chcete spravovať cenníky.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme neumožňuje meniť cenníky.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tento cenník v tejto firme neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Cenník sa nepodarilo spracovať.",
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
        "Cenník medzitým niekto zmenil. Obnovte stránku a skúste to znova.",
    },
  },
};
