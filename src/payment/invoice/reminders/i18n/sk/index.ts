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
    title: "Pravidlá platobných upomienok",
    titleShort: "Pravidlá upomienok",
    description:
      "Nastavte harmonogram automatických upomienok, výnimky zákazníkov, pozastavenia pri reklamácii a históriu odosielania.",
    loadSuccess: "Pravidlá platobných upomienok načítané",
    saveTitle: "Upraviť pravidlá upomienok",
    saveTitleShort: "Upraviť pravidlá",
    saveDescription:
      "Uložte harmonogram upomienok spoločnosti, zákaznícke výnimky alebo pozastavenia faktúr.",
    saveSuccess: "Pravidlá platobných upomienok aktualizované",
    companySection: "Predvolené pravidlá spoločnosti",
    scheduleSection: "Harmonogram stupňov upomienok",
    customTextSection: "Voliteľné texty stupňov",
    overridesSection: "Výnimky a vylúčenia zákazníkov",
    holdsSection: "Pozastavenia a reklamácie faktúr",
    upcomingSection: "Náhľad nadchádzajúcich upomienok",
    deliveriesSection: "Nedávne doručenia upomienok",
    editAction: "Upraviť pravidlá",
    addOverrideAction: "Pridať výnimku zákazníka",
    addHoldAction: "Pozastaviť upomienky",
    placeDisputeHold: "Pozastaviť (spor)",
    releaseHold: "Uvoľniť pozastavenie",
    removeOverride: "Odstrániť výnimku",
    runRemindersAction: "Spustiť upomienky",
    saveAction: "Uložiť zmeny",
    back: "Späť",
    retry: "Skúsiť znova",
    pickCompany: "Vyberte spoločnosť na správu pravidiel platobných upomienok",
    enabledLabel: "Automatické upomienky zapnuté",
    disabledLabel: "Automatické upomienky vypnuté",
    excludedLabel: "Vylúčený",
    activeLabel: "Aktívne",
    releasedLabel: "Uvoľnené",
    notConfigured: "Nenastavené",
    daysBeforeDue: "{{days}} dní pred splatnosťou",
    daysAfterDue: "{{days}} dní po splatnosti",
    noOverrides: "Nie sú nastavené žiadne zákaznícke výnimky ani vylúčenia.",
    noHolds: "Nie sú zaznamenané žiadne pozastavenia faktúr.",
    noUpcoming: "Momentálne žiadne faktúry nespĺňajú podmienky pre upomienku.",
    noDeliveries: "Zatiaľ neboli zaznamenané žiadne odoslané upomienky.",
    disabledBanner:
      "Automatické upomienky sú pre túto spoločnosť vypnuté. Zapnite ich v nastaveniach pravidiel, keď budete pripravení.",
    stageOrderInvalid:
      "Stupne upomienok musia prísne rásť (1. stupeň < 2. stupeň < 3. stupeň).",
    customerEmailRequired:
      "Pre zákaznícku výnimku je potrebný platný e-mail zákazníka.",
    invoiceIdRequired:
      "Vyberte faktúru patriacu tejto spoločnosti na úpravu pozastavenia.",
    invoiceNotInCompany: "Faktúra nebola nájdená vo vybranej spoločnosti.",
  },
  run: {
    title: "Spustiť platobné upomienky",
    titleShort: "Pripomenúť",
    description:
      "Zobrazte náhľad alebo odošlite stupňované platobné upomienky pre nezaplatené faktúry po splatnosti.",
    success: "Spracovanie platobných upomienok dokončené",
    previewRun: "Náhľad správ",
    applyRun: "Odoslať skontrolované upomienky",
    openPolicy: "Pravidlá upomienok",
    empty: "K tomuto dátumu žiadna faktúra nevyžadovala upomienku.",
    companyDisabled:
      "Automatické upomienky sú pre túto spoločnosť momentálne vypnuté.",
    reviewAgain:
      "Niektoré upomienky sa zmenili alebo sa už nedajú odoslať. Pred ďalším odoslaním skontrolujte aktuálne správy.",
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
        "Tento zákazník alebo faktúra je z upomienok vylúčená. Zmeníte to v pravidlách upomienok.",
      paid: "Táto faktúra je už uhradená.",
      cancelled: "Táto faktúra bola stornovaná.",
    },
  },
  stages: {
    pre_due: "Pripomienka pred splatnosťou",
    stage_1: "1. upomienka",
    stage_2: "2. upomienka",
    stage_3: "3. upomienka",
  },
  deliveryStatus: {
    pending: "Čaká sa",
    sent: "Odoslané",
    failed: "Zlyhalo",
    stopped: "Zastavené",
    preview: "Náhľad",
    skipped: "Preskočené",
  },
  stopReasons: {
    paid: "Zaplatené / uhradené",
    disputed: "Sporné",
    excluded: "Vylúčené",
    cancelled: "Stornované",
    no_recipient: "Chýba e-mail príjemcu",
  },
  holdReasons: {
    disputed: "Reklamovaná faktúra",
    excluded: "Vylúčené z upomienok",
    arrangement: "Splátková dohoda",
  },
  actions: {
    save_policy: "Pravidlá spoločnosti",
    upsert_customer_override: "Výnimka / vylúčenie zákazníka",
    delete_customer_override: "Odstrániť výnimku zákazníka",
    set_hold: "Nastaviť pozastavenie faktúry",
    release_hold: "Uvoľniť pozastavenie faktúry",
  },
  fields: {
    companyId: "Spoločnosť",
    action: "Operácia",
    enabled: "Zapnúť automatické upomienky",
    excluded: "Vylúčiť z automatických upomienok",
    preDueDays: "Pripomienka pred splatnosťou (dní vopred)",
    stage1Days: "1. upomienka (dní po splatnosti)",
    stage2Days: "2. upomienka (dní po splatnosti)",
    stage3Days: "3. upomienka (dní po splatnosti)",
    customStage1Text: "Vlastný text pre 1. upomienku",
    customStage2Text: "Vlastný text pre 2. upomienku",
    customStage3Text: "Vlastný text pre 3. upomienku",
    customerEmail: "E-mail zákazníka",
    invoiceId: "Faktúra",
    invoiceNumber: "Číslo faktúry",
    holdReason: "Dôvod pozastavenia",
    holdNote: "Poznámka k pozastaveniu",
    asOfDate: "K dátumu (RRRR-MM-DD)",
    dryRun: "Iba skúšobný náhľad",
    stage: "Stupeň",
    status: "Stav",
    stopReason: "Dôvod zastavenia",
    openAmount: "Zostávajúca suma",
    dueDate: "Dátum splatnosti",
    daysOverdue: "Dní po splatnosti",
    attemptCount: "Pokusy",
    sentAt: "Odoslané",
    scheduledForDate: "Plánovaný dátum",
    recipientEmail: "Príjemca",
    processedCount: "Vyhodnotené",
    sentCount: "Odoslané",
    previewCount: "Náhľad",
    stoppedCount: "Zastavené",
    failedCount: "Zlyhané",
    skippedCount: "Preskočené",
    items: "Výsledky",
    saved: "Uložené",
    canManage: "Môže spravovať",
    policy: "Predvolené pravidlá spoločnosti",
    customerOverrides: "Výnimky zákazníkov",
    holds: "Pozastavenia faktúr",
    recentDeliveries: "Nedávne doručenia",
    upcomingPreview: "Náhľad nadchádzajúcich",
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
    greeting: "Dobrý deň, {{customerName}},",
    greetingFallback: "Dobrý deň,",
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
};
