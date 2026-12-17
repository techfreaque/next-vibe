import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Vlastný AI čet s ChatGPT, Claude a Gemini",
    description:
      "Použi ChatGPT, Claude alebo Gemini vo vlastnom AI čete, cez podagentov aj v plánovaných úlohách. S účtom {{appName}} máš modely bez cenzúry.",
    category: "Vlastný server",
    imageAlt: "Služba {{appName}} na vlastnom zariadení",
    keywords:
      "vlastný server, vlastný AI čet, next-vibe, {{appName}}, otvorený zdrojový kód, súkromná AI, lokálna AI, AI bez cenzúry, účtovníctvo na vlastnom serveri, otvorené ERP, vlastné CRM",
  },
  hero: {
    badge: "Zadarmo a s otvoreným kódom",
    title: "Tvoje predplatné.",
    titleHighlight: "Tvoj vlastný čet.",
    subtitle:
      "Spusť si vlastný AI čet a prepoj ho s účtom {{appName}}, aby si mal prístup k modelom bez cenzúry. Cez Codex (ChatGPT), Claude Code (Claude) alebo Gemini (Google) na svojom súčasnom účte spustíš čet, podagentov aj plánované úlohy bez príplatku za tokeny pri použití predplatného.",
    ctaStart: "Stiahnuť inštalátor",
    ctaGithub: "Zobraziť na GitHube",
  },
  subscriptions: {
    heroCta: "Pozri si možnosti účtov",
    title: "Vyber účet, ktorý už máš",
    intro:
      "Aplikácia spúšťa nástroj CLI na tvojom počítači. Model aj limit používania určuje poskytovateľ, ku ktorému sa prihlásiš.",
    table: {
      account: "Účet",
      models: "Model a CLI",
      work: "Na čo slúži",
      activities: "Čet, podagenti, programovanie a plánované úlohy",
      rows: {
        chatgpt: {
          account: "Predplatné ChatGPT",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Predplatné Claude",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Účet Google",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Pripoj účet cez terminál",
      steps: {
        login: {
          title: "Prihlás sa na hostiteľskom počítači",
          body: "Nainštaluj CLI a prihlás sa pod systémovým účtom, ktorý spúšťa aplikáciu. Pre ChatGPT použi `codex login`, pre Claude prihlásenie v Claude Code a pre Google `agy acp --login`.",
        },
        wizard: {
          title: "Dokonči nastavenie",
          body: "Sprievodca overí, či je Claude Code nainštalovaný. Prihlásenie v CLI nekontroluje. Ak chceš používať len tieto modely, preskoč krok s účtom a API kľúčmi.",
        },
        pick: {
          title: "Vyber model v čete",
          body: "Ako správca otvor súkromný čet a vyber model Codex, Claude Code alebo Gemini v Antigravity.",
        },
      },
      cta: "Stiahni a nastav aplikáciu",
    },
    usage: {
      title: "Spotreba pod každou odpoveďou",
      body: "Pod odpoveďou vidí vlastník zdroj, cenu spustenia (pri predplatnom 0 USD) aj zmenu týždennej kvóty, ak sa ju podarilo zmerať.",
      alt: "Prehľad použitia predplatného Codex pod odpoveďou. Cena spustenia je 0 dolárov.",
      caption:
        "Snímka z Atlasu pri prehratí zaznamenanej odpovede Codex v čete.",
      pacing:
        "Nastav tempo čerpania a rezervu pre seba pri každom predplatnom. Čo neminieš, zostane k dispozícii do obnovenia kvóty.",
    },
    limits:
      "Tieto modely vyžadujú účet správcu. Platia podmienky a kvóty poskytovateľa. Claude Code, Codex a Gemini v Antigravity sme otestovali naživo. OpenCode a Claude v Antigravity sme preverili prehratím záznamov.",
  },
  subscriptionGuide: {
    meta: {
      title: "Použi ChatGPT, Claude alebo Gemini vo vlastnom čete",
      description:
        "Pripoj predplatné ChatGPT či Claude alebo účet Google k vlastnému AI četu. Zisti, ako sa prihlásiť cez CLI, aké sú kvóty a kto má prístup.",
    },
    title: "Tvoje AI predplatné vo vlastnom čete",
    intro:
      "Máš už účet ChatGPT, Claude alebo Google? Prihlás sa cez príslušné CLI a vyber jeho model vo vlastnej inštancii.",
    link: "Prečítaj si návod na nastavenie",
    cta: "Porovnaj účty a nastav čet",
    faqTitle: "Ako použiť vlastné predplatné",
    framework: "Pozri si, ako funguje slučka agentov",
    faq: {
      chatgpt: {
        q: "Môžem použiť predplatné ChatGPT vo vlastnom čete?",
        a: "Áno. Nainštaluj Codex CLI na počítač s aplikáciou. Spusť `codex login`, prihlás sa do ChatGPT a ako správca si v súkromnom čete vyber model Codex.",
      },
      claude: {
        q: "Ako využijem predplatné Claude?",
        a: "Nainštaluj Claude Code na hostiteľskom počítači a prihlás sa. Sprievodca overí, či je Claude Code nainštalovaný. Po nastavení vyber model Claude Code zo zoznamu modelov.",
      },
      gemini: {
        q: "Ako použijem Gemini s účtom Google?",
        a: "Nainštaluj CLI Antigravity na hostiteľskom počítači a zadaj `agy acp --login`. Prihlás sa cez Google a v zozname modelov vyber Gemini v Antigravity.",
      },
      charges: {
        q: "Zaplatím za tokeny znova?",
        a: "Beh čerpá kvótu od poskytovateľa. Miestny kredit vlastníka sa neznižuje a pod odpoveďou je cena 0 USD. Ak je možné zmenu zmerať, vidíš aj zmenu týždennej kvóty.",
      },
      access: {
        q: "Môžu tieto modely použiť ďalší používatelia?",
        a: "Pri výbere aj spustení v čete vyžadujú tieto modely účet správcu. Pravidlá používania ukladajú povolenia pre jednotlivých používateľov. Účet správcu je potrebný aj s povolením.",
      },
      models: {
        q: "Môžem v tom istom čete používať modely bez cenzúry?",
        a: "Áno. Pripoj účet {{appName}} a vyber si z katalógu model bez cenzúry. Pri Codexe, Claude a Gemini naďalej platí správanie modelu a podmienky jeho poskytovateľa.",
      },
    },
  },
  diagram: {
    link: "Jedno prihlásenie",
    instance: {
      label: "Beží na tvojom zariadení",
      title: "Tvoja inštancia",
      points: {
        chats: "Čety, účtovníctvo a zákazníci vo vlastnej databáze Postgres",
        files: "Nahraté súbory a vygenerované médiá na tvojom disku",
        tools: "Thea, úlohy cron a všetky nástroje AI",
        admin: "Tvoja správa. Tvoje pravidlá.",
      },
    },
    account: {
      label: "Beží na {{appName}}",
      title: "Tvoj účet",
      points: {
        models:
          "Počet modelov: {{modelCount}}. Spotreba sa odpočítava z tvojich kreditov.",
        keys: "Bez kľúčov poskytovateľov",
      },
    },
  },
  suite: {
    eyebrow: "Čo nainštaluješ",
    title: "Viac než čet.",
    intro:
      "Jeden zdrojový kód, databáza aj rozhranie správy. Všetky moduly dostaneš v jednej inštalácii.",
    link: "Zobraziť všetky firemné moduly",
    cards: {
      ai: {
        title: "Čet s AI",
        body: "Počet modelov: {{modelCount}}. Pamäť, vyhľadávanie na webe, režim inkognito aj tvorba obrázkov, videa, hudby a reči.",
      },
      agents: {
        title: "Agent, ktorý plní úlohy",
        body: "Zabudovaný agent Thea plní úlohy podľa harmonogramu. Ako nástroje používa SSH, prehliadač a tvoj e-mail.",
      },
      books: {
        title: "Účtovníctvo a ERP",
        body: "Podvojné účtovníctvo, vystavené a prijaté faktúry, nákup, sklad a pokladničný predaj.",
      },
      customers: {
        title: "Zákazníci",
        body: "CRM s importom CSV, odber noviniek s dvojitým potvrdením a jedna schránka pre e-mail, SMS, Telegram a WhatsApp.",
      },
      payments: {
        title: "Platby",
        body: "Predplatné s platbami cez Stripe alebo v kryptomene, webhookmi a vrátením platieb.",
      },
      build: {
        title: "Tvoje vlastné funkcie",
        body: "Z jedného definičného súboru vznikne webová stránka, príkaz CLI, nástroj MCP aj nástroj pre AI.",
      },
    },
  },
  start: {
    eyebrow: "Pre vývojárov",
    title: "Radšej terminál?",
    intro:
      "Naklonuj, nainštaluj, spusti. Tri príkazy a potom prevezme prácu prehliadač. Žiadne konfiguračné súbory na úpravu.",
    terminal: {
      eyebrow: "V termináli",
      title: "Spusti vlastnú inštanciu",
      copyAll: "Kopírovať všetko",
      copy: "Kopírovať",
      copied: "Skopírované",
      rows: {
        clone: "Získaj zdrojový kód",
        install:
          "Otvor priečinok next-vibe v termináli a nainštaluj závislosti",
        dev: "Spusti aplikáciu. Databáza aj počiatočné údaje sa pripravia automaticky.",
      },
      facts: {
        docker: "Bez Dockeru",
        postgres: "Bez inštalácie Postgresu",
        config: "Bez úprav súboru .env",
      },
    },
    prereqs: {
      summary: "Na novom zariadení najprv nainštaluj git a Bun",
      body: "Stačí raz na každom zariadení. Potrebuješ git a Bun 1.4. Vyber svoj systém.",
      newTerminal:
        "Potom otvor nový terminál, aby boli git a bun dostupné v PATH.",
    },
    browser: {
      eyebrow: "V prehliadači",
      title: "Zvyšok nastaví sprievodca",
      recommended: "Odporúčané",
      steps: {
        open: {
          title: "Otvor {{url}}",
          body: "Po prvom spustení inštancie sa automaticky otvorí sprievodca. Klikni na Spustiť nastavenie.",
        },
        admin: {
          title: "Vytvor prihlásenie správcu",
          body: "Zadaj e-mailovú adresu a heslo. Nahradia zabudované predvolené údaje. Bezpečnostné kľúče sú už pripravené.",
        },
        ai: {
          title: "Použi svoj účet AI",
          body: "Pri predplatnom cez CLI sa prihlás na hostiteľskom počítači a tento krok preskoč. Ak chceš katalóg {{appName}}, prihlás sa tu do svojho účtu.",
        },
        extras: {
          title: "Ďalšie možnosti podľa potreby",
          body: "E-mail, platby Stripe a úložisko S3 sú voliteľné. Môžeš ich preskočiť a nastaviť neskôr.",
        },
      },
      done: "Dokonči nastavenie a začni četovať.",
    },
  },
  ai: {
    eyebrow: "Pripojenie AI",
    title: "Pripoj ďalších poskytovateľov AI",
    intro:
      "Pripoj účet {{appName}} a získaj prístup ku katalógu vrátane modelov bez cenzúry alebo použi vlastný kľúč API.",
    account: {
      badge: "Odporúčané",
      title: "Tvoj účet {{appName}}",
      body: "Prihlás sa raz v sprievodcovi nastavením. Každý čet beží v tvojej inštancii. Volania modelov sa spracúvajú na {{appName}} a odpočítavajú z tvojich kreditov.",
      points: {
        models: {
          title: "Počet modelov: {{modelCount}}",
          body: "Bežné, otvorené aj necenzurované. Rovnaká ponuka ako na {{appName}}.",
        },
        local: {
          title: "História zostáva u teba",
          body: "Konverzácie sú uložené v tvojej databáze. Cez {{appName}} prechádzajú len volania modelov. Synchronizácia konverzácií je vypnutá, kým ju nezapneš.",
        },
        sync: {
          title: "Nastavenia máš aj inde",
          body: "Spomienky, dokumenty, zručnosti a obľúbené položky sa predvolene synchronizujú. Každú skupinu môžeš zapnúť alebo vypnúť zvlášť.",
        },
        paid: {
          title: "Stačí akýkoľvek nákup",
          body: "Predplatné alebo ľubovoľný balík kreditov. Jeden účet môžeš pripojiť najviac k trom inštanciám.",
        },
      },
      cta: "Vytvoriť účet {{appName}}",
      pricing: "Pozrieť si predplatné",
    },
    keys: {
      title: "Vlastné kľúče poskytovateľov",
      body: "Účet {{appName}} nepotrebuješ. V rovnakom kroku vlož vlastný kľúč a plať priamo poskytovateľovi.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Získať kľúč OpenRouter",
    },
  },
  own: {
    eyebrow: "Tvoj server, tvoje pravidlá",
    title: "Ovládaj prevádzku aj filtre.",
    subtitle:
      "Tvoja databáza Postgres, tvoje súbory a tvoje denníky. Vyber si modely a rozsah filtrov.",
    cards: {
      api: {
        title: "Vlastné API",
        body: "Každý modul máš vo svojej inštancii ako príkaz CLI a nástroj MCP. Použi ho v skripte alebo ho sprístupni agentovi.",
      },
      filter: {
        title: "Tvoja úroveň filtrov",
        body: "Bežné, otvorené aj necenzurované modely. Pre každú zručnosť aj konverzáciu si vyberáš sám.",
      },
      code: {
        title: "Otvorený kód bez viazanosti na dodávateľa",
        body: "Ten istý zdrojový kód ako v {{appName}} je verejný na GitHube. Môžeš ho čítať, meniť a vytvoriť si vlastnú vetvu repozitára.",
      },
    },
  },
  server: {
    eyebrow: "Produkčná prevádzka",
    title: "Nasaď aplikáciu na server.",
    intro:
      "Repozitár naklonuj a závislosti nainštaluj rovnako. Potom namiesto vývojového servera vytvor produkčné zostavenie.",
    terminalTitle: "Na serveri",
    rows: {
      start: "Prvé spustenie: produkčné zostavenie",
      update: "Po stiahnutí zmien: aktualizácia bez výpadku",
    },
    points: {
      proxy: "Pre HTTPS nasmeruj Caddy alebo nginx na port 3000.",
      env: "Pri prvej návšteve sa otvorí rovnaký sprievodca. Ak uprednostňuješ premenné prostredia, nastav ich v nasadení a reštartuj aplikáciu.",
      connect: "Účet {{appName}} pripoj zo servera rovnako ako z počítača.",
      db: "Predvolene sa používa vstavaný Postgres (PGlite). V produkcii nasmeruj DATABASE_URL na vlastnú databázu Postgres.",
    },
  },
  developers: {
    title: "Chceš na tom ďalej stavať?",
    body: "Každý modul je napísaný v TypeScripte. Vytvor si vlastnú vetvu repozitára, rozšír modul alebo napíš vlastný.",
    cta: "Pozrieť sa, ako funguje next-vibe",
  },
  help: {
    title: "Zasekol si sa alebo aplikáciu nasadzuješ pre tím?",
    description:
      "Pomôžeme s nastavením, inštaláciou pre tím aj vlastnými prepojeniami. Každú správu číta človek.",
  },
};
