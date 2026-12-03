import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Janitor AI alebo SillyTavern: inštalácia, cena, súkromie",
    description:
      "Janitor AI je hotová stránka s postavami. SillyTavern je bezplatná appka, ktorú spúšťaš sám, plus API modelu. Inštalácia, náklady a export v porovnaní.",
    category: "Porovnanie",
    imageAlt:
      "Janitor AI alebo SillyTavern: hostovaný chat s postavami proti vlastnému frontendu",
    keywords:
      "Janitor AI vs SillyTavern, SillyTavern vs Janitor AI, Janitor AI alebo SillyTavern, Janitor AI proxy, SillyTavern cena, Janitor+ cena, export chatov Janitor AI, inštalácia SillyTavern, necenzurované hranie rolí, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Porovnanie",
    readTime: "8 min čítania",
    title: "Janitor AI alebo SillyTavern: v podnájme, alebo vo vlastnom",
    subtitle:
      "Hostovaná platforma s postavami proti frontendu, ktorý si spúšťaš sám. Overené na stránkach oboch projektov {{date}}.",
  },
  intro: {
    lead: "V Janitor AI aj v SillyTavern sa rozprávaš s postavou. Tým sa podobnosť končí. Líši sa, kto to hostuje, kto platí model, kde ležia tvoje chaty a čo sa stane, keď budeš chcieť odísť.",
    p2: "Janitor AI je web s aplikáciou, miliónmi verejných botov a vlastnými modelmi. SillyTavern je bezplatný softvér s otvoreným kódom (AGPL-3.0), ktorý beží na tvojom počítači a pripojí sa na akékoľvek API modelu. Tento návod odpovedá na jednu otázku: čo sedí tvojmu štýlu hrania rolí. Každý údaj pochádza zo stránok samotných projektov, prečítaných {{date}}.",
  },
  answer: {
    title: "Stručne",
    a: "Janitor AI, ak chceš otvoriť prehliadač a začať ešte dnes. Bezplatné účty majú neobmedzené chaty na štandardných modeloch s kontextom okolo 9k tokenov. Janitor+ stojí v App Store {{monthly}} mesačne.",
    b: "SillyTavern, ak chceš kontrolu a chaty na vlastnom disku. Program je zadarmo, ale za model platíš poskytovateľovi podľa tokenov alebo ho spúšťaš lokálne na vlastnom hardvéri.",
    c: "Oba prijmú tvoj vlastný API kľúč. Janitor AI tomu hovorí proxy, SillyTavern API pripojenie. Práve kľúč rozhoduje, ktorý model píše a čo smie písať.",
  },
  table: {
    title: "Vedľa seba",
    intro:
      "K {{date}}, podľa stránok pomoci, dokumentácie a záznamu v obchode.",
    colTopic: "Téma",
    colA: "Janitor AI",
    colB: "SillyTavern",
    rows: {
      what: {
        label: "Čo to je",
        a: "Hostovaný web a mobilná aplikácia s verejnou knižnicou postáv.",
        b: "Frontend s otvoreným kódom (AGPL-3.0), ktorý si nainštaluješ a spúšťaš sám. Posledná verzia 1.19.1.",
      },
      setup: {
        label: "Spustenie",
        a: "Založíš si účet a píšeš. Vlastný model: ozubené koliesko, API Settings, názov modelu, URL proxy a kľúč.",
        b: "Nainštaluješ Node.js a Git, naklonuješ vetvu release, spustíš Start.bat alebo start.sh a pripojíš API modelu.",
      },
      models: {
        label: "Modely",
        a: "Štandardné modely Janitor, s Janitor+ swipy na najlepších modeloch, alebo tvoj kľúč cez proxy.",
        b: "Akékoľvek pripojené API: OpenAI, Claude, Google, Mistral, OpenRouter, DeepSeek a ďalšie, alebo lokálne KoboldCpp, llama.cpp a Ollama.",
      },
      price: {
        label: "Cena",
        a: "Bezplatná verzia. Janitor+ za {{weekly}} týždenne, {{monthly}} mesačne alebo {{yearly}} ročne (App Store).",
        b: "Program zadarmo. API modelu platíš podľa tokenov, s lokálnym modelom nič navyše.",
      },
      adult: {
        label: "Obsah pre dospelých",
        a: "Boty so sexuálnymi alebo romantickými témami musia mať označenie Limitless. Aplikácia štartuje v Safe Mode, kým si NSFW nezapneš na webe.",
        b: "Žiadny vlastný filter. Pravidlá určuje model a poskytovateľ, ktorého pripojíš.",
      },
      data: {
        label: "Kde sú chaty",
        a: "Na serveroch Janitor, naviazané na tvoj účet.",
        b: "V priečinku s dátami tvojej inštalácie (predvolene data/default-user).",
      },
      export: {
        label: "Export",
        a: "Nenašli sme žiadny článok pomoci o exporte chatov ani postáv. Zmazaním účtu natrvalo zmiznú postavy, persony aj príspevky.",
        b: "Chaty exportuješ ako .jsonl (dá sa znova importovať) alebo .txt. Postavy importuješ zo súboru a exportuješ zo zoznamu postáv.",
      },
      phone: {
        label: "Mobil",
        a: "Oficiálna aplikácia pre iOS a Android.",
        b: "Aplikácia neexistuje. Spustíš server a otvoríš ho v mobilnom prehliadači, vzdialený prístup si nastavíš sám.",
      },
    },
  },
  cost: {
    title: "Koľko to naozaj stojí",
    intro:
      "Skryté poplatky nemá ani jeden. Rozdiel je v tom, kto ti pošle faktúru.",
    a: "Janitor AI: zadarmo, alebo Janitor+ za {{monthly}} mesačne s 5-násobným kontextom, prednostnými odpoveďami a mesačnými swipmi na najlepších modeloch. S vlastnou proxy platíš navyše tomu poskytovateľovi.",
    b: "SillyTavern: aplikácia nestojí nič. Každá odpoveď stojí toľko, koľko si poskytovateľ účtuje za odoslané a prijaté tokeny. Celá história v kontexte sa posiela znova s každou odpoveďou.",
    math: "Ukážkový výpočet, nie meranie: odpoveď, ktorá pošle {{contextTokens}} tokenov histórie a dostane späť {{replyTokens}}, stojí podľa cenníka Venice pre GLM 5.3 Flash Uncensored ({{inputPrice}} vstup, {{outputPrice}} výstup za milión tokenov) asi {{perReply}}. To je zhruba {{perThousand}} za 1 000 odpovedí. Dlhší kontext alebo drahší model znamená vyšší účet.",
  },
  example: {
    title: "Príklad: jedna postava, dve cesty",
    intro:
      "Povedzme, že chceš dlhé pomalé dobrodružstvo s jednou stálou postavou. Takéto zadanie by si napísal na začiatok:",
    inputLabel: "Ilustračný vstup používateľa, nie odpoveď modelu",
    input:
      "Kapitánka Mara Vell, pašeráčka zadlžená u prístavného cechu. Suchý humor, nikdy neprosí. Scenár: som nový navigátor a práve som zistil, že náklad je živý.",
    aTitle: "V Janitor AI",
    aOne: "Postavu vytvoríš na webe a podľa tém zvolíš Limited alebo Limitless.",
    aTwo: "Píšeš na predvolenom modeli alebo v API Settings pridáš vlastný model, URL a kľúč.",
    aThree:
      "Postava aj chat zostanú v tvojom účte Janitor. Odchod si naplánuj skôr, než príbeh narastie: export nie je zdokumentovaný.",
    bTitle: "V SillyTavern",
    bOne: "Nainštaluješ Node.js a Git, naklonuješ vetvu release a spustíš server.",
    bTwo: "V API Connections pridáš kľúč poskytovateľa alebo lokálny backend.",
    bThree: "Vytvoríš postavu alebo importuješ súbor karty a píšeš.",
    bFour:
      "Zálohuješ priečinok s dátami. Chat exportuj ako .jsonl, ak ho chceš presunúť do inej inštalácie.",
  },
  criteria: {
    title: "Ako sa rozhodnúť",
    aTitle: "Janitor AI sa hodí, ak",
    aOne: "chceš začať za minútu, aj na mobile, bez inštalácie.",
    aTwo: "rád prechádzaš veľkú verejnú knižnicu postáv od iných ľudí.",
    aThree: "ti nevadí, že tvoje chaty ležia na cudzom serveri.",
    bTitle: "SillyTavern sa hodí, ak",
    bOne: "chceš mať chaty a postavy ako súbory na vlastnom počítači.",
    bTwo: "chceš vybrať akýkoľvek model, lokálny aj v cloude, a ladiť prompty a presety.",
    bThree: "zvládneš sám prevádzkovať a aktualizovať malý server.",
  },
  limits: {
    title: "Čo toto porovnanie nepovie",
    intro:
      "Uvádzame len to, čo projekty zverejňujú. Niektoré veci nezverejňujú.",
    one: "Stránka zásad ochrany súkromia Janitor AI sa nám v deň overenia nenačítala, preto netvrdíme nič o tom, ako dlho uchováva chaty.",
    two: "Návod na proxy od Janitor AI používa ako príklad OpenRouter. Iní poskytovatelia kompatibilní s OpenAI môžu fungovať, návod ich však neuvádza.",
    three:
      "Dokumentácia SillyTavern sama varuje, že jeho server nie je dosť bezpečný pre otvorený internet. Za vzdialený prístup zodpovedáš ty.",
    four: "Kvalitu písania určuje model, nie frontend. Ani jeden nástroj slabý model nevylepší.",
  },
  us: {
    title: "Kam zapadá {{appName}}",
    intro:
      "Tretia možnosť: hostované ako Janitor AI, prenosné ako SillyTavern. {{modelCount}} modelov v jednom chate, z toho {{uncensored}} necenzurovaných.",
    cards:
      "Karty tam aj späť: importuj Character Card V1, V2 alebo V3 ako .json alebo .png do vlastnej postavy a ktorúkoľvek svoju postavu exportuj ako PNG a JSON vo formáte V2 pre SillyTavern. Lorebooky sa neimportujú.",
    models:
      "Modely: tie isté necenzurované modely, ktoré si pripájajú používatelia SillyTavern, bez vkladania kľúča. {{veniceModels}} našich modelov ide cez Venice a {{nanoGptModels}} cez NanoGPT. Necenzurované modely vyžadujú jednorazové potvrdenie 18+.",
    privacy:
      "Súkromie: inkognito chaty zostávajú v lokálnom úložisku prehliadača, bez účtu.",
    api: "API: koncové body kompatibilné s OpenAI, takže SillyTavern môže používať naše modely ako vlastný zdroj. Akýkoľvek nákup odomkne prístup k API.",
    weak: "Kde vedú ostatní: Janitor AI má oveľa väčšiu verejnú knižnicu postáv. SillyTavern ponúka rozšírenia, presety a úplne lokálne modely. Lorebooky zatiaľ neimportujeme.",
    skillsLink: "Prezrieť postavy a skilly",
    buildLink: "Vytvor si vlastnú postavu",
    modelLink: "GLM 5.3 Flash Uncensored: ceny a trasy",
    versusLink: "{{appName}} vs Janitor AI: celé porovnanie",
  },
  faq: {
    title: "Časté otázky",
    which: {
      q: "Je na hranie rolí lepší Janitor AI alebo SillyTavern?",
      a: "Odpovede nepíše ani jeden, píše ich model. Janitor AI vyhráva, ak chceš nulové nastavovanie a verejnú knižnicu botov. SillyTavern vyhráva, ak chceš kontrolu, akýkoľvek model a chaty na vlastnom počítači.",
    },
    free: {
      q: "Je SillyTavern zadarmo?",
      a: "Áno, program je bezplatný s otvoreným kódom pod licenciou AGPL-3.0. Model nie, pokiaľ ho nespúšťaš lokálne na vlastnom hardvéri. Cloudové API účtujú podľa tokenov.",
    },
    move: {
      q: "Dajú sa postavy z Janitor AI presunúť do SillyTavern?",
      a: "Janitor AI nedokumentuje export postáv ani chatov. Postavu v SillyTavern znovu vytvoríš tak, že jej verejný popis skopíruješ do novej karty. Karty, ktoré už máš ako súbor, importuješ priamo.",
    },
    private: {
      q: "Čo je súkromnejšie?",
      a: "SillyTavern s lokálnym modelom: nič neopustí tvoj počítač. S cloudovým API vidí tvoje prompty poskytovateľ. Janitor AI ukladá chaty na svojich serveroch pod tvojím účtom.",
    },
    phone: {
      q: "Funguje SillyTavern na mobile?",
      a: "Aplikácia nie je. SillyTavern spustíš na počítači alebo serveri a otvoríš ho v mobilnom prehliadači, čo vyžaduje bezpečne nastavený vzdialený prístup. Janitor AI má oficiálne aplikácie pre iOS a Android.",
    },
  },
  sources: {
    title: "Zdroje",
    intro: "Len primárne zdroje, každý prečítaný {{date}}.",
    items: {
      janitorPlus: "Pomoc Janitor AI: čo obsahuje Janitor+ a bezplatná verzia.",
      janitorStore: "Záznam v americkom App Store: ceny Janitor+.",
      janitorProxy: "Pomoc Janitor AI: rýchly štart s proxy.",
      janitorLimitless: "Pomoc Janitor AI: Limited verzus Limitless.",
      janitorApp: "Pomoc Janitor AI: moderovanie v aplikácii.",
      janitorDelete: "Pomoc Janitor AI: zmazanie účtu.",
      stInstall: "Dokumentácia SillyTavern: inštalácia na Windows.",
      stApis: "Dokumentácia SillyTavern: API pripojenia.",
      stChats: "Dokumentácia SillyTavern: súbory chatov a export.",
      stAdmin: "Dokumentácia SillyTavern: správa a bezpečnosť.",
      stReleases: "Vydania SillyTavern: verzia 1.19.1.",
      veniceModels: "API modelov Venice: cena GLM 5.3 Flash Uncensored.",
    },
  },
  cta: {
    title: "Nič neinštaluješ. Karty si berieš so sebou.",
    subtitle:
      "{{guestCredits}} kreditov zadarmo mesačne, bez účtu a bez API kľúča.",
    start: "Spusti hranie rolí",
    chat: "Otvor inkognito chat",
  },
};
