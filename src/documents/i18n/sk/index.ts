import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumenty",
  tags: {
    documents: "Dokumenty",
    attachments: "Prílohy",
  },
  enums: {
    recordType: {
      company: "Všeobecný firemný súbor",
      privateCompany: "Súkromný firemný súbor",
      invoice: "Faktúra",
      estimate: "Cenová ponuka",
      bill: "Došlá faktúra",
      salesOrder: "Objednávka od zákazníka",
      purchaseOrder: "Objednávka u dodávateľa",
      journalEntry: "Účtovný zápis",
      product: "Produkt",
      contact: "Kontakt",
      bankStatementLine: "Položka bankového výpisu",
      expenseReport: "Vyúčtovanie výdavkov",
      vendorCredit: "Dobropis od dodávateľa",
    },
  },
  linkCustomer: {
    pick: "Vyber zákazníka",
    search: "Vyhľadaj zákazníka podľa mena",
    title: "Priradiť k zákazníkovi",
    description: "Vyber zákazníka, ktorému patrí tento súbor.",
    done: "Súbor {{filename}} je teraz priradený k zákazníkovi {{customerName}}.",
    conflict: "Súbor už je priradený alebo zákazník už má jeho kópiu.",
    customerMissing: "Vyber zákazníka z tejto firmy.",
  },
  filing: {
    copyAddress: "Skopírovať adresu súboru",
    duplicateNext:
      "Vyber iný súbor alebo sa vráť k dokumentom a vyhľadaj uvedený názov.",
    fileFormat: "Formát súboru",
    technicalDetails: "Technické údaje",
    formatCode: "Kód formátu",
    checkValue: "Kontrolná hodnota súboru (SHA-256)",
    folder: "Priečinok",
    folderHelp: "Zadaj názov existujúceho alebo nového priečinka.",
    withoutFolder: "Bez priečinka",
    inFolder: "V priečinku „{{folder}}“",
    save: "Uložiť súbor",
    saved: "Súbor „{{filename}}“ sa uložil.",
    back: "Späť na dokumenty",
    linkRecord: "Prepojiť so zákazníkom alebo iným záznamom",
    extras: "Poznámka a kľúčové slová",
    share: "Skopírovať odkaz pre kolegu",
    copied: "Odkaz je skopírovaný",
    shareAccess: "Adresu otvoria kolegovia, ktorí už majú prístup k súboru.",
    afterCopy: "Vlož ho do správy kolegovi, ktorý už má k súboru prístup.",
    copyError: "Skús odkaz skopírovať znova.",
    keepExtension: "Ponechaj pôvodnú príponu súboru.",
    open: "Zobraziť súbor",
  },
  errors: {
    recordRequired: "Vyberte záznam, ku ktorému chcete priložiť súbor.",
    validation: {
      title: "Skontrolujte údaje o súbore",
      description: "Niektoré polia chýbajú alebo majú nesprávny formát.",
    },
    unauthorized: {
      title: "Najprv sa prihláste",
      description: "Po prihlásení môžete pracovať so súbormi firmy.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to nepovoľuje.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Tento súbor alebo záznam vo firme neexistuje.",
    },
    conflict: {
      title: "Už je priložený",
      description: "Presne tento súbor je k záznamu už priložený.",
    },
    server: {
      title: "Uloženie zlyhalo",
      description: "Chyba servera. Skúste to znova o chvíľu.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    unknown: {
      title: "Niečo zlyhalo",
      description: "Nastala neočakávaná chyba. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Vybraný súbor najprv nahrajte alebo zahoďte.",
    },
    tooLarge: "Súbor je väčší ako {{size}}.",
    badType:
      "Povolené formáty: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT a ODS. Obsah musí zodpovedať prípone súboru.",
    invalidContent: "Obsah súboru sa nedá prečítať.",
    duplicate: "Presne tento súbor je už priložený ako {{filename}}.",
    evidence:
      "Tento súbor sa uchováva ako účtovný doklad a nedá sa vymazať. Nahrajte radšej novšiu verziu.",
    recordClosed:
      "Toto vyúčtovanie výdavkov je zaúčtované, uhradené alebo zrušené. Nové súbory k nemu už nepridáte.",
    deleteRole:
      "Tento súbor môže vymazať len ten, kto ho nahral, vlastník alebo administrátor.",
    includeDeleted: "Vymazané súbory vidia len vlastníci a administrátori.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, ktorej súbor patrí.",
    },
    recordType: {
      label: "Typ záznamu",
      description: "K akému druhu záznamu súbor patrí.",
    },
    recordId: {
      label: "Záznam",
      description: "ID faktúry, objednávky, zápisu, produktu alebo kontaktu.",
    },
    filename: {
      label: "Názov súboru",
      description: "Názov s príponou, napr. podpisana-objednavka.pdf.",
    },
    mimeType: {
      label: "Typ súboru",
      description: "MIME typ súboru, napr. application/pdf.",
    },
    contentBase64: {
      label: "Súbor",
      description: "Obsah súboru v kódovaní Base64. Najviac 10 MB.",
    },
    note: {
      label: "Poznámka",
      description: "Nepovinné: čo je to za súbor, napr. podpísané zákazníkom.",
    },
    tags: {
      label: "Štítky",
      description: "Nepovinné štítky, podľa ktorých súbor neskôr nájdete.",
    },
    tag: {
      label: "Štítok",
      description: "Zobraziť len súbory s týmto štítkom.",
    },
    search: {
      label: "Hľadať",
      description:
        "Vyhľadajte súbor podľa názvu, poznámky, názvu alebo čísla prepojeného záznamu.",
      placeholder: "Hľadať súbory",
    },
    includeDeleted: {
      label: "Zobraziť vymazané",
      description: "Zahrnúť vymazané súbory (vlastníci a administrátori).",
    },
    page: { label: "Strana", description: "Číslo strany." },
    pageSize: { label: "Na stranu", description: "Počet súborov na stranu." },
    attachmentId: {
      label: "Súbor",
      description: "ID priloženého súboru.",
    },
    reason: {
      label: "Dôvod",
      description: "Prečo sa súbor odstraňuje. Zostane v histórii zmien.",
    },
  },
  response: {
    id: "ID súboru",
    filename: "Názov súboru",
    mimeType: "Typ",
    length: "Veľkosť",
    recordType: "Typ záznamu",
    recordId: "ID záznamu",
    recordLabel: "Záznam",
    note: "Poznámka",
    tags: "Štítky",
    uploadedBy: "Nahral(a)",
    createdAt: "Nahrané",
    deletedAt: "Vymazané",
    sha256: "SHA-256",
    total: "Súbory",
    canWrite: "Môže nahrávať",
    contentBase64: "Obsah",
    bytesNote: "Stiahnutie",
    isEvidence: "Účtovný doklad",
  },
  upload: {
    title: "Nahrať súbor",
    description: "Nahrajte firemný súbor alebo ho priložte k záznamu.",
    success: {
      title: "Súbor priložený",
      description: "Súbor je uložený pri zázname.",
    },
    widget: {
      destination: "Pripojiť k",
      privateFileHint:
        "Tento súbor môžu otvoriť iba vlastníci a správcovia firmy.",
      chooseTypeHint:
        "Nahrajte všeobecný firemný súbor alebo vyberte záznam, ku ktorému patrí.",
      pick: "Vybrať súbor",
      reading: "Načítava sa súbor...",
      submit: "Priložiť",
      attached: "Priložené: {{filename}}",
      another: "Priložiť ďalší",
      hint: "PDF, obrázky, kancelárske súbory, XML, TXT alebo CSV. Najviac {{size}}.",
    },
  },
  list: {
    title: "Dokumenty",
    titleShort: "Dokumenty",
    description: "Firemné dokumenty a súbory priložené k záznamom.",
    success: {
      title: "Súbory načítané",
      description: "Zoznam súborov je aktuálny.",
    },
    widget: {
      upload: "Nahrať súbor",
      empty: "Zatiaľ žiadne súbory.",
      emptyHint:
        "Nahrajte všeobecný firemný súbor alebo vyberte záznam, ku ktorému patrí.",
      emptyRecord: "Tento záznam zatiaľ nemá žiadne súbory.",
      count: "Súbory: {{count}}",
      countOne: "1 súbor",
      presetRecent: "Naposledy nahrané",
      presetInvoices: "Faktúry",
      presetBills: "Došlé faktúry",
      presetOrders: "Objednávky od zákazníkov",
      presetEntries: "Účtovné zápisy",
      download: "Stiahnuť",
      openRecord: "Otvoriť záznam",
      delete: "Vymazať",
      deleted: "Vymazané",
      evidence: "Doklad",
      by: "Autor: {{name}}",
      noCompany:
        "Pridajte sa k firme alebo ju založte, aby ste mohli ukladať súbory.",
      panelTitle: "Súbory",
      attach: "Priložiť súbor",
      allTypes: "Všetky typy",
      back: "Späť",
      retry: "Skúsiť znova",
      loading: "Načítavajú sa súbory...",
      emptyFiltered: "Týmto filtrom nezodpovedá žiadny súbor.",
      clearFilters: "Zrušiť filtre",
      colFile: "Súbor",
      colRecord: "Záznam",
      colSize: "Veľkosť",
      colUploaded: "Nahrané",
    },
  },
  download: {
    title: "Stiahnuť súbor",
    description: "Získajte jeden priložený súbor s názvom a typom.",
    success: {
      title: "Súbor je pripravený",
      description: "Súbor môžete stiahnuť.",
    },
    agentNote:
      "Obsah súboru sa neposiela AI ani klientom MCP. Na stiahnutie alebo náhľad otvorte záznam vo webovej aplikácii.",
    widget: {
      download: "Stiahnuť",
      noPreview:
        "Pre tento typ súboru nie je náhľad. Stiahnite si ho a otvorte.",
      webOnly: "Tento súbor stiahnete vo webovej aplikácii.",
      back: "Späť",
      openPdf: "Otvoriť PDF",
      details: "Podrobnosti súboru",
      previewExcerpt:
        "Náhľad zobrazuje začiatok. Stiahnite si súbor, ak chcete čítať ďalej.",
      previewAlt: "Náhľad súboru {{filename}}",
    },
  },
  delete: {
    title: "Vymazať súbor",
    description:
      "Odstráni súbor zo záznamu. Súbory pri zaúčtovaných záznamoch zostávajú ako účtovný doklad.",
    success: {
      title: "Súbor vymazaný",
      description: "Súbor je zo záznamu skrytý a zostáva v histórii zmien.",
    },
    widget: {
      confirm: "Vymazať súbor",
      done: "Vymazané: {{filename}}",
      warning:
        "Súbor zmizne zo záznamu. Vlastníci a administrátori ho stále nájdu medzi vymazanými súbormi.",
    },
  },
};
