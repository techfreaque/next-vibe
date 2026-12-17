import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Framework AI bez cenzúry: API, MCP, self-host | next-vibe",
    description:
      "Open-source stack AI bez cenzúry pre self-hosting: API pre OpenAI a Anthropic, natívny MCP server a jeden TypeScript endpoint pre web, CLI, mobil aj AI.",
    category: "Pre vývojárov",
    imageAlt:
      "unbottled.ai pre vývojárov: API, MCP a prevádzka na vlastnom serveri",
    keywords:
      "API pre AI bez cenzúry, API kompatibilné s OpenAI, API kompatibilné s Anthropic, API pre abliterované modely, abliterated models API, UncensoredLM API, server MCP, AI na vlastnom serveri, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source od roku 2023",
    title: "Jeden súbor definition.ts.",
    titleAccent: "Všetky rozhrania.",
    subtitle:
      "Jedna funkcia zvyčajne znamená trasu API, formulár, prepínače CLI, schému MCP a špecifikáciu nástroja pre AI. V next-vibe je to jeden typový súbor. Zvyšok vytvorí framework a {{appName}} na ňom beží v produkcii.",
    stats: {
      endpoints: "typovaných koncových bodov v celom repozitári",
      languages: "dostupné jazyky",
      models: "četovacie modely na jeden kľúč API",
    },
    ctaGithub: "Naklonovať z GitHubu",
    ctaApi: "Použiť hostované API",
    meta: "MIT + GPL-3.0 pre jadro frameworku. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "ho zaregistruje na {{count}} rozhraniach",
      web: "Formulár, kontrola údajov, hlásenia",
      native: "Obrazovka Expo, beta",
      more: "K tomu:",
    },
  },
  modules: {
    eyebrow: "Postavené na ňom",
    title: "Celé produkty podľa rovnakého vzoru.",
    intro:
      "Účtovníctvo, fakturácia, CRM a správy fungujú rovnako ako kontaktný formulár vyššie. Každý koncový bod je dostupný ako príkaz CLI, nástroj MCP a nástroj pre AI, pokiaľ to jeho definícia výslovne nevypne. V priečinkoch nájdeš súbory definition, repository a route.",
    source: "Prehliadať moduly na GitHube",
    items: {
      accounting: "Podvojné účtovníctvo",
      documents: "Faktúry a cenové ponuky",
      purchasing: "Nákup",
      pos: "Pokladničný predaj",
      inventory: "Sklad",
      crm: "CRM a potenciálni zákazníci",
      newsletter: "Odber noviniek",
      messaging: "Doručená pošta a správy",
    },
    total: "z {{total}} koncových bodov je v týchto {{count}} biznis moduloch",
  },
  quickstart: {
    eyebrow: "Hostované API",
    title: "Nič neinštaluješ. {{modelCount}} modelov, jeden kľúč.",
    intro:
      "Bežné modely aj modely bez cenzúry cez jedno API. Podporuje OpenAI Chat Completions a Responses aj Anthropic Messages. V kóde zmeníš tri veci: základnú URL, kľúč a ID modelu.",
    step1: {
      title: "Aktivuj predplatné a vytvor kľúč",
      description:
        "API sprístupní ktorékoľvek predplatné od {{subPrice}} mesačne. Potom otvor stránku kľúčov API, kľúč pomenuj a skopíruj. Zobrazí sa len raz.",
      ctaPlans: "Pozrieť si predplatné",
      ctaKeys: "Otvoriť kľúče API",
    },
    step2: {
      title: "Nasmeruj klienta na naše API",
      description:
        "Klienti OpenAI používajú prvú URL. Claude Code a SDK Anthropic používajú druhú.",
      baseUrl: "Základná URL pre OpenAI",
      baseUrlNote:
        "V ceste funguje ktorýkoľvek podporovaný jazyk a región. Výber mení iba jazyk chybových hlásení.",
      anthropicBaseUrl: "Základná URL pre Anthropic",
      anthropicNote:
        "Na koniec nepridávaj `/v1`. Klienti Anthropic sami doplnia `/v1/messages`.",
    },
    step3: {
      title: "Odošli požiadavku",
      description:
        "Vlož kľúč a spusti príkaz. `{{model}}` je ID jedného modelu. `GET /v1/models` vráti všetky ID, ktoré môže kľúč volať.",
    },
    agents: {
      title: "Programovací agenti fungujú hneď",
      link: "Nastavenia programovacích agentov",
    },
    reference: "Kompletná dokumentácia API",
  },
  pricing: {
    title: "Koľko to stojí",
    unlockPlan: "Sprístupní ho ktorékoľvek predplatné od {{subPrice}} mesačne",
    unlockGrant:
      "Alebo kreditmi, ktoré ti pripíšeme na účet, napríklad ako testerovi",
    never:
      "Bezplatný plán nie. Bez predplatného alebo pridelených kreditov `/v1` vráti 402 `paid_plan_required`.",
    bill: "Cena poskytovateľa plus naša marža, účtovaná v kreditoch za každé volanie. `GET /v1/models` ukáže cenu každého modelu.",
    topup:
      "Potrebuješ viac kreditov? Predplatitelia si môžu dokúpiť balíky od {{packPrice}}. Kredity z balíkov nemajú obmedzenú platnosť.",
    facts: {
      credit: "1 kredit = {{creditValue}}",
      rate: "Bez pevného limitu (účtovanie za požiadavku)",
      keys: "Maximum kľúčov na účet: {{maxKeys}}",
      preflight: "Pri nedostatku kreditov sa vráti 402 ešte pred vykonaním",
    },
  },
  uncensored: {
    title: "Dva druhy modelov bez cenzúry. Oba cez API.",
    intro:
      "Väčšina modelov bez cenzúry vychádza z bežných modelov s odstráneným odmietaním odpovedí. Ponúkame tieto modely aj jeden, ktorý bol od začiatku trénovaný inak. V každej požiadavke si vyberieš podľa ID modelu.",
    abliterated: {
      label: "Abliterované a doladené",
      title: "Bežné modely, ktoré odpovedajú priamo",
      body: "Odmietanie sa odstránilo z váh alebo doladením. Znalosti zostali a odpovede sú priamejšie.",
    },
    worldview: {
      label: "Skutočne bez cenzúry",
      title: "Model s vlastným pohľadom na svet",
      body: "Model {{model}} trénoval na knihách a dokumentoch vylúčených z hlavného prúdu internetu, preto sa jeho politické názory od hlavného prúdu líšia.",
    },
    more: "Ďalšie modely: {{count}}",
    consent:
      "Na stránke kľúčov API raz potvrď, že máš aspoň 18 rokov. Dovtedy volania modelov bez cenzúry vrátia 403 `uncensored_consent_required` a kredity sa neodpočítajú.",
    allModels: "Všetky modely bez cenzúry",
    titleOne: "Necenzurované modely na tom istom kľúči.",
    introOne:
      "Rovnaký kľúč, rovnaké koncové body. Necenzurovaný model si vyberieš pri každej požiadavke podľa jeho ID.",
  },
  agentSubscriptions: {
    title: "Spúšťaj agentov cez svoje predplatné",
    intro:
      "Na vlastnej inštancii používa slučka agentov next-vibe Claude Code, Codex CLI a Gemini v Antigravity. Čet aj podagenti bežia cez tvoje účty.",
    cta: "Nastav predplatné na vlastnej inštancii",
  },
  mcp: {
    title: "Každý koncový bod je nástroj pre tvojho programovacieho agenta.",
    intro:
      "Príkaz `bun i` zapíše nastavenie MCP pre Claude Code, Cursor, VS Code, OpenCode a Codex. Keď v agentovi otvoríš repozitár, nástroje budú dostupné.",
    points: {
      stdio: "MCP cez stdio. Bez ďalšieho servera a bez portu.",
      roles:
        "Platia rovnaké roly a kontrola údajov ako vo webovom rozhraní. Model má prístup len k tomu, čo dovoľuje tvoja rola.",
      connect:
        "Prepoj inštaláciu s účtom {{appName}} a jej agenti budú používať naše modely.",
      help: "Pomoc pre každý príkaz zobrazíš cez `vibe <command> --help`.",
    },
    configNote:
      "Skrátený záznam `atlas`, ktorý zapisuje `bun i`. Úplný súbor obsahuje aj server `hermes` a používa cestu k tvojej kópii repozitára.",
  },
  selfHost: {
    eyebrow: "Spusti u seba",
    title: "Tri príkazy. Bez Dockeru.",
    intro:
      "Celá platforma, na ktorej beží {{appName}}, na tvojom počítači. Naklonuj, nainštaluj, spusti. Nastavenie dokončíš v prehliadači.",
    terminal: "Terminál",
    db: "Predvolene sa používa vstavaný Postgres (PGlite). Keď ti prestane stačiť, nastav `DATABASE_URL` na vlastnú databázu Postgres.",
    guide: "Kompletný návod na prevádzku na vlastnom serveri",
  },
  framework: {
    eyebrow: "Ako to funguje",
    title: "Jeden koncový bod v praxi.",
    intro:
      "Kontaktný formulár {{appName}}, skrátený, ale skutočný. Tri súbory a beží na každom rozhraní.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "Nástroj pre AI",
      cron: "Cron",
    },
    source: "Úplný zdrojový kód na GitHube",
    moreSurfaces: {
      webApi: "REST API",
      websocket: "Udalosti WebSocket",
      adminPanel: "Panel správcu",
      vibeFrame: "Vložiteľný widget",
    },
    surfaces: {
      web: {
        title: "Webové rozhranie",
        body: "Formulár na konci tejto stránky. Polia, kontrola údajov a hlásenie o úspechu vychádzajú z definície.",
      },
      cli: {
        title: "Príkaz CLI",
        body: "`vibe contact-form` má jeden prepínač pre každé pole a zabudovanú pomoc.",
      },
      mcp: {
        title: "Nástroj MCP",
        body: "Agenti ho volajú cez `vibe mcp` nástrojom `execute-tool`. Schéma vstupu vychádza priamo zo Zod.",
      },
      ai: {
        title: "Nástroj pre AI",
        body: "Modely ho môžu volať. Pri nastavení `requiresConfirmation` musí použitie najprv schváliť používateľ.",
      },
      native: {
        title: "Obrazovka natívnej aplikácie",
        body: "Aplikácia Expo vykreslí rovnaký widget s natívnymi vstupmi. Beta.",
      },
      cron: {
        title: "Úloha cron",
        body: "Každý koncový bod sa dá spustiť podľa harmonogramu. Používa rovnakú obsluhu bez druhého kódu.",
      },
    },
    maturity: {
      stable: {
        title: "V produkcii",
        body: "Na tomto kóde beží {{appName}} vrátane webu, CLI, MCP, nástrojov AI, úloh cron, aktualizácií v reálnom čase a platieb.",
      },
      beta: {
        title: "Beta",
        body: "Obrazovky React Native, synchronizácia medzi inštanciami a vzdialené zručnosti fungujú, hoci ešte majú nedostatky.",
      },
      churn: {
        title: "Počítaj so zmenami",
        body: "Jeden tím a rýchly vývoj. Sémantické verziovanie zatiaľ nepoužívame a dokumentácia za kódom zaostáva. Pripni si konkrétny commit alebo si vytvor vlastnú vetvu repozitára.",
      },
      title: "Čo je stabilné a čo ešte nie",
    },
    widget: {
      preview: "Ukážka widgetu",
      description:
        "Ten istý widget sa vykreslí na webe, v natívnej aplikácii aj v rozhraniach CLI, MCP a AI.",
    },
    steps: {
      define: {
        title: "Definuj raz",
        body: "Polia, schémy Zod, roly, chyby a príklady sú v `definition.ts`. Z tohto súboru čítajú všetky rozhrania.",
      },
      implement: {
        title: "Napíš logiku",
        body: "Obyčajný TypeScript v dvoch súboroch. Repository drží logiku, `route.ts` ju spája s definíciou.",
        points: {
          types: "Typy vstupu a výstupu idú z definície.",
          noThrow:
            "Žiadny `throw`: každá vetva vracia `success()` alebo `fail()`.",
          db: "Dotazy idú cez Drizzle na tabuľku z `db.ts`.",
          route: "`route.ts` priradí každej HTTP metóde handler. Nič viac.",
        },
      },
      call: {
        title: "Volaj odkiaľkoľvek",
        body: "`vibe gen` ho zaregistruje. Rovnaká obsluha, rovnaká kontrola údajov a rovnaké roly na každom rozhraní.",
      },
      add: {
        title: "Pridaj vlastnú",
        body: "Funkcia je priečinok. Pridaj ho, spusti `vibe gen` a funkcia sa objaví na každom rozhraní. Zmaž ho a zmizne zo všetkých naraz.",
      },
    },
    webLive: {
      badge: "Naživo",
      body: "Vykreslený priamo z definície. Odošli ho a správa príde nášmu tímu.",
    },
  },
  faq: {
    title: "Časté otázky",
    free: {
      q: "Existuje bezplatný prístup k API?",
      a: "API sprístupní ktorékoľvek predplatné od {{subPrice}} mesačne alebo kredity pridelené naším tímom. Bezplatné kredity na čet prístup k API nesprístupnia.",
    },
    sdks: {
      q: "Ktoré SDK a nástroje fungujú?",
      a: "Oficiálne SDK OpenAI a Anthropic, všetky knižnice kompatibilné s OpenAI a programovací agenti ako Claude Code, Codex CLI, OpenCode, Aider, Cline a Continue. Zmeň základnú URL a kľúč.",
    },
    uncensored: {
      q: "Môžem cez API používať modely bez cenzúry?",
      a: "Áno. Na stránke kľúčov API raz potvrď vek aspoň 18 rokov a potom ich volaj ako iné modely. Abliterované modely aj UncensoredLM používajú rovnaké koncové body.",
    },
    media: {
      q: "Podporuje API obrázky, hlas, video aj hudbu?",
      a: "Áno, stačí rovnaký kľúč. `/v1/images`, `/v1/audio`, `/v1/videos` a `/v1/music` sa riadia formátom OpenAI tam, kde existuje. V dokumentácii API nájdeš každý koncový bod.",
    },
    limits: {
      q: "Aké sú limity požiadaviek?",
      a: "Pevný limit požiadaviek nemáme. Každá požiadavka sa účtuje z tvojich kreditov. Proti zneužitiu chránia stropy pre špičky a súbežné streamy. Chyby 429 od poskytovateľov posielame ďalej s hlavičkou `Retry-After`. Plánuješ veľmi vysoký objem? Napíš nám cez kontaktný formulár nižšie.",
    },
    selfHost: {
      q: "Je prevádzka na vlastnom serveri bezplatná?",
      a: "Áno. Kód je otvorený: MIT, jadro frameworku pod GPL-3.0. Použi vlastné kľúče poskytovateľov alebo spoj inštaláciu s účtom {{appName}} a plať len za to, čo minieš.",
    },
    eyebrow: "Časté otázky",
  },
  code: {
    copy: "Kopírovať",
    copied: "Skopírované",
    wrap: "Zalomiť riadky",
    anthropic: "Anthropic",
    show: "Ukázať kód: {{name}}",
  },
  finalCta: {
    title: "Začni jedným koncovým bodom.",
    subtitle:
      "Naklonuj repo, pridaj priečinok, spusti `vibe gen`. Alebo preskoč inštaláciu a volaj hostované API jedným kľúčom.",
  },
};
