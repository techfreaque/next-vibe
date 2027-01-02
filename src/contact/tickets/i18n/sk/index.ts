import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Prílohy",
    description:
      "V nástrojoch zadajte cesty alebo odkazy na uložené súbory (@path).",
  },
  replyProtection: {
    allowSecondReply: "Povoliť druhú odpoveď",
    secondReplyReason: "Dôvod druhej odpovede",
  },
  tags: {
    supportTickets: "Tikety podpory",
    bugReports: "Nahlásené chyby",
    featureRequests: "Návrhy funkcií",
    supportQueue: "Fronta podpory",
  },

  enums: {
    assignee: {
      me: "Pridelené mne",
      unassigned: "Nepridelené",
    },
    category: {
      bug: "Chyba",
      featureRequest: "Návrh funkcie",
      question: "Otázka",
      billing: "Fakturácia",
      other: "Iné",
    },
    author: {
      user: "Zákazník",
      support: "Podpora",
      note: "Interná poznámka",
    },
    replyKind: {
      reply: "Odpoveď zákazníkovi",
      note: "Interná poznámka",
      userEmail: "E-mail od zákazníka",
    },
  },

  /** Contact status values, labelled in this scope too. */
  status: {
    new: "Otvorené",
    inProgress: "Spracúva sa",
    waitingForUser: "Čaká na zákazníka",
    resolved: "Vyriešené",
    closed: "Uzatvorené",
  },
  /** Contact priority values, labelled in this scope too. */
  priority: {
    low: "Nízka",
    medium: "Stredná",
    high: "Vysoká",
    urgent: "Naliehavá",
  },
  /** Contact form subjects, labelled in this scope too. */
  subject: {
    helpSupport: "Pomoc a podpora",
    generalInquiry: "Všeobecná otázka",
    technicalSupport: "Technická podpora",
    accountQuestion: "Otázka k účtu",
    billingQuestion: "Otázka k fakturácii",
    salesInquiry: "Obchodná otázka",
    featureRequest: "Návrh funkcie",
    bugReport: "Nahlásenie chyby",
    feedback: "Spätná väzba",
    complaint: "Sťažnosť",
    partnership: "Partnerstvo",
    investment: "Investícia",
    other: "Iné",
  },

  fields: {
    assignee: "Pridelené",
    supportAgents: "Tím podpory",
    accessToken: {
      label: "Prístupový token",
      description:
        "Z odkazu na tiket v maile od podpory. Otvorí iba tento tiket, bez prihlásenia.",
    },
    id: "ID",
    ticketId: {
      label: "Tiket",
      description: "Číslo tiketu, napríklad T-42, alebo ID tiketu.",
      placeholder: "T-42",
    },
    ticketRef: "Tiket",
    ticketUrl: "Odkaz na tiket",
    title: "Názov",
    category: "Kategória",
    status: "Stav",
    priority: "Priorita",
    subject: "Predmet z kontaktného formulára",
    messageCount: "Správy",
    lastMessagePreview: "Posledná správa",
    lastMessageAuthor: "Naposledy písal",
    lastActivityAt: "Posledná aktivita",
    createdAt: "Otvorené",
    authorType: "Od",
    authorName: "Meno",
    body: "Správa",
    emailDelivered: "E-mail doručený",
    emailWaiting: "E-mail čaká na odoslanie",
    sourceMailbox: "Schránka",
    requesterName: "Zákazník",
    requesterEmail: "E-mail",
    isGuest: "Hosť",
    waitingOnSupport: "Čaká na odpoveď",
    userId: "ID používateľa",
    leadId: "ID leadu",
    locale: "Jazyk",
    page: "Odoslané zo stránky",
  },

  list: {
    title: "Moje tikety podpory",
    titleShort: "Tikety podpory",
    description:
      "Vaše nahlásené chyby, návrhy funkcií a otázky na podporu so stavom a poslednou odpoveďou. Odpovede hľadajte tu, nie v e-mailovej schránke.",
    openCount: "Otvorené tikety",
    status: {
      label: "Stav",
      description: "Zobraziť len tikety s týmito stavmi.",
      placeholder: "Všetky stavy",
    },
    success: {
      title: "Tikety načítané",
      description: "Vaše tikety podpory sú aktuálne.",
    },
  },

  detail: {
    title: "Tiket podpory",
    titleShort: "Tiket",
    description:
      "Jeden z vašich tiketov s celou konverzáciou: vaše správy a všetky odpovede podpory.",
    success: {
      title: "Tiket načítaný",
      description: "Zobrazuje sa celá konverzácia.",
    },
  },

  reply: {
    title: "Odpovedať na tiket podpory",
    titleShort: "Odpovedať",
    description:
      "Pridajte správu k svojmu tiketu. Vyriešený alebo uzatvorený tiket sa znova otvorí a podpora vašu správu dostane. AI ju odošle, len keď o to človek požiada alebo s tým súhlasí, nikdy nie o ňom ani o jeho obsahu a bez vymýšľania. Najprv si človek prečíta celý text a potvrdí ho.",
    message: {
      label: "Správa",
      description: "Čo chcete podpore povedať.",
      placeholder: "Napíšte odpoveď…",
    },
    response: {
      success: "Vaša správa je v tikete {{ticketRef}}. Podpora ju už má.",
    },
    success: {
      title: "Správa odoslaná",
      description: "Podpora vašu správu dostala.",
    },
  },

  resolve: {
    title: "Označiť tiket podpory ako vyriešený",
    titleShort: "Označiť ako vyriešený",
    description:
      "Potvrďte, že váš tiket podpory je vyriešený. Prejde do stavu vyriešený; nová správa ho znova otvorí. AI to urobí, len keď človek povie, že je to vyriešené, alebo o to požiada.",
    response: {
      success:
        "Tiket {{ticketRef}} je vyriešený. Kedykoľvek doň napíšte a znova sa otvorí.",
    },
    success: {
      title: "Tiket vyriešený",
      description: "Teší nás, že to funguje. Tiket je uzavretý ako vyriešený.",
    },
  },

  autoResolve: {
    title: "Automaticky vyriešiť tikety bez odpovede",
    titleShort: "Automatické riešenie tiketov",
    description:
      "Vyrieši tikety bez odpovede po dokončení všetkých prepojených úloh.",
    dryRun: {
      label: "Skúšobný beh",
      description: "Iba spočíta tikety na vyriešenie, nič nemení.",
    },
    resolved: "Vyriešené",
    due: "Na vyriešenie",
    success: {
      title: "Kontrola dokončená",
      description: "Tikety podpory, ktoré splnili podmienky, boli spracované.",
    },
    taskName: "Tikety podpory: automatické riešenie",
    taskDescription:
      "Vyrieši tikety bez odpovede po dokončení všetkých prepojených úloh.",
  },

  feedback: {
    impactLabel: "Dosah spätnej väzby",
    tasksLabel: "Prepojené projektové úlohy",
    stateLabel: "Odmena za spätnú väzbu",
    grantedLabel: "Pripísané kredity",
    summaryLabel: "Vydaná zmena",
    summaryHelp:
      "Opíšte vydanú zmenu v jazyku osoby, ktorá podnet poslala. Zobrazí sa jej tento text. Odmena sa pripíše až po vyplnení tohto textu.",
    tasksHelp:
      "Nahraďte prepojenia týmito ID úloh. Prázdny zoznam odstráni všetky prepojenia.",
    topUpLabel: "Prisľúbené doplatenie kreditov",
    topUpHelp:
      "Dodržte skorší prísľub a doplaťte rozdiel oproti pôvodnej odmene.",
    legacyGrantLabel: "Predchádzajúca odmena za spätnú väzbu",
    legacyGrantHelp:
      "Pripojte overenú pôvodnú odmenu zaznamenanú bez odkazu na tento podnet.",
    invalidTasks: "Najmenej jedna projektová úloha sa nenašla.",
    invalidLegacyGrant:
      "Táto transakcia nie je platnou odmenou pre osobu, ktorá poslala podnet.",
    impact: {
      criticalBug: "Kritická chyba (1 500)",
      bug: "Opravená chyba (800)",
      feature: "Vydaná funkcia (400)",
      smallFix: "Drobná úprava rozhrania alebo textu (200)",
      none: "Otázka, duplicita alebo známy problém (0)",
    },
    state: {
      unclassified: "Dosah nie je určený",
      noReward: "Bez nároku na odmenu",
      needsAccount: "Chýba účet odosielateľa",
      needsTasks: "Žiadne prepojené úlohy",
      needsSummary: "Chýba vydaná zmena",
      waiting: "Čaká na vydanie",
      legacyPaid: "Vyplatené podľa pôvodných pravidiel",
      granted: "Kredity pripísané",
    },
    shipped: "Zmena k vášmu podnetu „{{title}}“ je už dostupná.",
    credited: "+{{amount}} kreditov za spätnú väzbu. Ďakujeme!",
    save: "Uložiť údaje o podnete",
    linkTask: "Prepojiť úlohu",
    unlinkTask: "Odpojiť úlohu „{{title}}“",
    unavailableTask: "Nedostupná úloha",
    empty: "Žiadne",
  },

  notes: {
    feedbackNoAccount:
      "K podnetu nebol priradený účet, na ktorý sa dali pripísať kredity.",
  },
  mailSync: {
    customer: "E-mail zákazníka",
    reviewedMatches:
      "Overené zhody (číslo požiadavky a Message-ID na každom riadku)",
    title: "Priradiť odpovede zo schránok k tiketom",
    titleShort: "Synchronizácia mailov tiketov",
    description:
      "Zakladá požiadavky zo správ odoslaných na adresu podpory a pridáva odpovede zo schránok podpory. Najprv vyhľadá vlákno správy, potom otvorenú požiadavku od toho istého odosielateľa. Správy neoznačuje ako prečítané.",
    dryRun: {
      label: "Skúšobný beh",
      description: "Iba ukáže, čo by sa uložilo. Nič nemení.",
    },
    days: {
      label: "Dní dozadu",
      description:
        "Koľko dní dozadu sa čítajú oba priečinky. 2 pri bežnom behu, viac na doplnenie starších tiketov.",
    },
    mailboxes: "Schránky",
    listed: "Nájdené maily",
    repliesFiled: "Uložené odpovede",
    answersFiled: "Uložené reakcie zákazníkov",
    alreadyOnTicket: "Už v tikete",
    unsubscribed: "Odhlásení z odpovede",
    ticketRefs: "Tikety",
    failedMailboxes: "Nedostupné schránky",
    success: {
      title: "Schránky zosynchronizované",
      description: "Každá odpoveď zákazníkovi je v tikete.",
    },
    taskName: "Tikety podpory: odpovede zo schránok",
    taskDescription:
      "Každých 5 minút: uloží do tiketov odpovede odoslané zo schránok podpory a reakcie zákazníkov na ne.",
    errors: {
      notConfigured: "Na tejto inštancii nie je nastavená schránka podpory.",
      mailbox: "Schránky podpory sa nepodarilo prečítať. Pozrite denník chýb.",
    },
  },
  mailIntake: {
    title: "Priradiť odpovede z mailov k tiketom",
    titleShort: "Maily k tiketom",
    description:
      "Číta neprečítané maily v schránke podpory s označením tiketu, napr. [#T-42]. Ak je odosielateľ zákazník z tiketu, nový text sa uloží do tiketu ako jeho správa, tiket sa znova otvorí a mail sa označí ako prečítaný. Ostatné maily zostanú neprečítané. Beží každých 5 minút.",
    dryRun: {
      label: "Skúšobný beh",
      description: "Iba ukáže, čo by sa priradilo. Nič nemení.",
    },
    limit: {
      label: "Mailov na beh",
      description:
        "Koľko najnovších neprečítaných mailov k tiketom prečíta jeden beh.",
    },
    scanned: "Prečítané maily",
    filed: "Uložené do tiketov",
    skipped: "Ponechané neprečítané",
    ticketRefs: "Tikety",
    success: {
      title: "Schránka skontrolovaná",
      description: "Odpovede zákazníkov sú v ich tiketoch.",
    },
    taskName: "Tikety podpory: odpovede z mailov",
    taskDescription:
      "Každých 5 minút: presunie odpovede zákazníkov zo schránky podpory do ich tiketov.",
    errors: {
      notConfigured: "Na tejto inštancii nie je nastavená schránka podpory.",
      mailbox: "Schránku podpory sa nepodarilo prečítať. Pozrite denník chýb.",
    },
  },
  admin: {
    workflow: {
      byPerson: "Čakanie podľa osoby",
      byTicket: "Zobraziť jednotlivé požiadavky",
      waitingPeople: "Ľudia čakajúci na odpoveď: {{count}}",
      replyHistory: "Doterajšie časy odpovedí",
      allFigures: "Zobraziť všetky údaje",
      more: "Viac",
      moreViews: "Ďalšie zobrazenia",
      waitingNow: "Žiadosti čakajúce na odpoveď: {{count}}",
      longestCurrentWait: "Najdlhšie čakanie: {{duration}}",
      answerOldest: "Odpovedať na najstaršiu žiadosť",
      sendAndSolve: "Odoslať odpoveď a označiť ako vyriešenú",
      longestReplyTimes: "Najdlhšie čakanie na prvú odpoveď",
      replyTimes: "Čas do prvej odpovede",
      averageReplyTime: "Priemerný čas do prvej odpovede",
      replyTimeScope:
        "Všetky žiadosti o pomoc z tohto obdobia. Počet prvých odpovedí: {{count}}.",
      otherMessages: "Interná poznámka alebo prijatý e-mail",
      previousMessages: "Staršie správy",
      requestDetails: "Podrobnosti žiadosti",
      sendAndWait: "Odošli odpoveď a počkaj",
      nowWaiting: "Teraz čakáš na odpoveď zákazníka.",
      currentStatus: "Aktuálny stav: {{status}}",
      shortMessage: "Napíš aspoň dva znaky.",
      reasonRequired: "Napíš, prečo potrebuješ odpovedať znova.",
      openRequest: "Otvoriť žiadosť",
      updateSaved: "Zmena uložená.",
    },
    list: {
      waitingSince: "Čas čakania",
      title: "Fronta podpory",
      titleShort: "Fronta podpory",
      description:
        "Všetky tikety z kontaktného formulára a z kontaktného nástroja AI. Filtrujte podľa stavu, kategórie a priority, otvorte tiket a odpovedzte.",
      openTickets: "Otvorené požiadavky",
      completedTickets: "Vyriešené alebo uzavreté",
      countsByStatus: "Tikety podľa stavu",
      summary:
        "{{open}} otvorených · {{waiting}} čaká na zákazníka · {{done}} hotových",
      empty: "Týmto filtrom nezodpovedá žiadny tiket.",
      search: {
        label: "Hľadať",
        description: "Meno, e-mail, text správy alebo číslo tiketu.",
        placeholder: "T-42, meno alebo text…",
      },
      category: {
        label: "Kategória",
        description: "Zobraziť len tieto kategórie.",
        placeholder: "Všetky kategórie",
      },
      priority: {
        label: "Priorita",
        description: "Zobraziť len tieto priority.",
        placeholder: "Všetky priority",
      },
      assignee: {
        label: "Riešiteľ",
        description: "Zobrazí tikety pridelené vám alebo nikomu.",
        placeholder: "Ktokoľvek",
      },
      presets: {
        mine: "Moje tikety",
        unassigned: "Nepridelené",
        needsReply: "Čaká na odpoveď",
        waiting: "Čaká na zákazníka",
        bugs: "Chyby",
        features: "Návrhy funkcií",
      },
      success: {
        title: "Fronta načítaná",
        description: "Fronta podpory je aktuálna.",
      },
    },
    detail: {
      title: "Tiket podpory (pohľad podpory)",
      titleShort: "Tiket",
      description:
        "Tiket tak, ako ho vidí podpora: údaje zákazníka, celá konverzácia a interné poznámky.",
      success: {
        title: "Tiket načítaný",
        description: "Zobrazuje sa konverzácia aj poznámky.",
      },
    },
    update: {
      assignee: {
        description:
          "Admin podpory, ktorý tiket rieši. Prázdne pole pridelenie zruší. Prvá odpoveď na nepridelený tiket ho pridelí tomu, kto odpovedá.",
      },
      title: "Upraviť tiket podpory",
      titleShort: "Upraviť tiket",
      description: "Zmeňte stav, prioritu alebo kategóriu tiketu.",
      status: {
        description: "Nový stav. Zákazník ho uvidí pri svojom tikete.",
      },
      priority: {
        description: "Ako naliehavé je to pre podporu.",
      },
      category: {
        description: "Chyba, návrh funkcie, otázka, fakturácia alebo iné.",
      },
      success: {
        title: "Tiket upravený",
        description: "Zmena je uložená.",
      },
    },
    reply: {
      title: "Odpovedať na tiket podpory (podpora)",
      titleShort: "Odpovedať",
      description:
        "Odpovedzte na tiket zákazníka: odpoveď sa uloží k tiketu a zákazník ju dostane e-mailom s odkazom. Druh 'poznámka' je interná poznámka, 'e-mail od zákazníka' založí e-mail, ktorý zákazník poslal. E-mail odchádza zo schránky podpory, takže odpoveď zákazníka sa vráti podpore. Týmto nástrojom podpora odpovedá na tikety.",
      body: {
        label: "Správa",
        description: "Odpoveď, poznámka alebo text e-mailu od zákazníka.",
        placeholder: "Napíšte odpoveď…",
      },
      kind: {
        label: "Druh",
        description:
          "Odpoveď ide zákazníkovi e-mailom. Interná poznámka zostane v podpore. E-mail od zákazníka založí správu, ktorú poslal.",
      },
      status: {
        label: "Stav potom",
        description:
          "Nechajte prázdne: odpoveď nastaví 'čaká na zákazníka', založený e-mail zákazníka tiket znova otvorí, poznámka stav nemení.",
      },
      response: {
        mailed:
          "Odpoveď je uložená v {{ticketRef}} a odoslaná zákazníkovi e-mailom.",
        noAddress:
          "Tvoja odpoveď na {{ticketRef}} je uložená. E-mail sa neodoslal.",
        mailWaiting:
          "Odpoveď je uložená v {{ticketRef}}, e-mail ešte neodišiel. Schránka dosiahla hodinový limit. E-mail odíde sám, hneď ako bude miesto.",
        mailFailed:
          "Odpoveď je uložená v {{ticketRef}}, ale e-mail zákazníkovi sa neodoslal. Pozrite sa do logu chýb a pošlite ho znova.",
        note: "Interná poznámka je uložená v {{ticketRef}}.",
        userEmail: "E-mail zákazníka je založený v {{ticketRef}}.",
      },
      success: {
        title: "Uložené v tikete",
        description: "Správa je v tikete.",
      },
    },
  },

  staffNotifications: {
    title: "Oznámenia pre tím podpory",
    queued: "Vo fronte",
    claimed: "Odosiela sa",
    accepted: "Prijaté poštovým serverom",
    deferred: "Naplánovaný ďalší pokus",
    unknown: "Prijatie cez SMTP je neznáme · čaká na preverenie",
    failed: "Zamietnuté cez SMTP",
    skipped: "Oznámenie bolo vynechané",
    legacy: "Chýba záznam o staršom oznámení",
    downstreamFailure: "Následné doručenie zlyhalo",
    downstreamDelay: "Následné doručenie sa oneskorilo",
  },
  widget: {
    customerAccount: "Účet zákazníka",
    noPlan: "Bez aktívneho plánu",
    noEarlierTickets: "Žiadne staršie požiadavky",
    exportConversation: "Stiahnuť rozhovor so zákazníkom",
    attachedChat: "Priložená konverzácia (zdieľaná používateľom)",
    attachedChatFiles: "Prílohy",
    customerSupportActivity: "Požiadavky na podporu",
    unassigned: "Nikto",
    assigneeMe: "{{name}} (ja)",
    loading: "Načítava sa tiket…",
    you: "Vy",
    supportBy: "Podpora · {{name}}",
    noteBy: "Interná poznámka · {{name}}",
    waitingForYou: "Čaká sa na vašu odpoveď",
    waitingHint:
      "Podpora odpovedala. Ak to ešte nie je vyriešené, odpovedzte nižšie a tiket sa znova otvorí.",
    markSolved: "Je to vyriešené",
    autoResolveHint:
      "Ak sú všetky prepojené úlohy hotové, tiket možno označiť za vyriešený po {{days}} dňoch bez odpovede.",
    backToList: "Všetky tikety",
    openedOn: "Otvorené {{date}}",
    send: "Odoslať",
    sending: "Odosiela sa…",
    save: "Uložiť",
    saving: "Ukladá sa…",
    replyHint: "Podpora vašu odpoveď uvidí hneď.",
    reopenHint: "Tento tiket je uzatvorený. Odpoveďou ho znova otvoríte.",
    filters: {
      all: "Všetky",
      open: "Otvorené",
      waiting: "Čaká sa na vás",
      done: "Hotové",
    },
    newTicket: "Nový tiket",
    emptyTitle: "Zatiaľ žiadne tikety",
    emptyHint:
      "Tu nájdete nahlásené chyby, návrhy funkcií a otázky, ktoré pošlete podpore, aj so všetkými odpoveďami.",
    openTicket: "Otvoriť tiket {{ticketRef}}",
    guest: "Hosť",
    noEmail: "E-mail nezadaný",
    noPriority: "Bez priority",
    account: "Účet",
    requester: "Zákazník",
    triage: "Triedenie",
    mailDelivered: "Odoslané zákazníkovi e-mailom",
    mailWaiting: "E-mail ešte neodišiel, odíde sám",
    mailFailed: "E-mail zákazníkovi sa neodoslal",
    sentByMail: "Odoslané mailom z {{mailbox}}",
    receivedByMail: "Prijaté mailom v {{mailbox}}",
    composer: {
      reply: {
        placeholder: "Odpoveď zákazníkovi…",
        send: "Odoslať odpoveď",
        hint: "Pôjde na {{email}} a uloží sa k tiketu.",
        noEmail: "Chýba e-mailová adresa. Tvoja odpoveď sa uloží sem.",
      },
      note: {
        placeholder: "Poznámka pre tím podpory…",
        send: "Uložiť poznámku",
      },
      userEmail: {
        placeholder: "Vložte e-mail od zákazníka…",
        send: "Založiť e-mail zákazníka",
      },
    },
  },

  email: {
    reply: {
      subject: "{{tag}} Re: {{title}}",
      title: "Odpoveď na vašu požiadavku na podporu ({{ticketRef}})",
      notice: "Podpora odpovedala na vašu požiadavku.",
      previewText: "Nová odpoveď k: {{title}}",
      cta: "Zobraziť odpoveď podpory",
      credited:
        "Odmena za spätnú väzbu k {{ticketRef}}: +{{amount}} kreditov, pripísané na váš účet {{date}}.",
      answerHint:
        "Máte ďalšie otázky? Odpovedzte na tento e-mail alebo na stránke tiketu. Číslo {{ticketRef}} zostáva v predmete, vaša odpoveď tak príde do správneho tiketu.",
    },
    userMessage: {
      subject: "{{tag}} Nová správa od {{name}}: {{title}}",
      title: "Nová správa v tikete {{ticketRef}}",
      previewText: "{{name}} napísal do svojho tiketu",
      intro: "{{name}} pridal správu do tiketu {{ticketRef}} ({{title}}):",
      cta: "Otvoriť tiket",
    },
  },

  emailTemplates: {
    category: "Tikety podpory",
    reply: {
      name: "Odpoveď na tiket podpory",
      description:
        "Odpoveď podpory zákazníkovi s odkazom na tiket a číslom tiketu v predmete.",
    },
    userMessage: {
      name: "Tiket podpory: nová správa od zákazníka",
      description: "Upozorní podporu, že zákazník pridal správu do tiketu.",
    },
  },

  errors: {
    assigneeNotSupport: "Tiket môže riešiť iba admin podpory.",
    ticketNotFound: "Tiket {{ticketId}} pre tento účet neexistuje.",
    noSuchTicket: "Tiket {{ticketId}} neexistuje. Najnovší je {{newest}}.",
    attachmentNotForTools:
      "Nástroje nevedia otvoriť súbory z tiketu. Otvorte tiket {{ticketId}} v prehliadači a stiahnite si ich tam.",
    attachmentNotFound: "Tiket {{ticketId}} taký súbor neobsahuje.",
    ticketNotFoundStaff:
      "Tiket {{ticketId}} nepatrí tomuto účtu. Tím otvára ľubovoľný tiket cez support-ticket-admin.",
    database: "Tiket sa nepodarilo načítať ani uložiť: {{error}}",
    messageNotSaved: "Správa sa neuložila. Skúste to znova.",
    nothingToUpdate:
      "Zadajte stav, prioritu alebo kategóriu, ktorú chcete zmeniť.",
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo nie sú platné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Je potrebné prihlásenie",
      description: "Prihláste sa a uvidíte svoje tikety podpory.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Váš účet toto nemôže otvoriť.",
    },
    notFound: {
      title: "Tiket sa nenašiel",
      description: "Tento tiket neexistuje alebo patrí niekomu inému.",
    },
    serverError: {
      title: "Chyba servera",
      description: "Niečo sa pokazilo u nás. Skúste to o minútu znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv správu odošlite alebo zahoďte.",
    },
    conflict: {
      title: "Tiket sa zmenil",
      description:
        "Niekto tento tiket upravil. Načítajte stránku znova a skúste to ešte raz.",
    },
  },
};
