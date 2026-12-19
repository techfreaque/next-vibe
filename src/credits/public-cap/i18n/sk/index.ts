import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "kreditov denne",
    lead: "Návštevník",
    ip: "IP adresa",
    globalCap: "Denný limit dosiahnutý",
    leadCap: "Limit návštevníka dosiahnutý",
    ipCap: "Limit IP dosiahnutý",
    singleRequest: "Požiadavka je príliš drahá",
    taper: "Obmedzenie: ponúknutý ľahší model",
    highDemandCap: "Limit pri vysokom dopyte (starý)",
    tierLimit: "Denný limit úrovne dosiahnutý",
    slotFull: "Hodinový slot je plný",
    stagePrompt: "Vyťažený slot: výzvy zapnuté",
    stageLimited: "Vyťažený slot: denné limity zapnuté",
    stageSlotFull: "Slot vyčerpaný",
    slotStepFull: "Časť hodiny vyčerpaná",
    slotReopenWait: "Čaká na svoju minútu otvorenia",
    newcomerOnly: "Vyhradené pre nováčikov",
    failClosed: "Zablokované, kontrola limitu zlyhala",
    poolReserved: "Kredity rezervované",
    threshold50: "Využitých 50 % limitu (starý)",
    threshold80: "Využitých 80 % limitu",
    threshold100: "Limit vyčerpaný",
    other: "Iné",
    changeCap: "Zmeniť limit",
    limits: "Limity",
    capHint: "Spoločný pre všetkých návštevníkov bez plateného plánu",
    usedOfCap: "Využité {{used}} z {{cap}}",
    exceededHint: "Bezplatní návštevníci sú zablokovaní do denného resetu.",
    resetAt: "Naposledy resetované {{time}}",
    title: "Načítať denný limit bezplatných kreditov",
    titleShort: "Limit bezplatných kreditov",
    description:
      "Zobraziť dnešnú celkovú spotrebu a limit bezplatných kreditov",
    container: {
      title: "Denný limit bezplatných kreditov",
      description: "Celkový denný limit spotreby pre neplatiacich používateľov",
    },
    spendToday: {
      content: "Minuté dnes",
    },
    capAmount: {
      content: "Denný limit",
    },
    remainingToday: {
      content: "Zostáva dnes",
    },
    percentUsed: {
      content: "Použité",
    },
    lastResetAt: {
      content: "Posledné obnovenie",
    },
    capExceeded: {
      content: "Prekročený limit",
    },
    perLeadCap: { content: "Limit na kontakt" },
    perIpCap: { content: "Limit na IP adresu" },
    stage: { content: "Fáza v tejto hodine" },
    slotHourUtc: { content: "Hodina slotu (UTC)" },
    slotBudget: { content: "Hodinový rozpočet" },
    slotCarryOver: { content: "Prenos" },
    slotAvailable: { content: "K dispozícii túto hodinu" },
    slotSpend: { content: "Minuté túto hodinu" },
    slotPressurePercent: { content: "Vyťaženie slotu" },
    nextSlotAt: { content: "Ďalší slot" },
    slotReleased: { content: "Doteraz uvoľnené" },
    slotReleaseStep: { content: "Časť uvoľnenia" },
    nextReleaseAt: { content: "Ďalšia časť" },
    stageSwitchedAt: { content: "Fáza od" },
    stageThresholds: { content: "Prahy fáz" },
    tierDailyLimits: { content: "Denné limity podľa úrovne" },
    funnel: { content: "Konverzie podľa fázy (posledných 7 dní)" },
    stages: {
      normal: "Normálna",
      prompt: "Vyťažené: výzvy",
      limited: "Vyťažené: denné limity",
      slotFull: "Slot plný",
      exhausted: "Deň vyčerpaný",
    },
    slotTitle: "Slot od {{from}} do {{to}}",
    slotUsed: "{{spend}} z {{available}} ({{percent}} %)",
    slotSplit: "Rozpočet {{budget}} + prenos {{carry}}",
    slotRelease:
      "Časť {{step}} z {{steps}}: uvoľnené {{released}}, ďalšia o {{time}}",
    stageHint:
      "Výzvy od {{prompt}} %, denné limity od {{limited}} %, pauza od {{full}} %",
    phaseSwitchedAt: "Fáza od {{time}}",
    tierLimitsHint:
      "Denné limity v špičke: hosť {{guest}}, účet {{account}}, newsletter {{newsletter}}",
    funnelCols: {
      stage: "Fáza",
      visitors: "Návštevníci",
      clicked: "Kliknutia",
      dismissed: "Zatvorené",
      notify: "Žiadosti o e-mail (odoslané)",
      signups: "Registrácie",
      newsletter: "Newsletter",
      checkouts: "Začaté platby",
    },
    funnelHint:
      "Návštevníci, ktorí v tejto fáze videli výzvu alebo kartu. Konverzia sa počíta, ak krok prišiel po prvej výzve.",
    topSpenders: { content: "Najvyššia spotreba bezplatných kreditov dnes" },
    recentEvents: { content: "Nedávne udalosti limitu" },
    noData: "Dnes zatiaľ bez udalostí.",
    success: {
      title: "Stav limitu načítaný",
      description: "Stav limitu bezplatných kreditov bol načítaný",
    },
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Neplatné parametre požiadavky",
      },
      network: {
        title: "Chyba siete",
        description: "Sieťové pripojenie zlyhalo",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Vyžaduje sa prihlásenie",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Vyžadujú sa oprávnenia správcu",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Nastavenie limitu sa nenašlo",
      },
      server: {
        title: "Chyba servera",
        description: "Stav limitu sa nepodarilo načítať",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt údajov",
        description: "Nastal konflikt zdrojov",
      },
    },
  },
  settings: {
    pacing: "Rozdelenie rozpočtu",
    alerts: "E-mailové upozornenia",
    hourlyWeights: "Hodinové váhy (UTC)",
    promptPercent: "Zobraziť výzvy pri (%)",
    limitedPercent: "Zapnúť limity úrovní pri (%)",
    slotFullPercent: "Pozastaviť bezplatné používanie pri (%)",
    guestDailyLimit: "Hosť (kredity/deň)",
    accountDailyLimit: "Účet (kredity/deň)",
    newsletterDailyLimit: "Newsletter (kredity/deň)",
    exhaustedPercent: "Vyčerpané pri zostatku (%)",
    taperStartPercent: "Obmedziť pri dennej spotrebe (%)",
    taperRequestPercent: "Na požiadavku počas obmedzenia (% zostatku)",
    taperMinCredits: "Minimálny strop požiadavky (kredity)",
    dailyThresholds: "Prahy denných upozornení (%)",
    hourlyAlertEnabled: "E-mail pri vyčerpaní hodinového rozpočtu",
    hourlyDigestHours: "Hodiny medzi súhrnmi",
    pool: "Spoločný rozpočet a obmedzenie",
    weightsHint:
      "Váhy sa prepočítajú na 100 %. Pri každej hodine vidíte skutočný podiel a kredity pred prenosom.",
    weightsError: "Najmenej jedna váha musí byť väčšia ako nula.",
    weightRange: "Zadajte 24 váh od 0 do 100.",
    stageError:
      "Prah výziev musí byť nižší ako prah limitov, ktorý nesmie presiahnuť prah pozastavenia.",
    hourPreview: "{{percent}} % · {{credits}} kreditov",
    dailyThresholdHint:
      "Celé percentá oddeľte čiarkami. Prázdne pole vypne denné upozornenia.",
    dailyThresholdError: "Zadajte celé percentá od 1 do 100.",
    reset: "Obnoviť predvolené hodnoty",
    resetHint: "Uložte zmeny, aby sa použili predvolené hodnoty.",
    saved: "Nastavenia bezplatného prístupu uložené",
  },
  post: {
    perDayUnit: "kreditov denne",
    back: "Späť",
    decrease: "Znížiť o 100",
    increase: "Zvýšiť o 100",
    title: "Zmeniť denný limit bezplatných kreditov",
    titleShort: "Zmeniť limit",
    description:
      "Zmeniť celkový denný limit kreditov pre neplatiacich používateľov",
    capAmount: {
      label: "Denný limit (kredity)",
      description:
        "Maximálny počet kreditov, ktoré môžu neplatiaci používatelia spolu minúť za deň",
      placeholder: "napr. 500",
    },
    perLeadCap: {
      label: "Denný limit na kontakt (kredity)",
      description:
        "Maximálny počet bezplatných kreditov, ktoré môže za deň minúť jeden návštevník alebo kontakt",
      placeholder: "napr. 20",
    },
    perIpCap: {
      label: "Denný limit na IP adresu (kredity)",
      description:
        "Maximálny počet bezplatných kreditov, ktoré možno za deň minúť z jednej IP adresy",
      placeholder: "napr. 40",
    },
    message: {
      content: "Výsledok",
    },
    success: {
      title: "Limit bol aktualizovaný",
      description: "Denný limit bol aktualizovaný",
    },
    errors: {
      validation: {
        title: "Chyba overenia",
        description:
          "Každý limit musí byť vyšší ako 0 a nižší ako 10 miliárd kreditov.",
      },
      network: {
        title: "Chyba siete",
        description: "Sieťové pripojenie zlyhalo",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Vyžaduje sa prihlásenie",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Vyžadujú sa oprávnenia správcu",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Nastavenie limitu sa nenašlo",
      },
      server: {
        title: "Chyba servera",
        description: "Limit sa nepodarilo aktualizovať",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt údajov",
        description: "Nastal konflikt zdrojov",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "Jeden z limitov je príliš vysoký. Zadaj nižšiu hodnotu.",
    capUpdated: "Denný limit nastavený na {{capAmount}} kreditov",
    poolExhausted:
      "Pre vysokú návštevnosť je dnešný bezplatný limit celej platformy vyčerpaný. S tvojím vlastným zostatkom to nesúvisí. Obnoví sa o 00:00 UTC. Platené plány to neovplyvní.",
    capExceeded:
      "Pre vysokú návštevnosť je dnešný bezplatný limit celej platformy takmer vyčerpaný a táto požiadavka potrebuje viac, než zostalo. S tvojím vlastným zostatkom to nesúvisí. Ľahší model sa ešte môže zmestiť. Obnoví sa o 00:00 UTC. Platené plány to neovplyvní.",
    leadCapExceeded:
      "Denný bezplatný limit na tomto zariadení alebo v tejto sieti je vyčerpaný. Tvoje bezplatné kredity ti zostávajú a zajtra zase fungujú. Platené kredity fungujú hneď.",
    tierLimit:
      "Dnešných {{limit}} bezplatných kreditov si už minul. V špičke je bezplatné používanie obmedzené na {{limit}} kreditov denne. Obnoví sa o 00:00 UTC. Platené plány fungujú hneď.",
    slotFull:
      "Bezplatné kredity na túto hodinu sa minuli všetkým. Tvoj zostatok to nie je: nové pribudnú o celej hodine. Platené plány fungujú hneď.",
    slotStepFull:
      "Bezplatné kredity sa počas hodiny uvoľňujú po častiach a aktuálna časť sa minula. Tvoj zostatok to nie je: ďalšia príde o pár minút. Platené plány fungujú hneď.",
    reservedByRunningReply:
      "Tvoje bezplatné kredity ešte pokrývajú rozpracovanú odpoveď. Počkaj, kým skončí, a potom pošli znova.",
    heldByRunningReply:
      "Prebiehajúce požiadavky stále blokujú tvoje kredity. Počkaj, kým sa dokončia, a potom správu pošli znova.",
    capUnavailable: "Bezplatné kredity sú dočasne nedostupné. Skús to neskôr.",
    getCapFailed:
      "Nepodarilo sa načítať nastavenie limitu bezplatných kreditov",
    updateCapFailed: "Limit bezplatných kreditov sa nepodarilo aktualizovať",
    incrementFailed: "Spotrebu bezplatných kreditov sa nepodarilo zaznamenať",
  },
};
