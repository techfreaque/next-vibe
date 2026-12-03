import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Modely bez cenzúry v Ollama: správny tag | {{appName}}",
    description:
      "Model bez cenzúry v Ollama, ktorý sa zmestí do pamäte: pred stiahnutím si prečítaj veľkosť tagu, nastav kontext a otestuj ho príkazmi z dokumentácie.",
    category: "Lokálny návod",
    imageAlt: "Výber tagu modelu bez cenzúry v Ollama podľa veľkosti",
    keywords:
      "najlepší model bez cenzúry ollama, model bez cenzúry ollama, abliterovaný model ollama, veľkosť tagu ollama, dolphin-mistral ollama, ollama run hf.co gguf, kontext ollama, ollama ps gpu, modelfile systémový prompt, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Lokálny návod",
    readTime: "9 min čítania",
    title: "Modely bez cenzúry v Ollama. Tag, ktorý tvoj počítač utiahne.",
    subtitle:
      "Jeden najlepší model bez cenzúry pre Ollama neexistuje. Existuje najlepší pre teba: zmestí sa do pamäte, má dohľadateľný pôvod a robí, čo potrebuješ. Ukážeme, ako ho vybrať a spustiť.",
  },
  intro: {
    lead: '"Najlepší model bez cenzúry pre Ollama" je zlá prvá otázka. Tá správna znie: čo sa zmestí do mojej VRAM, kto ho urobil a aký je starý? S týmito tromi odpoveďami sa zoznam rýchlo skráti.',
    p2: "Ako príklad používame skutočný malý model z oficiálnej knižnice Ollama. Ukážeme, ako prečítať jeho zoznam tagov ešte pred stiahnutím, a spustíme ho príkazmi z dokumentácie Ollama. Odpovede modelov tu necitujeme. Test si urobíš sám.",
  },
  criteria: {
    title: "Päť kontrol pred stiahnutím",
    intro:
      "Prežeň nimi každého kandidáta. Kto neprejde prvou, k ďalším sa nedostane.",
    fit: "Zmestí sa. Veľkosť tagu sa musí zmestiť do pamäte GPU (alebo do zdieľanej pamäte Macu) s rezervou na kontext. Ak sa nezmestí, Ollama dá časť modelu do systémovej RAM a to je pomalšie.",
    publisher:
      "Poznáš pôvod. Stránka uvádza autora aj základný model a odkazuje na pôvodné váhy. Anonymný upload bez základného modelu je tipovanie, nie výber.",
    fresh:
      "Je aktuálny. Ollama ukazuje, kedy bol model naposledy aktualizovaný. Build z roku 2023 stojí na základnom modeli z roku 2023, nech má v názve čokoľvek.",
    method:
      "Vieš, ako vznikol. Dotrénovaný na nových dátach (ako séria Dolphin) alebo abliterovaný (odmietania vystrihnuté z existujúceho modelu)? Správajú sa inak.",
    task: "Robí, čo potrebuješ. Len text alebo aj obrázky, aký dlhý kontext, volanie nástrojov áno či nie. Stránka knižnice uvádza vstupy a kontextové okno pri každom tagu.",
  },
  where: {
    title: "Kde v Ollama nájdeš modely bez cenzúry",
    intro: "Na troch miestach a každé je kontrolované úplne inak.",
    libraryTitle: "1. Oficiálna knižnica",
    library:
      "Modely bez mena používateľa v názve, napríklad dolphin-mistral alebo llama2-uncensored. Keď sme to kontrolovali, tamojšie modely bez cenzúry neboli aktualizované jeden až tri roky. dolphin-mistral podľa svojej stránky stojí na Mistral 0.2 z marca 2024. Stabilné a dobre popísané, ale staré.",
    communityTitle: "2. Komunitné priestory",
    community:
      'Modely zverejnené pod menom používateľa, napríklad huihui_ai/Qwen3.8-abliterated. Vyhľadávanie "abliterated" na ollama.com ich ukáže veľa. huihui_ai/Qwen3.8-abliterated bol aktualizovaný tri mesiace pred našou kontrolou. Novšie základy, no nikto v Ollama nekontroluje, čo sľubujú. Tu uplatni päť kontrol naplno.',
    hfTitle: "3. Akýkoľvek GGUF z Hugging Face",
    hf: "Ollama spustí súbory GGUF priamo z Hugging Face. Dokumentácia Hugging Face uvádza tento formát, s kvantizáciou ako tagom:",
    hfNote:
      "Bez kvantizácie vyberie Hugging Face Q4_K_M, ak ju repozitár má. Ako ju vybrať sám, rozoberáme v návode na GGUF, odkaz nižšie.",
  },
  tags: {
    title: "Najprv zoznam tagov, potom sťahovanie",
    intro:
      "Príklad: dolphin-mistral vo verzii 2.8, model 7B z oficiálnej knižnice. Veľkosti a digesty zo stránky tagov k {{checked}}. Kontextové okno pri každom tagu: 32K.",
    colTag: "Tag",
    colSize: "Veľkosť sťahovania",
    colDigest: "Digest",
    colNote: "Čo to znamená",
    notes: {
      latest: "Toto dostaneš bez tagu",
      smaller: "Menší, nižšia kvalita",
      balanced: "Bežný stred",
      larger: "Väčší, bližšie k plnej kvalite",
      full: "Bez kvantizácie, 16 bitov",
    },
    latest:
      "Pozri sa na digesty. latest má rovnaký digest ako q4_0, nie ako q4_K_M. Keď napíšeš len názov modelu, dostaneš q4_0. Ak chceš konkrétnu kvantizáciu, napíš celý tag.",
    rule: "Pravidlo z tabuľky: veľkosť sťahovania je minimum pamäte, ktoré model potrebuje. Na GPU s 8 GB nechá q4_K_M so 4,4 GB miesto na kontext. q8_0 so 7,7 GB nenechá takmer nič.",
    callout:
      "Ten istý model v siedmich veľkostiach. Menšie kvantizácie šetria pamäť a stoja kvalitu. Väčšie chcú viac pamäte a bežia pomalšie. Ber najväčší tag, ktorý sa ešte zmestí s rezervou.",
  },
  setup: {
    title: "Nastavenie: štyri kroky, zdokumentované príkazy",
    intro:
      "Všetky príkazy nižšie pochádzajú z README Ollama, referencie CLI a FAQ.",
    install: {
      title: "Nainštaluj Ollama",
      body: "Jeden skript na macOS a Linuxe, jeden riadok PowerShellu na Windowse. Klasické inštalátory nájdeš na ollama.com.",
    },
    pull: {
      title: "Stiahni presný tag",
      body: "Stiahni tag vybraný z tabuľky a potom si vypíš, čo máš nainštalované.",
    },
    run: {
      title: "Spusti ho",
      body: "V termináli sa otvorí interaktívny chat. Napíš otázku a prečítaj odpoveď.",
    },
    check: {
      title: "Over, kde beží",
      body: "V druhom termináli ollama ps ukáže, aká časť modelu je na GPU.",
    },
    codeInstallUnix: "macOS a Linux",
    codeInstallWindows: "Windows (PowerShell)",
    codePull: "Stiahnuť a vypísať",
    codeRun: "Otvoriť chat",
    codePs: "Počas behu",
    psNote:
      "Stĺpec PROCESSOR ukazuje 100% GPU, keď sa celý model zmestí na grafickú kartu, 100% CPU, keď beží v systémovej pamäti, a rozdelenie typu 48%/52% CPU/GPU, keď sa nezmestí. Rozdelenie je signál: menší tag alebo kratší kontext.",
  },
  example: {
    title: "Praktický príklad: tvoj vlastný asistent na rešerše",
    intro:
      "Modelfile obalí model tvojimi nastaveniami: pevnou veľkosťou kontextu a systémovým promptom. Tento urobí z tagu vyššie vecného asistenta na rešerše.",
    codeModelfile: "Ulož ako Modelfile",
    codeCreate: "Zostav a spusti",
    input:
      'Ukážkový vstup do promptu: "Predstav najsilnejšie argumenty oboch strán v spore o prohibíciu v USA bez toho, aby si niektorú zmierňoval." Otázka z histórie, pri ktorej sa niektorí asistenti vykrúcajú. Odpoveď si porovnaj s mainstreamovým modelom sám.',
    why: "Prečo na systémovom prompte záleží: dokumentácia Modelfile opisuje SYSTEM ako systémovú správu nastavenú v šablóne modelu. Je to tvoj pokyn, ktorý ide s každým chatom. Váhy nemení.",
    codeContext: "Zvýš predvolený kontext pre celý server",
    codeSession: "Alebo len pre aktuálny chat",
    contextNote:
      "FAQ Ollama uvádza ako predvolený kontext 4096 tokenov. Viac kontextu znamená viac pamäte, preto po zvýšení znova skontroluj ollama ps.",
    codeShow: "Pozri, s čím model prichádza",
    codeCleanup: "Zastav a odstráň ho, keď skončíš",
  },
  limits: {
    title: "Obmedzenia na rovinu",
    intro: "Čo táto cesta nerieši.",
    label:
      '"Uncensored" v názve je tvrdenie autora. Ollama ho netestuje. Ani my sme to pre tento návod netestovali: nezverejňujeme tu mieru odmietnutí ani odpovede.',
    small:
      "Na jednu spotrebiteľskú GPU sa zvyčajne zmestí model so 7B až 30B parametrami v 4 bitoch. Je menší než hostované špičkové modely a pri ťažkých úlohách to vidno.",
    old: "Modely bez cenzúry v oficiálnej knižnici sú staré. Novšie buildy sú v komunitných priestoroch, ktoré nikto nekurátoruje.",
    quant:
      "Každá kvantizácia pod 16 bitov mení kvalitu za veľkosť. Tabuľka ukazuje stránku veľkosti. Stránka kvality závisí od modelu a úlohy.",
    us: "{{appName}} sa na tvoju lokálnu Ollamu nepripája. Ak chceš rovnaký druh modelov bez vlastného hardvéru, použi tie, ktoré hostujeme my.",
  },
  next: {
    title: "Kam ďalej",
    intro: "Každý odkaz odpovedá na inú otázku.",
    gguf: "Výber kvantizácie GGUF a kontrola karty modelu pred veľkým sťahovaním",
    heretic: "GLM 4.7 Flash Heretic: aký checkpoint beží online a aký lokálne",
    methods:
      "Abliterovaný, dotrénovaný alebo s vlastným svetonázorom: čím sa líšia modely bez cenzúry",
    noGpu: "Bez GPU? Modely bez cenzúry v karte prehliadača",
  },
  faq: {
    title: "Časté otázky",
    best: {
      q: "Aký je najlepší model bez cenzúry pre Ollama?",
      a: "Najnovší model, ktorý sa s rezervou zmestí do pamäte, uvádza základný model a autora a vznikol metódou, ktorej rozumieš. Najprv filtruj podľa pamäte cez veľkosti tagov na ollama.com. Rebríček nezverejňujeme, lebo sme modely netestovali.",
    },
    vram: {
      q: "Koľko VRAM potrebuje model bez cenzúry v Ollama?",
      a: "Aspoň toľko, koľko má tag na stiahnutie, plus miesto na kontext. dolphin-mistral v q4_K_M má 4,4 GB, takže karta s 8 GB by mala stačiť. Over to cez ollama ps: malo by tam byť 100% GPU.",
    },
    latest: {
      q: "Akú kvantizáciu dostanem s tagom latest?",
      a: "Tú, na ktorú ho autor nastavil. Porovnaj digesty na stránke tagov. Pri dolphin-mistral má latest rovnaký digest ako q4_0. Ak chceš konkrétnu kvantizáciu, napíš celý tag.",
    },
    hf: {
      q: "Môžem v Ollama spustiť abliterovaný GGUF z Hugging Face?",
      a: "Áno, príkazom ollama run hf.co/{username}/{repository}:{quantization}, ako to dokumentuje Hugging Face. Tvoja verzia Ollama však musí podporovať architektúru modelu.",
    },
    context: {
      q: "Ako dám modelu v Ollama dlhší kontext?",
      a: "Nastav OLLAMA_CONTEXT_LENGTH pred ollama serve, v chate použi /set parameter num_ctx alebo daj PARAMETER num_ctx do Modelfile. Každé zvýšenie stojí pamäť.",
    },
    online: {
      q: "Dá sa to aj bez inštalácie?",
      a: "Áno. {{appName}} prevádzkuje abliterované modely a modely bez cenzúry v prehliadači, po jednorazovom potvrdení veku 18+. Tvoje prompty potom idú na server a nezostávajú na tvojom počítači.",
    },
  },
  sources: {
    title: "Zdroje",
    intro:
      "Len primárne zdroje. Každý odkaz sme otvorili a overili {{checked}}.",
    readme: "README Ollama: inštalačné príkazy pre macOS, Linux a Windows",
    cli: "Referencia CLI Ollama: pull, run, ls, ps, stop, rm, create",
    faq: "FAQ Ollama: predvolený kontext, OLLAMA_CONTEXT_LENGTH, ollama ps",
    modelfile: "Referencia Modelfile: FROM, PARAMETER num_ctx, SYSTEM",
    importDoc: "Dokumentácia Ollama: import modelov GGUF a Safetensors",
    hfOllama: "Dokumentácia Hugging Face: súbory GGUF z Hubu v Ollama",
    library: "ollama.com: stránka dolphin-mistral a poznámky k verziám",
    tags: "ollama.com: tagy, veľkosti a digesty dolphin-mistral",
    search: 'ollama.com: výsledky hľadania "abliterated"',
  },
  cta: {
    title: "Nemáš práve voľnú GPU?",
    subtitle:
      "Abliterované modely a modely bez cenzúry bežia na {{appName}} v prehliadači. Model zmeníš aj uprostred chatu, nič nesťahuješ.",
    start: "Pozri modely bez cenzúry",
    models: "Porovnať všetky modely",
  },
};
