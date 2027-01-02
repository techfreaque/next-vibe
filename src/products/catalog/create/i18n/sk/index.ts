import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Služba",
      physical: "Tovar",
      digital: "Digitálny produkt",
    },
  },
  variants: {
    title: "Veľkosti a ceny",
    add: "Pridať veľkosti",
    name: "Veľkosť",
    price: "Cena za kus",
    addMore: "Pridať ďalšiu veľkosť",
    remove: "Odstrániť veľkosť",
    single: "Použiť jednu cenu",
    nameError: "Zadaj pre každú veľkosť iný názov.",
    priceError: "Zadaj cenu, ktorá je aspoň nula.",
    saved:
      "Uložilo sa {{count}} veľkostí, každá s vlastnou predajnou cenou. Teraz môžeš zadať zásoby pre každú veľkosť.",
  },
  tags: {
    products: "Produkty",
    catalog: "Katalóg",
    create: "Vytvoriť",
  },
  opening: {
    piece: "kus",
    quantity: "Počiatočná zásoba",
    warehouse: "Sklad pre počiatočnú zásobu",
    more: "Ďalšie údaje",
    saved: "Na sklade: {{quantity}}. Produkt je uložený.",
    viewStock: "Zobraziť zásoby",
    warehouseError: "Pre počiatočnú zásobu treba aktívny sklad vašej firmy.",
    quantityError:
      "Zadajte množstvo od 0 s najviac štyrmi desatinnými miestami.",
    priceHint: "Za kus bez dane",
    nameExample: "napr. Keramický hrnček",
  },
  post: {
    title: "Nový produkt",
    titleShort: "Nový produkt",
    description: "Pridať produkt alebo službu do katalógu.",
    name: {
      label: "Názov produktu",
      description: "Názov produktu alebo služby",
      placeholder: "Balík návrhu webu",
    },
    productDescription: {
      label: "Opis",
      description: "Stručný opis toho, čo produkt alebo služba zahŕňa",
      placeholder: "Kompletný návrh webu s najviac 5 stránkami",
    },
    sku: {
      label: "Číslo položky",
      description: "Vaše vlastné číslo produktu",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "Číslo čiarového kódu na výrobku (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Typ produktu",
      description: "Vyberte službu, fyzický tovar alebo digitálny produkt",
      placeholder: "Vyberte typ",
    },
    unit: {
      label: "Jednotka",
      description: "Na čo platí cena: hodina, kus, licencia",
      placeholder: "hodina",
    },
    basePrice: {
      label: "Cena bez DPH",
      description: "Bez DPH, za jednotku",
      placeholder: "150.00",
    },
    currency: {
      label: "Mena",
      description: "Trojpísmenový kód meny podľa ISO",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "DPH",
      description:
        "Použije sa v nových ponukách a faktúrach. Desatinne: 0,19 pre 19 %",
      placeholder: "0.19",
    },
    companyId: {
      label: "Firma",
      description: "Priradiť tento produkt k firme",
    },
    categoryId: {
      label: "Kategória",
      description: "Zoskupuje produkty v zoznamoch",
    },
    imageUrl: {
      label: "Adresa URL obrázka",
      description: "Adresa URL obrázka produktu",
      placeholder: "https://example.com/product.jpg",
    },
    isSubscription: {
      label: "Produkt na predplatné",
      description: "Účtovať zákazníkom opakované platby",
    },
    billingInterval: {
      label: "Interval fakturácie",
      description: "Ako často sa zákazníkom účtuje platba",
      placeholder: "Vyberte interval",
      monthly: "Mesačne",
      yearly: "Ročne",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte polia formulára a skúste to znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na vytvorenie produktu sa prihláste",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáte oprávnenie vytvoriť tento produkt",
      },
      conflict: {
        title: "Už existuje",
        description: "Produkt s týmto SKU už existuje",
      },
      server: {
        title: "Chyba servera",
        description: "Na našej strane nastala chyba. Skúste to znova.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie a skúste to znova",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Požadovaný zdroj sa nenašiel",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Produkt vytvorený",
      description: "Produkt je teraz v katalógu.",
    },
    response: {
      id: "ID produktu",
      name: "Názov produktu",
    },
    widget: {
      save: "Uložiť produkt",
      otherRate: "Iná sadzba",
      viewProduct: "Zobraziť produkt",
      backToList: "Späť na produkty",
      back: "Späť",
    },
  },
};
