import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Prehliadač",
    server: "Server",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "Otvorené chyby: {{count}}, nové od včera: {{fresh}}",
      summary:
        "Otvorených je {{count}} rôznych chýb, spolu sa vyskytli {{hits}}-krát. Za posledných 24 hodín pribudlo {{fresh}}, deň predtým {{before}}.",
      cause: "Najčastejšia tvorí {{share}}: {{name}}.",
      ifNothing:
        "Ľudia na tieto chyby narážajú ďalej a nové sa v zozname stratia.",
    },
    recovery: {
      subject:
        "Automatické opravy: {{count}} za hodinu, deň predtým priemerne {{average}}",
      summary:
        "V hodine od {{time}} potrebovalo {{count}} stránok alebo požiadaviek druhý pokus. Všetci dostali výsledok, len neskôr.",
      ifNothing:
        "Nič nevypadne. Ak to takto zostane, ľudia si všimnú pomalé stránky.",
    },
    connections: {
      subject: "Živé spojenia prerušené na našej strane: {{ours}} za hodinu",
      summary:
        "Od {{time}} otvorili stránky za hodinu {{opened}} živých spojení. Prerušených: {{lost}} ({{share}}), stránok: {{pages}}, našou vinou: {{ours}}. Tieto stránky sú znova pripojené a majú všetko, čo zmeškali.",
      ifNothing:
        "Kým sa stránka znova nepripojí, títo ľudia čakajú na odpovede dlhšie.",
    },
    connectionsOutside: {
      subject:
        "{{share}} živých spojení sa za hodinu prerušilo, chybu na našej strane sme nenašli",
      ifNothing:
        "Kým ich linka nevydrží, títo ľudia čakajú na odpovede dlhšie.",
    },
    scheduler: {
      subject: "Naplánované úlohy stoja od {{time}}",
      summary:
        "Hlavný server nespustil žiadnu naplánovanú úlohu už {{lasts}}. {{standby}}",
      ifNothing:
        "Maily, účtovanie, pripomienky a agenti čakajú, kým sa plánovač znova rozbehne.",
    },
    covered: {
      subject: "Hlavný server od {{time}} nespúšťa úlohy, robí to druhý server",
      ifNothing:
        "Kým úlohy spúšťa druhý server, nič nečaká. Ak sa zastaví aj on, stoja maily, účtovanie, pripomienky a agenti.",
    },
    missed: {
      subject: "Úlohy, ktoré sa {{day}} nespustili: {{count}}",
      summary:
        "Tieto úlohy mali prísť na rad a nikdy sa nespustili, ani na hlavnom, ani na druhom serveri.",
      cause: "Ani jeden server nemá v tých časoch záznam o spustení.",
      ifNothing: "Práca týchto spustení chýba, kým ju niekto nedoženie.",
    },
    mail: {
      subject: "{{provider}} nám vracia maily",
      summary:
        "{{provider}} od {{since}} odmieta naše maily, týka sa to {{count}} ľudí.",
      ifNothing:
        "Kto má adresu tam, nedostane registračný kód ani potvrdenie o platbe.",
    },
  },
  standby: {
    runs: "Druhý server prevzal úlohy o {{time}}, takže bežia ďalej.",
    silent: "Ani druhý server nič nespustil.",
  },
  cause: {
    restart:
      "Aplikácia sa reštartovala o {{restart}}. Otvorené stránky mali ešte starú verziu.",
    noRestart:
      "Aplikácia beží od {{restart}}, nová verzia to teda nebola. Príčinu ešte nepoznáme.",
    connectionsOurs: "U nás najčastejšie: {{name}} ({{count}}).",
    connectionsOutside:
      "Nič nenaznačuje, že by niektoré zavreli alebo odmietli naše servery.",
    schedulerRestart:
      "Aplikácia sa reštartovala o {{restart}} a plánovač sa odvtedy nerozbehol.",
    schedulerHangs:
      "Aplikácia beží od {{restart}}, reštart to teda nebol. Plánovač zamrzol.",
    blocked:
      "Naša odosielacia adresa je na zozname blokovaných u {{provider}}: {{code}}",
    refused: "{{provider}} ju odmietol podľa vlastných pravidiel: {{code}}",
  },
  repairs: {
    chunkReload: "Stránky načítané znova kvôli novej verzii",
    fetchRequest: "Webové stránky získané druhým spôsobom",
    fetchBrowser: "Webové stránky získané plným prehliadačom",
    fetchStatusless: "Webové stránky doručené bez stavu",
    live: "Obnovené živé spojenia",
  },
  connections: {
    closed: "Zavrel ho náš server",
    refused: "Náš server odmietol spojenie",
    unanswered: "Náš server stránke neodpovedal",
    together: "Viacerí návštevníci odpojení v tej istej sekunde",
    release: "Presunuté na druhý server kvôli novej verzii",
    visitor: "Zariadenie spí, je offline alebo v novej sieti",
    line: "Linka medzi návštevníkom a nami prerušená, naše servery nič nezavreli",
    unknown: "Príčina neznáma",
    visits: "Návštevy v tejto hodine",
  },
  steps: {
    topError: {
      title: "Pozri najčastejšiu chybu",
      effect: "Ukáže správu, miesto v kóde a ľudí. Nič nemení.",
      link: "Otvoriť chybu",
    },
    newest: {
      title: "Najprv pozri nové chyby",
      effect: "Nová chyba často pochádza z poslednej verzie. Nič nemení.",
      link: "Otvoriť zoznam chýb",
    },
    close: {
      title: "Zavri ju, keď je oprava nasadená",
      effect: "Odstráni chybu zo zoznamu. Ak sa zopakuje, vráti sa sama.",
      undo: "Spusti ten istý príkaz s --resolved=false.",
      link: "Zavrieť chybu",
      note: "Oprava je nasadená.",
    },
    pulse: {
      title: "Spusti čakajúce úlohy ručne",
      effect:
        "Spustí raz každú čakajúcu úlohu. Ak to funguje, zamrzol len časovač a pomôže reštart aplikácie.",
      link: "Otvoriť plánovač",
    },
    status: {
      title: "Pozri plánovač",
      effect: "Ukáže posledné spustenia a čo čaká. Nič nemení.",
      link: "Otvoriť stav plánovača",
    },
    runTask: {
      title: "Spusti {{task}} teraz",
      effect: "Spustí úlohu raz s bežnými nastaveniami.",
      link: "Otvoriť úlohu",
    },
    bounces: {
      title: "Prečítaj vrátené maily",
      effect: "Ukáže, čo {{provider}} odpovedal a komu sme písali. Nič nemení.",
      link: "Otvoriť vrátené maily",
    },
    delist: {
      title: "Požiadaj {{provider}} o zrušenie blokovania",
      effect:
        "Do formulára napíš našu odosielaciu adresu a text vráteného mailu.",
      link: "Otvoriť formulár",
    },
  },
  figures: {
    open: "Otvorené chyby",
    fresh: "Nové za 24 hodín",
    hits: "Počet výskytov",
    repaired: "Opravy za hodinu",
    lastStart: "Posledné spustenie",
    missed: "Nespustené úlohy",
    affected: "Ľudia bez nášho mailu",
  },
  tables: {
    errors: "Najčastejšie chyby",
    hits: "Počet",
    firstSeen: "Prvýkrát",
    lastSeen: "Naposledy",
    id: "ID",
    tasks: "Nespustené úlohy",
    due: "Termín",
  },
  over: {
    subject: "Vyriešené: {{subject}}",
    errors: "Otvorené chyby: zostáva už len {{count}}",
    summary: "Prestalo to. Netreba už nič robiť.",
  },
};
