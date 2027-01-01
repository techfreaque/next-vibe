import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Adresár",
  tags: {
    contacts: "kontakty",
    partner: "obchodný kontakt",
    customer: "odberateľ",
    vendor: "dodávateľ",
  },
  enums: {
    partnerSalutation: {
      ms: "Pani",
      mr: "Pán",
      none: "Bez oslovenia",
    },
    partnerKind: {
      company: "Firma",
      person: "Osoba",
    },
    partnerAddressType: {
      contact: "Kontaktná osoba",
      invoice: "Fakturačná adresa",
      delivery: "Dodacia adresa",
      other: "Iná adresa",
    },
    partnerRoleFilter: {
      all: "Všetky kontakty",
      customer: "Odberatelia",
      vendor: "Dodávatelia",
      user: "Ostatné kontakty",
    },
    partnerSubscription: {
      active: "Predplatené",
      canceled: "Zrušené",
      none: "Bez predplatného",
    },
    partnerStatusFilter: {
      active: "Aktívne",
      archived: "Archivované",
      all: "Všetky",
    },
  },
  fields: {
    invoiceName: {
      label: "Príjemca",
      description:
        "Na faktúre je pod menom kontaktu, napríklad oddelenie alebo osoba.",
      placeholder: "Novák s. r. o., učtáreň",
    },
    lastName: {
      label: "Priezvisko",
      description: "Priezvisko osoby.",
      placeholder: "Nováková",
    },
    firstName: {
      label: "Meno",
      description: "Meno osoby.",
      placeholder: "Anna",
    },
    salutation: {
      label: "Oslovenie",
      description: "Takto túto osobu oslovujú listy a e-maily.",
    },
    invoiceAddress: {
      description: "Ulica fakturačnej adresy",
    },
    invoiceEmail: {
      description:
        "Faktúry pôjdu na túto adresu. Prázdne pole použije e-mail kontaktu.",
      label: "E-mail na faktúry",
    },
    ids: { label: "Kontakty" },
    customFilters: { label: "Filtre vlastných polí" },
    companyId: {
      label: "Firma",
      description: "Firma, do ktorej adresára tento kontakt patrí.",
    },
    openSection: {
      label: "Otvorí sa na",
      description: "Časť formulára otvorená ako prvá.",
    },
    partnerId: {
      label: "Kontakt",
      description: "Kontakt, ktorý sa otvorí.",
    },
    parentId: {
      label: "Patrí k",
      description:
        "Vyplňte pri kontaktnej osobe firmy alebo pri ďalšej adrese kontaktu.",
      placeholder: "Bez firmy, samostatný kontakt",
    },
    kind: {
      label: "Typ",
      description: "Firma alebo fyzická osoba.",
    },
    addressType: {
      label: "Typ adresy",
      description:
        "Pri osobách a adresách firmy: kto to je alebo kam idú faktúry a tovar.",
    },
    name: {
      required: "Zadaj meno alebo názov kontaktu.",
      label: "Názov",
      description: "Obchodné meno firmy alebo celé meno osoby.",
      placeholder: "Severný obchod s.r.o.",
    },
    code: {
      label: "Číslo partnera",
      description:
        "Vaše číslo odberateľa alebo dodávateľa. V rámci firmy musí byť jedinečné.",
      placeholder: "O-1001",
    },
    jobTitle: {
      label: "Pozícia",
      description: "Funkcia osoby, napr. vedúci nákupu.",
      placeholder: "Vedúci nákupu",
    },
    email: {
      label: "E-mail",
      description: "Sem posielame faktúry a cenové ponuky.",
      placeholder: "fakturacia@example.com",
    },
    phone: {
      label: "Telefón",
      description: "Hlavné telefónne číslo.",
      placeholder: "+421 2 1234 5678",
    },
    website: {
      label: "Web",
      description: "Webová stránka firmy.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "IČ DPH",
      description:
        "Zadaj IČ DPH pre EÚ tak, ako je uvedené v dokladoch kontaktu.",
      placeholder: "SK2020123456",
    },
    taxId: {
      label: "DIČ",
      description: "Daňové identifikačné číslo, ak sa líši od IČ DPH.",
      placeholder: "2020123456",
    },
    registrationNumber: {
      label: "IČO",
      description: "IČO alebo číslo zápisu v obchodnom registri.",
      placeholder: "12345678",
    },
    eInvoiceReference: {
      label: "Referencia na e-faktúrach",
      description:
        "To, čo chce tento zákazník vidieť na e-faktúrach. Nemecké úrady vám dajú Leitweg-ID, firmy často číslo objednávky.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Ulica",
      description: "Ulica a číslo domu.",
      placeholder: "Hlavná 12",
    },
    addressLine2: {
      label: "Doplnok adresy",
      description: "Budova, poschodie alebo c/o.",
      placeholder: "3. poschodie",
    },
    city: {
      label: "Mesto",
      description: "Mesto alebo obec.",
      placeholder: "Bratislava",
    },
    region: {
      label: "Kraj",
      description: "Kraj, spolková krajina alebo provincia.",
      placeholder: "Bratislavský kraj",
    },
    postalCode: {
      label: "PSČ",
      description: "Poštové smerovacie číslo.",
      placeholder: "811 01",
    },
    country: {
      label: "Krajina",
      description: "Vyber krajinu, v ktorej sa adresa nachádza.",
      placeholder: "Vyberte krajinu",
    },
    language: {
      label: "Jazyk dokladov",
      description: "V tomto jazyku dostane kontakt cenové ponuky a faktúry.",
      placeholder: "Vyberte jazyk",
    },
    isCustomer: {
      label: "Odberateľ",
      description: "Tomuto kontaktu predávate.",
    },
    isVendor: {
      label: "Dodávateľ",
      description: "Od tohto kontaktu nakupujete.",
    },
    defaultCurrency: {
      label: "Mena",
      description: "Predvolená mena dokladov pre tento kontakt.",
      placeholder: "EUR",
    },
    customerPaymentTermsDays: {
      label: "Splatnosť pre odberateľa (dni)",
      description:
        "Počet dní do splatnosti faktúry pre tohto odberateľa. Ak dátum splatnosti nevyplníte, určí sa podľa neho.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Splatnosť u dodávateľa (dni)",
      description: "Koľko dní máte na úhradu faktúr tohto dodávateľa.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Cenník",
      description:
        "Ceny odberateľa pre nové položky ponúk, objednávok a faktúr. Prázdne = predvolený cenník firmy.",
      placeholder: "Predvolený cenník",
    },
    customerPaymentTermsId: {
      label: "Platobné podmienky odberateľa",
      description:
        "Splátky a skonto na faktúrach pre tohto odberateľa. Nahrádzajú splatnosť v dňoch.",
      placeholder: "Splatnosť v dňoch",
    },
    vendorPaymentTermsId: {
      label: "Platobné podmienky dodávateľa",
      description:
        "Určujú splatnosť nových faktúr od tohto dodávateľa. Nahrádzajú splatnosť v dňoch.",
      placeholder: "Splatnosť v dňoch",
    },
    iban: {
      label: "IBAN",
      description: "Účet pre platby a vrátenie peňazí. Pri uložení ho overíme.",
      placeholder: "SK31 1200 0000 1987 4263 7541",
    },
    bic: {
      label: "BIC/SWIFT",
      description: "Identifikačný kód banky.",
      placeholder: "TATRSKBX",
    },
    tags: {
      label: "Štítky",
      description: "Voľné štítky na zoskupenie kontaktov, napr. veľkoobchod.",
      placeholder: "veľkoobchod",
    },
    notes: {
      label: "Interné poznámky",
      description: "Vidí ich iba váš tím.",
      placeholder: "Dodávky iba do obeda.",
    },
    isActive: {
      label: "Aktívny",
      description:
        "Archivované kontakty si ponechajú históriu, ale v ponukách na výber sa už nezobrazujú.",
    },
    restore: {
      label: "Obnoviť",
      description: "Vráti archivovaný kontakt späť namiesto archivácie.",
    },
    search: {
      label: "Hľadať",
      description: "Názov, číslo partnera, e-mail alebo IČ DPH.",
      placeholder: "Hľadať",
    },
    subscription: {
      label: "Predplatné",
      description: "Aktuálne predplatné používateľského účtu.",
    },
    role: {
      label: "Odberatelia alebo dodávatelia",
      description: "Zobrazí odberateľov, dodávateľov alebo oboch.",
    },
    status: {
      label: "Stav",
      description: "Aktívne, archivované alebo všetky kontakty.",
    },
    topLevelOnly: {
      label: "Len firmy a osoby",
      description: "Skryje adresy a kontaktné osoby zaradené pod firmou.",
    },
    page: {
      label: "Strana",
      description: "Číslo strany.",
    },
    pageSize: {
      label: "Na stranu",
      description: "Počet kontaktov na stranu.",
    },
  },
  response: {
    custom: "Vlastné polia",
    customFields: "Definície vlastných polí",
    results: "Výsledok pre každý kontakt",
    updated: "Zmenené",
    failed: "Nezmenené",
    subscription: "Predplatné",
    source: "Záznam",
    partnerId: "Záznam kontaktu",
    userId: "Používateľský účet",
    id: "ID kontaktu",
    displayName: "Kontakt",
    parentName: "Firma",
    partner: "Kontakt",
    children: "Osoby a adresy",
    total: "Kontakty",
    dealCount: "Príležitosti",
    quoteCount: "Cenové ponuky",
    invoiceCount: "Faktúry",
    billCount: "Prijaté faktúry",
    vendorId: "Karta dodávateľa",
    createdAt: "Vytvorené",
    updatedAt: "Upravené",
    canEdit: "Môžete upravovať",
    selectedCompanyId: "Firma",
    currentPage: "Strana",
    pageSizeApplied: "Na stranu",
    pageCount: "Strán",
    roleCounts: "Kontakty podľa roly",
  },
  errors: {
    bulkNotContact:
      "Účet na platforme bez kontaktnej karty: zmeňte ho v Používateľoch.",
    bulkNoChange: "Vyberte jedno pole, ktoré chcete zmeniť.",
    validation: {
      title: "Skontrolujte údaje kontaktu",
      description: "Niektoré polia chýbajú alebo majú nesprávny formát.",
    },
    network: {
      title: "Spojenie sa prerušilo",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Prihláste sa",
      description: "Na prácu s kontaktmi sa musíte prihlásiť.",
    },
    forbidden: {
      title: "Do tejto firmy nemáte prístup",
      description:
        "Nie ste členom tejto firmy alebo máte len právo na čítanie.",
    },
    notFound: {
      title: "Kontakt sa nenašiel",
      description: "Neexistuje alebo patrí inej firme.",
    },
    server: {
      title: "Kontakty sa nepodarilo uložiť",
      description: "Chyba servera. Skúste to o chvíľu znova.",
    },
    unknown: {
      title: "Niečo sa pokazilo",
      description: "Požiadavka zlyhala z neznámeho dôvodu.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Číslo partnera už existuje",
      description: "Iný kontakt v tejto firme už má toto číslo.",
    },
    invalidVat: "IČ DPH {{value}} nemá správny formát pre svoju krajinu.",
    invalidLeitweg:
      "V Leitweg-ID {{value}} je preklep: kontrolné číslice nesedia. Odpíšte ho znova z objednávky zákazníka.",
    invalidIban:
      "IBAN {{value}} nesedí v kontrolnom súčte. Skontrolujte preklepy.",
    invalidEmail: "{{value}} nie je platná e-mailová adresa.",
    invalidParent:
      "Vyberte kontakt z tej istej firmy, ktorý sám nepatrí k inému kontaktu.",
    personParent:
      "Súkromná osoba môže mať ďalšie adresy, ale nie kontaktné osoby. Vyberte fakturačnú, dodaciu alebo inú adresu.",
    duplicateCode: "Číslo {{code}} už v tejto firme používa iný kontakt.",
    partnerCompany: "Tento kontakt patrí inej firme ako doklad.",
    partnerNotCustomer: "Tento kontakt nie je označený ako odberateľ.",
    invalidTermsReference:
      "Tento cenník alebo platobné podmienky v tejto firme neexistujú.",
  },
  create: {
    title: "Nový kontakt",
    titleShort: "Nový kontakt",
    description:
      "Pridajte do adresára firmy odberateľa, dodávateľa, kontaktnú osobu alebo adresu.",
    success: {
      title: "Kontakt je uložený",
      description:
        "Teraz ho môžete vybrať v cenových ponukách, faktúrach a objednávkach.",
    },
  },
  list: {
    customers: "Zákazníci",
    findCustomer: "Vyhľadaj zákazníka podľa mena, e-mailu alebo telefónu.",
    title: "Adresár",
    titleShort: "Adresár",
    description:
      "Odberatelia a dodávatelia vašej firmy na jednom mieste. Hľadajte podľa názvu, čísla partnera, e-mailu alebo IČ DPH.",
    success: {
      title: "Adresár je načítaný",
      description: "Údaje sú aktuálne.",
    },
  },
  get: {
    title: "Kontakt",
    titleShort: "Kontakt",
    description: "Kontakt s jeho osobami, adresami a dokladmi.",
    success: {
      title: "Kontakt je načítaný",
      description: "Zobrazujú sa uložené údaje.",
    },
  },
  update: {
    title: "Upraviť kontakt",
    titleShort: "Upraviť kontakt",
    description:
      "Zmeňte názov, adresy, daňové údaje, bankové spojenie a podmienky.",
    success: {
      title: "Kontakt je aktualizovaný",
      description:
        "Nové doklady použijú nové údaje. Vystavené doklady zostávajú bez zmeny.",
    },
  },
  bulkUpdate: {
    title: "Upraviť vybrané kontakty",
    titleShort: "Upraviť kontakty",
    description:
      "Nastavte jedno pole naraz vo viacerých kontaktoch: zákazník alebo dodávateľ, mena, splatnosť, cenník, krajina alebo jazyk.",
    success: {
      title: "Kontakty aktualizované",
      description: "Pri každom vybranom kontakte vidíte, či sa zmenil.",
    },
  },
  archive: {
    title: "Archivovať kontakt",
    titleShort: "Archivovať",
    description:
      "Skryje kontakt z ponúk na výber. Jeho cenové ponuky, vydané a prijaté faktúry sa nezmenia.",
    success: {
      title: "Kontakt je archivovaný",
      description:
        "V ponukách na výber sa už nezobrazuje. Kedykoľvek ho môžete obnoviť.",
    },
    restored: {
      title: "Kontakt je obnovený",
      description: "V ponukách na výber sa opäť zobrazuje.",
    },
  },
  widget: {
    noPayable: "Žiadne neuhradené faktúry",
    historyCreated: "Kontakt vytvorený",
    historyChanged: "Kontakt naposledy zmenený",
    payable: "Dlhujete",
    newForContact: "Nová osoba alebo adresa",
    addDeliveryAddress: "Pridať dodaciu adresu",
    changeInvoiceAddress: "Zmeniť fakturačnú adresu",
    invoiceAddressHint:
      "Bude na faktúrach namiesto hlavnej adresy. Nechajte prázdne, ak má platiť hlavná adresa.",
    invoiceAddress: "Iná fakturačná adresa",
    pickSupplier: "Vyberte alebo pridajte dodávateľa",
    pickChange: "Zmeniť",
    pickNone: "Bez zákazníka",
    pickNewCustomer: "Pridať zákazníka",
    pickNewSupplier: "Pridať dodávateľa",
    pickNewNamed: "Pridať „{{name}}“ ako nový kontakt",
    pickSearch: "Meno, e-mail alebo IČ DPH",
    pickCustomer: "Vyberte alebo pridajte zákazníka",
    openBalance: "Koľko ti zákazník ešte dlhuje",
    noOpenBalance: "Žiadne nezaplatené faktúry",
    toBill: "Suma, na ktorú ešte treba vystaviť faktúru",
    noToBill: "Nie je čo fakturovať",
    unpaidInvoices: "Dlhuje vám",
    notYetInvoiced: "Zostáva vyfakturovať",
    openOrder: "Otvoriť objednávku",
    noOrders: "Zatiaľ žiadne objednávky",
    noInvoices: "Zatiaľ žiadne faktúry",
    orders: "Objednávky",
    relationship: "Prehľad",
    supplierRelationship: "Faktúry od tohto dodávateľa nájdeš v časti Doklady.",
    noRelationship: "Tomuto kontaktu sa zatiaľ nič nepredalo",
    reviewInvoice: "Skontrolovať faktúru po splatnosti",
    documentMail: "Odoslané e-maily",
    noDocumentMail: "Zatiaľ nič odoslané",
    writeMail: "Napísať e-mail",
    mailSent: "Odoslané",
    mailFailed: "Doručenie zlyhalo",
    tickets: "Požiadavky na podporu",
    back: "Späť",
    cancel: "Zrušiť",
    save: "Uložiť kontakt",
    nextFirstSale: "Kontakt je uložený. Teraz môžeš pripraviť ponuku.",
    nextFirstQuote: "Tento kontakt zatiaľ nemá cenovú ponuku ani faktúru.",
    nextDeal: "Príležitosť „{{title}}“ prebieha.",
    openDeal: "Otvoriť príležitosť",
    newInvoice: "Nová faktúra",
    newQuote: "Nová cenová ponuka",
    newOrder: "Nová objednávka",
    newBill: "Nová prijatá faktúra",
    import: "Importovať",
    newContact: "Nový kontakt",
    addPerson: "Pridať osobu alebo adresu",
    addAddress: "Pridať fakturačnú adresu",
    edit: "Upraviť",
    archive: "Archivovať",
    restore: "Obnoviť",
    openContact: "Otvoriť kontakt",
    allContacts: "Všetky kontakty",
    loading: "Načítavajú sa kontakty",
    loadingOne: "Načítava sa kontakt",
    loadFailed: "Kontakt sa nepodarilo načítať",
    retry: "Skúsiť znova",
    empty: "Zatiaľ tu nie sú žiadne kontakty",
    emptyHint:
      "Pridajte prvého odberateľa alebo dodávateľa. Cenové ponuky a faktúry si ich vyberajú odtiaľto.",
    noMatch: "Týmto filtrom nezodpovedá žiadny kontakt",
    clearFilters: "Zrušiť filtre",
    select: "Otvoriť",
    sectionIdentity: "Základné údaje",
    sectionContact: "Spojenie",
    mainAddress: "Hlavná adresa",
    mainAddressHint:
      "Túto adresu použijeme na faktúrach pre odberateľa, ak nezadáš samostatnú fakturačnú adresu.",
    sectionAddress: "Adresa",
    sectionTax: "Daňové a registračné údaje",
    sectionTerms: "Podmienky a banka",
    sectionMore: "Ďalšie údaje",
    sectionNotes: "Poznámky",
    customerBadge: "Odberateľ",
    vendorBadge: "Dodávateľ",
    userBadge: "Používateľ",
    archivedBadge: "Archivovaný",
    activeBadge: "Aktívny",
    colName: "Názov",
    colReach: "E-mail a telefón",
    colPlace: "Mesto",
    colRole: "Rola",
    address: "Adresa",
    terms: "Platobné podmienky",
    netDays: "Splatnosť {{days}} dní",
    dueOnReceipt: "Splatné ihneď",
    noChildren: "Zatiaľ žiadne osoby ani ďalšie adresy.",
    childrenTitle: "Osoby a adresy",
    documentsTitle: "Doklady",
    quotes: "Cenové ponuky",
    invoices: "Faktúry",
    bills: "Prijaté faktúry",
    supplierSettings: "Nastavenia nákupu",
    archiveTitle: "Archivovať {{name}}?",
    archiveMessage:
      "Zmizne z ponúk na výber. Existujúce cenové ponuky a faktúry ho zachovajú.",
    archiveFailed: "Kontakt sa nepodarilo archivovať",
    alreadyArchived: "Tento kontakt je už archivovaný",
    restoreHint: "Obnovte ho, ak ho chcete znova použiť na nových dokladoch.",
    count: "{{shown}} z {{total}}",
    pageOf: "Strana {{page}} z {{pages}}",
    previous: "Predchádzajúca",
    next: "Ďalšia",
    vatLabel: "IČ DPH",
    allOrders: "Všetky objednávky",
    allInvoices: "Všetky faktúry",
    allBills: "Všetky prijaté faktúry",
    noBills: "Od tohto dodávateľa zatiaľ nie sú faktúry",
  },
};
