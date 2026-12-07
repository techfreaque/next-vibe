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
    description:
      "Prehliadajte fyzické skladové pozície, zóny, uličky a regály v skladoch.",
    success: "Skladové pozície načítané",
    empty: "Pre tento rozsah zatiaľ neboli vytvorené žiadne skladové pozície.",
    createAction: "Nová pozícia",
    back: "Späť",
    allStatuses: "Všetky stavy",
    activeOnly: "Len aktívne",
    inactiveOnly: "Len neaktívne",
    pickCompany: "Vyberte spoločnosť na zobrazenie skladových pozícií.",
    totalLabel: "Pozície spolu",
    activeLabel: "Aktívne pozície",
    zonesLabel: "Zóny",
    statusActive: "Aktívna",
    statusInactive: "Neaktívna",
  },
  create: {
    title: "Vytvoriť skladovú pozíciu",
    titleShort: "Nová pozícia",
    description: "Definujte kód pozície s voliteľnou zónou, uličkou a regálom.",
    success: "Skladová pozícia vytvorená",
    createdNotice: "Pozícia {{code}} je pripravená v sklade {{warehouseName}}.",
    submitAction: "Vytvoriť pozíciu",
    sectionTitle: "Umiestnenie pozície",
    backToList: "Všetky pozície",
    createAnother: "Vytvoriť ďalšiu",
  },
  fields: {
    id: "ID pozície",
    companyId: "Spoločnosť",
    warehouseId: "Sklad",
    warehouseName: "Sklad",
    warehouseCode: "Kód skladu",
    code: "Kód pozície",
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
