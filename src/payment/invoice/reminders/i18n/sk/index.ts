import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fakturácia",
  tags: {
    payment: "platba",
    invoice: "faktúra",
    reminders: "upomienky",
    dunning: "vymáhanie",
  },
  cron: {
    name: "Spúšťač platobných upomienok faktúr",
    description:
      "Vyhodnocuje nezaplatené faktúry po splatnosti pre zapnuté spoločnosti a odosiela stupňované upomienky.",
  },
  policy: {
    title: "Upomienky na platbu",
    titleShort: "Upomienky",
    description:
      "Kedy zákazníci dostanú upomienku na nezaplatenú faktúru, kto ju nedostane a čo už odišlo.",
    loadSuccess: "Upomienky načítané",
    saveTitle: "Zmeniť upomienky",
    saveTitleShort: "Zmeniť",
    saveDescription:
      "Určte dni pre všetkých, pridajte pravidlo pre jedného zákazníka alebo pozastavte jednu faktúru.",
    saveSuccess: "Uložené",
    companySection: "Pre všetkých zákazníkov",
    scheduleSection: "Kedy odíde upomienka",
    customTextSection: "Vlastný text v e-maile (nepovinné)",
    overridesSection: "Zákazníci s vlastným pravidlom",
    holdsSection: "Pozastavené faktúry",
    upcomingSection: "Dnes na odoslanie",
    deliveriesSection: "Doteraz odoslané",
    editAction: "Zmeniť",
    addOverrideAction: "Pridať zákazníka",
    addHoldAction: "Pozastaviť faktúru",
    placeDisputeHold: "Pozastaviť",
    releaseHold: "Znova upomínať",
    removeOverride: "Odstrániť",
    runRemindersAction: "Prečítať a odoslať",
    saveAction: "Uložiť",
    back: "Späť",
    retry: "Skúsiť znova",
    pickCompany: "Vyberte firmu a zobrazia sa jej upomienky",
    enabledLabel: "Zapnuté",
    disabledLabel: "Vypnuté",
    excludedLabel: "Bez upomienok",
    releasedLabel: "Pauza skončila",
    notConfigured: "Žiadny",
    daysBeforeDue: "{{days}} dní pred splatnosťou",
    daysAfterDue: "{{days}} dní po splatnosti",
    noOverrides: "Pre všetkých zákazníkov platí pravidlo vyššie.",
    noHolds: "Žiadna faktúra nie je pozastavená.",
    noUpcoming: "Dnes nie je čo odoslať.",
    noDeliveries: "Zatiaľ sa nič neodoslalo.",
    disabledBanner:
      "Žiadna upomienka neodíde sama. Z každej faktúry ju môžete poslať ručne.",
    stageOrderInvalid: "Každá upomienka musí prísť neskôr ako predošlá.",
    customerEmailRequired: "Vyberte zákazníka s e-mailovou adresou.",
    invoiceIdRequired: "Vyberte faktúru.",
    invoiceNotInCompany: "Táto faktúra patrí inej firme.",
    ownDays: "{{first}}, {{second}} a {{third}} dní po splatnosti",
    pausedLabel: "Pozastavená",
    noUpcomingOff: "Zapnite upomienky a uvidíte tu faktúry, ktoré sú na rade.",
  },
  run: {
    title: "Odoslať upomienky",
    titleShort: "Odoslať upomienky",
    description:
      "Najprv si prečítajte každú správu. Kým ju neodošlete, nič neodíde.",
    success: "Upomienky odoslané",
    previewRun: "Zobraziť správy",
    applyRun: "Odoslať všetky ({{count}})",
    openPolicy: "Nastavenia upomienok",
    empty: "V tento deň nie je čo odoslať",
    reviewAgain:
      "Niektoré upomienky sa medzitým zmenili a neodišli. Zobrazte správy znova a prečítajte si ich.",
    single: {
      title: "Upomienka k platbe",
      hint: "Prečítajte si správu a až potom ju odošlite. Dovtedy nič neodíde.",
      subject: "Predmet",
      send: "Odoslať upomienku",
      sent: "Upomienka odoslaná",
      sentHint: "Odišla na adresu {{email}}.",
      failed: "Upomienka sa neodoslala",
      changed:
        "Faktúra alebo údaje zákazníka sa medzitým zmenili. Pred odoslaním si správu prečítajte znova.",
      showAgain: "Zobraziť správu znova",
      allSent: "Posledná upomienka už odišla",
      nothing:
        "K tejto faktúre odišli už všetky tri upomienky. Zavolajte zákazníkovi alebo dohodnite nový termín.",
      notNeeded: "Táto faktúra nepotrebuje upomienku",
      noEmail:
        "Zákazník nemá e-mailovú adresu. Doplňte ju v jeho údajoch a vráťte sa sem.",
      disputed: "Táto faktúra je sporná. Najprv vyriešte spor.",
      excluded:
        "Tento zákazník alebo táto faktúra nedostáva upomienky. Zmeníte to v nastaveniach upomienok.",
      paid: "Táto faktúra je už uhradená.",
      cancelled: "Táto faktúra bola stornovaná.",
    },
    emptyHint:
      "Buď žiadna faktúra nemešká dosť dlho, alebo sú automatické upomienky vypnuté. Dni nájdete v nastaveniach.",
  },
  stages: {
    pre_due: "Oznam pred splatnosťou",
    stage_1: "1. upomienka",
    stage_2: "2. upomienka",
    stage_3: "3. upomienka",
  },
  deliveryStatus: {
    pending: "Čaká sa",
    sent: "Odoslané",
    failed: "Zlyhalo",
    stopped: "Neodoslaná",
    preview: "Zatiaľ neodoslaná",
    skipped: "Preskočené",
  },
  stopReasons: {
    paid: "Už zaplatená",
    disputed: "Zákazník ju namieta",
    excluded: "Bez upomienok",
    cancelled: "Stornovaná",
    no_recipient: "Chýba e-mailová adresa",
  },
  arrangement: {
    action: "Zapíš prísľub úhrady",
    note: "Kedy zákazník sľúbil zaplatiť?",
    example: "Napríklad budúci piatok",
    save: "Ulož prísľub",
    saved: "Prísľub úhrady uložený",
    remaining:
      "Faktúra ešte nie je zaplatená. Pripomienky ostanú pozastavené, kým ich neobnovíš.",
    pause: "Pripomienky k tejto faktúre ostanú pozastavené, kým ich neobnovíš.",
    invoice: "Zobraziť faktúru",
    overdue: "Faktúry po splatnosti",
  },
  holdReasons: {
    disputed: "Zákazník namieta faktúru",
    excluded: "Táto faktúra má byť bez upomienok",
    arrangement: "Dohodli sme neskoršiu platbu",
  },
  actions: {
    save_policy: "Upomienky pre všetkých zákazníkov",
    upsert_customer_override: "Pravidlo pre jedného zákazníka",
    delete_customer_override: "Odstrániť pravidlo zákazníka",
    set_hold: "Pozastaviť upomienky k faktúre",
    release_hold: "Znova upomínať faktúru",
  },
  fields: {
    companyId: "Spoločnosť",
    action: "Čo chcete urobiť?",
    enabled: "Posielať upomienky automaticky",
    excluded: "Neposielať žiadne upomienky",
    preDueDays: "Oznam, dni pred splatnosťou (prázdne: žiadny)",
    stage1Days: "1. upomienka, dni po splatnosti",
    stage2Days: "2. upomienka, dni po splatnosti",
    stage3Days: "3. upomienka, dni po splatnosti",
    customStage1Text: "Text navyše v 1. upomienke",
    customStage2Text: "Text navyše v 2. upomienke",
    customStage3Text: "Text navyše v 3. upomienke",
    customerEmail: "Zákazník",
    invoiceId: "Faktúra",
    invoiceNumber: "Číslo faktúry",
    holdReason: "Dôvod",
    holdNote: "Poznámka pre vás",
    asOfDate: "Na odoslanie dňa",
    dryRun: "Iba zobraziť, nič neposlať",
    stage: "Upomienka",
    status: "Stav",
    stopReason: "Prečo neodoslaná",
    openAmount: "Zostáva zaplatiť",
    dueDate: "Dátum splatnosti",
    daysOverdue: "Dní po splatnosti",
    attemptCount: "Pokusy",
    sentAt: "Odoslané",
    scheduledForDate: "Dátum",
    recipientEmail: "Komu",
    processedCount: "Skontrolované faktúry",
    sentCount: "Odoslané",
    previewCount: "Pripravené na odoslanie",
    stoppedCount: "Neodoslané",
    failedCount: "Zlyhané",
    skippedCount: "Preskočené",
    items: "Výsledky",
    saved: "Uložené",
    canManage: "Môže spravovať",
    policy: "Pre všetkých zákazníkov",
    customerOverrides: "Zákazníci s vlastným pravidlom",
    holds: "Pozastavené faktúry",
    recentDeliveries: "Doteraz odoslané",
    upcomingPreview: "Dnes na odoslanie",
  },
  email: {
    templateName: "Platobná upomienka k faktúre",
    templateDescription:
      "Stupňovaná platobná upomienka so zostávajúcou sumou, bankovými údajmi a odkazom na faktúru.",
    templateCategory: "Fakturácia",
    preview: {
      companyName: {
        label: "Vystaviteľ",
        description: "Názov spoločnosti odosielajúcej upomienku",
      },
      invoiceNumber: {
        label: "Číslo faktúry",
        description: "Referenčné číslo faktúry",
      },
      stage: {
        label: "Stupeň upomienky",
        description: "pre_due, stage_1, stage_2 alebo stage_3",
      },
      openAmountFormatted: {
        label: "Zostávajúca suma",
        description: "Zostávajúca dlžná suma s menou",
      },
      dueDate: {
        label: "Dátum splatnosti",
        description: "Pôvodný dátum splatnosti faktúry",
      },
    },
    subject: {
      pre_due:
        "Blížiaca sa splatnosť faktúry {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Platobná upomienka k faktúre {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Druhá platobná upomienka k faktúre {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Posledná platobná upomienka k faktúre {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Blížiaca sa splatnosť faktúry",
      stage_1: "Platobná upomienka",
      stage_2: "Druhá platobná upomienka",
      stage_3: "Posledná platobná upomienka",
    },
    previewText:
      "Faktúra {{invoiceNumber}}: zostávajúca suma {{amount}}, splatnosť {{dueDate}}.",
    intro: {
      pre_due:
        "dovoľujeme si Vás priateľsky upozorniť, že faktúra {{invoiceNumber}} od {{companyName}} je splatná dňa {{dueDate}}. Zostávajúca suma na úhradu je {{amount}}.",
      stage_1:
        "podľa našej evidencie bola faktúra {{invoiceNumber}} od {{companyName}} splatná dňa {{dueDate}} a evidujeme zostávajúcu sumu {{amount}}.",
      stage_2:
        "opätovne pripomíname faktúru {{invoiceNumber}} od {{companyName}} so splatnosťou {{dueDate}}, pri ktorej zostáva uhradiť {{amount}}.",
      stage_3:
        "faktúra {{invoiceNumber}} od {{companyName}} (splatná {{dueDate}}) má stále neuhradený zostatok {{amount}}. Prosíme o zabezpečenie úhrady alebo o kontaktovanie v prípade nejasností.",
    },
    detailsHeading: "Údaje k faktúre a platbe",
    invoiceLabel: "Číslo faktúry: {{invoiceNumber}}",
    dueDateLabel: "Dátum splatnosti: {{dueDate}}",
    openAmountLabel: "Zostávajúca suma: {{amount}}",
    referenceLabel: "Referencia platby: {{reference}}",
    variableSymbolLabel: "Variabilný symbol: {{variableSymbol}}",
    accountHolderLabel: "Majiteľ účtu: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "Zobraziť faktúru a možnosti platby",
    viewInvoiceLinkLine: "Zobraziť faktúru online: {{paymentUrl}}",
    alreadyPaidNote:
      "Ak ste platbu už uhradili, považujte prosím túto správu za bezpredmetnú.",
    signoff: "S pozdravom,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Skontrolujte zadanie",
      description: "Skontrolujte dátumy, intervaly stupňov a povinné polia.",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre správu platobných upomienok faktúr.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Vaša rola v spoločnosti túto akciu nepovoľuje.",
    },
    notFound: {
      title: "Záznam sa nenašiel",
      description: "Požadovaná spoločnosť alebo faktúra sa nenašla.",
    },
    server: {
      title: "Operácia zlyhala",
      description: "Vyskytla sa neočakávaná chyba. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Vyskytla sa neočakávaná chyba. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Vaše zmeny sú stále v tomto formulári.",
    },
    conflict: {
      title: "Akcia zablokovaná",
      description: "Stav upomienky zabránil tejto aktualizácii.",
    },
  },
  actionHints: {
    save_policy: "Platí pre všetkých zákazníkov bez vlastného pravidla.",
    upsert_customer_override:
      "Tomuto zákazníkovi neposielajte upomienky, alebo ich pošlite v iné dni.",
    delete_customer_override: "Potom znova platí pravidlo pre všetkých.",
    set_hold: "K tejto faktúre neodíde žiadna upomienka, kým pauzu neukončíte.",
    release_hold: "Odteraz sa táto faktúra znova upomína.",
  },
};
