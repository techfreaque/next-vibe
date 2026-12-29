import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "zasoby",
    warehouse: "sklad",
    bins: "pozicie",
  },
  list: {
    title: "Skladové pozície",
    titleShort: "Pozície",
    description: "Regály a miesta vo vašich skladoch, aby každý našiel tovar.",
    success: "Pozície načítané",
    empty: "Zatiaľ žiadne pozície",
    back: "Späť",
    createAction: "Nová pozícia",
    statusInactive: "Neaktívna",
    emptyHint:
      "Dajte každému regálu krátky kód, napríklad A-01. Potom tam uložíte šarže a znova ich nájdete.",
  },
  create: {
    title: "Nová skladová pozícia",
    titleShort: "Nová pozícia",
    description:
      "Dajte regálu krátky kód. Zóna, ulička a regál ho pomôžu nájsť.",
    success: "Pozícia vytvorená",
    createdNotice: "Pozícia {{code}} je pripravená v sklade {{warehouseName}}.",
    submitAction: "Vytvoriť pozíciu",
    sectionTitle: "Kde sa nachádza?",
    backToList: "Všetky pozície",
    createAnother: "Vytvoriť ďalšiu",
  },
  fields: {
    id: "ID pozície",
    companyId: "Spoločnosť",
    warehouseId: "Sklad",
    warehouseName: "Sklad",
    warehouseCode: "Kód skladu",
    code: "Kód",
    zone: "Zóna",
    aisle: "Ulička",
    shelf: "Regál",
    isActive: "Aktívna",
    createdAt: "Vytvorené",
    updatedAt: "Aktualizované",
    bins: "Pozície",
    total: "Spolu",
    location: "Umiestnenie",
    status: "Stav",
    search: "Hľadať",
  },
  placeholders: {
    code: "napr. A-01-S2",
    zone: "napr. Chladiareň",
    aisle: "napr. Ulička 01",
    shelf: "napr. Regál 2B",
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre prístup k skladovým pozíciám.",
    },
    validation: {
      title: "Neplatné údaje pozície",
      description: "Skontrolujte vybraný sklad a kód pozície.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Nemáte oprávnenie spravovať skladové pozície pre túto spoločnosť.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Požadovaný sklad alebo pozícia neboli nájdené.",
    },
    conflict: {
      title: "Duplicitný kód pozície",
      description: "Pozícia s týmto kódom už v zvolenom sklade existuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Skladové pozície teraz nemožno spracovať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Pri spracovaní skladových pozícií nastala chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Spojenie bolo prerušené pri načítavaní pozícií.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "V tomto formulári máte neuložené zmeny.",
    },
  },
};
