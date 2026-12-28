import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platba",
    offsetting: "zapocet",
    ar: "pohladavky",
    ap: "zavazky",
    netting: "vzajomny-zapocet",
  },
  disclaimer:
    "Návrh bilaterálneho oznámenia o započítaní - overte zákonné podmienky jednostranného alebo dohodnutého započítania a podpisy s právnym/účtovným poradcom.",
  enums: {
    offsetStatus: {
      DRAFT: "Koncept",
      POSTED: "Zaúčtovaný",
      REVERSED: "Vrátený",
    },
    offsetSide: {
      RECEIVABLE: "Pohľadávka (AR)",
      PAYABLE: "Záväzok (AP)",
    },
    postAction: {
      POST: "Zaúčtovať",
      REVERSE: "Vrátiť späť",
    },
  },
  errors: {
    validation: {
      title: "Chyba validácie",
      description: "Skontrolujte údaje vzájomného zápočtu a skúste znova.",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa na správu vzájomných zápočtov.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie pre vzájomné zápočty tejto spoločnosti.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Požadovaný vzájomný zápočet alebo doklad sa nenašiel.",
    },
    conflict: {
      title: "Konflikt",
      description: "Vzájomný zápočet nemožno v aktuálnom stave spracovať.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa spojiť so serverom. Skúste to znova.",
    },
    server: {
      title: "Chyba servera",
      description:
        "Pri spracovaní vzájomného zápočtu nastala neočakávaná chyba.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Pred odchodom uložte alebo zahodte zmeny.",
    },
    unbalancedAllocations:
      "Obe strany musia byť rovnaké a väčšie ako nula. Zmeňte sumy alebo použite návrh.",
    emptyAllocations: "Zadajte sumu aspoň pri jednej faktúre na každej strane.",
    duplicateDocument:
      "Každá faktúra môže byť vo vzájomnom zápočte uvedená iba raz.",
    invalidAllocationAmount:
      "Každá započítaná suma musí byť kladné celé číslo v centoch.",
    mixedCurrency:
      "Všetky vybrané pohľadávky a záväzky musia mať rovnakú menu ako zápočet.",
    overAllocation: "Suma je vyššia než neuhradený zvyšok {{documentNumber}}.",
    invalidCurrency: "Mena musí byť 3-písmenový veľký ISO kód.",
    invalidDate: "Dátum zápočtu musí byť platný dátum vo formáte RRRR-MM-DD.",
    invalidReversalDate:
      "Dátum storna musí byť platný dátum v deň zápočtu alebo neskôr.",
    documentUnavailable:
      "Jeden alebo viac vybraných dokladov už nie je otvorených na započítanie.",
    controlAccountMissing:
      "Pre spoločnosť sú potrebné aktívne účtovateľné účty pohľadávok (AR) a záväzkov (AP).",
    controlAccountInvalid:
      "Vybraný účet pohľadávok alebo záväzkov je pre túto spoločnosť neplatný.",
    periodClosed:
      "Pre požadovaný dátum zaúčtovania alebo storna neexistuje otvorené účtovné obdobie.",
    idempotencyConflict:
      "Tento idempotency kľúč už bol použitý pre iný vzájomný zápočet.",
    alreadyPosted: "Tento vzájomný zápočet už bol zaúčtovaný.",
    alreadyReversed: "Tento vzájomný zápočet už bol stornovaný.",
    notPosted: "Stornovať možno iba zaúčtované vzájomné zápočty.",
    settlementPostingFailed:
      "Nepodarilo sa zaúčtovať vyrovnané účtovné zápisy zápočtu.",
    settlementReversalFailed:
      "Nepodarilo sa stornovať jeden alebo viac účtovných zápisov zápočtu.",
    bankMatchedSettlement:
      "Účtovný zápis vyrovnania je spárovaný s bankovým výpisom a nemožno ho stornovať.",
  },
  list: {
    title: "Vzájomný zápočet faktúr",
    titleShort: "Zápočty",
    description:
      "Ak je zákazník aj vašim dodávateľom, započítajte obe strany a zaplaťte len rozdiel.",
    success: {
      title: "Vzájomné zápočty načítané",
      description: "Vhodní obchodní partneri a zápočty boli načítané.",
    },
    fields: {
      companyId: {
        label: "Spoločnosť",
        description: "Spoločnosť pre zobrazenie vhodných partnerov a zápočtov.",
      },
      status: {
        label: "Stav",
        description: "Filtrovať zápočty podľa stavu.",
        placeholder: "Všetky stavy",
      },
      currency: {
        label: "Mena",
        description: "Voliteľný 3-písmenový ISO filter meny.",
        placeholder: "Všetky meny",
      },
      page: {
        label: "Strana",
        description: "Číslo strany zoznamu zápočtov.",
      },
      pageSize: {
        label: "Veľkosť strany",
        description: "Počet zápočtov na stranu.",
      },
    },
    response: {
      totalCount: "Počet zápočtov",
      selectedCompanyId: "ID vybranej spoločnosti",
      selectedCompanyName: "Spoločnosť",
      eligibleCounterparties: "Vhodní bilaterálni partneri",
      offsets: "Vzájomné zápočty",
      offsetNumber: "Číslo zápočtu",
      counterpartyName: "Obchodný partner",
      counterpartyTaxId: "IČ DPH / DIČ",
      currency: "Mena",
      offsetDate: "Dátum zápočtu",
      totalOffsetCents: "Celkový zápočet (centy)",
      totalOffsetFormatted: "Celkový zápočet",
      status: "Stav",
      writtenNoticeReference: "Referencia oznámenia",
      notes: "Poznámky",
      journalEntryId: "Primárny účtovný zápis",
      reversalJournalEntryId: "Storno účtovný zápis",
      postedAt: "Zaúčtované",
      reversedAt: "Stornované",
      createdAt: "Vytvorené",
      documentNumber: "Doklad",
      side: "Strana",
      allocatedCents: "Započítané (centy)",
      allocatedFormatted: "Započítané",
      openBeforeCents: "Otvorené pred (centy)",
      openBeforeFormatted: "Otvorené pred",
      receivableOpenCents: "Otvorené pohľadávky (centy)",
      payableOpenCents: "Otvorené záväzky (centy)",
      maxOffsettableCents: "Max. započítateľné (centy)",
    },
    widget: {
      createOffset: "Nový zápočet",
      allStatuses: "Všetky",
      eligibleHeading: "Dlhujete si navzájom",
      eligibleSubtitle:
        "Neuhradené faktúry od vás a neuhradené faktúry pre vás v rovnakej mene.",
      noEligibleTitle: "Nie je čo započítať",
      noEligibleMessage:
        "Firma sa tu zobrazí, keď vám dlhuje faktúru a vy dlhujete faktúru jej v rovnakej mene.",
      openReceivables: "Dlhujú vám",
      openPayables: "Dlhujete im",
      maxOffsettable: "Možno započítať",
      documentsSummary: "Vydané: {{arCount}}, prijaté: {{apCount}}",
      createFromCounterparty: "Započítať",
      offsetsHeading: "Vaše zápočty",
      emptyTitle: "Zatiaľ žiadne zápočty",
      emptyMessage: "Vyberte firmu vyššie a vytvorte prvý.",
      postAction: "Zaúčtovať",
      reverseAction: "Vrátiť späť",
      viewNotice: "Zobraziť list",
      hideNotice: "Skryť list",
      downloadNotice: "Stiahnuť list",
      allocationsCount: "Faktúry: {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "Návrh listu druhej firme",
      pageInfo: "Strana {{page}} z {{total}}",
      previous: "Predchádzajúca",
      next: "Ďalšia",
    },
  },
  create: {
    title: "Nový zápočet",
    titleShort: "Nový zápočet",
    description:
      "Vyberte faktúry, ktoré sa navzájom vyrovnajú. Kým návrh nepotvrdíte, nič sa nezaúčtuje.",
    success: {
      title: "Návrh uložený",
      description:
        "Vyrovnaný koncept vzájomného zápočtu je uložený a pripravený na zaúčtovanie.",
    },
    fields: {
      companyId: {
        label: "Spoločnosť",
        description: "Spoločnosť vytvárajúca vzájomný zápočet.",
      },
      counterpartyName: {
        label: "Názov v liste",
        description: "Obchodný názov protistrany.",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "Ich IČ DPH",
        description: "Voliteľné daňové alebo DPH identifikačné číslo.",
        placeholder: "SK2020123456",
      },
      currency: {
        label: "Mena",
        description: "3-písmenový ISO kód meny všetkých vybraných dokladov.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Dátum",
        description: "Zápočet sa zaúčtuje k tomuto dňu.",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Účet pohľadávok (AR)",
        description: "Voliteľné ID aktívneho účtu pohľadávok.",
      },
      apAccountId: {
        label: "Účet záväzkov (AP)",
        description: "Voliteľné ID aktívneho účtu záväzkov.",
      },
      writtenNoticeReference: {
        label: "Číslo dohody alebo listu",
        description: "Voliteľné číslo zmluvy alebo dohody o zápočte.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Poznámky",
        description: "Voliteľná interná účtovná poznámka.",
        placeholder: "Vzájomný zápočet podľa dohody",
      },
      idempotencyKey: {
        label: "Idempotency kľúč",
        description: "Voliteľný unikátny kľúč proti duplicitnému vytvoreniu.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Započítané pohľadávky (AR)",
        description: "Otvorené odberateľské faktúry a sumy v centoch.",
      },
      payableAllocations: {
        label: "Započítané záväzky (AP)",
        description: "Schválené dodávateľské faktúry a sumy v centoch.",
      },
    },
    response: {
      id: "ID zápočtu",
      offsetNumber: "Číslo zápočtu",
      status: "Stav",
      totalOffsetCents: "Celkový zápočet (centy)",
      totalOffsetFormatted: "Celkový zápočet",
      idempotentReplay: "Idempotentné opakovanie",
    },
    widget: {
      back: "Späť",
      selectCandidate: "S kým započítavate?",
      selectCandidateHint:
        "Vyberte obchodného partnera na predvyplnenie otvorených pohľadávok a záväzkov.",
      receivablesSection: "Dlhujú vám",
      payablesSection: "Dlhujete im",
      openLabel: "Neuhradené: {{amount}}",
      allocateLabel: "Suma zápočtu",
      arTotalLabel: "Z vašich faktúr",
      apTotalLabel: "Z ich faktúr",
      differenceLabel: "Rozdiel",
      balancedBadge: "Obe strany sedia",
      unbalancedBadge: "Obe strany musia byť rovnaké",
      autoBalance: "Navrhnúť sumy",
      submitDraft: "Uložiť návrh",
      postNow: "Zaúčtovať teraz",
      backToList: "Zobraziť všetky zápočty",
      noOpenDocs: "Vyberte spoločnosť s otvorenými pohľadávkami a záväzkami.",
      more: "List a poznámky",
    },
  },
  post: {
    title: "Zaúčtovať alebo vrátiť zápočet",
    titleShort: "Zaúčtovať alebo vrátiť",
    description:
      "Zaúčtovaním sa vybrané sumy na oboch stranách označia ako uhradené. Vrátením sa znova otvoria.",
    success: {
      title: "Hotovo",
      description:
        "Zápisy v hlavnej knihe a otvorené zostatky AR/AP boli atomicky aktualizované.",
    },
    fields: {
      offsetId: {
        label: "Zápočet",
        description: "ID vzájomného zápočtu na zaúčtovanie alebo stornovanie.",
      },
      action: {
        label: "Čo chcete urobiť?",
        description:
          "Vyberte POST na zaúčtovanie alebo REVERSE na stornovanie.",
      },
      idempotencyKey: {
        label: "Idempotency kľúč",
        description: "Voliteľný kľúč pre bezpečné opakovanie požiadavky.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Vrátiť k dátumu",
        description: "Prázdne: deň zápočtu.",
        placeholder: "Deň zápočtu",
      },
      reversalReason: {
        label: "Dôvod",
        description: "Voliteľná poznámka zaznamenaná na storno zápisoch.",
        placeholder: "napr. vybraná nesprávna faktúra",
      },
    },
    response: {
      id: "ID zápočtu",
      offsetNumber: "Číslo zápočtu",
      status: "Stav",
      totalOffsetCents: "Celkový zápočet (centy)",
      totalOffsetFormatted: "Celkový zápočet",
      journalEntryId: "Primárny účtovný zápis",
      reversalJournalEntryId: "Storno účtovný zápis",
      settlementJournalEntryIds: "Účtovné zápisy vyrovnania",
      reversalJournalEntryIds: "Storno účtovné zápisy",
      idempotentReplay: "Idempotentné opakovanie",
    },
    widget: {
      back: "Späť",
      submitPost: "Zaúčtovať zápočet",
      submitReverse: "Vrátiť zápočet",
      glNotice:
        "Zaúčtovanie vytvorí vyrovnané zápisy znižujúce pohľadávky aj záväzky o rovnakú sumu s nulovým zostatkom zúčtovacieho účtu.",
      viewList: "Všetky zápočty",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
