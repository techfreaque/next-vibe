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
    badge: "Open source od roku {{sinceYear}}",
    title: "Tvoj vlastný AI chat.",
    titleHighlight: "Na AI predplatnom, ktoré už platíš.",
    subtitle:
      "Čety, agenti aj naplánované úlohy bežia na tvojom predplatnom ChatGPT, Claude alebo Google bez poplatkov za tokeny. K modelom bez cenzúry ťa delí jedno prihlásenie.",
    ctaStart: "Stiahnuť",
    ctaGithub: "Zobraziť na GitHube",
    copyLink: "Skopírovať odkaz pre počítač",
    copied: "Skopírované. Otvor ho na počítači.",
    ctaMeta:
      "Zadarmo pre Windows, macOS a Linux. Pripravené za 5 až 15 minút, asi 5 GB.",
    noPlan:
      "Nemáš AI predplatné? Použi účet {{appName}} s modelmi bez cenzúry, od {{subPrice}} mesačne",
    receipt: {
      caption:
        "Ukážka dokladu pre vlastníka: {{cost}} navyše s predplatným ChatGPT, {{value}} pri cenách API.",
      question:
        "Každé ráno o {{time}} {{timezone}} prejdi moju schránku. Povedz mi, na ktoré e-maily treba odpovedať, a priprav mi návrhy odpovedí.",
      answer:
        "Do konceptov v tvojej pošte som uložil {{count}} odpovede. Doručenú poštu skontrolujem znova zajtra o {{time}} {{timezone}}.",
      taskName: "Ranná kontrola pošty",
      taskPrompt:
        "Skontroluj neprečítané správy z posledných 24 hodín. Otvor tie, pri ktorých potrebuješ viac kontextu. Potrebné odpovede ulož ako koncepty v pošte a uveď ich počet.",
      drafts: {
        dentist: {
          subject: "Termín u zubára",
          snippet:
            "Musíme presunúť váš termín. Vyhovoval by vám budúci utorok?",
          reply: "Ďakujem za správu. Ktoré termíny máte v utorok voľné?",
        },
        school: {
          subject: "Sprievod na školský výlet",
          snippet:
            "Môžete pomôcť na školskom výlete? Dajte nám vedieť do piatka.",
          reply: "Ďakujem za oslovenie. V akom čase potrebujete pomoc?",
        },
      },
    },
  },
  proof: {
    same: "Rovnaký kód, na ktorom beží {{appName}}",
    license: "MIT + GPL-3.0 (jadro frameworku)",
  },
  power: {
    eyebrow: "Vyber si AI",
    title: "Použi predplatné, ktoré máš. Doplň, čo mu chýba.",
    intro:
      "Každá možnosť funguje samostatne. Skombinuj ich v jednej inštancii a model vyberaj v každom čete.",
    shot: {
      alt: "Sprievodca nastavením {{appName}}, krok 3: pripojenie poskytovateľa AI",
      caption:
        "Sprievodca nastavením, krok 3 z 3. Na tomto počítači našiel Claude Code, takže API kľúč netreba.",
    },
    plans: {
      title: "ChatGPT, Claude alebo Google",
      body: "Aplikácia spustí na tvojom počítači CLI od poskytovateľa. Prihlásiš sa raz a modely prinesie CLI.",
      cli: "cez {{cli}}",
      rows: {
        chatgpt: { account: "Predplatné ChatGPT", cli: "Codex CLI" },
        claude: { account: "Predplatné Claude", cli: "Claude Code" },
        google: {
          account: "Účet Google",
          cli: "Antigravity",
        },
      },
      cost: "Žiadne poplatky za tokeny pri týchto behoch. Platí kvóta tvojho predplatného.",
      admin:
        "Beží cez oficiálne CLI poskytovateľa, prihlásené ako ty. Používa ho len tvoje admin prihlásenie.",
    },
    account: {
      badge: "Bez cenzúry",
      title: "Účet {{appName}}",
      body: "Jedno prihlásenie v sprievodcovi nastavením. Tvoja inštancia dostane celý katalóg vrátane modelov bez cenzúry. Volania modelov sa odpočítavajú z tvojich kreditov.",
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
    },
  },
  control: {
    eyebrow: "Všetko pod kontrolou",
    title: "Limity nastavíš raz. Cenu vidíš pri každej odpovedi.",
    intro:
      "Keď agenti pracujú v noci, týždenná kvóta sa minie rýchlo. Štyri nastavenia ju udržia pod kontrolou.",
    cards: {
      receipt: {
        title: "Každá odpoveď ukáže, koľko stála",
        body: "Pod každou odpoveďou: ktoré predplatné alebo kľúč platil, skutočná cena a cenníková cena.",
      },
      pace: {
        title: "Nočné úlohy ti nezjedia týždeň",
        body: "Úlohy na pozadí dostanú denný podiel z každého predplatného. Čo dnes nevyčerpajú, ostane na neskôr.",
      },
      reserve: {
        title: "Na tvoje čety vždy zostane miesto",
        body: "Nechaj si časť každého predplatného pre seba. Úlohy na pozadí zastanú skôr, než sa jej dotknú.",
      },
      override: {
        title: "Dnes potrebuješ viac? Zvýš limit.",
        body: "Pozastav predplatné, zvýš jeho denný podiel do polnoci alebo uvoľni zvyšok pred resetom.",
      },
    },
    data: {
      title: "Tvoje údaje sú na tvojej inštancii.",
      body: "Tvoja inštancia drží dáta vo vlastnej databáze, na tvojom disku alebo serveri.",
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
            "Pokyny a prílohy, ktoré posielaš vybranému poskytovateľovi modelu",
          sync: "Údaje, ktoré sa rozhodneš synchronizovať s inou inštanciou {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Čo nainštaluješ",
    title: "Čet, agent a firemná agenda v jednej inštalácii.",
    intro:
      "Jeden kód, jedna databáza, jedno admin prihlásenie. Všetko nižšie je súčasťou sťahovania.",
    link: "Zobraziť firemné moduly",
    modules: {
      title: "V inštalácii nájdeš aj",
    },
    chat: {
      title: "AI čet",
      stat: "modelov s účtom {{appName}}",
      body: "Bežné, otvorené aj necenzurované. Model meníš v každom čete, konverzácia ostáva.",
      rows: {
        memory: {
          label: "Pamäť a súbory",
          text: "Pamätá si informácie z predošlých rozhovorov a môže čítať, vytvárať a upravovať tvoje súbory.",
        },
        browserDesktop: {
          label: "Prehliadač a pracovná plocha",
          text: "Vyhľadáva na webe, ovláda vlastný prehliadač aj tvoju pracovnú plochu vo Windowse alebo v Linuxe s KDE Wayland.",
        },
        media: {
          label: "Médiá",
          text: "Obrázky, video a hudba v tom istom čete",
        },
      },
    },
    agent: {
      title: "Thea, vstavaný agent",
      body: "Opíš vlastnými slovami, čo sa má pravidelne opakovať. Thea pracuje s tvojou poštou, používa SSH a spúšťa agentov, ktorí upravujú kód a spúšťajú testy.",
      jobs: {
        inbox: {
          when: "Denne 07:00",
          task: "Roztriediť poštu, pripraviť odpovede",
        },
        server: {
          when: "V noci 03:30",
          task: "Skontrolovať disk a zálohy cez SSH",
        },
        prices: {
          when: "Po 09:00",
          task: "Porovnať ceny konkurencie v prehliadači",
        },
      },
      note: "Naplánovaná úloha môže bežať tu alebo na inej pripojenej inštancii. Thea oznámi výsledok v chate.",
    },
    cards: {
      books: {
        title: "Účtovníctvo a ERP",
        body: "Účtovná kniha, vystavené a prijaté faktúry, sklad a pokladňa.",
      },
      customers: {
        title: "Zákazníci",
        body: "CRM, newslettery a jedna schránka pre e-mail, SMS a WhatsApp.",
      },
      payments: {
        title: "Platby",
        body: "Platby cez Stripe aj v kryptomenách, vrátane refundácií.",
      },
      build: {
        title: "Tvoje vlastné funkcie",
        body: "Z jedného súboru vznikne stránka, príkaz CLI aj nástroj pre AI.",
      },
    },
  },
  downloadMobile:
    "Inštalátor je aplikácia pre počítač. Otvor túto stránku na počítači a nainštaluj ho tam.",
  start: {
    eyebrow: "Pre vývojárov",
    title: "Tri príkazy a potom prehliadač.",
    intro:
      "Naklonuj, nainštaluj, spusti. Sprievodca nastavením sa sám otvorí na {{url}}. Žiadne konfiguračné súbory na úpravu.",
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
  },
  server: {
    title: "Na serveri",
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
      tokens: {
        q: "Platím pri predplatnom ChatGPT alebo Claude za tokeny ešte raz?",
        a: "Nie. Beh cez predplatné čerpá jeho kvótu a skutočné náklady sú 0 USD. Účet pod odpoveďou ukáže podiel týždennej kvóty, ak ho CLI hlási.",
      },
      terms: {
        q: "Smiem takto používať svoje predplatné ChatGPT alebo Claude?",
        a: "Aplikácia spúšťa oficiálne CLI poskytovateľa (Codex, Claude Code alebo Antigravity) prihlásené tvojím účtom, presne ako keby si ho spustil v termináli. Podmienky poskytovateľa platia ako vždy. Preto tieto predplatné môže používať len prihlásenie správcu.",
      },
      gpu: {
        q: "Potrebujem GPU?",
        a: "Nie. Modely bežia na serveroch poskytovateľa: OpenAI, Anthropic, Google alebo z katalógu {{appName}}. Stačí bežný notebook.",
      },
      updates: {
        q: "Ako dostanem aktualizácie?",
        a: "Na počítači má spúšťač tlačidlo Aktualizovať, ktoré stiahne najnovší kód z GitHubu. Na serveri spusti `git pull` a potom `vibe rebuild` pre aktualizáciu bez výpadku.",
      },
      team: {
        q: "Môžu moje predplatné používať aj ďalší používatelia mojej inštancie?",
        a: "V čete nie. Modely z predplatného vyžadujú prihlásenie správcu. Ostatní používatelia četujú s modelmi {{appName}} alebo cez tvoje kľúče API a platia kreditmi v tvojej inštancii.",
      },
      uncensored: {
        q: "Ako získam modely bez cenzúry?",
        a: "V sprievodcovi nastavením pripoj účet {{appName}}. Akékoľvek predplatné {{appName}} alebo balík kreditov odomkne v tvojej inštancii celý katalóg, spolu {{modelCount}} modelov.",
      },
      requirements: {
        q: "Čo potrebuje môj počítač?",
        a: "Windows 10 alebo 11, macOS alebo Linux a asi 5 GB miesta na disku. Inštalátor sám stiahne git, Bun a aplikáciu. Postgres je zabudovaný.",
      },
    },
  },
  final: {
    title: "Vlastný AI čet za 15 minút.",
    subtitle:
      "Nainštaluj ho na počítač, v sprievodcovi pripoj svoju AI a polož prvú otázku.",
  },
  help: {
    title: "Zasekol si sa alebo aplikáciu nasadzuješ pre tím?",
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
