import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Položka",
    positionNumberHelp: "Číslo položky, napríklad 01.020.",
    section: "Oddiel",
    sectionHelp: "Oddiel, pod ktorým riadok stojí.",
    unit: "Jednotka",
    unitHelp:
      "Jednotka množstva ako kód UN/ECE: H87 kus, HUR hodina, DAY deň, MTR meter, MTK štvorcový meter, MTQ kubický meter, KGM kg, TNE tona, LTR liter, KMT km, SET sada, LS paušál, C62 jednotka.",
  },
  figureNames: {
    matchingOrders: "Počet predajných objednávok",
  },
  category: "Predaj",
  tags: {
    sales: "Predaj",
    order: "Objednávka",
    delivery: "Dodávka",
    invoice: "Faktúra",
  },
  enums: {
    deliveryKind: { delivery: "Dodávka", return: "Vrátenie" },
    returnSettlement: {
      credit: "Dobropis",
      replace: "Poslať náhradu",
      stockOnly: "Iba späť na sklad",
    },
    saleStep: {
      deal: "Príležitosť",
      quote: "Cenová ponuka",
      order: "Objednávka",
      delivery: "Dodávka",
      return: "Vrátenie",
      invoice: "Faktúra",
      creditNote: "Dobropis",
    },
    saleStepStatus: {
      running: "Prebieha",
      won: "Vyhraná",
      lost: "Prehraná",
      draft: "Koncept",
      withCustomer: "U zákazníka",
      accepted: "Prijatá",
      declined: "Odmietnutá",
      expired: "Vypršala",
      unpaid: "Otvorená",
      partlyPaid: "Čiastočne uhradená",
      paid: "Zaplatená",
    },
    orderStatus: {
      draft: "Koncept",
      confirmed: "Potvrdená",
      partiallyDelivered: "Čiastočne dodaná",
      delivered: "Dodaná",
      cancelled: "Zrušená",
    },
    invoiceStatus: {
      nothing: "Zatiaľ nič na fakturáciu",
      toInvoice: "Na fakturáciu",
      partiallyInvoiced: "Čiastočne vyfakturovaná",
      invoiced: "Celá vyfakturovaná",
    },
    invoiceKind: {
      regular: "Faktúra",
      downPayment: "Zálohová faktúra",
    },
    invoiceMode: {
      delivered: "Dodané množstvá",
      downPayment: "Záloha",
      lines: "Vybrané množstvá",
    },
  },
  errors: {
    stockShort:
      "{{product}}: chcete dodať {{needed}}, ale v sklade {{warehouse}} je voľných iba {{available}}.",
    stockShortElsewhere:
      "{{product}}: chcete dodať {{needed}}, ale v sklade {{warehouse}} je voľných iba {{available}}. V sklade {{other}} je {{otherAvailable}}. Vyberte tento sklad alebo dodajte menej.",
    overReturn:
      "Späť môžete prijať iba to, čo zákazník dostal a ešte nevrátil.",
    returnReplay: "Toto ID vrátenia sa už použilo s inými množstvami.",
    returnDraftInvoice:
      "Tento tovar je na koncepte faktúry. Najprv faktúru vystavte alebo koncept vymažte.",
    returnNoInvoice:
      "K tomuto tovaru sa nenašla faktúra. Vyberte „Iba späť na sklad“ a dobropis vystavte z faktúry.",
    validation: {
      title: "Skontrolujte objednávku",
      description: "Niektoré údaje chýbajú alebo sú mimo povoleného rozsahu.",
    },
    unauthorized: {
      title: "Je potrebné prihlásenie",
      description: "Prihláste sa, aby ste mohli pracovať s objednávkami.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to neumožňuje.",
    },
    notFound: {
      title: "Objednávka sa nenašla",
      description: "Objednávka neexistuje alebo patrí inej firme.",
    },
    conflict: {
      title: "V tomto stave to nejde",
      description:
        "Objednávka sa medzitým zmenila. Načítajte ju znova a skúste to ešte raz.",
    },
    server: {
      title: "Chyba servera",
      description: "Objednávku sa nepodarilo uložiť. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    invalidReference:
      "Odberateľ, dodacia adresa, sklad alebo produkt nepatrí tejto firme.",
    invalidLine:
      "Každá položka potrebuje popis, množstvo nad 0, cenu od 0, zľavu od 0 do 100 % a sadzbu DPH od 0 do 100 %.",
    invalidCurrency: "Táto mena sa na faktúrach nepodporuje.",
    notDraft: "Upravovať sa dajú len objednávky v koncepte.",
    notOpen:
      "Najprv objednávku potvrďte. Zrušenú objednávku nemožno dodať ani vyfakturovať.",
    noLines: "Pred potvrdením pridajte aspoň jednu položku.",
    cancelBlocked:
      "Tovar už bol dodaný alebo vyfakturovaný. Zrušenie už nie je možné.",
    overDelivery: "Nemôžete dodať viac, než na položke ešte zostáva.",
    noWarehouse: "Vyberte sklad, z ktorého sa tovar expeduje.",
    insufficientStock: "Na sklade nie je dosť tovaru na túto dodávku.",
    noCogsAccounts:
      "Pred dodaním skladového tovaru nastavte účet nákladov na predaný tovar a účet zásob.",
    posting:
      "Náklady na predaný tovar sa nepodarilo zaúčtovať. Skontrolujte, či je účtovné obdobie otvorené.",
    nothingToInvoice: "Na tejto objednávke zatiaľ nie je čo fakturovať.",
    overInvoice: "Nemôžete vyfakturovať viac, než na položke ešte zostáva.",
    downPaymentInvalid:
      "Zadajte percento zálohy nad 0 alebo pevnú sumu nad 0, nie oboje.",
    downPaymentTooLarge: "Zálohy by prekročili otvorenú sumu objednávky.",
    finalNotPositive:
      "Po odpočítaní záloh by táto faktúra bola 0 alebo menej. Vyfakturujte väčšie množstvo.",
    deliveryReplay: "Toto ID dodávky už bolo použité s inými množstvami.",
  },
  fields: {
    returnId: {
      label: "ID vrátenia",
      description:
        "Pošlite to isté ID, ak chcete vrátenie zopakovať bez dvojitého zápisu.",
    },
    returnLines: {
      label: "Vrátené množstvá",
      description: "Položka objednávky a množstvo, ktoré zákazník vracia.",
    },
    returnReason: {
      label: "Dôvod",
      description: "Bude na dobropise.",
      placeholder: "napr. Poškriabané pri doručení",
    },
    settlement: {
      label: "Čo dostane zákazník?",
      description: "Dobropis, náhradu alebo nič.",
    },
    returnWarehouseId: {
      label: "Späť do skladu",
      description:
        "Nechajte prázdne a tovar sa vráti do skladu, z ktorého odišiel.",
    },
    recordType: {
      label: "Typ dokladu",
      description: "Doklad, od ktorého začínate.",
    },
    recordId: {
      label: "Doklad",
      description: "ID dokladu, od ktorého začínate.",
    },
    companyId: {
      label: "Firma",
      description: "Firma, ktorá predáva.",
      placeholder: "Vyberte firmu",
    },
    orderId: {
      label: "Objednávka",
      description: "Objednávka, s ktorou pracujete.",
    },
    partnerId: {
      label: "Odberateľ",
      description: "Odberateľ z vašich kontaktov.",
      placeholder: "Vyberte odberateľa",
    },
    deliveryPartnerId: {
      label: "Dodacia adresa",
      description:
        "Doručenie na inú adresu odberateľa. Prázdne pole znamená adresu odberateľa.",
      placeholder: "Rovnaká ako odberateľ",
    },
    projectId: {
      label: "Projekt",
      description: "Zákazka, ku ktorej to patrí",
      placeholder: "Vyberte projekt",
    },
    warehouseId: {
      label: "Expedícia zo skladu",
      description: "Sklad, z ktorého sa dodáva skladový tovar.",
      placeholder: "Vyberte sklad",
    },
    currency: {
      label: "Mena",
      description: "Mena cien a faktúr. Prázdne pole znamená menu firmy.",
      placeholder: "Mena firmy",
    },
    commitmentDate: {
      label: "Termín dodania",
      description: "Termín, ktorý ste odberateľovi sľúbili.",
      placeholder: "Vyberte dátum",
    },
    customerReference: {
      label: "Číslo objednávky odberateľa",
      description: "Číslo objednávky u odberateľa, tlačí sa na faktúry.",
      placeholder: "napr. OBJ 4711",
    },
    paymentTermsDays: {
      label: "Splatnosť (dni)",
      description:
        "Počet dní do splatnosti faktúr. Prázdne pole znamená splatnosť odberateľa.",
      placeholder: "napr. 14",
    },
    notes: {
      label: "Poznámky",
      description: "Interné poznámky k objednávke.",
      placeholder: "Voliteľné",
    },
    lines: {
      replaceDescription:
        "Nový úplný zoznam položiek. Vynechajte, ak majú zostať uložené.",
      label: "Položky",
      description:
        "Produkty alebo služby s množstvom, cenou, zľavou a sadzbou DPH.",
    },
    lineId: {
      label: "Položka",
      description: "Položka objednávky.",
    },
    productId: {
      label: "Produkt",
      description:
        "Produkt z katalógu. Fyzické produkty sa vydávajú zo skladu.",
      placeholder: "Textová položka",
    },
    description: {
      label: "Popis",
      description: "Text na objednávke a faktúre.",
      placeholder: "napr. Dubový stôl 180 cm",
    },
    quantity: {
      label: "Množstvo",
      description: "Objednané jednotky.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Jednotková cena",
      description:
        "Čistá cena za jednotku pred zľavou. Po výbere produktu nechajte prázdne a použije sa cenník odberateľa.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Zľava %",
      description: "Zľava na položke v percentách, uplatní sa pred DPH.",
      placeholder: "0",
    },
    taxRate: {
      label: "Sadzba DPH",
      description: "Sadzba DPH ako desatinné číslo, napr. 0.23 pre 23 %.",
      placeholder: "0.23",
    },
    status: {
      label: "Stav",
      description: "Stav dodania objednávky.",
      placeholder: "Všetky stavy",
    },
    invoiceStatus: {
      label: "Fakturácia",
      description: "Aká časť objednávky je vyfakturovaná.",
      placeholder: "Všetky",
    },
    search: {
      label: "Hľadať",
      description:
        "Číslo objednávky, odberateľ alebo číslo objednávky odberateľa.",
      placeholder: "Hľadať objednávky",
    },
    page: { label: "Strana", description: "Číslo strany." },
    pageSize: { label: "Na stranu", description: "Objednávok na stranu." },
    deliveryId: {
      label: "ID dodávky",
      description:
        "Rovnaké ID pošlite znova, ak chcete dodávku bezpečne zopakovať.",
    },
    deliveryLines: {
      label: "Množstvá na dodanie",
      description: "Položka objednávky a množstvo, ktoré sa dodáva teraz.",
    },
    mode: {
      label: "Čo fakturovať",
      description: "Dodané množstvá, zálohu alebo vybrané množstvá.",
    },
    downPaymentPercent: {
      label: "Záloha %",
      description: "Percento zo sumy objednávky bez DPH.",
      placeholder: "napr. 30",
    },
    downPaymentAmount: {
      label: "Suma zálohy",
      description:
        "Pevná suma bez DPH, rozdelená podľa sadzieb DPH v objednávke.",
      placeholder: "napr. 500",
    },
    invoiceLines: {
      label: "Množstvá na fakturáciu",
      description: "Položka objednávky a množstvo, ktoré sa fakturuje teraz.",
    },
    dueDate: {
      label: "Dátum splatnosti",
      description: "Prázdne pole znamená splatnosť z objednávky.",
      placeholder: "Vyberte dátum",
    },
  },
  response: {
    returnNumber: "Vrátenie",
    creditNotes: "Dobropisy",
    steps: "Kroky",
    id: "ID objednávky",
    orderNumber: "Objednávka",
    partnerName: "Odberateľ",
    status: "Stav",
    invoiceStatus: "Fakturácia",
    orderDate: "Dátum objednávky",
    commitmentDate: "Termín dodania",
    currency: "Mena",
    subtotal: "Bez DPH",
    taxAmount: "DPH",
    total: "Spolu",
    createdAt: "Vytvorené",
    customerReference: "Číslo objednávky odberateľa",
    projectName: "Projekt",
    warehouseName: "Expedícia zo skladu",
    deliveryPartnerName: "Dodacia adresa",
    paymentTermsDays: "Splatnosť (dni)",
    estimateId: "Cenová ponuka",
    lines: "Položky",
    deliveries: "Dodávky",
    invoices: "Faktúry",
    deliveryNumber: "Dodací list",
    deliveryId: "ID dodávky",
    journalEntryId: "Účtovný zápis",
    totalCogs: "Náklady na predaný tovar",
    invoiceId: "ID faktúry",
    invoiceAmount: "Suma faktúry",
    invoiceKind: "Druh",
    lineCount: "Položky",
    canWrite: "Môže upravovať",
    canInvoice: "Môže fakturovať",
  },
  orderCreate: {
    title: "Nová objednávka",
    titleShort: "Nová objednávka",
    description:
      "Zadajte, čo si odberateľ objednal, s cenami, zľavami a DPH. Kým ju nepotvrdíte, zostáva konceptom.",
    success: {
      title: "Objednávka vytvorená",
      description: "Koncept objednávky je uložený.",
    },
    widget: {
      more: "Ďalšie údaje",
      addLine: "Pridať položku",
      removeLine: "Odstrániť",
      submit: "Vytvoriť objednávku",
      openOrder: "Otvoriť objednávku",
      back: "Späť",
      lineTotal: "Položka bez DPH",
    },
  },
  orderList: {
    title: "Prijaté objednávky",
    titleShort: "Objednávky",
    description: "Objednávky podľa odberateľa, stavu dodania a fakturácie.",
    success: {
      title: "Objednávky načítané",
      description: "Zoznam objednávok je aktuálny.",
    },
    widget: {
      newOrder: "Nová objednávka",
      empty: "Zatiaľ žiadne objednávky.",
      emptyFiltered: "Týmto filtrom nezodpovedá žiadna objednávka.",
      clearFilters: "Zrušiť filtre",
      loading: "Načítavam objednávky",
      back: "Späť",
      order: "objednávka",
      orders: "objednávky",
      toInvoice: "Na fakturáciu",
      presetDrafts: "Koncepty",
      presetToDeliver: "Na dodanie",
      presetToInvoice: "Na fakturáciu",
      colOrder: "Objednávka",
      colDate: "Dátum",
      colTotal: "Spolu",
      colStatus: "Stav",
      retry: "Skúsiť znova",
    },
  },
  orderGet: {
    title: "Objednávka",
    titleShort: "Objednávka",
    description: "Objednávka s položkami, dodávkami a faktúrami.",
    success: {
      title: "Objednávka načítaná",
      description: "Objednávka je aktuálna.",
    },
    widget: {
      takeBack: "Prijať tovar späť",
      colReturned: "Vrátené",
      openQuote: "Otvoriť ponuku",
      nextConfirm: "Potvrďte objednávku. Potom ju môžete dodať a fakturovať.",
      nextAddLine: "Pridajte prvú položku.",
      nextDeliver: "Ešte zostáva dodať tovar.",
      nextInvoice: "Zákazník má tovar, ktorý ešte nie je na žiadnej faktúre.",
      nextIssue: "Koncept faktúry ešte nie je vystavený.",
      nextPayment: "Zákazník vám ešte dlhuje {{amount}}.",
      select: "Otvoriť objednávku",
      back: "Späť",
      edit: "Upraviť",
      addLine: "Pridať položku",
      removeLine: "Odstrániť",
      confirm: "Potvrdiť objednávku",
      cancel: "Zrušiť objednávku",
      deliver: "Dodať",
      invoice: "Vystaviť faktúru",
      tabLines: "Položky",
      tabDeliveries: "Dodávky",
      tabInvoices: "Faktúry",
      noLines: "Zatiaľ žiadne položky. Pridajte prvý produkt alebo službu.",
      noDeliveries: "Zatiaľ nič nedodané.",
      noInvoices: "Zatiaľ žiadne faktúry.",
      colDescription: "Popis",
      colQuantity: "Mn.",
      colPrice: "Jedn. cena",
      colDiscount: "Zľava",
      colTax: "DPH",
      colNet: "Bez DPH",
      colDelivered: "Dodané",
      colInvoiced: "Vyfakturované",
      customer: "Odberateľ a dodanie",
      orderDetails: "Objednávka",
      deliveryDetails: "Dodávka",
      fromQuote: "Z cenovej ponuky",
      openInvoice: "Otvoriť faktúru",
      printDeliveryNote: "Tlačiť dodací list",
      deliveryNote: "Dodací list",
      deliveredOn: "Dodané dňa",
      cogs: "Zaúčtované náklady",
      shipTo: "Miesto dodania",
      signature: "Prevzal (meno, podpis, dátum)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Upraviť objednávku",
    titleShort: "Upraviť objednávku",
    description:
      "Zmeňte odberateľa, termíny, podmienky alebo poznámky v koncepte objednávky.",
    success: {
      title: "Objednávka uložená",
      description: "Zmeny sú uložené.",
    },
    widget: {
      submit: "Uložiť zmeny",
      back: "Späť na objednávku",
      blocked: "Upravovať sa dajú len objednávky v koncepte.",
    },
  },
  orderLineAdd: {
    title: "Pridať položku objednávky",
    titleShort: "Pridať položku",
    description: "Pridajte produkt alebo službu do konceptu objednávky.",
    success: {
      title: "Položka pridaná",
      description: "Súčty objednávky sú aktualizované.",
    },
    widget: {
      submit: "Pridať položku",
      back: "Späť na objednávku",
    },
  },
  orderLineRemove: {
    title: "Odstrániť položku objednávky",
    titleShort: "Odstrániť položku",
    description: "Odstráňte položku z konceptu objednávky.",
    success: {
      title: "Položka odstránená",
      description: "Súčty objednávky sú aktualizované.",
    },
    widget: {
      consequence: "Položka sa odstráni a súčty sa prepočítajú.",
      submit: "Odstrániť položku",
    },
  },
  orderConfirm: {
    title: "Potvrdiť objednávku",
    titleShort: "Potvrdiť",
    description:
      "Potvrďte koncept objednávky. Položky sa uzamknú a objednávku možno dodať a vyfakturovať.",
    success: {
      title: "Objednávka potvrdená",
      description: "Teraz ju môžete dodať a vyfakturovať.",
    },
    widget: {
      consequence:
        "Položky a ceny sa uzamknú. Odteraz môžete dodávať a fakturovať.",
      blocked: "Potvrdiť sa dá len koncept s aspoň jednou položkou.",
    },
  },
  orderCancel: {
    title: "Zrušiť objednávku",
    titleShort: "Zrušiť",
    description:
      "Zrušte objednávku, ku ktorej ešte nie sú dodávky ani faktúry.",
    success: {
      title: "Objednávka zrušená",
      description: "Objednávka zostane v zozname ako zrušená.",
    },
    widget: {
      consequence:
        "Objednávka sa uzavrie. Nič sa nedodalo ani nevyfakturovalo, takže sklad a účtovníctvo zostanú bez zmeny.",
      blocked:
        "Tovar už bol dodaný alebo vyfakturovaný, objednávku preto nemožno zrušiť.",
    },
  },
  orderDeliver: {
    title: "Dodať tovar",
    titleShort: "Dodať",
    description:
      "Dodajte celé alebo čiastočné otvorené množstvá. Tovar sa vydá zo skladu a zaúčtujú sa náklady na predaný tovar.",
    success: {
      title: "Dodávka zaznamenaná",
      description: "Výdaj zo skladu a náklady na predaný tovar sú zaúčtované.",
    },
    widget: {
      inStock: "na sklade",
      open: "zostáva",
      submit: "Zaznamenať dodávku",
      nothingOpen: "Celá objednávka je dodaná.",
      consequence: "Tovar odíde zo skladu. Účtovný zápis vznikne sám.",
    },
  },
  orderReturn: {
    title: "Prijať tovar späť",
    titleShort: "Vrátenie",
    description:
      "Prijmite späť dodaný tovar. Vráti sa na sklad a zákazník dostane dobropis alebo náhradu.",
    success: {
      title: "Tovar prijatý späť",
      description: "Sklad aj objednávka opäť sedia.",
    },
    widget: {
      origin: "Odkiaľ odišiel",
      submit: "Prijať tovar späť",
      open: "u zákazníka",
      nothingOpen:
        "Zákazník nemá z tejto objednávky tovar, ktorý by ste mohli prijať späť.",
      openCreditNote: "Otvoriť dobropis",
      consequenceCredit:
        "Tovar sa vráti na sklad. Na to, čo je už na faktúre, vznikne dobropis.",
      consequenceReplace:
        "Tovar sa vráti na sklad. V objednávke opäť čaká na dodanie, takže môžete poslať náhradu.",
      consequenceStock: "Tovar sa vráti na sklad. Zákazník nedostane dobropis.",
    },
  },
  saleTrail: {
    title: "Priebeh predaja",
    titleShort: "Priebeh",
    description:
      "Ukáže všetky doklady predaja v poradí: príležitosť, ponuku, objednávku, dodávky, faktúry a dobropisy.",
    success: {
      title: "Priebeh načítaný",
      description: "Sú tu všetky doklady tohto predaja.",
    },
    widget: { heading: "Tento predaj" },
  },
  orderInvoice: {
    title: "Vystaviť faktúru z objednávky",
    titleShort: "Fakturovať",
    description:
      "Vytvorte koncept faktúry na dodané množstvá, zálohu alebo vybrané množstvá. Zálohy sa odpočítajú vo vyúčtovacej faktúre.",
    success: {
      title: "Koncept faktúry vytvorený",
      description: "Skontrolujte ho a odošlite z faktúry.",
    },
    widget: {
      submit: "Vytvoriť koncept faktúry",
      openInvoice: "Otvoriť faktúru",
      open: "zostáva",
      downPaymentDeduction: "Odpočet zálohy",
      downPaymentLine: "Záloha",
      downPaymentHint:
        "Zadajte percento alebo pevnú sumu bez DPH. DPH sa pripočíta podľa sadzieb v objednávke.",
      nothingOpen: "Nie je čo fakturovať.",
    },
  },
  measurement: {
    rules: {
      none: "Odpočítať každý otvor",
      vobPlaster: "VOB/C DIN 18350 omietky: otvory do 2,5 m² sa neodpočítajú",
      vobPaint: "VOB/C DIN 18363 maľovanie: otvory do 2,5 m² sa neodpočítajú",
      vobTiles: "VOB/C DIN 18352 obklady: otvory do 0,1 m² sa neodpočítajú",
    },
    name: "Zameranie na stavbe",
    fields: {
      sheetId: "Výkaz zamerania",
      orderId: "Objednávka",
      orderIdHelp: "Objednávka, ktorej položky zameriavate",
      projectId: "Projekt",
      projectIdHelp: "Bez objednávky: zameranie za všetky objednávky projektu",
      title: "Názov výkazu",
      titleHelp: "Napríklad poschodie alebo časť budovy",
      measuredOn: "Zamerané dňa",
      overMeasure: "Pravidlo pre otvory",
      overMeasureHelp:
        "Pravidlo VOB/C zvoľte len ak ho zmluva zahŕňa. Platí pre m² a neskôr sa nedá zmeniť.",
      entryId: "Riadok merania",
      orderLineId: "Položka",
      orderLineIdHelp:
        "Položka objednávky, ktorú meriate. Nechajte prázdne pre položku zistenú na mieste.",
      positionNumber: "Číslo položky",
      description: "Čo sa meria",
      unit: "Jednotka",
      place: "Miestnosť alebo miesto",
      placeExample: "Kúpeľňa, severná stena",
      formula: "Vzorec",
      formulaHelp: "Napríklad 4,20 x 2,60. Čiarka aj bodka.",
      openings: "Otvory na odpočet",
      openingsHelp: "Každý otvor za plusom, napr. 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Objednávka",
      project: "Projekt",
      customer: "Zákazník",
      rows: "Riadky",
      billedRows: "Vyfakturované riadky",
      sheets: "Výkazy zamerania",
      positions: "Položky",
      entries: "Riadky merania",
      quantity: "Množstvo",
      deducted: "Odpočítané",
      positionTotal: "Súčet položky",
      filename: "Názov súboru",
      deleted: "Vymazané",
    },
    create: {
      title: "Nový výkaz zamerania",
      description: "Začnite zameranie k objednávke alebo projektu",
      submit: "Začať zameranie",
      success: "Výkaz vytvorený",
    },
    list: {
      title: "Zamerania",
      description: "Výkazy zamerania objednávky alebo projektu",
      empty: "Zatiaľ nič nezamerané",
      loaded: "Výkazy načítané",
    },
    get: {
      title: "Výkaz zamerania",
      description: "Položky s miestami, vzorcami a súčtami",
      loaded: "Výkaz načítaný",
      add: "Merať",
      pdf: "PDF na podpis",
      delete: "Vymazať výkaz",
      none: "Zatiaľ žiadne riadky. Ťuknite na Merať.",
      ordered: "Objednané",
      measured: "Zamerané",
      allSheets: "Všetky výkazy",
      billed: "Na faktúre",
      edit: "Zmeniť",
      remove: "Odstrániť",
      notDeducted: "Neodpočítané",
      outsideOrder:
        "Nie je v objednávke. Na vyúčtovanie ju pridajte do objednávky.",
    },
    entry: {
      title: "Merať",
      editTitle: "Zmeniť riadok",
      description: "Zaznamenajte meranie: miesto, vzorec a otvory",
      submit: "Uložiť riadok",
      success: "Uložené",
      newPosition: "Iná položka",
      back: "Späť na výkaz",
    },
    entryRemove: {
      title: "Odstrániť riadok",
      description: "Odstráňte riadok merania z výkazu",
      success: "Riadok odstránený",
    },
    delete: {
      title: "Vymazať výkaz",
      description: "Vymazať výkaz zamerania so všetkými riadkami",
      success: "Výkaz vymazaný",
      consequence: "Riadky aj množstvá sa natrvalo stratia.",
    },
    pdf: {
      title: "Zameranie v PDF",
      description: "Výkaz ako PDF s miestom na oba podpisy",
      success: "PDF vytvorené",
      download: "Stiahnuť PDF",
    },
    formulaErrors: {
      empty: "{{field}}: zadajte číslo alebo vzorec.",
      character:
        "{{field}}: znaku „{{found}}“ na mieste {{position}} nerozumiem.",
      number:
        "{{field}}: „{{found}}“ nie je číslo. Len jedna čiarka alebo bodka, bez oddeľovača tisícov.",
      incomplete: "{{field}}: na konci chýba číslo.",
      bracket: "{{field}}: zátvorka nesedí na mieste {{position}}.",
      divideByZero: "{{field}}: delenie nulou na mieste {{position}}.",
      tooLarge: "{{field}}: vzorec alebo výsledok je príliš veľký.",
      notPositive: "Nič nezostáva: odpočty sú rovnaké alebo väčšie ako rozmer.",
    },
    errors: {
      billedRow: "Tento riadok je na faktúre. Na zmenu ju stornujte.",
      orderOrProject: "Vyberte objednávku alebo projekt.",
      foreignLine: "Táto položka nepatrí k objednávke ani projektu výkazu.",
      descriptionRequired: "Napíšte, čo meriate, alebo vyberte položku.",
      nothingMeasured: "K tejto objednávke ešte nie je nič zamerané.",
      belowInvoiced:
        "{{position}}: už je vyfakturovaných {{invoiced}}, viac než zameraných {{measured}}. Najprv stornujte alebo dobropisujte faktúru.",
    },
    invoice: {
      mode: "Zamerané množstvá",
      final: "Zameranie je úplné",
      finalHelp:
        "Zamerané položky sa berú ako vyúčtované, aj pod objednaným množstvom, a zálohy sa odpočítajú. Pre čiastkovú faktúru vypnite.",
      note: "Množstvá podľa zamerania:",
      noteLine: "{{position}}: zamerané {{measured}}, objednané {{ordered}}",
      now: "Fakturuje sa teraz",
      invoiced: "Vyfakturované",
    },
  },
};
