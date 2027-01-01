import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Prílohy",
    hint: "Vyberte alebo sem presuňte najviac {{count}} dokumentov či obrázkov s celkovou veľkosťou do {{size}}.",
    description:
      "V nástrojoch zadajte cesty alebo odkazy na uložené súbory (@path).",
    invalid: "Vyberte dokument alebo obrázok v podporovanom formáte.",
    tooLarge: "Prílohy môžu mať spolu najviac {{size}}.",
    unreadable: "Prílohu sa nepodarilo prečítať.",
    tooMany: "Vyberte najviac {{count}} súborov.",
    remove: "Odstrániť prílohy",
  },
  dailyMail: {
    previous: "Porovnanie s predchádzajúcim obdobím",
    action:
      "Pred rozhodnutím podľa súhrnných čísel skontroluj nové chyby a finančné upozornenia.",
    subject: "Denný stav",
    window: "Stav platformy za posledných {{hours}} h",
    generated: "Vytvorené",
    skipped: "Vynechané",
    failed: "zlyhanie",
    missing: "Chýba tabuľka {{table}}",
    finance: "Financie",
    signups: "Registrácie",
    subscriptions: "Predplatné",
    credits: "Kredity",
    funnel: "Konverzný lievik",
    incidents: "Incidenty úloh",
    tasks: "Spustenia cronu",
    errors: "Chyby v produkcii",
    newUsers: "Noví používatelia",
    totalUsers: "Používatelia spolu",
    automated:
      "Automatické registrácie: {{count}} (započítané medzi nových používateľov)",
    wave: "Registračná vlna teraz zdieľa bezplatné kredity: {{count}} účtov, {{wave}}. Vrátenie zmeny: {{command}}",
    activeSubs: "Aktívne predplatné",
    newSubs: "Nové",
    canceled: "Zrušené",
    spent: "Minuté kredity: {{credits}} (počet udalostí použitia: {{events}})",
    purchased: "Zakúpené kredity",
    visits: "Návštevy",
    chats: "Čety",
    signup: "Registrácie",
    paid: "Platby",
    retained: "Zostali",
    opened: "Otvorené v tomto období",
    open: "Teraz otvorené",
    runs: "Spustenia",
    failedRuns: "Zlyhali alebo prekročili čas",
    distinct: "Rôzne chyby: {{count}} (počet výskytov: {{total}})",
    occurrences: "Počet výskytov: {{count}}",
  },
  category: "Poštová schránka platformy",
  tag: "Poštová schránka platformy",

  task: {
    description:
      "Zostaviť denný interný prehľad a odoslať ho zo schránky platformy",
  },

  send: {
    title: "Odoslať e-mail z platformy",
    titleShort: "Odoslať e-mail",
    description:
      "Odoslať jeden transakčný e-mail zo schránky platformy a uložiť ho do priečinka Odoslané",
    container: {
      title: "Odoslať e-mail z platformy",
      description:
        "Jeden príjemca, jedna správa. Keď ju prijme poštový server, uloží sa kópia do priečinka Odoslané.",
    },
    fields: {
      to: {
        label: "Príjemca",
        description: "Jedna e-mailová adresa",
        placeholder: "name@example.com",
      },
      subject: {
        label: "Predmet",
        description: "Predmet",
        placeholder: "O čom je správa?",
      },
      body: {
        label: "Správa",
        description: "Text správy",
        placeholder: "Napíš správu...",
      },
      html: {
        label: "Obsah HTML",
        description: "Nepovinná jednoduchá HTML verzia",
        placeholder: "<p>Nepovinný obsah HTML</p>",
      },
    },
    response: {
      messageId: "ID správy",
      from: "Od",
      to: "Komu",
      storedInSent: "Uložené v priečinku Odoslané",
      sentFolder: "Priečinok Odoslané",
      sentLastHour: "Odoslané za poslednú hodinu",
      rateLimitPerHour: "Hodinový limit",
      waiting: "Čaká na odoslanie",
    },
    widget: {
      submit: "Odoslať e-mail",
      submitting: "Odosiela sa…",
      sent: "E-mail odoslaný",
      filed: "Uložené v priečinku Odoslané",
      waiting:
        "Ešte neodoslané: hodinový limit je vyčerpaný. E-mail odíde sám.",
      notFiled:
        "Poštový server správu prijal. Kópiu sa nepodarilo uložiť do priečinka Odoslané.",
      yes: "Áno",
      no: "Nie",
    },
    success: {
      title: "E-mail odoslaný",
      description: "Správu prijal poštový server",
    },
  },

  inbox: {
    folders: {
      inbox: "Doručená pošta",
      sent: "Odoslané",
    },
    title: "Doručená pošta platformy",
    titleShort: "Schránka platformy",
    description:
      "Zobraziť najnovšie správy v priečinku INBOX schránky platformy",
    container: {
      title: "Doručená pošta platformy",
      description:
        "Najnovšie správy sú prvé. Otvorením sa správa neoznačí ako prečítaná.",
    },
    fields: {
      limit: {
        label: "Limit",
        description: "Počet správ na načítanie (1 až 200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Pred UID",
        description:
          "Zobrazí správy staršie ako toto UID. Ak chcete zobraziť najnovšie správy, nechajte pole prázdne.",
      },
      unreadOnly: {
        label: "Iba neprečítané",
        description: "Načítať iba neprečítané správy",
      },
      folder: {
        label: "Priečinok",
        description:
          "Poštový priečinok na zobrazenie (Doručená pošta alebo Odoslané)",
      },
    },
    response: {
      nextBeforeUid: "Hraničné UID pre ďalšiu stranu",
      address: "Poštová schránka",
      messages: {
        forwardedFrom: "Preposlané od {{sender}}",
        forwardedFromLabel: "Pôvodný odosielateľ",
        title: "Správy",
        uid: "UID",
        from: "Od",
        subject: "Predmet",
        date: "Dátum",
        snippet: "Úryvok",
        unread: "Neprečítané",
      },
    },
    widget: {
      clearFilters: "Zrušiť filtre",
      search: "Hľadať v pošte",
      previousPage: "Novšie správy",
      nextPage: "Staršie správy",
      submit: "Obnoviť schránku",
      submitting: "Načítava sa...",
      empty: "Žiadne správy",
      emptyDescription: "Týmto filtrom nezodpovedá žiadna správa.",
      unread: "Neprečítané",
      noSubject: "(bez predmetu)",
      open: "Otvoriť",
    },
    success: {
      title: "Doručená pošta načítaná",
      description: "Správy zo schránky platformy boli načítané",
    },
  },

  message: {
    attachmentExport: {
      title: "Uložiť prílohu",
      description:
        "V CLI spusti mail-read-attachment s UID správy, hodnotou UIDVALIDITY doručenej pošty a ID časti z mail-read.",
      done: "Príloha uložená",
    },
    title: "Prečítať správu zo schránky platformy",
    titleShort: "Prečítať e-mail",
    description:
      "Načíta jednu správu podľa UID z priečinka INBOX schránky platformy",
    container: {
      title: "Prečítať správu zo schránky platformy",
      description:
        "Úplný obsah jednej správy. Správa sa neoznačí ako prečítaná.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "UID správy zo zoznamu doručenej pošty",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "Od",
      to: "Komu",
      subject: "Predmet",
      date: "Dátum",
      messageId: "ID správy",
      unread: "Neprečítané",
      bodyText: "Obsah správy",
      attachments: {
        title: "Prílohy",
        partId: "ID časti",
        filename: "Názov súboru",
        mimeType: "Typ MIME",
        size: "Veľkosť",
      },
    },
    widget: {
      submit: "Prečítať správu",
      submitting: "Načítava sa...",
      unread: "Neprečítané",
      noSubject: "(bez predmetu)",
      unnamedAttachment: "(príloha bez názvu)",
    },
    success: {
      title: "Načítaná správa",
      description: "Správa zo schránky platformy bola načítaná",
    },
  },

  report: {
    title: "Denná správa o stave",
    titleShort: "Denná správa",
    description:
      "Zostaviť prehľad platformy za posledných 24 hodín a odoslať ho zo schránky platformy",
    container: {
      title: "Denná správa o stave",
      description:
        "Registrácie, predplatné, spotreba kreditov, kroky ku konverzii, incidenty pri úlohách a chyby. Vo formáte obyčajného textu.",
    },
    fields: {
      to: {
        label: "Príjemca",
        description:
          "Ak pole necháte prázdne, použije sa nastavená adresa pre prehľady",
        placeholder: "name@example.com",
      },
      dryRun: {
        label: "Iba náhľad",
        description: "Zostaviť prehľad bez odoslania",
      },
    },
    response: {
      subject: "Predmet",
      body: "Správa",
      recipient: "Príjemca",
      sent: "Odoslané",
      sections: "Zahrnuté časti",
      skippedSections: "Vynechané časti",
    },
    widget: {
      submit: "Odoslať prehľad",
      submitting: "Zostavuje sa…",
      sent: "Prehľad odoslaný",
      preview: "Náhľad",
    },
    success: {
      title: "Prehľad je pripravený",
      description: "Denný prehľad bol zostavený",
    },
  },

  replyProtection: {
    allowSecondReply: "Povoliť druhú odpoveď",
    secondReplyReason: "Dôvod druhej odpovede",
    answered: "Zodpovedané",
    inReplyTo: "ID správy pre In-Reply-To",
    references: "References",
    referencesDescription:
      "Zadajte ID správ oddelené medzerami od najstaršieho. Ak je In-Reply-To prázdne, posledné ID označuje správu, na ktorú odpovedáte.",
  },
  ops: {
    readEInvoice: "Načítať ako e-faktúru",
    replyDraft: {
      title: "Uložiť koncept odpovede",
      description: "Uloží odpoveď do priečinka s konceptmi na kontrolu.",
      folder: "Priečinok s konceptmi",
      done: "Koncept uložený",
      submit: "Uložiť koncept",
      submitting: "Ukladá sa koncept…",
    },
    unreadCount: "Neprečítané",
    matchingCount: "Zodpovedajúce správy",
    uidValidity: {
      label: "Platnosť UID doručenej pošty",
      description: "Skopírujte hodnotu zo zoznamu správ.",
    },
    body: {
      label: "Správa v Markdowne",
      description:
        "Môžete použiť nadpisy, zoznamy a tabuľky. Správa obsahuje aj verziu v obyčajnom texte.",
    },
    tagLinks: {
      label: "Označiť odkazy pre oslovenia",
      description:
        "Pridá parametre UTM do odkazov na unbottled.ai. Pri článkoch a spätných odkazoch nechajte vypnuté.",
    },
    utmCampaign: "Kampaň UTM (voliteľné)",
    utmContent: "Obsah UTM (voliteľné)",
    markSeen: {
      title: "Označiť správy ako prečítané",
      description: "Označte vybrané správy ako prečítané podľa ich UID v IMAP.",
      uids: "UID správ",
      uidDescription: "Skopírujte každé UID zo zoznamu správ.",
      marked: "Označené ako prečítané",
      missing: "UID, ktoré v doručenej pošte chýbajú",
      none: "Žiadne",
      submit: "Označiť ako prečítané",
      submitting: "Aktualizuje sa…",
      done: "Stav prečítania sa zmenil",
      doneDescription:
        "Skontrolujte, ktoré UID boli označené ako prečítané a ktoré chýbajú.",
    },
    suppression: {
      title: "Importovať pravidlá blokovania",
      description:
        "Pridajte adresy a domény do spoločného zoznamu blokovaných kontaktov.",
      digests: "Odtlačky pravidiel",
      digestDescription:
        "Zadajte odtlačky SHA-256 normalizovaných pravidiel malými písmenami.",
      accepted: "Prijaté pravidlá",
      added: "Nové pravidlá",
      submit: "Importovať pravidlá",
      importing: "Prebieha import…",
      done: "Pravidlá blokovania sa importovali",
      doneDescription:
        "Prijaté pravidlá platia pre odpovede aj správy v Markdown.",
    },
    ticketRef: {
      label: "Uložené v tikete",
      description:
        "Tiket, v ktorom je táto správa uložená ako odpoveď podpory. Prázdne, ak predmet neuvádza žiadny tiket.",
    },
    reply: {
      title: "Odpovedať na správu",
      description:
        "Odošlite odpoveď v Markdowne vo vlákne vybranej správy. Ak predmet obsahuje číslo tiketu ako [#T-42] a odpoveď ide zákazníkovi tohto tiketu, uloží sa aj do tiketu ako odpoveď podpory.",
      submit: "Odoslať odpoveď",
    },
    send: {
      title: "Odoslať správu v Markdowne",
      description:
        "Odošlite správu zo schránky Thea jednému príjemcovi. Pridajte do predmetu číslo tiketu ako [#T-42] a správa sa uloží aj do tohto tiketu ako odpoveď podpory.",
      recipient: "Zadajte e-mailovú adresu príjemcu.",
    },
    fileInvoice: {
      title: "Zaevidovať prílohu e-mailu ako dodávateľskú faktúru",
      titleShort: "Zaevidovať priloženú faktúru",
      description:
        "Načíta PDF prílohu zo správy v doručenej pošte a spracuje ju cez postup nahrania dodávateľskej faktúry (čítanie, deduplikácia podľa SHA-256, párovanie platieb, koncept faktúry).",
      fields: {
        partId: {
          label: "ID časti prílohy",
          description: "ID časti PDF prílohy z nástroja mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Spoločnosť",
          description: "Spoločnosť, ktorá faktúru prijala.",
        },
        vendorId: {
          label: "Dodávateľ",
          description: "Dodávateľ, ktorý faktúru vystavil.",
        },
        filename: {
          label: "Názov súboru",
          description:
            "Voliteľný názov pre archivovaný súbor. Predvolene sa použije názov prílohy.",
        },
        debitAccountId: {
          label: "Účet zaúčtovania",
          description:
            "Nákladový účet pre túto faktúru alebo účet predplateného zostatku pre dobitia.",
        },
        reference: {
          label: "Číslo faktúry",
          description: "Opravte ho, ak sa údaj načítal nesprávne.",
        },
        date: {
          label: "Dátum faktúry",
          description: "Dátum uvedený na faktúre.",
        },
        currency: {
          label: "Mena",
          description: "Mena faktúry.",
        },
        grossAmount: {
          label: "Suma spolu s daňou",
          description:
            "Celková suma vrátane dane s bodkou pre desatinné miesta, napr. 119.00.",
        },
        taxAmount: {
          label: "Daň",
          description: "Daň uvedená na faktúre. 0, ak žiadna nie je uvedená.",
        },
        bankDraftBillId: {
          label: "Už zaúčtovaná platba",
          description:
            "Koncept vytvorený z bankovej platby, ktorý čaká na túto faktúru.",
        },
        dryRun: {
          label: "Iba načítať, neukladať",
          description:
            "Zobrazí načítané údaje a zodpovedajúcu platbu bez uloženia faktúry.",
        },
      },
      response: {
        documentSha256: "SHA-256 dokumentu",
        outcome: "Výsledok",
        extracted: "Načítané z PDF",
        issue: "Problém s čítaním",
        missing: "Stále chýba",
        billId: "Faktúra",
        archivedOriginalId: "Archivovaný originál",
        bankMatches: "Zodpovedajúce bankové platby",
      },
      widget: {
        actionButton: "Zaevidovať ako dodávateľskú faktúru",
        attachmentSummary: "Príloha",
      },
      success: {
        title: "Príloha faktúry bola spracovaná",
        description:
          "PDF príloha bola spracovaná cez postup nahrania dodávateľskej faktúry.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "O {{time}} už bola odoslaná odpoveď s predmetom „{{subject}}“.",
    replyReserved:
      "O {{time}} bola rezervovaná odpoveď s predmetom „{{subject}}“. Odosielanie ešte prebieha alebo ho nebolo možné potvrdiť.",
    secondReplyReasonRequired: "Uveďte dôvod druhej odpovede.",
    invalidReplyHeaders:
      "V poliach In-Reply-To a References použite platné ID správ.",
    replyCheckFailed:
      "Odpoveď sa nepodarilo overiť ani rezervovať. E-mail nebol odoslaný.",
    mailDeliveryFailed: "Poštový server správu neprijal.",
    mailConnectionFailed: "Nepodarilo sa pripojiť k poštovej schránke.",
    cannotReply: "Správa musí mať práve jednu adresu na odpoveď.",
    replyInvalidMessageId: "Táto správa má neplatný Message-ID.",
    replySelfAddress: "Adresa na odpoveď patrí tejto schránke.",
    replyOriginalUnresolved:
      "V preposlanej správe sa nepodarilo určiť pôvodnú správu.",
    staleInbox:
      "Identifikátory správ sa zmenili. Obnovte zoznam a použite aktuálne UID.",
    suppressionUnavailable:
      "Spoločný zoznam blokovaných kontaktov nie je dostupný.",
    suppressedRecipient: "Príjemca je na zozname blokovaných kontaktov.",
    neverContactRecipient:
      "Táto adresa je na zozname zákazu kontaktu. Nič sa neodoslalo.",
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžaduje sa prihlásenie",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Schránku platformy môžu používať iba správcovia",
    },
    server: {
      title: "Chyba servera",
      description: "Požiadavku pre schránku platformy sa nepodarilo spracovať",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba",
    },
    validation: {
      title: "Neplatné údaje",
      description: "Neplatné parametre požiadavky",
    },
    notConfigured:
      "Schránka platformy nie je nastavená. Nastavte THEA_MAIL_ADDRESS, THEA_MAIL_HOST a THEA_MAIL_PASSWORD.",
    invalidRecipient: "Zadajte jednu platnú e-mailovú adresu príjemcu",
    noRecipient:
      "Chýba príjemca. Zadajte adresu alebo nastavte THEA_MAIL_REPORT_TO.",
    smtpFailed: "Poštový server odmietol správu: {{error}}",
    imapFailed: "Nepodarilo sa pripojiť k schránke: {{error}}",
    messageNotFound:
      "V tomto priečinku nie je správa s týmto UID. Každý priečinok čísluje svoje správy sám: UID a priečinok nájdete v system-mail-inbox.",
    attachmentNotFound: "V tejto správe sa nenašla príloha s týmto ID časti",
    attachmentNotPdf: "Vybraná príloha nie je platný súbor PDF.",
    attachmentTooLarge: "Vybraná príloha je väčšia ako 2 MB.",
    reportFailed: "Prehľad sa nepodarilo zostaviť: {{error}}",
  },
};
