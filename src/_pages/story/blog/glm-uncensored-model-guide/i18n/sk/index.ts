import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "GLM 5.3 bez cenzúry: Flash, či plný? | {{appName}}",
    description:
      "GLM 5.3 Uncensored verzus GLM 5.3 Flash Uncensored: rýchlosť, cena za správu, kontext a obrázky na vstupe, s overenými ID modelov pre čet aj API.",
    category: "Sprievodca modelmi",
    imageAlt:
      "GLM 5.3 Flash Uncensored a GLM 5.3 Uncensored v porovnaní: rýchlosť, cena, kontext",
    keywords:
      "GLM 5.3 bez cenzúry, GLM 5.3 uncensored, GLM 5.3 Flash uncensored, GLM 5.3 abliterovaný, glm-5.3-uncensored, glm-5.3-flash-uncensored, necenzurovaný GLM, GLM 5.3 uncensored API, ID modelu GLM 5.3, Z.ai GLM 5.3, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Sprievodca modelmi",
    readTime: "7 min čítania",
    title: "GLM 5.3 bez cenzúry: Flash, alebo plný model?",
    subtitle:
      "Necenzurované buildy GLM 5.3 ({{count}}). Jeden rýchly a lacný, druhý ťažká váha. Vyber podľa rýchlosti, ceny a kontextu a volaj ho správnym ID.",
  },
  intro: {
    lead: "GLM 5.3 je model s uvažovaním od Z.ai a jeho necenzurované buildy odpovedajú na to, čo pôvodný model odmietne. Sú dva a riešia odlišné problémy.",
    p2: "GLM 5.3 Flash Uncensored je voľba na každý deň: {{flashPrice}} za referenčnú správu a číta obrázky. GLM 5.3 Uncensored je plný model za {{fullPrice}}: iba text, pomalší, silnejší pri náročnej práci. Nižšie nájdeš živé čísla, rozhodovaciu tabuľku, praktický príklad a identifikátory, ktoré naozaj fungujú na Z.ai, Hugging Face a {{appName}}.",
  },
  models: {
    title: "Modely GLM 5.3 na {{appName}}",
    intro:
      "Najprv necenzurované buildy, potom pôvodné modely, z ktorých vychádzajú. Naživo z nášho katalógu.",
    colModel: "Model",
    colId: "ID modelu",
    colParams: "Parametre",
    colContext: "Kontext",
    colTools: "Nástroje",
    colPrice: "Za správu",
    colChat: "Vyskúšať",
    chatLink: "Četovať s {{model}}",
    yes: "Áno",
    no: "Nie",
    unknown: "Nie je v katalógu",
    paramsValue: "{{count}} mld.",
    footnote:
      "Cena jednej referenčnej správy vrátane našej prirážky {{markup}} %. Štítok pod názvom ukazuje, ako build prišiel o cenzúru. Parametre sú celkové váhy; Flash z nich na token používa iba časť.",
  },
  decide: {
    title: "Ktorý: rýchlosť, cena, kontext",
    intro: "Šesť kritérií. Väčšina zostane pri Flash a na ťažké úlohy prepne.",
    colCriterion: "Kritérium",
    speed: {
      label: "Rýchlosť",
      flash:
        "Rýchlejší. GLM-5.3-Flash od Z.ai má 320 mld. váh, no na token aktivuje 18 mld.",
      full: "Pomalší. Z.ai nezverejňuje, koľko parametrov plný model aktivuje na token.",
    },
    cost: {
      label: "Cena",
      flash: "{{flashPrice}} za referenčnú správu.",
      full: "{{fullPrice}} za referenčnú správu.",
    },
    context: {
      label: "Kontext",
      flash:
        "{{flashContext}} tokenov. Z.ai uvádza pre základný model až 128K výstupu.",
      full: "{{fullContext}} tokenov. Z.ai uvádza pre základný model až 128K výstupu.",
    },
    images: {
      label: "Obrázky",
      flash: "Číta obrázky.",
      full: "Iba text.",
    },
    reasoning: {
      label: "Uvažovanie",
      flash:
        "Vždy zapnuté. Z.ai ponúka úrovne low, high a max; vypnúť sa nedá.",
      full: "Vždy zapnuté, rovnaké úrovne. Počítaj s dlhšou pauzou pred odpoveďou.",
    },
    bestFor: {
      label: "Najlepší na",
      flash:
        "Bežný čet, veľa požiadaviek, snímky obrazovky, cykly nástrojov, koncepty.",
      full: "Náročný kód, dlhé analýzy a texty, kde kvalita prevažuje nad rýchlosťou.",
    },
    callout:
      "Merania latencie sme nezverejnili. Zmeraj oba na vlastnom prompte: rovnaký vstup, obe ID, potom porovnaj čakanie a výsledok.",
  },
  example: {
    title: "Príklad: jedna úloha pre každý",
    intro:
      "Dve ilustračné úlohy. Ukazujú, ktorý variant sa hodí, nie čo model odpovie.",
    flashTitle: "Snímka obrazovky a konfigurácia: {{flashName}}",
    flashTask:
      "Ukážkový vstup: snímka chybového hlásenia a vložený docker-compose.yml s otázkou „Ktorý riadok spôsobuje túto chybu a ako ju opravím?“",
    flashWhy:
      "Úloha potrebuje obrázok na vstupe a plný model číta iba text. Flash navyše odpovie skôr a stojí {{flashPrice}} za referenčnú správu.",
    fullTitle: "Tri dlhé zmluvy: {{fullName}}",
    fullTask:
      "Ukážkový vstup: tri vložené dodávateľské zmluvy, spolu asi 150 strán, s pokynom „Vypíš každú klauzulu, v ktorej si tieto zmluvy odporujú, aj s číslami článkov.“",
    fullWhy:
      "Čistý text, dlhý a náročný: úloha pre plný model. Spracuje {{fullContext}} tokenov, no dlhú a dôkladnú analýzu radšej zver väčšiemu modelu.",
    chatLink: "Četovať s {{model}}",
    apiTitle: "Spusti oba cez API",
    apiIntro:
      "Rovnaký prompt obom ID, potom porovnaj odpoveď a spotrebu tokenov. Prvý nákup odomkne API kľúče, plány od {{apiSubPrice}} mesačne.",
    apiPrompt:
      "Vysvetli v piatich bodoch, ako DNS resolver nájde IP adresu domény, a potom uveď jednu častú chybu v konfigurácii.",
    docsLink: "Dokumentácia API: endpointy, kľúče, parametre",
  },
  identifiers: {
    title: "Overené identifikátory",
    intro:
      "Tri miesta, tri spôsoby pomenovania. Každé ID nižšie sme overili v zdroji.",
    colVariant: "Variant",
    colZai: "API Z.ai (pôvodný)",
    colHf: "Hugging Face (pôvodné váhy)",
    colOurs: "{{appName}} (bez cenzúry)",
    flash: "GLM 5.3 Flash",
    full: "GLM 5.3",
    none: "Nedostupné",
    base: "ID od Z.ai a repozitáre na Hugging Face sú pôvodné modely aj s odmietaním. Stránka Flash na Z.ai uvádza aj glm-5.3-flashx a glm-5.3-flashx-legal; aj tie sú pôvodné. Hugging Face uvádza pre váhy Flash licenciu MIT.",
    local:
      "Vlastná prevádzka: na Hugging Face sú komunitné abliterované GGUF buildy oboch, napríklad od huihui-ai. Samotný Flash potrebuje pri 4 bitoch asi {{flashQ4}} GB na váhy, ďaleko viac, než má herné PC.",
    noGpuLink: "Necenzurovaný LLM online, bez GPU",
  },
  builds: {
    title: "Jeden názov, rôzne buildy",
    intro:
      "„GLM 5.3 Uncensored“ nie je jeden súbor. Každý poskytovateľ prevádzkuje vlastný build.",
    venice:
      "Venice opisuje svoj GLM 5.3 Flash Uncensored ako abliterovaný variant GLM-5.3 Flash, ktorý číta obrázky aj text.",
    nano: "NanoGPT opisuje svoju ponuku Flash ako necenzurovaný fine-tune a svoj plný GLM 5.3 Uncensored označuje za experimentálny, s možným nezvyčajným správaním a kolísavou kvalitou.",
    ours: "{{appName}} môže jedno ID modelu obsluhovať cez viac poskytovateľov. Náš katalóg vedie obe ID ako abliterované.",
    callout:
      "Maximálna dĺžka odpovede závisí od poskytovateľa, ktorý požiadavku obslúži. Kontextové okno ostáva {{fullContext}} tokenov.",
    explainerLink: "Abliterované a necenzurované modely: rozdiel",
  },
  compare: {
    title: "Vedľa seba",
    intro: "Flash proti plnému a každý proti svojmu originálu.",
    link: "{{a}} vs. {{b}}",
  },
  limits: {
    title: "Čo necenzurovaný GLM nevyrieši",
    intro: "Odmietania zmiznú. Všetko ostatné ostáva.",
    experimental:
      "Plný build je experimentálny. Občas príde zvláštna odpoveď; vtedy pošli prompt znova.",
    thinking:
      "Uvažovanie sa nedá vypnúť. Aj krátka otázka dostane najprv pauzu na premýšľanie.",
    worldview:
      "Pohľad na svet ostáva. Abliterácia odstraňuje odmietania, nie sklony tréningových dát. Ak chceš iný pohľad: {{ownModel}} je trénovaný na knihách a dokumentoch zakázaných na mainstreamovom internete, a preto zastáva opačné politické názory.",
    facts:
      "Môže sa mýliť. Odstránenie odmietnutí nepridá vedomosti. Over si, na čom záleží.",
    callout:
      "Modely bez cenzúry sa odomknú po jednorazovom potvrdení veku 18+. Čo s odpoveďami urobíš, je na tebe.",
  },
  faq: {
    title: "Časté otázky",
    which: {
      q: "Ktorý necenzurovaný variant GLM 5.3 použiť?",
      a: "Začni s {{flashName}}: rýchlejší, lacnejší, číta obrázky. Na dlhú a náročnú prácu s textom, ako revízia kódu či analýza zmlúv, prepni na {{fullName}}.",
    },
    ids: {
      q: "Aké sú ID modelov GLM 5.3 bez cenzúry?",
      a: "Na {{appName}}: {{flashId}} a {{fullId}}, v čete aj cez API. ID od Z.ai, glm-5.3-flash a glm-5.3, sú pôvodné modely s odmietaním.",
    },
    abliterated: {
      q: "Je GLM 5.3 Uncensored abliterovaný?",
      a: "Náš katalóg vedie oba buildy ako abliterované. Poskytovatelia opisujú svoje buildy rôzne: Venice nazýva svoj Flash build abliterovaným, NanoGPT svoju ponuku Flash fine-tunom.",
    },
    local: {
      q: "Môžem necenzurovaný GLM 5.3 spustiť lokálne?",
      a: "Na Hugging Face sú komunitné abliterované GGUF buildy, no samotný Flash potrebuje pri 4 bitoch asi {{flashQ4}} GB váh. Hostované buildy ti ušetria hardvér.",
    },
    api: {
      q: "Existuje API pre GLM 5.3 bez cenzúry?",
      a: "Áno. Obe ID bežia na {{appName}} cez endpointy kompatibilné s OpenAI a Anthropic. Prvý nákup odomkne API kľúče, plány od {{apiSubPrice}} mesačne.",
    },
    free: {
      q: "Dá sa vyskúšať zadarmo?",
      a: "Áno. {{guestCredits}} kreditov zadarmo mesačne bez účtu, {{freeCredits}} s bezplatným účtom, {{maxCredits}} s newsletterom.",
    },
    directoryLink: "Všetky abliterované modely s kontextom a cenou",
    apiLink: "Necenzurované LLM API: modely, kľúče, kód",
    deepseekLink: "DeepSeek bez cenzúry: buildy v porovnaní",
  },
  sources: {
    title: "Zdroje",
    intro:
      "Primárne zdroje, overené {{checked}}. Ceny a ID na {{appName}} pochádzajú z nášho živého katalógu.",
    zaiFull: "Dokumentácia Z.ai: GLM-5.3 (kontext, výstup, uvažovanie)",
    zaiFlash: "Dokumentácia Z.ai: GLM-5.3-Flash (parametre, vstupy, ID)",
    hfFull: "Hugging Face: váhy zai-org/GLM-5.3",
    hfFlash: "Hugging Face: váhy a licencia zai-org/GLM-5.3-Flash",
    veniceFlash: "Venice.ai: stránka modelu GLM 5.3 Flash Uncensored",
    nanoFull: "NanoGPT: záznam GLM 5.3 Uncensored",
    nanoFlash: "NanoGPT: záznam GLM 5.3 Flash Uncensored",
    hfSearch: "Hugging Face: komunitné abliterované buildy GLM 5.3",
  },
  cta: {
    title: "GLM 5.3. Bez odmietania.",
    subtitle:
      "{{guestCredits}} kreditov zadarmo mesačne, bez účtu. Začni s {{flashName}}.",
    start: "Četovať s GLM 5.3 Flash Uncensored",
    models: "Porovnať všetky modely",
  },
};
