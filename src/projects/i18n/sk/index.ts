import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "Vyfakturované na projektoch",
    margin: "Marža z projektov",
    cost: "Náklady na zamestnancov v projektoch",
    amountToInvoice: "Projektová práca na fakturáciu",
  },
  category: "Projekty",
  tags: {
    projects: "Projekty",
    project: "Projekt",
    task: "Úlohy",
    timesheet: "Výkazy práce",
    invoicing: "Fakturácia",
  },
  enums: {
    planClash: {
      off: "Chýba",
      holiday: "Sviatok",
      notScheduled: "Mimo rozpisu",
      trip: "Na služobnej ceste",
      doubleBooked: "Dvakrát naplánované",
    },
    projectStatus: {
      active: "Aktívny",
      onHold: "Pozastavený",
      done: "Ukončený",
      cancelled: "Zrušený",
    },
    billingMode: {
      nonBillable: "Nefakturuje sa",
      timeAndMaterials: "Podľa odpracovaných hodín",
      fixedPrice: "Pevná cena",
    },
    taskStatus: {
      backlog: "Na neskôr",
      todo: "Na spracovanie",
      inProgress: "Rozpracované",
      review: "Na kontrolu",
      waitingDeploy: "Čaká na odovzdanie",
      waitingDecision: "Čaká na rozhodnutie",
      done: "Hotové",
      cancelled: "Zrušené",
    },
    activityKind: {
      created: "Vytvorenie",
      comment: "Komentár",
      status: "Zmena fázy",
      updated: "Úprava",
    },
    inbox: {
      overdue: "Po termíne",
      all: "Všetky úlohy",
      newFromPeople: "Nové od tímu",
      open: "Otvorené úlohy",
    },
    taskPriority: {
      normal: "Bežná",
      high: "Vysoká",
      urgent: "Naliehavá",
    },
    scope: {
      all: "Všetci",
      mine: "Moje",
    },
    period: {
      all: "Celé obdobie",
      thisWeek: "Tento týždeň",
      lastWeek: "Minulý týždeň",
      thisMonth: "Tento mesiac",
    },
    billingState: {
      toInvoice: "Na fakturáciu",
      invoiced: "Vyfakturované",
      nonBillable: "Nefakturuje sa",
    },
    invoiceGrouping: {
      perTask: "Jedna položka za úlohu",
      perEmployee: "Jedna položka za zamestnanca",
    },
    invoiceMode: {
      hours: "Vykázané hodiny",
      milestone: "Míľnik za pevnú cenu",
    },
  },
  plan: {
    week: {
      title: "Týždenný plán",
      description: "Kto kde pracuje, deň po dni.",
      success: {
        title: "Načítané",
        description: "Plán je aktuálny.",
      },
    },
    add: {
      title: "Naplánovať prácu",
      description:
        "Priraďte jedného alebo viacerých ľudí k projektu, na jeden alebo viac dní.",
      submit: "Naplánovať",
      success: {
        title: "Práca naplánovaná",
        description: "Je v týždennom pláne.",
      },
    },
    update: {
      title: "Upraviť prácu",
      description: "Presuňte ju na iný deň, čas alebo osobu.",
      success: {
        title: "Práca upravená",
        description: "Týždenný plán ukazuje nové údaje.",
      },
    },
    delete: {
      title: "Odstrániť prácu",
      description:
        "Odoberie túto osobu z práce v tento deň. Vykázané hodiny zostávajú.",
      success: {
        title: "Práca odstránená",
        description: "V týždennom pláne už nie je.",
      },
    },
    copy: {
      title: "Kopírovať týždeň",
      description: "Preneste práce z jedného týždňa do druhého, deň po dni.",
      submit: "Kopírovať týždeň",
      submitMove: "Presunúť týždeň",
      success: {
        title: "Týždeň prenesený",
        description: "Práce sú teraz v druhom týždni.",
      },
    },
    fields: {
      startTime:
        "Kedy práca začína. Prázdne: posledné časy v tomto projekte, inak obvyklý pracovný čas osoby.",
      endTime: "Kedy končí. Prázdne: ako pri začiatku.",
      project: "Pre ktorý projekt sa pracuje.",
      task: "Úloha z tohto projektu, ak pomôže.",
      person: "Kto prácu vykoná.",
      assignmentId: "Naplánovaná práca",
      week: {
        label: "Týždeň",
        description: "Ľubovoľný deň týždňa. Bez výberu: tento týždeň.",
      },
      date: {
        label: "Deň",
        description: "Deň práce.",
      },
      fromDate: {
        label: "Od",
        description: "Prvý deň zákazky.",
      },
      toDate: {
        label: "Do",
        description:
          "Posledný deň. Prázdne: len jeden deň. Voľné dni a sviatky medzi tým vynecháme.",
      },
      note: {
        label: "Poznámka",
        description: "Čo má osoba vedieť, napríklad o kľúči alebo materiáli.",
      },
      people: {
        label: "Kto",
        description: "Vyberte aspoň jednu osobu.",
      },
      fromWeek: {
        label: "Z týždňa",
        description: "Ľubovoľný deň zdrojového týždňa.",
      },
      toWeek: {
        label: "Do týždňa",
        description: "Ľubovoľný deň cieľového týždňa.",
      },
      move: {
        label: "Presunúť namiesto kopírovania",
        description: "Práce zo starého týždňa zmiznú.",
      },
    },
    response: {
      skipped: "Vynechané",
      clashCount: "Práce s kolíziou",
      people: "Ľudia",
      assignments: "Práce",
      alreadyPlanned: "Už naplánované",
      copied: "Skopírované práce",
    },
    widget: {
      timesHint:
        "Bez časov použijeme posledné z tohto projektu, inak obvyklý pracovný čas osoby.",
      nothingPlanned: "Nič sa nenaplánovalo",
      planFor: "Naplánovať prácu: {{name}}, {{day}}",
      jobs: "Práce: {{count}}",
      clashes: "S kolíziou: {{count}}",
      myWeek: "Môj týždeň",
      team: "Všetci",
      noEmployeeRecord:
        "Vaše prihlásenie nie je prepojené so zamestnancom, preto nemáte vlastný týždeň.",
      noEmployees: "Zatiaľ žiadni zamestnanci.",
      loading: "Načítava sa týždeň",
      projectFirst: "Najprv vyberte projekt.",
      alreadyPlanned: "Už boli naplánované: {{count}}",
      moved: "Presunuté: {{count}}",
      copied: "Skopírované: {{count}}",
      showWeek: "Zobraziť ten týždeň",
    },
    errors: {
      range: "Posledný deň je pred prvým.",
      rangeTooLong: "Najviac {{days}} dní naraz.",
      projectCancelled: "Tento projekt je zrušený.",
      taskOfProject: "Táto úloha patrí inému projektu.",
      employee: "Táto osoba nie je aktívnym zamestnancom tejto firmy.",
      alreadyPlanned: "Táto osoba už túto prácu v tom čase má.",
      sameWeek: "Vyberte dva rôzne týždne.",
    },
  },
  fields: {
    startTime: {
      label: "Začiatok",
      description:
        "Kedy sa práca začala. So začiatkom a koncom sa hodiny vypočítajú samy.",
    },
    endTime: {
      label: "Koniec",
      description:
        "Kedy sa práca skončila. Koniec pred začiatkom je na ďalší deň.",
    },
    breakMinutes: {
      label: "Prestávka (minúty)",
      description: "Neplatená prestávka medzi začiatkom a koncom.",
    },
    companyId: {
      label: "Firma",
      description: "Firma, ku ktorej záznam patrí.",
    },
    search: {
      label: "Hľadať",
      description: "Hľadať podľa názvu, kódu, zákazníka alebo popisu.",
      placeholder: "Hľadať",
    },
    scope: {
      label: "Koho",
      description: "Záznamy všetkých zamestnancov alebo len vaše.",
    },
    page: { label: "Strana", description: "Číslo strany." },
    pageSize: { label: "Na stranu", description: "Riadkov na stranu." },
    projectId: {
      label: "Projekt",
      description: "Projekt.",
    },
    projectFilter: {
      description: "Zobraziť len tento projekt.",
    },
    employeeId: {
      label: "Zamestnanec",
    },
    employeeFilter: {
      description: "Zobraziť len tohto zamestnanca.",
    },
    partnerFilter: {
      description: "Zobraziť len projekty tohto zákazníka.",
    },
    managerFilter: {
      description: "Zobraziť len projekty, ktoré vedie táto osoba.",
    },
    name: {
      label: "Názov",
      description: "Ako sa projekt volá.",
      placeholder: "Nová verzia webu",
    },
    code: {
      label: "Kód",
      description: "Krátke označenie, jedinečné v rámci firmy.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Zákazník",
      description: "Komu sa hodiny fakturujú.",
    },
    managerEmployeeId: {
      label: "Projektový manažér",
      description: "Zamestnanec zodpovedný za projekt.",
    },
    billingMode: {
      label: "Fakturácia",
      description:
        "Podľa odpracovaných hodín sa fakturuje vykázaný čas podľa sadzby. Pri pevnej cene sa fakturujú míľniky. Pri možnosti Nefakturuje sa zostáva čas len na interné účely.",
    },
    hourlyRate: {
      label: "Hodinová sadzba",
      description: "Predajná cena za hodinu bez DPH.",
      placeholder: "90",
    },
    currency: {
      label: "Mena",
      description: "Mena sadzby a faktúr.",
      placeholder: "Mena firmy",
    },
    fixedPrice: {
      label: "Pevná cena",
      description: "Dohodnutá cena za celý projekt bez DPH.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Rozpočet (hodiny)",
      description: "Počet hodín naplánovaných na projekt.",
      placeholder: "120",
    },
    startDate: {
      label: "Začiatok",
      description: "Prvý deň projektu.",
    },
    endDate: {
      label: "Koniec",
      description: "Plánovaný posledný deň.",
    },
    description: {
      label: "Popis",
      description: "Rozsah prác a poznámky pre tím.",
      placeholder: "Čo je v rozsahu a čo nie",
    },
    createDimension: {
      label: "Sledovať výnosy a náklady tohto projektu",
      description:
        "Založí v účtovníctve zodpovedajúcu analytickú dimenziu projektu, aby sa výnosy a náklady dali vyhodnocovať za každý projekt.",
    },
    status: {
      label: "Stav",
      description: "V akom stave je projekt.",
    },
    statusFilter: {
      description: "Zobraziť len projekty v tomto stave.",
    },
    closeStatus: {
      description:
        "Ukončený, keď je práca odovzdaná, zrušený, keď sa práca zastavila.",
    },
    title: {
      label: "Úloha",
      description: "Čo treba urobiť.",
      placeholder: "Navrhnúť úvodnú stránku",
    },
    taskId: {
      label: "Úloha",
      description: "Úloha.",
    },
    taskDescription: {
      label: "Podrobnosti",
      description: "Všetko, čo riešiteľ potrebuje vedieť.",
      placeholder: "Akceptačné kritériá, odkazy, poznámky",
    },
    parentId: {
      label: "Nadradená úloha",
      description: "Zaradí túto úlohu ako podúlohu inej úlohy v projekte.",
    },
    assigneeEmployeeId: {
      label: "Riešiteľ",
      description: "Kto prácu vykoná.",
    },
    priority: {
      label: "Priorita",
      description: "Ako naliehavá je úloha.",
    },
    deadline: {
      label: "Termín",
      description: "Deň, do ktorého musí byť úloha hotová.",
    },
    plannedHours: {
      label: "Plánované hodiny",
      description: "Koľko hodín má úloha trvať.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Fáza",
      description: "Stĺpec úlohy na kanban tabuli.",
    },
    assigneeLabel: {
      label: "Pridelené (meno)",
      description:
        "Osoba bez karty zamestnanca alebo agent, napríklad AI asistent.",
      placeholder: "napr. Release bot",
    },
    tags: {
      label: "Štítky",
      description: "Spájajú úlohy naprieč projektmi: ERP, SEO, podpora.",
      placeholder: "Pridať štítok",
    },
    links: {
      label: "Odkazy",
      description:
        'Jeden na riadok: URL, commit alebo číslo tiketu. Názov pridáte ako "Názov | odkaz".',
      placeholder: "https://",
    },
    agent: {
      label: "Agent",
      description:
        "Meno AI agenta alebo skriptu, ktorý robí zmenu. Nechajte prázdne, keď koná človek: len zmeny od ľudí sa ukážu v Nové od ľudí.",
      placeholder: "napr. Release bot",
    },
    comment: {
      label: "Komentár",
      description: "Funguje Markdown. Každý pri úlohe ho uvidí v histórii.",
      placeholder: "Napíšte komentár",
    },
    inbox: {
      label: "Zobraziť",
      description:
        "Otvorené úlohy alebo tie, ktoré človek vytvoril, zmenil či okomentoval od poslednej odpovede agenta.",
    },
    tagFilter: {
      label: "Štítok",
      description: "Len úlohy s týmto štítkom.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Zmenené od",
      description:
        "Len úlohy vytvorené, zmenené alebo okomentované po tomto čase.",
    },
    taskStatusFilter: {
      description: "Zobraziť len úlohy v tejto fáze.",
    },
    moveStatus: {
      description:
        "Stĺpec, do ktorého sa úloha presunie. Pri stave Hotové sa uloží čas dokončenia.",
    },
    sortOrder: {
      label: "Poradie",
      description:
        "Poradie v stĺpci, 0 je úplne hore. Prázdne pole ju zaradí na koniec.",
    },
    entryId: {
      label: "Záznam výkazu",
      description: "Vykázané hodiny.",
    },
    entryProject: {
      description: "Projekt, na ktorom sa hodiny odpracovali.",
    },
    entryTask: {
      description: "Úloha, na ktorej sa hodiny odpracovali, ak nejaká je.",
    },
    entryEmployee: {
      empty: "Ja",
      description:
        "Kto pracoval. Prázdne pole znamená vy. Vlastníci a administrátori môžu vykazovať za kohokoľvek.",
    },
    entryDate: {
      label: "Dátum",
      updateDescription:
        "Ak chcete ponechať uložený dátum, pole nechajte prázdne.",
      description: "Deň, keď sa práca vykonala. Prázdne pole znamená dnes.",
    },
    hours: {
      label: "Hodiny",
      description: "Odpracovaný čas, napr. 1,5 za 90 minút. Najviac 24 za deň.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "Vykonaná práca",
      description:
        "Pri zoskupení podľa úlohy sa pri záznamoch bez úlohy na faktúre zobrazí opis činnosti.",
      placeholder: "Drôtené modely úvodnej stránky",
    },
    billable: {
      label: "Fakturovateľné",
      description: "Tieto hodiny vyfakturovať zákazníkovi.",
    },
    entryRate: {
      label: "Iná sadzba",
      description:
        "Hodinová sadzba len pre tieto hodiny. Prázdne pole použije sadzbu projektu.",
      placeholder: "110",
    },
    period: {
      label: "Obdobie",
      description: "Zobraziť hodiny z tohto obdobia.",
    },
    billingState: {
      label: "Fakturácia",
      description: "Na fakturáciu, už vyfakturované alebo nefakturovateľné.",
    },
    invoiceMode: {
      label: "Čo fakturovať",
      description:
        "Vykázané hodiny pri projektoch fakturovaných podľa hodín, míľnik pri projektoch za pevnú cenu.",
    },
    fromDate: { label: "Hodiny od" },
    upToDate: {
      label: "Hodiny do",
      description: "Zahŕňa záznamy do tohto dátumu vrátane.",
    },
    entryIds: {
      label: "Vybrané hodiny",
      description: "Vyfakturovať len tieto záznamy výkazu.",
    },
    grouping: {
      label: "Položky faktúry",
      description: "Jedna položka za úlohu alebo jedna za zamestnanca.",
    },
    taxRate: {
      label: "Sadzba DPH",
      description:
        "Zadajte sadzbu v percentách, napríklad 19 pre 19 %. Pri prázdnom poli sa použije predvolená sadzba firmy.",
      placeholder: "napr. 19",
    },
    milestoneAmount: {
      label: "Suma",
      description: "Suma tohto míľnika bez DPH.",
    },
    milestoneDescription: {
      label: "Míľnik",
      description: "Za čo zákazník touto faktúrou platí.",
      placeholder: "Schválený dizajn",
    },
  },
  figures: {
    title: "Čísla projektov",
    description:
      "Úlohy, hodiny, sumy na fakturáciu a koľko vynáša každý projekt.",
    range: "Obdobie",
    overdueTasks: "Úlohy po termíne",
    invoicedHoursAmount: "Vyfakturované z hodín",
    invoicedHoursHint:
      "Suma bez DPH z položiek faktúr za vykázané hodiny, vrátane konceptov.",
    revenueHint: "Otvorené a zaplatené faktúry mínus dobropisy, v mene firmy.",
    marginHint: "Vyfakturované bez DPH mínus mzdové náklady, v mene firmy.",
    byProject: "Projekty v číslach",
    hoursWithoutCost: "{{hours}} hod. nemá známe náklady a v súčte chýba.",
    documentsWithoutRate:
      "Doklady bez výmenného kurzu, ktoré v súčte chýbajú: {{count}}.",
  },
  response: {
    workingTimeNotes: "Skontrolujte pracovný čas",
    customFilters: "Filtre vlastných polí",
    custom: "Vlastné polia",
    customFields: "Definície vlastných polí",
    id: "ID",
    total: "Spolu",
    currentPage: "Strana",
    pageSizeApplied: "Na stranu",
    pageCount: "Strany",
    selectedCompanyId: "Firma",
    canWrite: "Môže upravovať",
    canInvoice: "Môže fakturovať",
    canChange: "Môže meniť",
    project: "Projekt",
    task: "Úloha",
    entry: "Záznam výkazu",
    invoice: "Faktúra",
    dimensionId: "Nákladové stredisko",
    hoursLogged: "Vykázané hodiny",
    billableHours: "Fakturovateľné hodiny",
    toInvoiceHours: "Hodiny na fakturáciu",
    toInvoiceAmount: "Na fakturáciu",
    invoicedHours: "Vyfakturované hodiny",
    invoicedAmount: "Vyfakturované",
    tasksOpen: "Otvorené úlohy",
    tasksTotal: "Úlohy",
    loggedHours: "Vykázané",
    completedAt: "Dokončené",
    profitability: "Ziskovosť",
    revenue: "Vyfakturované (bez DPH)",
    cost: "Mzdové náklady",
    margin: "Marža",
    costUnknownHours: "Hodiny bez nákladovej sadzby",
    invoiceId: "Faktúra",
    invoiceNumber: "Číslo faktúry",
    invoiceStatus: "Stav faktúry",
    invoiceTotal: "Spolu",
    createdAt: "Vytvorené",
    entryCount: "Záznamy výkazu",
    lineCount: "Položky faktúry",
    netAmount: "Bez DPH",
    taxAmount: "DPH",
    totalHours: "Hodiny spolu",
    periodStart: "Začiatok obdobia",
    periodEnd: "Koniec obdobia",
    billedPeriod: "Fakturované obdobie",
    activityId: "Komentár",
    statusCounts: "Úlohy podľa fázy",
    newFromPeople: "Nové od tímu",
    lastActivityAt: "Posledná zmena",
    linkTarget: "Odkaz",
    linkLabel: "Názov",
    createdBy: "Vytvoril(a)",
    updatedAt: "Zmenené",
    activityKind: "Druh",
    fromStatus: "Z",
    toStatus: "Do",
    changedFields: "Zmenené polia",
    author: "Autor",
    deletedId: "Vymazané",
  },
  errors: {
    hoursOrTimes: "Zadajte hodiny alebo začiatok a koniec.",
    breakWithoutTimes: "Prestávka potrebuje začiatok a koniec.",
    startAndEnd: "Zadajte začiatok aj koniec, alebo ani jedno.",
    noTimeWorked: "Po odpočítaní prestávky neostáva žiadny pracovný čas.",
    hoursDiffer:
      "Začiatok, koniec a prestávka dávajú {{hours}} hod., nie {{given}}. Upravte časy alebo hodiny vynechajte.",
    timesOverlap:
      "Prekrýva sa to s prácou dňa {{date}} od {{start}} do {{end}}.",
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Najprv sa prihláste",
      description: "Na prácu s projektmi sa prihláste.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Vaša rola v tejto firme to nepovoľuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tento záznam neexistuje alebo patrí inej firme.",
    },
    server: {
      title: "Chyba servera",
      description: "Na našej strane sa niečo pokazilo. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Momentálne to nejde",
      description: "Záznam sa zmenil alebo je v konflikte s iným.",
    },
    nameRequired: "Pomenuj svoj projekt.",
    titleRequired: "Zadajte názov úlohy.",
    invalidDates: "Dátum konca je pred dátumom začiatku.",
    unknownPartner: "Vyberte kontakt tejto firmy.",
    unknownEmployee: "Vyberte zamestnanca tejto firmy.",
    unknownProject: "Vyberte projekt tejto firmy.",
    unknownTask: "Vyberte úlohu z tohto projektu.",
    unknownParentTask: "Nadradená úloha musí patriť do toho istého projektu.",
    taskCycle:
      "Úloha nemôže byť zaradená pod seba ani pod žiadnu zo svojich podúloh.",
    duplicateCode: "Kód {{code}} už používa {{name}}.",
    hoursToInvoice:
      "Fakturovateľné hodiny ({{hours}}) ešte nie sú vyfakturované. Najprv ich vyfakturujte alebo označte ako nefakturovateľné.",
    noLinkedEmployee:
      "Vaše prihlasovacie konto nie je prepojené so zamestnancom. Požiadajte administrátora, aby ho prepojil v časti Zamestnanci, alebo vyberte zamestnanca.",
    employeeInactive: "{{name}} je archivovaný.",
    rateManagersOnly:
      "Hodinovú sadzbu pri zázname môžu nastaviť len vlastníci, administrátori a vedúci projektu. Nechajte pole prázdne a použije sa sadzba projektu.",
    projectClosed:
      "Projekt {{name}} je uzavretý. Ak chcete vykazovať hodiny, znova ho otvorte.",
    dayFull:
      "Na deň {{date}} je už vykázaných {{logged}} h. Zmestí sa ešte najviac {{left}} h.",
    entryInvoiced:
      "Tieto hodiny sú na faktúre {{invoice}}. Ak ich chcete zmeniť, stornujte túto faktúru.",
    noPartner: "Najprv priraďte k projektu zákazníka.",
    notBillable: "Tento projekt sa nefakturuje.",
    fixedPriceUseMilestone:
      "Toto je projekt za pevnú cenu. Namiesto hodín vyfakturujte míľnik.",
    milestoneNeedsFixedPrice:
      "Míľniky sú pre projekty za pevnú cenu. Vyfakturujte radšej vykázané hodiny.",
    milestoneRequired: "Zadajte míľnik a jeho sumu.",
    nothingToInvoice: "Nezostali žiadne hodiny na fakturáciu.",
    selectionNotBillable:
      "Niektoré vybrané hodiny sú už vyfakturované, nefakturovateľné alebo patria k inému projektu.",
    noRate: "Najprv nastavte hodinovú sadzbu na projekte alebo pri hodinách.",
    alreadyInvoiced:
      "Niekto v rovnakom čase vyfakturoval časť týchto hodín. Váš koncept faktúry bol stornovaný. Obnovte stránku a skúste to znova.",
  },
  projectCreate: {
    title: "Nový projekt",
    titleShort: "Nový projekt",
    description: "Pomenuj projekt a zadaj dátum dokončenia, ak ho poznáš.",
    success: {
      title: "Projekt založený",
      description: "Teraz môžeš do projektu pridať úlohy.",
    },
  },
  projectList: {
    title: "Projekty",
    titleShort: "Projekty",
    description:
      "Všetky projekty so zákazníkom, manažérom, hodinami oproti rozpočtu a sumou, ktorá ešte čaká na fakturáciu.",
    success: {
      title: "Projekty načítané",
      description: "Zoznam projektov je aktuálny.",
    },
  },
  projectGet: {
    title: "Projekt",
    titleShort: "Projekt",
    description:
      "Jeden projekt: otvorené úlohy, hodiny oproti rozpočtu, čo zostáva vyfakturovať a pre vlastníkov, administrátorov a účtovníkov aj marža.",
    success: {
      title: "Projekt načítaný",
      description: "Projekt je aktuálny.",
    },
  },
  projectUpdate: {
    title: "Upraviť projekt",
    titleShort: "Upraviť projekt",
    description:
      "Zmeniť zákazníka, manažéra, fakturáciu, rozpočet alebo termíny.",
    success: {
      title: "Projekt uložený",
      description: "Zmeny sú uložené.",
    },
  },
  projectArchive: {
    title: "Uzavrieť projekt",
    titleShort: "Uzavrieť projekt",
    description:
      "Označiť projekt ako ukončený alebo zrušený. Hodiny na fakturáciu treba najprv vyfakturovať.",
    success: {
      title: "Projekt uzavretý",
      description: "Na projekt sa už nedajú vykazovať hodiny.",
    },
    widget: {
      consequence:
        "Na uzavretý projekt nikto nevykáže hodiny. Znova ho otvoríte zmenou jeho stavu.",
    },
  },
  projectInvoice: {
    title: "Vytvoriť koncept faktúry",
    titleShort: "Koncept faktúry",
    description:
      "Pripravte pre zákazníka koncept z hodín projektu alebo z míľnika za pevnú cenu.",
    success: {
      title: "Koncept faktúry vytvorený",
      description:
        "Koncept je uložený. Otvorte ho a skontrolujte sumy a položky. Hodiny zostanú v koncepte až do vystavenia alebo stornovania faktúry.",
    },
    widget: {
      openDraft: "Otvoriť koncept",
      eligibleHours: "Hodiny do tohto konceptu",
      sample:
        "Zobrazuje sa prvých {{entries}} záznamov. Súčet zahŕňa všetky hodiny, ktoré možno za toto obdobie fakturovať.",
      previewError: "Hodiny sa nepodarilo načítať. Otvorte formulár znova.",
      invalidPeriod: "Dátum konca nesmie byť skorší ako dátum začiatku.",
      hoursHint:
        "Do konceptu sa zahrnú iba hodiny, ktoré ešte možno vyfakturovať. Prázdny dátum znamená, že obdobie z tej strany nie je obmedzené.",
      milestoneHint:
        "Vytvorí koncept faktúry s jednou položkou za míľnik. Vykázané hodiny zostanú bez zmeny.",
    },
  },
  taskComment: {
    title: "Okomentovať úlohu",
    titleShort: "Komentár",
    description:
      "Pridá komentár do histórie úlohy. Keď zvolíte fázu, úlohu rovno presunie.",
    success: {
      title: "Komentár pridaný",
      description: "Komentár je v histórii úlohy.",
    },
  },
  taskCreate: {
    title: "Nová úloha",
    titleShort: "Nová úloha",
    description: "Pridať úlohu do projektu.",
    success: {
      title: "Úloha vytvorená",
      description: "Otvor uloženú úlohu alebo pridaj ďalšiu zo zoznamu.",
    },
  },
  taskList: {
    title: "Úlohy",
    titleShort: "Úlohy",
    description:
      "Úlohy podľa fázy na tabuli, podľa termínu v kalendári alebo len vaše.",
    success: {
      title: "Úlohy načítané",
      description: "Zoznam úloh je aktuálny.",
    },
  },
  taskGet: {
    title: "Úloha",
    titleShort: "Úloha",
    description: "Jedna úloha s riešiteľom, termínom, hodinami a podúlohami.",
    success: {
      title: "Úloha načítaná",
      description: "Úloha je aktuálna.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Zadajte čas poslednej aktualizácie úlohy, aby sa odmietli zmeny založené na staršej verzii.",
    title: "Upraviť úlohu",
    titleShort: "Upraviť úlohu",
    description: "Zmeniť názov, riešiteľa, termín alebo plánované hodiny.",
    success: {
      title: "Úloha uložená",
      description: "Zmeny sú uložené.",
    },
  },
  taskMove: {
    title: "Presunúť úlohu",
    titleShort: "Presunúť",
    description:
      "Presunúť úlohu do inej fázy na tabuli. Pri stave Hotové sa uloží čas dokončenia.",
    success: {
      title: "Úloha presunutá",
      description: "Tabuľa je aktualizovaná.",
    },
  },
  timesheetCreate: {
    title: "Vykázať čas",
    titleShort: "Vykázať čas",
    description: "Zapísať hodiny odpracované na projekte.",
    success: {
      title: "Hodiny vykázané",
      description: "Započítajú sa do rozpočtu a fakturácie projektu.",
    },
  },
  timesheetList: {
    title: "Výkazy práce",
    titleShort: "Výkazy práce",
    description:
      "Vykázané hodiny podľa projektu a zamestnanca: tento týždeň, vaše vlastné alebo to, čo ešte treba vyfakturovať.",
    success: {
      title: "Hodiny načítané",
      description: "Výkaz práce je aktuálny.",
    },
  },
  timesheetUpdate: {
    title: "Opraviť hodiny",
    titleShort: "Opraviť hodiny",
    description:
      "Opraviť dátum, hodiny alebo popis. Vyfakturované hodiny sú uzamknuté.",
    success: {
      title: "Hodiny opravené",
      description: "Zmena je uložená.",
    },
  },
  timesheetDelete: {
    title: "Vymazať hodiny",
    titleShort: "Vymazať hodiny",
    description:
      "Odstrániť omylom vykázané hodiny. Vyfakturované hodiny sú uzamknuté.",
    success: {
      title: "Hodiny vymazané",
      description: "Do projektu sa už nezapočítavajú.",
    },
    widget: {
      consequence: "Hodiny sa natrvalo odstránia.",
    },
  },
  workingTime: {
    breakShort:
      "Prestávka {{taken}} min. Pri práci nad {{over}} hod. patrí {{required}} min.",
    dayLong: "{{worked}} hod. práce, viac ako {{max}} hod. za deň.",
    restShort:
      "{{rested}} hod. odpočinku od predošlého dňa, menej ako {{required}} hod.",
  },
  widget: {
    timesColumn: "Čas",
    times: "{{start}}–{{end}}, prestávka {{minutes}} min",
    overdueProjects: "Projekty po termíne",
    projectDeadline: "Prevzaté z projektu",
    overdueWork: "Úlohy po termíne",
    minutesLabel: "Minúty",
    minutesHelp: "Zadaj počet odpracovaných minút, napríklad 45.",
    minutes: "{{minutes}} min",
    useHours: "Zadať v hodinách",
    useMinutes: "Zadať v minútach",
    finishTask: "Označiť ako hotovú",
    taskFinished: "Úloha „{{title}}“ je hotová.",
    taskAdded: "Úloha „{{title}}“ bola pridaná. Môžeš zadať ďalšiu.",
    timeSaved:
      "Čas je uložený. Môžeš sa vrátiť k úlohe alebo si pozrieť zaznamenané hodiny.",
    back: "Späť",
    save: "Uložiť",
    edit: "Upraviť",
    delete: "Vymazať",
    move: "Presunúť",
    retry: "Skúsiť znova",
    loading: "Načítava sa",
    count: "{{shown}} z {{total}}",
    hours: "{{hours}} h",
    hoursOfBudget: "{{logged}} z {{budget}}",
    amountForHours: "{{amount}} za {{hours}}",
    openOfTotal: "{{open}} z {{total}}",
    hoursInEntries: "{{hours}} v {{entries}} záznamoch",
    totalHoursIn: "{{hours}} v {{entries}} záznamoch",
    loggedOn: "{{hours}} dňa {{date}}",
    billedOn: "Vyfakturované na {{invoice}}",
    costUnknown: "{{hours}} bez hodinových nákladov zamestnanca",
    movedTo: "Úloha je teraz v stĺpci {{status}}.",
    moveTo: "Presunúť do: {{status}}",
    newProject: "Nový projekt",
    newTask: "Nová úloha",
    logTime: "Vykázať čas",
    createInvoice: "Vytvoriť koncept faktúry",
    preparePeriodDraft: "Koncept za toto obdobie",
    inInvoiceDraft: "V koncepte faktúry",
    includedAmount: "V konceptoch a faktúrach",
    includedHours: "Hodiny v konceptoch alebo faktúrach",
    closeProject: "Uzavrieť projekt",
    cancelTask: "Zrušiť úlohu",
    reopen: "Znova otvoriť",
    openProject: "Otvoriť projekt",
    openTask: "Otvoriť úlohu",
    openTasks: "Otvoriť úlohy",
    openTimesheets: "Otvoriť výkazy práce",
    openInvoice: "Otvoriť faktúru",
    tasks: "Úlohy",
    timesheets: "Výkazy práce",
    subtasks: "Podúlohy",
    noTask: "Všeobecná práca",
    noInvoices: "Zatiaľ žiadne faktúry.",
    myProjects: "Moje projekty",
    myTasks: "Moje úlohy",
    myTime: "Môj čas",
    weekGrid: "Týždenný prehľad",
    employeeAndProject: "Zamestnanec a projekt",
    sectionProject: "Projekt",
    sectionBilling: "Fakturácia",
    notInvoicedYet: "Chýba tu {{amount}}, ktoré ešte nie sú vyfakturované.",
    moreTaskActions: "Ďalšie možnosti",
    sectionMore: "Ďalšie údaje",
    sectionPlanning: "Plánovanie",
    sectionInvoices: "Faktúry",
    sectionInvoice: "Faktúra",
    sectionTask: "Úloha",
    sectionTime: "Čas",
    postComment: "Odoslať komentár",
    quickAdd: "Pridať úlohu",
    quickAddPlaceholder: "Názov úlohy",
    quickAddHint:
      "Slová s # sa stanú štítkami. Úloha pôjde do filtrovaného projektu a fázy, inak do Na spracovanie.",
    addSubtask: "Pridať podúlohu",
    agentAuthor: "{{name}} (agent)",
    someone: "Niekto",
    activityComment: "{{author}} pridal(a) komentár",
    activityStatus: "{{author}} presunul(a) z {{from}} do {{to}}",
    activityUpdated: "{{author}} zmenil(a): {{fields}}",
    activityCreated: "{{author}} vytvoril(a) úlohu",
    activityLog: "História",
    noActivity: "Zatiaľ žiadne záznamy.",
    commentPlaceholder:
      "Napíšte komentár. Funguje Markdown, Ctrl+Enter odošle.",
    sectionHistory: "História",
    noValue: "Nenastavené",
    emptyProjects: "Zatiaľ žiadne projekty",
    emptyProjectsHint:
      "Založte projekt pre zákazníka, aby ste mohli plánovať úlohy a vykazovať hodiny.",
    emptyTasks: "Žiadne úlohy",
    emptyTasksHint:
      "Pomenuj prvú úlohu. V ďalších údajoch jej môžeš nastaviť vlastný termín.",
    emptyTimesheets: "Žiadne vykázané hodiny",
    emptyTimesheetsHint: "Vykážte čas na projekt alebo zmeňte obdobie.",
  },
};
