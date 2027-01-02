import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Služba",
      physical: "Tovar",
      digital: "Digitálny produkt",
    },
  },
  tags: {
    products: "Produkty",
    catalog: "Katalóg",
    update: "Aktualizovať",
  },
  patch: {
    title: "Upraviť produkt",
    titleShort: "Upraviť produkt",
    description: "Upraviť údaje existujúceho produktu v katalógu.",
    purchasePrice: {
      title: "Nákupná cena",
      label: "Nákupná cena za jednotku",
      description:
        "Zadaj, koľko platíš za jednotku bez dane. Podľa tejto ceny odhadneme chýbajúce náklady v poradí.",
      invalid: "Zadaj platnú nákupnú cenu od nuly vyššie.",
      currencyChanged:
        "Mena produktu sa zmenila. Znovu otvor prehľad a zadaj cenu ešte raz.",
      save: "Uložiť nákupnú cenu",
      saved: "Nákupná cena uložená",
      next: "Skontroluj nové poradie. Ak ešte niektorým produktom chýba nákupná cena, doplň ju.",
      back: "Zobraziť poradie",
    },
    productId: {
      label: "ID produktu",
      description: "ID produktu, ktorý chcete upraviť",
    },
    name: {
      label: "Názov produktu",
      description: "Nový názov produktu",
      placeholder: "Balík návrhu webu",
    },
    productDescription: {
      label: "Opis",
      description: "Nový opis produktu",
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
      description: "Nový typ produktu",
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
      description: "Nový trojpísmenový kód meny podľa ISO",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "DPH",
      description:
        "Použije sa v nových ponukách a faktúrach. Desatinne: 0,19 pre 19 %",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Kategória",
      description: "Zoskupuje produkty v zoznamoch",
    },
    imageUrl: {
      label: "Adresa URL obrázka",
      description: "Nová adresa URL obrázka produktu",
      placeholder: "https://example.com/product.jpg",
    },
    isActive: {
      label: "Aktívne",
      description: "Určuje, či je produkt dostupný v katalógu",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte polia a skúste to znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na úpravu produktu sa prihláste",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáte oprávnenie upraviť tento produkt",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt",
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
        description: "Produkt sa nenašiel",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Zmeny sú uložené.",
      description: "Údaje produktu sa uložili.",
    },
    response: {
      id: "ID produktu",
      name: "Názov produktu",
    },
    widget: {
      save: "Uložiť zmeny",
      catalogCompany: "Firma priradená ku katalógu",
      billingCadence: "Interval fakturácie",
      oneTime: "Jednorazový nákup",
      personalCatalog: "Osobný katalóg",
      companyUnavailable: "Názov firmy nie je dostupný",
      couldNotLoad: "Produkt sa nepodarilo načítať.",
      retry: "Skúsiť znova",
      backToList: "Späť na produkty",
      back: "Späť",
    },
  },
};
