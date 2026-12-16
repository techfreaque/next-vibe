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
    title: "Za AI už platíš.",
    titleHighlight: "Používaj ju vo vlastnom čete.",
    subtitle:
      "{{appName}} je zadarmo, s otvoreným kódom a beží na tvojom notebooku alebo serveri. Čety, agenti aj plánované úlohy idú cez tvoje predplatné ChatGPT, Claude alebo Google za 0 USD za token. Modely bez cenzúry ti dá účet {{appName}}.",
    ctaStart: "Stiahnuť inštalátor",
    ctaGithub: "Zobraziť na GitHube",
    ctaMeta: "Windows, macOS a Linux. Verzia {{version}}.",
    facts: {
      free: "Inštalácia zadarmo",
      uncensored: "Bez cenzúry od {{subPrice}} mesačne",
      license: "MIT + GPL-3.0 (jadro frameworku)",
      data: "Čety ostávajú v tvojej databáze",
    },
    receipt: {
      caption:
        "Sivý riadok je tvoj účet: 0 USD skutočných nákladov pri predplatnom ChatGPT. Vidí ho len vlastník.",
      question:
        "Môj kontajner s Postgresom sa každú noc o 3:00 reštartuje a v logu je out of memory. Server má 4 GB. Kde mám začať?",
      answer:
        "Čas 3:00 ukazuje na plánovanú úlohu, nie na bežnú prevádzku. Skontroluj to v tomto poradí:\n\n1. **Čo beží o 3:00.** `crontab -l` a `systemctl list-timers`. Najčastejšie za tým sú zálohy a úlohy `VACUUM`.\n2. **Nastavenia pamäte Postgresu.** Pri 4 GB drž `shared_buffers` okolo 1 GB a `maintenance_work_mem` najviac na 256 MB.\n3. **Limit kontajnera.** Bez `mem_limit` si obeť vyberie jadro samo. Nastav ho, aby spadla úloha, a nie databáza.\n\nPošli mi crontab a tú úlohu nájdem.",
    },
  },
  proof: {
    since: "Open source od roku {{sinceYear}} (next-vibe)",
    same: "Rovnaký kód, na ktorom beží {{appName}}",
    license: "MIT + GPL-3.0 (jadro frameworku)",
  },
  power: {
    ctaNote: "Najprv inštalácia, potom výber AI v sprievodcovi",
    eyebrow: "Vyber si AI",
    title: "Použi predplatné, ktoré máš. Doplň, čo mu chýba.",
    intro:
      "Každá možnosť funguje samostatne. Skombinuj ich v jednej inštancii a model vyberaj v každom čete.",
    plans: {
      label: "Tvoje predplatné AI",
      title: "ChatGPT, Claude alebo Google",
      body: "Aplikácia spustí na tvojom počítači CLI od poskytovateľa. Prihlásiš sa raz a modely prinesie CLI.",
      cli: "cez {{cli}}",
      modelCount: "Počet modelov: {{count}}",
      signIn: "Prihlás sa na hostiteľskom počítači",
      rows: {
        chatgpt: { account: "Predplatné ChatGPT", cli: "Codex CLI" },
        claude: { account: "Predplatné Claude", cli: "Claude Code" },
        google: {
          account: "Účet Google",
          cli: "Antigravity",
          note: "Antigravity spúšťa aj modely Claude v rámci tvojej kvóty Google.",
        },
      },
      cost: "0 USD za token pri týchto behoch. Platí kvóta tvojho predplatného.",
      admin: "Vyžaduje prihlásenie správcu. Platia podmienky poskytovateľa.",
    },
    account: {
      badge: "Bez cenzúry",
      title: "Účet {{appName}}",
      body: "Jedno prihlásenie v sprievodcovi nastavením. Tvoja inštancia dostane celý katalóg vrátane modelov bez cenzúry. Volania modelov sa odpočítavajú z tvojich kreditov.",
      points: {
        models: "Počet modelov: {{modelCount}}. Bežné, otvorené aj bez cenzúry",
        local:
          "Konverzácie ostávajú v tvojej databáze. Ich synchronizácia je predvolene vypnutá.",
        sync: "Spomienky, dokumenty, zručnosti a obľúbené položky sa synchronizujú. Každá skupina má vlastný prepínač.",
        paid: "Odomkne ho akékoľvek predplatné alebo balík kreditov. Najviac {{maxConnections}} inštancií na účet.",
      },
      cta: "Modely bez cenzúry od {{subPrice}}",
    },
    keys: {
      title: "Vlastné kľúče API",
      body: "Účet u nás nepotrebuješ. Vlož kľúč v sprievodcovi a plať priamo poskytovateľovi.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Získať kľúč OpenRouter",
    },
  },
  control: {
    ctaNote: "Inštalácia zadarmo. Platobná karta nie je potrebná.",
    eyebrow: "Všetko pod kontrolou",
    title: "Limity nastavíš raz. Cenu vidíš pri každej odpovedi.",
    intro:
      "Keď agenti pracujú v noci, týždenná kvóta sa minie rýchlo. Takto ju udržíš pod kontrolou.",
    cards: {
      receipt: {
        title: "Každá odpoveď ukáže svoju cenu",
        body: "Zdroj, skutočné náklady, cenníková hodnota a podiel týždennej kvóty, ktorý beh minul, ak ho CLI hlási.",
      },
      pace: {
        title: "Nočné úlohy nezjedia zajtrajšiu kvótu",
        body: "Pri každom predplatnom nastav tempo čerpania. Čo neminieš, ostáva k dispozícii v tom istom období.",
      },
      reserve: {
        title: "Na tvoje vlastné čety je vždy miesto",
        body: "Úlohy na pozadí sa zastavia pri tvojej rezerve. Tvoje vlastné čety ju môžu ďalej využívať.",
      },
      override: {
        title: "Dnes potrebuješ viac? Zruš limit.",
        body: "Pozastav zdroj, zruš tempo do polnoci alebo vyčerpaj zvyšok pred obnovením kvóty.",
      },
    },
    data: {
      title: "Čo opúšťa tvoj počítač",
      local: {
        label: "Ostáva u teba",
        points: {
          chats: "Čety, spomienky a nahraté súbory",
          books: "Účtovníctvo, zákazníci a faktúry",
          logs: "Logy, úlohy a nastavenia",
        },
      },
      remote: {
        label: "Odchádza von",
        points: {
          calls:
            "Prompt každého volania modelu, k poskytovateľovi, ktorého si vyberieš",
          sync: "Synchronizované položky, ak pripojíš účet {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Čo nainštaluješ",
    title: "Čet, agent a ERP v jednej inštalácii.",
    intro:
      "Jeden zdrojový kód, jedna databáza, jedna správa. Všetky moduly nižšie sú súčasťou sťahovania.",
    link: "Zobraziť všetky firemné moduly",
    framework: "Pozrieť sa, ako funguje next-vibe",
    cards: {
      ai: {
        title: "Čet s AI",
        body: "Počet modelov: {{modelCount}}. Pamäť, vyhľadávanie na webe, režim inkognito aj tvorba obrázkov, videa, hudby a reči.",
      },
      agents: {
        title: "Thea, zabudovaný agent",
        body: "Plní úlohy podľa harmonogramu. Ako nástroje používa SSH, prehliadač a tvoj e-mail.",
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
  downloadMobile:
    "Inštalátor je aplikácia pre počítač. Otvor túto stránku na počítači a nainštaluj ho tam.",
  start: {
    eyebrow: "Pre vývojárov",
    title: "Tri príkazy a potom prehliadač.",
    intro:
      "Naklonuj, nainštaluj, spusti. Sprievodca nastavením sa otvorí sám. Žiadne konfiguračné súbory na úpravu. Na serveri nahradíš posledný príkaz produkčným zostavením.",
    local: "Na notebooku",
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
          title: "Pripoj AI",
          body: "Používaš predplatné cez CLI? Prihlás sa na hostiteľskom počítači a tento krok preskoč. Pre modely bez cenzúry sa tu prihlás do svojho účtu {{appName}}.",
        },
        extras: {
          title: "Ďalšie možnosti podľa potreby",
          body: "E-mail, platby Stripe a úložisko S3 sú voliteľné. Môžeš ich preskočiť a nastaviť neskôr.",
        },
      },
      done: "Dokonči nastavenie a začni četovať.",
    },
  },
  server: {
    title: "Nasaď to na server",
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
  faq: {
    eyebrow: "Otázky",
    title: "Skôr než nainštaluješ",
    items: {
      free: {
        q: "Je to naozaj zadarmo?",
        a: "Áno. Kód je verejne na GitHube: MIT, jadro frameworku pod GPL-3.0. Platíš len za AI, ktorú používaš: vlastné predplatné, vlastné kľúče API alebo kredity {{appName}}.",
      },
      tokens: {
        q: "Platím pri predplatnom ChatGPT alebo Claude za tokeny ešte raz?",
        a: "Nie. Beh cez predplatné čerpá jeho kvótu a skutočné náklady sú 0 USD. Účet pod odpoveďou ukáže podiel týždennej kvóty, ak ho CLI hlási.",
      },
      team: {
        q: "Môžu moje predplatné používať aj ďalší používatelia mojej inštancie?",
        a: "V čete nie. Modely z predplatného vyžadujú prihlásenie správcu. Ostatní používatelia četujú s modelmi {{appName}} alebo cez tvoje kľúče API a platia kreditmi v tvojej inštancii.",
      },
      uncensored: {
        q: "Ako získam modely bez cenzúry?",
        a: "V sprievodcovi nastavením pripoj účet {{appName}}. Akékoľvek predplatné alebo balík kreditov odomkne v tvojej inštancii celý katalóg, spolu {{modelCount}} modelov.",
      },
      requirements: {
        q: "Čo potrebuje môj počítač?",
        a: "Windows 10 alebo 11, macOS alebo Linux a asi 5 GB miesta na disku. Inštalátor sám stiahne git, Bun a aplikáciu. Postgres je zabudovaný.",
      },
    },
  },
  final: {
    title: "Od vlastného AI četu ťa delí jedno stiahnutie.",
    subtitle:
      "Stiahni, prihlás sa v CLI, polož prvú otázku. Tvoje čety ostávajú v tvojej vlastnej databáze.",
  },
  help: {
    title: "Zasekol si sa alebo aplikáciu nasadzuješ pre tím?",
    description:
      "Pomôžeme s nastavením, inštaláciou pre tím aj vlastnými prepojeniami. Každú správu číta človek.",
    cta: "Napíš nám",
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
        a: "Áno. Nainštaluj Codex CLI na počítač s aplikáciou. Spusť `codex login`, prihlás sa do ChatGPT a ako správca si v súkromnom čete vyber {{models}}.",
      },
      claude: {
        q: "Ako využijem predplatné Claude?",
        a: "Nainštaluj Claude Code na hostiteľskom počítači a prihlás sa. Sprievodca overí, či je Claude Code nainštalovaný. Po nastavení vyber zo zoznamu modelov {{models}}.",
      },
      google: {
        q: "Ako použijem svoj účet Google s Antigravity?",
        a: "Nainštaluj CLI Antigravity na hostiteľskom počítači a zadaj `agy acp --login`. Prihlás sa cez Google a v zozname modelov vyber {{models}}.",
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
};
