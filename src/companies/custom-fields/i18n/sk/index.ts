import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "vlastné polia",
    settings: "nastavenia",
  },
  enums: {
    entity: {
      contactPartner: "Kontakty",
      product: "Produkty",
      project: "Projekty",
    },
    fieldType: {
      text: "Text",
      number: "Číslo",
      date: "Dátum",
      boolean: "Áno alebo nie",
      choice: "Zoznam možností",
    },
    status: {
      active: "Aktívne",
      archived: "Archivované",
      all: "Všetky",
    },
  },
  fields: {
    settings: "Nastavenia poľa",
    companyId: "Firma",
    entity: "Druh záznamu",
    entityHint:
      "Kde sa pole zobrazí: pri kontaktoch, produktoch alebo projektoch.",
    status: "Stav",
    label: "Názov poľa",
    labelHint:
      "Zobrazí sa v zázname a ako stĺpec zoznamu presne tak, ako ho napíšete.",
    labelPlaceholder: "napr. Kraj, Číslo zmluvy, Typ stroja",
    fieldType: "Typ",
    options: "Možnosti",
    optionsHint: "Pri zozname možností: jedna možnosť na riadok.",
    optionsPlaceholder: "Sever\nJuh\nExport",
    required: "Povinné",
    requiredHint: "Pred uložením vlastných polí zadaj hodnotu.",
    showInList: "Zobraziť ako stĺpec zoznamu",
    showInListHint: "Pridá do zoznamu stĺpec a do vyhľadávania filter.",
    position: "Poradie",
    isActive: "Aktívne",
    isActiveHint: "Archivované polia si hodnoty ponechajú, ale sú skryté.",
    fieldId: "Pole",
    recordId: "Záznam",
    values: "Hodnoty",
    key: "Kľúč",
    createdAt: "Vytvorené",
    updatedAt: "Upravené",
    usage: "Záznamy s hodnotou",
    canManage: "Môže spravovať polia",
    canEdit: "Môže upravovať hodnoty",
    fieldsTotal: "Polia",
  },
  list: {
    title: "Vlastné polia",
    titleShort: "Vlastné polia",
    description:
      "Ďalšie polia, ktoré si vaša firma pridá ku kontaktom, produktom a projektom, so stĺpcami a filtrami v zoznamoch.",
    empty: "Zatiaľ žiadne vlastné polia",
    emptyHint:
      "Pridajte pole, napríklad Kraj alebo Číslo zmluvy. Zobrazí sa pri každom kontakte, produkte alebo projekte.",
    success: "Vlastné polia načítané",
  },
  create: {
    title: "Pridať vlastné pole",
    titleShort: "Pridať pole",
    description:
      "Pridajte pole ku všetkým kontaktom, produktom alebo projektom firmy. Názov sa zobrazí presne tak, ako ho napíšete.",
    action: "Pridať pole",
    success: "Pole pridané",
  },
  update: {
    title: "Upraviť vlastné pole",
    titleShort: "Upraviť pole",
    description:
      "Premenujte pole, zmeňte jeho možnosti alebo ho archivujte. Uložené hodnoty zostanú.",
    action: "Uložiť pole",
    success: "Pole uložené",
  },
  values: {
    title: "Hodnoty vlastných polí",
    titleShort: "Vlastné polia",
    description:
      "Vlastné polia firmy pri jednom kontakte, produkte alebo projekte.",
    success: "Hodnoty načítané",
    heading: "Vlastné polia",
    noFields: "Tento druh záznamu zatiaľ nemá vlastné polia.",
    manage: "Spravovať polia",
    readOnly:
      "Tieto hodnoty môžete prezerať. Na ich zmenu potrebujete prístup člena.",
    choose: "Vybrať",
    none: "Žiadne",
  },
  save: {
    title: "Uložiť hodnoty vlastných polí",
    titleShort: "Uložiť hodnoty",
    description:
      "Uloží hodnoty vlastných polí firmy pri jednom kontakte, produkte alebo projekte.",
    action: "Uložiť",
    success: "Hodnoty uložené",
  },
  errors: {
    validation: {
      title: "Skontrolujte pole",
      description: "Chýba hodnota alebo má nesprávny formát.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Najprv sa prihláste",
      description: "Vlastné polia patria k firemnému účtu.",
    },
    forbidden: {
      title: "Nemáte oprávnenie",
      description:
        "Polia spravuje vlastník alebo administrátor; hodnoty môžu upravovať členovia.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Toto pole alebo záznam vo firme neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Niečo sa pokazilo na našej strane. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Skúste to znova alebo obnovte stránku.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Názov je už obsadený",
      description: "Iné pole tohto druhu záznamu už má rovnaký názov.",
    },
    optionsRequired: "Zoznam možností potrebuje aspoň jednu možnosť.",
    tooManyFields:
      "Jeden druh záznamu môže mať najviac {{max}} vlastných polí.",
    invalidValue: "{{field}}: hodnota do tohto poľa nepatrí.",
    requiredValue: "{{field}} je povinné pole.",
    unknownField: "{{field}} nie je pole tohto druhu záznamu.",
    typeLocked: "Keď pole obsahuje hodnoty, jeho typ sa už nedá zmeniť.",
  },
};
