import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Prehrané obchody",
    wonCount: "Vyhrané obchody",
  },
  category: "CRM",
  inquiry: {
    home: "Záujemcovia",
    newInquiry: "Zapíš dopyt",
    saveInquiry: "Ulož dopyt",
    inquirySaved: "Dopyt uložený",
    inquiryNext: "Otvor dopyt a naplánuj ďalší hovor.",
    scheduleCall: "Naplánovať hovor",
    tomorrow: "Zajtra",
    recordCall: "Zapíš hovor",
    callNote: "O čom ste hovorili?",
    callNoteExample: "Napríklad: chce vedieť cenu za 20 stoličiek.",
    nextCall: "Ďalší hovor",
    nextCallHint: "Ak už netreba volať, nechaj pole prázdne.",
    callSaved: "Hovor zapísaný",
    callDate: "Ďalší hovor {{date}}.",
    noNextCall: "Ďalší hovor nie je naplánovaný.",
    todayCalls: "Komu dnes zavolať",
    allInquiries: "Všetky dopyty",
    allActivities: "Všetky úlohy",
    filters: "Filtre prehľadu",
    possibleSalesHint: "Súčet odhadovaných súm všetkých otvorených dopytov.",
    likelySalesHint:
      "Každá suma sa započíta podľa pravdepodobnosti prijatia ponuky.",
    openInquiries: "Otvorené dopyty",
  },
  tags: {
    crm: "CRM",
    pipeline: "Lievik predaja",
    opportunity: "Obchodná príležitosť",
    activity: "Aktivita",
    stage: "Fáza",
    report: "Prehľad",
  },
  enums: {
    opportunityStatus: {
      open: "Otvorená",
      won: "Získaná",
      lost: "Stratená",
    },
    activityKind: {
      call: "Hovor",
      email: "E-mail",
      meeting: "Stretnutie",
      todo: "Úloha",
    },
    activityDue: {
      overdue: "Po termíne",
      today: "Na dnes",
      week: "Na tento týždeň",
    },
  },
  stages: {
    new: "Nová",
    qualified: "Overená",
    proposal: "Ponuka odoslaná",
    negotiation: "Rokovanie",
    won: "Získaná",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré hodnoty chýbajú alebo sú mimo rozsahu.",
    },
    unauthorized: {
      title: "Prihláste sa",
      description: "Na prácu s lievikom predaja sa musíte prihlásiť.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to nedovoľuje.",
    },
    notFound: {
      title: "Príležitosť sa nenašla",
      description: "Obchodná príležitosť neexistuje alebo patrí inej firme.",
    },
    conflict: {
      title: "Teraz to nejde",
      description:
        "Záznam medzitým niekto zmenil. Načítajte ho znova a skúste to ešte raz.",
    },
    server: {
      title: "Chyba servera",
      description: "Zmenu sa nepodarilo uložiť. Skúste to znova.",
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
    noCompany: "Najprv vytvorte firmu alebo sa pridajte k existujúcej.",
    stageNotFound: "Fáza neexistuje alebo patrí inej firme.",
    activityNotFound: "Aktivita neexistuje alebo patrí inej firme.",
    stageInUse:
      "V tejto fáze sú ešte otvorené príležitosti. Najprv ich presuňte do inej fázy.",
    lastStage: "V lieviku musí zostať aspoň jedna aktívna fáza.",
    reorderMismatch: "Uveďte každú aktívnu fázu práve raz.",
    stageNameRequired: "Pomenujte fázu.",
    invalidReference: "Fáza, obchodník alebo kontakt nepatrí do tejto firmy.",
    lostReasonRequired: "Uveďte, prečo sa príležitosť stratila.",
    notOpen: "Uzavretú príležitosť nemožno presunúť. Najprv ju znova otvorte.",
    alreadyOpen: "Príležitosť je už otvorená.",
    alreadyWon: "Príležitosť je už získaná.",
    alreadyLost: "Príležitosť je už označená ako stratená.",
    quoteExists: "Táto príležitosť už má cenovú ponuku.",
    quoteNeedsCustomer:
      "Cenová ponuka potrebuje zákazníka. Najprv doplňte názov firmy, kontaktnú osobu alebo e-mail.",
    alreadyDone: "Táto aktivita je už hotová.",
    invalidPeriod: "Dátum začiatku nesmie byť neskôr ako dátum konca.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, ktorej lievik predaja spravujete.",
      placeholder: "Vyberte firmu",
    },
    search: {
      label: "Hľadať",
      description: "Obchodný prípad, zákazník alebo suma",
      placeholder: "Obchodný prípad, zákazník alebo suma",
    },
    activitySearch: {
      description:
        "Vyhľadajte aktivitu podľa predmetu, obchodného prípadu alebo poznámky.",
      placeholder: "Aktivita, obchodný prípad alebo poznámka",
    },
    stageId: {
      first: "Prvá fáza",
      label: "Fáza",
      description: "Fáza v lieviku predaja.",
      placeholder: "Vyberte fázu",
    },
    status: {
      label: "Stav",
      description: "Otvorená, získaná alebo stratená.",
      placeholder: "Ľubovoľný stav",
    },
    mine: {
      label: "Iba moje",
      description: "Iba to, čo je pridelené vám.",
    },
    ownerUserId: {
      self: "Ja",
      unassigned: "Nikto",
      label: "Obchodník",
      description: "Kto má príležitosť na starosti. Musí byť členom firmy.",
      placeholder: "Vyberte obchodníka",
    },
    page: {
      label: "Strana",
      description: "Číslo strany.",
    },
    pageSize: {
      label: "Na stranu",
      description: "Počet riadkov na stranu.",
    },
    opportunityId: {
      label: "Obchodná príležitosť",
      description: "Obchodná príležitosť.",
      placeholder: "Vyberte príležitosť",
    },
    title: {
      label: "Obchodná príležitosť",
      description: 'Čo chcete predať, napr. "20 kancelárskych stoličiek".',
      placeholder: "20 kancelárskych stoličiek pre Vzor s.r.o.",
    },
    partnerId: {
      label: "Zákazník",
      description: "Existujúci kontakt. Pre nového záujemcu nechajte prázdne.",
      placeholder: "Vyberte kontakt",
    },
    contactName: {
      label: "Kontaktná osoba",
      description: "S kým hovoríte.",
      placeholder: "Jana Nováková",
    },
    companyName: {
      label: "Firma zákazníka",
      description: "Názov firmy záujemcu.",
      placeholder: "Vzor s.r.o.",
    },
    email: {
      label: "E-mail",
      description: "E-mail kontaktnej osoby.",
      placeholder: "jana@example.com",
    },
    phone: {
      label: "Telefón",
      description: "Telefónne číslo kontaktnej osoby.",
      placeholder: "+421 2 1234 5678",
    },
    expectedRevenue: {
      description: "Suma bez DPH, ktorú plánujete fakturovať.",
      placeholder: "4800",
    },
    currency: {
      label: "Mena",
      description: "Mena očakávaného výnosu.",
      placeholder: "Mena firmy",
    },
    probability: {
      label: "Pravdepodobnosť (%)",
      description:
        "Šanca na úspech od 0 do 100. Prázdne pole prevezme hodnotu fázy.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Očakávané uzavretie",
      description: "Kedy čakáte rozhodnutie.",
      placeholder: "Vyberte dátum",
    },
    source: {
      label: "Zdroj",
      description: "Odkiaľ lead prišiel, napr. veľtrh alebo web.",
      placeholder: "Web",
    },
    tags: {
      label: "Štítky",
      description: "Krátke označenia na triedenie a hľadanie príležitostí.",
      placeholder: "Pridať štítok",
    },
    description: {
      label: "Poznámky",
      description: "Interné poznámky k obchodu.",
      placeholder: "Dodanie potrebuje do marca.",
    },
    lostReason: {
      label: "Dôvod straty",
      description: "Prečo zákazník odmietol.",
      placeholder: "Príliš vysoká cena",
    },
    name: {
      label: "Názov fázy",
      description: "Zobrazí sa ako stĺpec v lieviku.",
      placeholder: "Demo dohodnuté",
    },
    stageProbability: {
      label: "Pravdepodobnosť (%)",
      description:
        "Pravdepodobnosť, ktorú dostanú príležitosti pri vstupe do tejto fázy.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Fáza získania",
      description: "Príležitosť presunutá sem sa označí ako získaná.",
    },
    isFolded: {
      label: "Zbalená",
      description: "Zobraziť stĺpec v kanbane zbalený.",
    },
    stageIds: {
      label: "Poradie fáz",
      description: "ID všetkých aktívnych fáz v novom poradí.",
    },
    activityId: {
      label: "Aktivita",
      description: "Aktivita.",
      placeholder: "Vyberte aktivitu",
    },
    kind: {
      label: "Typ",
      description: "Hovor, e-mail, stretnutie alebo úloha.",
      placeholder: "Vyberte typ",
    },
    summary: {
      label: "Predmet",
      description: "Čo treba urobiť.",
      placeholder: "Zavolať kvôli ponuke",
    },
    note: {
      label: "Poznámka",
      description: "Podrobnosti pre toho, kto to urobí.",
      placeholder: "Opýtať sa na termín dodania.",
    },
    dueDate: {
      label: "Termín",
      description: "Dokedy to treba urobiť.",
      placeholder: "Vyberte dátum",
    },
    assignedUserId: {
      self: "Priradiť mne",
      unassigned: "Nepriradené",
      label: "Pridelené",
      description: "Člen firmy, ktorý to urobí. Prázdne znamená vy.",
      placeholder: "Vyberte člena",
    },
    due: {
      label: "Termín",
      description: "Po termíne, na dnes alebo na tento týždeň.",
      placeholder: "Ľubovoľný dátum",
    },
    includeDone: {
      label: "Vrátane hotových",
      description: "Zobraziť aj dokončené aktivity.",
    },
    from: {
      label: "Od",
      description: "Prvý deň obdobia pre získané a stratené obchody.",
      placeholder: "Vyberte dátum",
    },
    to: {
      label: "Do",
      description: "Posledný deň obdobia pre získané a stratené obchody.",
      placeholder: "Vyberte dátum",
    },
  },
  response: {
    platform: "Zákazníci z webu",
    id: "ID",
    canWrite: "Môže upravovať",
    total: "Spolu",
    title: "Obchodná príležitosť",
    customer: "Zákazník",
    stageName: "Fáza",
    status: "Stav",
    expectedRevenue: "Odhadovaná hodnota objednávky",
    weightedRevenue: "Prognóza (hodnota × šanca na uzavretie)",
    currency: "Mena",
    probability: "Pravdepodobnosť (%)",
    expectedCloseDate: "Očakávané uzavretie",
    ownerName: "Obchodník",
    nextActivityDate: "Ďalšia aktivita",
    nextActivityOverdue: "Po termíne",
    estimateId: "Cenová ponuka",
    revenueTotals: "Súčet odhadovaných hodnôt objednávok",
    weightedTotals: "Prognóza podľa šance na uzavretie",
    stageCounts: "Príležitosti podľa fázy",
    stageTotals: "Odhadovaná hodnota príležitostí podľa fázy",
    stages: "Fázy",
    stage: "Fáza",
    name: "Názov",
    sequence: "Poradie",
    isWonStage: "Fáza získania",
    isFolded: "Zbalená",
    openCount: "Otvorené príležitosti",
    opportunity: "Obchodná príležitosť",
    activity: "Aktivita",
    activities: "Aktivity",
    kind: "Typ",
    summary: "Predmet",
    note: "Poznámka",
    dueDate: "Termín",
    assignedName: "Pridelené",
    doneAt: "Hotové dňa",
    opportunityTitle: "Obchodná príležitosť",
    contactName: "Kontaktná osoba",
    companyName: "Firma zákazníka",
    email: "E-mail",
    phone: "Telefón",
    source: "Zdroj",
    tags: "Štítky",
    description: "Poznámky",
    lostReason: "Dôvod straty",
    wonAt: "Získané dňa",
    lostAt: "Stratené dňa",
    createdAt: "Vytvorené",
    estimateNumber: "Číslo ponuky",
    estimateStatus: "Stav ponuky",
    estimateTotal: "Suma ponuky",
    partnerCreated: "Kontakt vytvorený",
    count: "Počet",
    wonCount: "Získané",
    lostCount: "Stratené",
    winRate: "Úspešnosť (%)",
    avgDaysToWin: "Priemerne dní do získania",
    wonRevenue: "Získaný výnos",
    byStage: "Otvorený lievik podľa fázy",
    byOwner: "Obchody podľa predajcov",
    periodFrom: "Od",
    periodTo: "Do",
  },
  stageList: {
    title: "Fázy lievika predaja",
    titleShort: "Fázy",
    description: "Stĺpce vášho lievika s poradím a pravdepodobnosťou úspechu.",
    success: {
      title: "Fázy načítané",
      description: "Fázy vášho lievika sú aktuálne.",
    },
    widget: {
      empty: "Zatiaľ žiadne fázy.",
      add: "Pridať fázu",
      reorder: "Zmeniť poradie",
      edit: "Upraviť",
      archive: "Archivovať",
      wonBadge: "Fáza získania",
      foldedBadge: "Zbalená",
      openCount: "Otvorené: {{count}}",
      moveUp: "Posunúť vyššie",
      moveDown: "Posunúť nižšie",
    },
  },
  stageCreate: {
    title: "Pridať fázu",
    titleShort: "Pridať fázu",
    description: "Pridajte do lievika nový stĺpec.",
    success: {
      title: "Fáza pridaná",
      description: "Fáza sa už zobrazuje vo vašom lieviku.",
    },
  },
  stageUpdate: {
    title: "Upraviť fázu",
    titleShort: "Upraviť fázu",
    description: "Premenujte fázu alebo zmeňte jej pravdepodobnosť.",
    success: {
      title: "Fáza uložená",
      description: "Zmeny sú uložené.",
    },
  },
  stageReorder: {
    title: "Zoradiť fázy",
    titleShort: "Zoradiť",
    description: "Určte poradie stĺpcov v lieviku.",
    success: {
      title: "Poradie uložené",
      description: "Lievik zobrazuje fázy v novom poradí.",
    },
  },
  stageArchive: {
    title: "Archivovať fázu",
    titleShort: "Archivovať",
    description:
      "Odstráni fázu z lievika. Dá sa to len vtedy, keď v nej nie je žiadna otvorená príležitosť.",
    success: {
      title: "Fáza archivovaná",
      description: "Fáza sa už v lieviku nezobrazuje.",
    },
    widget: {
      consequence:
        "Stĺpec z lievika zmizne. Získané a stratené príležitosti si ponechajú svoju históriu.",
    },
  },
  opportunityCreate: {
    title: "Nová obchodná príležitosť",
    titleShort: "Nová",
    description: "Pridajte obchod do svojho lievika.",
    success: {
      title: "Príležitosť vytvorená",
      description: "Už ju vidíte vo svojom lieviku.",
    },
  },
  opportunityList: {
    title: "Lievik predaja",
    titleShort: "Lievik",
    description:
      "Vaše otvorené obchody podľa fázy, s očakávaným a váženým výnosom a ďalšou aktivitou.",
    success: {
      title: "Lievik načítaný",
      description: "Váš lievik predaja je aktuálny.",
    },
    widget: {
      presetMine: "Môj lievik",
      presetWon: "Získané",
      presetLost: "Stratené",
      empty: "Zatiaľ žiadne príležitosti.",
      emptyHint: "Pridajte prvý obchod a lievik sa začne plniť.",
      noCompany:
        "Ak chcete používať CRM, vytvorte firmu alebo sa pridajte k existujúcej.",
      noActivity: "Žiadna naplánovaná aktivita",
      kanban: "Kanban",
      list: "Zoznam",
    },
  },
  opportunityGet: {
    title: "Obchodná príležitosť",
    titleShort: "Príležitosť",
    description:
      "Jeden obchod s fázou, zákazníkom, výnosom, aktivitami a cenovou ponukou.",
    success: {
      title: "Príležitosť načítaná",
      description: "Príležitosť je aktuálna.",
    },
    widget: {
      nextQuote: "Pošlite zákazníkovi ponuku. Kontakt a názov sú už vyplnené.",
      nextSend: "Zákazník ešte nemá ponuku.",
      nextAnswer: "Zákazník má ponuku. Súhlasil?",
      select: "Otvoriť",
      edit: "Upraviť",
      markWon: "Označiť ako získanú",
      markLost: "Označiť ako stratenú",
      reopen: "Znova otvoriť",
      createQuote: "Nová cenová ponuka",
      openQuote: "Otvoriť ponuku",
      scheduleActivity: "Naplánovať aktivitu",
      markDone: "Hotovo",
      deal: "Obchod",
      customer: "Zákazník",
      quote: "Cenová ponuka",
      activities: "Aktivity",
      noActivities: "Nič nie je naplánované. Naplánujte ďalší krok.",
      noValue: "Nezadané",
      overdue: "Po termíne",
      moveFailed: "Fázu sa nepodarilo zmeniť.",
    },
  },
  opportunityUpdate: {
    title: "Upraviť príležitosť",
    titleShort: "Upraviť",
    description: "Zmeňte obchod, zákazníka alebo výnos.",
    success: {
      title: "Príležitosť uložená",
      description: "Zmeny sú uložené.",
    },
  },
  opportunityMove: {
    title: "Presunúť do fázy",
    titleShort: "Presunúť",
    description:
      "Presunie príležitosť do inej fázy. Platí pravdepodobnosť fázy, ak nezadáte vlastnú.",
    success: {
      title: "Fáza zmenená",
      description: "Príležitosť je v novej fáze.",
    },
  },
  opportunityWon: {
    title: "Označiť ako získanú",
    titleShort: "Získaná",
    description: "Uzavrite obchod ako získaný.",
    success: {
      title: "Obchod získaný",
      description: "Príležitosť je označená ako získaná.",
    },
    widget: {
      consequence:
        "Príležitosť sa presunie do fázy získania s pravdepodobnosťou 100 %.",
    },
  },
  opportunityLost: {
    title: "Označiť ako stratenú",
    titleShort: "Stratená",
    description: "Uzavrite obchod ako stratený a zapíšte dôvod.",
    success: {
      title: "Označená ako stratená",
      description: "Príležitosť je uzavretá ako stratená.",
    },
    widget: {
      consequence:
        "Príležitosť vypadne z otvoreného lievika. Neskôr ju môžete znova otvoriť.",
    },
  },
  opportunityReopen: {
    title: "Znova otvoriť",
    titleShort: "Znova otvoriť",
    description:
      "Vráti získanú alebo stratenú príležitosť späť do otvoreného lievika.",
    success: {
      title: "Znova otvorená",
      description: "Príležitosť je opäť otvorená.",
    },
    widget: {
      consequence:
        "Príležitosť bude znova otvorená vo svojej fáze. Získaná sa vráti do poslednej fázy pred získaním.",
    },
  },
  opportunityQuote: {
    title: "Nová cenová ponuka",
    titleShort: "Ponuka",
    description:
      "Vytvorí návrh cenovej ponuky k tejto príležitosti. Ak chýba prepojený kontakt, vytvorí sa z údajov zákazníka.",
    success: {
      title: "Ponuka vytvorená",
      description: "Návrh cenovej ponuky je prepojený s príležitosťou.",
    },
    widget: {
      consequence:
        "Vytvorí návrh cenovej ponuky pre zákazníka. Položky doplníte a ponuku odošlete priamo v nej.",
    },
  },
  activityCreate: {
    title: "Naplánovať aktivitu",
    titleShort: "Naplánovať",
    description: "Naplánujte ďalší krok k príležitosti.",
    success: {
      title: "Aktivita naplánovaná",
      description: "Zobrazí sa pri príležitosti aj vo vašich aktivitách.",
    },
  },
  activityList: {
    title: "Aktivity",
    titleShort: "Aktivity",
    description: "Hovory, e-maily, stretnutia a úlohy z celého lievika.",
    success: {
      title: "Aktivity načítané",
      description: "Vaše aktivity sú aktuálne.",
    },
    widget: {
      presetOverdue: "Moje po termíne",
      presetToday: "Dnes",
      presetWeek: "Tento týždeň",
      empty: "Žiadne aktivity nezodpovedajú filtru.",
      markDone: "Hotovo",
    },
  },
  activityDone: {
    title: "Označiť aktivitu ako hotovú",
    titleShort: "Hotovo",
    description: "Zaznamenajte, že aktivita prebehla.",
    success: {
      title: "Aktivita hotová",
      description: "Presunie sa do histórie príležitosti.",
    },
  },
  activityUpdate: {
    title: "Upraviť aktivitu",
    titleShort: "Upraviť",
    description: "Zmeňte typ, predmet, termín alebo pridelenie.",
    success: {
      title: "Aktivita uložená",
      description: "Zmeny sú uložené.",
    },
  },
  pipelineReport: {
    figures: "Ukazovatele obchodných príležitostí",
    period: "Obdobie prehľadu",
    allSalespeople: "Všetci predajcovia",
    title: "Analýza lievika predaja",
    titleShort: "Analýza",
    description:
      "Otvorený lievik podľa fázy, získané a stratené obchody za obdobie, úspešnosť a dni do získania, pre každého obchodníka.",
    success: {
      title: "Analýza načítaná",
      description: "Čísla sú vypočítané z vašich príležitostí.",
    },
    widget: {
      platformTitle: "Zákazníci z webu",
      platformHint:
        "Spočítané zo skutočných platieb: každý účet, ktorý v období začal platbu, prvýkrát zaplatil alebo ju vzdal.",
      platformStarted: "Začaté platby",
      platformNewCustomers: "Noví platiaci zákazníci",
      platformOpen: "Čaká na platbu",
      platformAbandoned: "Opustené platby",
      platformRevenue: "Predaj cez web",
      openPipeline: "Otvorený lievik",
      closed: "Uzavreté v období",
      noOwner: "Nepridelené",
      empty: "Zatiaľ žiadne príležitosti.",
      days: "Dni: {{days}}",
    },
  },
  widget: {
    sectionMore: "Ďalšie údaje",
    back: "Späť",
    cancel: "Zrušiť",
    save: "Uložiť",
    create: "Vytvoriť",
    confirm: "Potvrdiť",
    openOpportunity: "Otvoriť príležitosť",
    openPipeline: "Otvoriť lievik",
    noValue: "Nezadané",
  },
};
