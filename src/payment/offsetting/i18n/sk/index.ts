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
      REVERSED: "Stornovaný",
    },
    offsetSide: {
      RECEIVABLE: "Pohľadávka (AR)",
      PAYABLE: "Záväzok (AP)",
    },
    postAction: {
      POST: "Zaúčtovať zápočet do hlavnej knihy",
      REVERSE: "Stornovať zaúčtovaný zápočet",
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
      "Súčet započítaných pohľadávok sa musí rovnať súčtu započítaných záväzkov a byť väčší ako nula.",
    emptyAllocations:
      "Vyberte aspoň jednu otvorenú odberateľskú faktúru a jednu schválenú dodávateľskú faktúru.",
    duplicateDocument:
      "Každá faktúra môže byť vo vzájomnom zápočte uvedená iba raz.",
    invalidAllocationAmount:
      "Každá započítaná suma musí byť kladné celé číslo v centoch.",
    mixedCurrency:
      "Všetky vybrané pohľadávky a záväzky musia mať rovnakú menu ako zápočet.",
    overAllocation:
      "Započítaná suma presahuje aktuálny otvorený zostatok dokladu {{documentNumber}}.",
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
    title: "Vzájomný zápočet pohľadávok a záväzkov",
    titleShort: "Zápočet AR/AP",
    description:
      "Prehľad otvorených bilaterálnych zostatkov, tvorba vyrovnaných návrhov zápočtu, atomické zaúčtovanie do hlavnej knihy a návrhy oznámení o zápočte.",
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
        placeholder: "EUR",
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
      createOffset: "Vytvoriť zápočet",
      allStatuses: "Všetky stavy",
      eligibleHeading: "Vhodní bilaterálni partneri",
      eligibleSubtitle:
        "Partneri s otvorenými odberateľskými faktúrami (AR) aj schválenými dodávateľskými faktúrami (AP) v rovnakej mene.",
      noEligibleTitle: "Žiadne vhodné bilaterálne zostatky",
      noEligibleMessage:
        "Partneri sa zobrazia, keď budú mať otvorené pohľadávky aj záväzky v rovnakej mene.",
      openReceivables: "Otvorené AR",
      openPayables: "Otvorené AP",
      maxOffsettable: "Max. zápočet",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Vytvoriť zápočet",
      offsetsHeading: "Vzájomné zápočty",
      emptyTitle: "Zatiaľ žiadne zápočty",
      emptyMessage:
        "Vytvorte vyrovnaný zápočet z vhodného partnera alebo zadajte alokácie ručne.",
      postAction: "Zaúčtovať",
      reverseAction: "Stornovať",
      viewNotice: "Oznámenie",
      hideNotice: "Skryť oznámenie",
      downloadNotice: "Stiahnuť oznámenie (.md)",
      allocationsCount: "{{count}} položiek",
      offsetDateLabel: "Dátum: {{date}}",
      noticeTitle: "Návrh oznámenia o vzájomnom zápočte",
      pageInfo: "Strana {{page}} z {{total}}",
      previous: "Predchádzajúca",
      next: "Ďalšia",
    },
  },
  create: {
    title: "Vytvoriť vzájomný zápočet AR/AP",
    titleShort: "Vytvoriť zápočet",
    description:
      "Vytvorí vyrovnaný koncept vzájomného zápočtu medzi otvorenými pohľadávkami a záväzkami toho istého partnera.",
    success: {
      title: "Koncept zápočtu vytvorený",
      description:
        "Vyrovnaný koncept vzájomného zápočtu je uložený a pripravený na zaúčtovanie.",
    },
    fields: {
      companyId: {
        label: "Spoločnosť",
        description: "Spoločnosť vytvárajúca vzájomný zápočet.",
      },
      counterpartyName: {
        label: "Názov partnera",
        description: "Obchodný názov protistrany.",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "IČ DPH / DIČ partnera",
        description: "Voliteľné daňové alebo DPH identifikačné číslo.",
        placeholder: "SK2020123456",
      },
      currency: {
        label: "Mena",
        description: "3-písmenový ISO kód meny všetkých vybraných dokladov.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Dátum zápočtu",
        description: "Účinný dátum zápočtu (RRRR-MM-DD).",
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
        label: "Referencia písomného oznámenia",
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
      selectCandidate: "Vybrať vhodného partnera",
      selectCandidateHint:
        "Vyberte obchodného partnera na predvyplnenie otvorených pohľadávok a záväzkov.",
      receivablesSection: "Pohľadávky (Odberateľské faktúry)",
      payablesSection: "Záväzky (Dodávateľské faktúry)",
      openLabel: "Otvorené: {{amount}}",
      allocateLabel: "Suma zápočtu",
      arTotalLabel: "Spolu AR",
      apTotalLabel: "Spolu AP",
      differenceLabel: "Rozdiel",
      balancedBadge: "Vyrovnané",
      unbalancedBadge: "Nevyrovnané",
      autoBalance: "Automaticky vyrovnať",
      submitDraft: "Vytvoriť koncept zápočtu",
      postNow: "Zaúčtovať teraz",
      backToList: "Zobraziť všetky zápočty",
      noOpenDocs: "Vyberte spoločnosť s otvorenými pohľadávkami a záväzkami.",
    },
  },
  post: {
    title: "Zaúčtovať alebo stornovať zápočet",
    titleShort: "Zaúčtovať / Stornovať",
    description:
      "Atomicky zaúčtuje koncept vzájomného zápočtu do hlavnej knihy alebo stornuje zaúčtovaný zápočet.",
    success: {
      title: "Vzájomný zápočet aktualizovaný",
      description:
        "Zápisy v hlavnej knihe a otvorené zostatky AR/AP boli atomicky aktualizované.",
    },
    fields: {
      offsetId: {
        label: "Vzájomný zápočet",
        description: "ID vzájomného zápočtu na zaúčtovanie alebo stornovanie.",
      },
      action: {
        label: "Akcia",
        description:
          "Vyberte POST na zaúčtovanie alebo REVERSE na stornovanie.",
      },
      idempotencyKey: {
        label: "Idempotency kľúč",
        description: "Voliteľný kľúč pre bezpečné opakovanie požiadavky.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Dátum storna",
        description: "Voliteľný dátum storna vo formáte RRRR-MM-DD.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Dôvod storna",
        description: "Voliteľná poznámka zaznamenaná na storno zápisoch.",
        placeholder: "Protistrana namietala alokáciu",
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
      submitPost: "Zaúčtovať zápočet do hlavnej knihy",
      submitReverse: "Stornovať zápočet",
      glNotice:
        "Zaúčtovanie vytvorí vyrovnané zápisy znižujúce pohľadávky aj záväzky o rovnakú sumu s nulovým zostatkom zúčtovacieho účtu.",
      viewList: "Späť na vzájomné zápočty",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
