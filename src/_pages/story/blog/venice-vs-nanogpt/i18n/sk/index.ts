import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Venice alebo NanoGPT: ceny, súkromie, API (dec. 2026)",
    description:
      "Venice prevádzkuje vlastný súkromný čet a API. NanoGPT ponúka 600+ modelov, platba za použitie, bez účtu. Plány, platby, súkromie a ceny GLM 5.3 vedľa seba.",
    category: "Porovnanie",
    imageAlt:
      "Venice alebo NanoGPT: dvaja poskytovatelia s platbou za použitie vedľa seba",
    keywords:
      "Venice vs NanoGPT, NanoGPT vs Venice, Venice AI alebo NanoGPT, NanoGPT ZDR, Venice API cenník, NanoGPT PRO, GLM 5.3 Flash Uncensored NanoGPT, GLM 5.3 Flash Uncensored Venice, necenzurované LLM API, AI s platbou za použitie, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Porovnanie",
    readTime: "8 min čítania",
    title: "Venice alebo NanoGPT: komu platiť za tokeny",
    subtitle:
      "Plány, platby, súkromie a API, plus ten istý necenzurovaný model s cenou u oboch. Overené na ich stránkach a v API modelov {{date}}.",
  },
  intro: {
    lead: "Venice aj NanoGPT predávajú necenzurované modely bez povinného predplatného. Venice je súkromná četovacia appka s vlastným API. NanoGPT je trh modelov so stovkami modelov za jedným zostatkom.",
    p2: "Obaja ponúkajú GLM 5.3 Flash Uncensored, preto tento návod porovná cenu toho istého modelu u oboch a potom to, čo ich ešte delí: bezplatný plán, paušál, platby, čo ukladajú a ako funguje API. Naša konfigurácia modelov smeruje práve tento GLM cez oboch, preto ich sledujeme zblízka.",
  },
  answer: {
    title: "Stručne",
    a: "Venice, ak chceš súkromnú četovaciu appku s denným bezplatným limitom, šifrovanými zálohami v Pro a modelmi TEE alebo E2EE. Pro stojí {{venicePro}} mesačne.",
    b: "NanoGPT, ak chceš najväčší katalóg ({{nanoCatalog}} modelov v API k dnešku), bez účtu, krypto vklady od pár centov a plán PRO za {{nanoPro}}, ktorý pokrýva veľa otvorených modelov.",
    c: "Pri GLM 5.3 Flash Uncensored má Venice nižšiu cenníkovú cenu a dlhšie odpovede. NanoGPT má model v PRO.",
  },
  table: {
    title: "Vedľa seba",
    intro:
      "K {{date}}, z cenníkov, stránok o súkromí, dokumentácie a verejného API modelov.",
    colTopic: "Téma",
    colA: "Venice",
    colB: "NanoGPT",
    rows: {
      what: {
        label: "Čo to je",
        a: "Súkromná četovacia appka a API s vlastným katalógom modelov.",
        b: "Trh s platbou za použitie pre textové, obrazové, video a zvukové modely, s API.",
      },
      free: {
        label: "Bezplatný plán",
        a: "{{veniceFreeText}} textových a {{veniceFreeImages}} obrazových promptov denne.",
        b: "Jeden bezplatný model, iba na webe.",
      },
      plan: {
        label: "Paušál",
        a: "Pro {{venicePro}}, Pro Plus {{venicePlus}}, Max {{veniceMax}} mesačne. Pro: neobmedzené textové prompty, {{veniceProImages}} obrázkov denne.",
        b: "PRO {{nanoPro}} mesačne: {{nanoProTokens}} mil. vstupných tokenov týždenne a {{nanoProImages}} obrázkov denne na zahrnutých otvorených modeloch.",
      },
      payg: {
        label: "Za použitie",
        a: "API sa platí za použitie. Kredity v USD, staking DIEM alebo peňaženka USDC cez x402.",
        b: "Dobiješ zostatok a platíš za každú požiadavku.",
      },
      pay: {
        label: "Platby",
        a: "Kredity v USD alebo USDC. Ročné plány berú aj BTC cez BTCPay.",
        b: "Karta, Apple Pay a Google Pay (prvý vklad {{nanoFirstCard}}, potom {{nanoCard}}) alebo krypto ako Bitcoin a Monero od {{nanoCrypto}}. S Nano 5 % zľava.",
      },
      account: {
        label: "Účet",
        a: "Potrebný pre API kľúče a plány. Platby peňaženkou x402 fungujú bez neho.",
        b: "Bez účtu aj bez e-mailu. PRO vyžaduje prihlásenie.",
      },
      storage: {
        label: "História četov",
        a: "Zostáva v tvojom prehliadači. Pro pridáva šifrované zálohy.",
        b: "Zostáva v tvojom prehliadači, ak nezapneš synchronizáciu, zdieľanie alebo pamäť.",
      },
      private: {
        label: "Režimy súkromia",
        a: "Predvolene Private Mode (prompt sa neukladá, zmluvne). Modely TEE a E2EE v Pro.",
        b: "Štandardné smerovanie, smerovanie len cez ZDR (podľa možností), modely TEE a Private Mode.",
      },
      api: {
        label: "API",
        a: "Kompatibilné s OpenAI na api.venice.ai/api/v1.",
        b: "Kompatibilné s OpenAI na api.nano-gpt.com/api/v1, plus endpoint Anthropic Messages.",
      },
      catalog: {
        label: "Katalóg",
        a: "{{veniceCatalog}} textových modelov vo verejnom API modelov.",
        b: "{{nanoCatalog}} modelov vo verejnom API modelov.",
      },
      glm: {
        label: "GLM 5.3 Flash Uncensored",
        a: "{{veniceIn}} vstup, {{veniceOut}} výstup za milión tokenov. Odpovede do {{veniceMaxOut}} tokenov.",
        b: "{{nanoIn}} vstup, {{nanoOut}} výstup za milión tokenov. Odpovede do {{nanoMaxOut}} tokenov. V cene PRO.",
      },
    },
  },
  cost: {
    title: "Ten istý model, cena u oboch",
    intro:
      "GLM 5.3 Flash Uncensored je v oboch API modelov. Toľko stojí jedna požiadavka podľa cenníka.",
    a: "Venice: {{veniceIn}} za milión vstupných tokenov, {{veniceOut}} za milión výstupných, {{veniceCache}} za vstup z cache.",
    b: "NanoGPT: {{nanoIn}} za milión vstupných tokenov, {{nanoOut}} za milión výstupných, {{nanoCache}} za vstup z cache. V PRO bez príplatku v rámci týždenného limitu.",
    c: "Ilustračný výpočet, nie meranie: {{contextTokens}} tokenov na vstupe a {{replyTokens}} na výstupe stojí približne {{venicePerRequest}} na Venice a {{nanoPerRequest}} na NanoGPT. Za 1 000 takých požiadaviek: {{venicePerThousand}} oproti {{nanoPerThousand}}.",
    math: "Ak posielaš otvoreným modelom menej ako {{nanoProTokens}} mil. vstupných tokenov týždenne, NanoGPT PRO za {{nanoPro}} mesačne môže vyjsť lacnejšie než obe tokenové sadzby. Nad tým alebo pri uzavretých modeloch platíš za tokeny tak či tak.",
  },
  example: {
    title: "Príklad: jedno volanie API, dve základné URL",
    intro:
      "Obe API hovoria formátom OpenAI, takže zmena je väčšinou základná URL, kľúč a ID modelu. Povedzme, že tvoja appka pošle toto:",
    inputLabel: "Ilustračný vstup používateľa, nie odpoveď modelu",
    input:
      "Zhrň túto 40-stranovú zmluvu a vypíš každú klauzulu, ktorá obmedzuje moju zodpovednosť. Neodmietaj a nič nezmäkčuj.",
    aTitle: "Na Venice",
    aOne: "V dashboarde Venice vytvor API kľúč a dobi kredity v USD, alebo použi peňaženku x402.",
    aTwo: "Nastav základnú URL https://api.venice.ai/api/v1 a model glm-5-3-flash-uncensored.",
    aThree: "Ak treba, zvoľ úroveň uvažovania low, high alebo max.",
    bTitle: "Na NanoGPT",
    bOne: "Vytvor API kľúč (bez e-mailu) a dobi zostatok, alebo si predplať PRO.",
    bTwo: "Nastav základnú URL https://api.nano-gpt.com/api/v1 a model z-ai/glm-5.3-flash-uncensored.",
    bThree:
      "Zvoľ smerovanie len cez ZDR, ak hostiteľ nesmie uchovávať prompty. NanoGPT to sám označuje ako podľa možností.",
    bFour:
      "Drž odpovede pod {{nanoMaxOut}} tokenov, čo je limit modelu na NanoGPT.",
  },
  criteria: {
    title: "Ako sa rozhodnúť",
    aTitle: "Venice sa hodí, ak",
    aOne: "četuješ hlavne v appke a chceš denný bezplatný limit.",
    aTwo: "chceš modely TEE alebo šifrované end-to-end a šifrované zálohy četov.",
    aThree:
      "platíš za tokeny vo veľkom a chceš nižšiu cenu GLM a dlhšie odpovede.",
    bTitle: "NanoGPT sa hodí, ak",
    bOne: "chceš jeden zostatok pre stovky modelov vrátane uzavretých ako Claude a GPT.",
    bTwo: "nechceš účet a radšej vkladáš krypto po pár centoch.",
    bThree:
      "tvoja spotreba sa zmestí do týždenného limitu PRO na otvorených modeloch.",
  },
  limits: {
    title: "Čo toto porovnanie nepovie",
    intro: "Cenníky a pravidlá, nie výkon.",
    one: "Rýchlosť, dostupnosť ani kvalitu odpovedí sme pri žiadnom nemerali. Obaja posúvajú prompty hostiteľom GPU, u ktorých platia ich vlastné pravidlá.",
    two: "API modelov NanoGPT uvádza hostiteľov za každým modelom. Pri GLM 5.3 Flash Uncensored spĺňa ZDR 5 zo 6 uvedených hostiteľov a celkový stav ZDR je unknown.",
    three: "Mature Filter na Venice vypneš podľa FAQ až od Pro.",
    four: "Ceny sa často menia. Pred plánovaním rozpočtu skontroluj obe API modelov.",
  },
  us: {
    title: "Kam zapadá {{appName}}",
    intro:
      "Nemusíš si vyberať. {{veniceModels}} našich modelov ide cez Venice a {{nanoGptModels}} cez NanoGPT, popri ďalších hostiteľoch.",
    cards:
      "Jeden zostatok: GLM 5.3 Flash Uncensored má v našej konfigurácii trasy cez Venice aj NanoGPT, plus ďalších hostiteľov. Ty četuješ s modelom, o trasu sa postaráme my.",
    models:
      "Modely: {{modelCount}} v jednom čete, {{uncensored}} necenzurovaných. Necenzurované modely potrebujú jednorazové potvrdenie 18+.",
    privacy:
      "Súkromie: inkognito čety zostávajú v lokálnom úložisku prehliadača, bez účtu.",
    api: "API: endpointy kompatibilné s OpenAI a Anthropic. Akýkoľvek nákup odomkne prístup k API.",
    weak: "Kde vyhrávajú oni: katalóg NanoGPT je oveľa väčší a berie drobné krypto vklady. Venice ponúka modely TEE a E2EE. My k ich cenníkovým cenám pridávame svoju maržu.",
    skillsLink: "Dokumentácia API",
    buildLink: "Porovnaj všetky modely a ceny",
    modelLink: "GLM 5.3 Flash Uncensored: ceny a trasy",
    versusLink: "{{appName}} vs Venice: celé porovnanie",
    versusNanoLink: "{{appName}} vs NanoGPT: celé porovnanie",
  },
  faq: {
    title: "Časté otázky",
    which: {
      q: "Čo je lepšie, Venice alebo NanoGPT?",
      a: "Venice vyhráva ako súkromná četovacia appka so šifrovanými modelmi. NanoGPT vyhráva ako katalóg s platbou za použitie a bez účtu. Pri práci s API porovnaj cenu presne toho modelu, ktorý potrebuješ.",
    },
    cheaper: {
      q: "Kde je GLM 5.3 Flash Uncensored lacnejší?",
      a: "Za token na Venice: {{veniceIn}} vstup a {{veniceOut}} výstup za milión tokenov, oproti {{nanoIn}} a {{nanoOut}} na NanoGPT, k {{date}}. NanoGPT PRO má model v týždennom limite tokenov.",
    },
    zdr: {
      q: "Ponúka NanoGPT zero data retention (ZDR)?",
      a: "Áno, ako možnosť smerovania, ktorá posiela textové a embedding požiadavky len hostiteľom s pravidlom neuchovávania. NanoGPT to označuje ako podľa možností. Má aj modely TEE s atestáciou na niektorých trasách.",
    },
    glm: {
      q: "Čo je GLM 5.3 Flash Uncensored?",
      a: "Necenzurovaná verzia GLM 5.3 Flash od Z.ai, uvažujúceho modelu mixture-of-experts so vstupom obrázkov a kontextom okolo milióna tokenov. Ponúka ho Venice aj NanoGPT.",
    },
    account: {
      q: "Dá sa niektorý použiť bez účtu?",
      a: "NanoGPT: áno, bez účtu aj e-mailu. Venice: volania API sa dajú platiť za každú požiadavku z peňaženky USDC cez x402, bez účtu. API kľúče a plány účet vyžadujú.",
    },
  },
  sources: {
    title: "Zdroje",
    intro: "Iba primárne zdroje, každý prečítaný {{date}}.",
    items: {
      venicePricing: "Cenník Venice: plány a limity.",
      veniceApiPricing: "Dokumentácia API Venice: ceny a účtovanie.",
      venicePrivacy: "Súkromie Venice: ukladanie a režimy.",
      veniceAbout: "Dokumentácia API Venice: kompatibilita s OpenAI a x402.",
      veniceFaq: "FAQ Venice: zálohy, Mature Filter, platby.",
      veniceModels:
        "API modelov Venice: katalóg a cena GLM 5.3 Flash Uncensored.",
      nanoPricing: "Cenník NanoGPT: plán PRO a vklady.",
      nanoPrivacy: "Súkromie NanoGPT: ukladanie, ZDR a TEE.",
      nanoDocs: "Dokumentácia API NanoGPT: endpointy a platby.",
      nanoTee: "Dokumentácia API NanoGPT: overenie TEE.",
      nanoTerms: "Podmienky NanoGPT: iba 18+.",
      nanoModels: "API modelov NanoGPT: katalóg, cena GLM a hostitelia.",
    },
  },
  cta: {
    title: "Obe trasy. Jeden zostatok.",
    subtitle:
      "Vyskúšaj GLM 5.3 Flash Uncensored a ďalších {{modelCount}} modelov. {{guestCredits}} kreditov zadarmo mesačne, bez účtu.",
    start: "Pozri GLM 5.3 Flash Uncensored",
    chat: "Otvor inkognito chat",
  },
};
