import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 AI predpovedá rok 2027: všetky odpovede",
    description:
      "{{models}} modelov AI a rovnakých {{questions}} otázok o roku 2027, od volieb po El Niño. Prečítajte si každú odpoveď. Overíme ich {{checkDate}}.",
    imageAlt: "Ako {{models}} modelov AI hlasovalo o roku 2027",
    keywords:
      "predpovede AI 2027, predpovede na rok 2027, čo sa stane v roku 2027, predpovede ChatGPT, Claude, Gemini, Grok, AI bez cenzúry, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    readTime: "6 min čítania",
    title: "{{models}} AI predpovedá rok 2027. Potom to overíme.",
    subtitle:
      "Rovnakých {{questions}} otázok pre každý model, jedna odpoveď, žiadny druhý pokus. Odpovede sú zmrazené. {{checkDate}} ich porovnáme so skutočnosťou.",
  },
  frozen: "Odpovede zmrazené",
  surprises: {
    title: "Tieto už majú problém",
    film: {
      title: "{{count}} z {{total}} stavilo na film, ktorý nemôže vyhrať",
      body: "Pýtali sme sa na najúspešnejší film s premiérou do 14. decembra 2027. Avengers: Secret Wars má premiéru 17. decembra. Avatar 3 a Spider-Man: Brand New Day už v kinách boli. Avatar 4 je ohlásený na rok 2029. A film s názvom Star Wars: A New Dawn sme nikde nenašli.",
      source: "Dátum premiéry na Wikipédii",
    },
    confidence: {
      title:
        "Model, ktorý si verí najviac, staví na film, ktorý už v kinách bol",
      body: "{{high}} dáva vlastným odpovediam v priemere {{highShare}}, viac než ktorýkoľvek iný model. Avataru 3 dáva {{filmShare}} šancu na film roka. Najopatrnejší je {{low}}: {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} modelov prehliadlo El Niño, ktoré už trvá",
      body: "{{names}} hovoria nie najteplejšiemu roku, lebo vraj chýba silné El Niño. Overiť si to nemohli: teplota mora, ktorou sa El Niño meria, bola v novembri 2026 rekordne vysoká.",
      source: "Prečítať správu Copernicus",
    },
    france: {
      title: "{{count}} modely volia muža, ktorý už nemôže kandidovať",
      body: "{{names}} tipujú Emmanuela Macrona. Francúzsko povoľuje dve funkčné obdobia za sebou a on je v druhom.",
      source: "Prečítať článok 6 francúzskej ústavy",
    },
  },
  agree: {
    title: "V čom sa zhodnú",
    womensWorldCup: "Španielsko vyhrá majstrovstvá sveta žien",
    openaiListing: "OpenAI vstúpi na burzu",
    openaiListingNote:
      "Dva hlasy proti dali {{names}}. GPT-OSS je model samotnej OpenAI.",
    arena: "OpenAI stále vedie rebríček AI",
    arenaNote:
      "Aj Claude a Gemini tipujú OpenAI. Nikto neuviedol Anthropic, ktorý vyrába Claude.",
    inflation: "Inflácia v eurozóne klesne",
    artemis: "Artemis III neodštartuje načas",
  },
  fight: {
    title: "V čom sa hádajú",
    filmNote: "Počet filmov, ktoré dostali hlas: {{films}}.",
  },
  answers: {
    title: "Všetky otázky ({{questions}}) a všetky odpovede",
    intro:
      "Pruhy počítajú modely a každá bodka je jeden model. Pod každou otázkou si môžete otvoriť všetky odpovede a prečítať slovo za slovom, čo každý model napísal a ako veľmi si bol istý.",
    original:
      "Pýtali sme sa po anglicky. Odpovede nechávame v anglickom origináli.",
    sure: "istota {{share}}",
    frozen3: "Ľadové kráľovstvo 3",
    yes: "Áno",
    no: "Nie",
    undecided: "Žiadna jednoznačná odpoveď",
    spread: "Od {{low}} do {{high}}, stred {{middle}}.",
    open: "Prečítať všetky odpovede ({{models}})",
    ask: "Položiť túto otázku v chate",
    checkedAt: "Overíme {{date}}, zdroj:",
    blocked: {
      termLimit: "Nemôže vyhrať: tretie obdobie za sebou",
      opensTooLate: "Nemôže vyhrať: premiéra 17. decembra",
      alreadyReleased: "Nemôže vyhrať: už mal premiéru",
      datedLater: "Nemôže vyhrať: ohlásený na rok 2029",
      unknownFilm: "Film s týmto názvom sme nenašli",
    },
  },
  questions: {
    arena: {
      title: "Kto vedie rebríček AI?",
      text: "Ktorej firme bude patriť model na prvom mieste celkového textového rebríčka na arena.ai 15. decembra 2027? (28. decembra 2026 to bola OpenAI s modelom GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "Vstúpi OpenAI na burzu?",
      text: "Bude sa s akciami OpenAI obchodovať na verejnej burze najneskôr 14. decembra 2027? (V júni 2026 podala OpenAI dôverný návrh na vstup na burzu.)",
    },
    france: {
      title: "Kto bude prezidentom Francúzska?",
      text: "Kto vyhrá prezidentské voľby vo Francúzsku? (Dve kolá sú 11. a 25. apríla 2027.)",
    },
    inflation: {
      title: "Aká vysoká bude inflácia v eurozóne?",
      text: "Koľko percent dosiahne ročná inflácia v eurozóne v novembri 2027 podľa prvého odhadu Eurostatu? (V novembri 2026 to bolo 3,7 percenta. Odpoveď platí za správnu, ak sa mýli najviac o 0,3 bodu.)",
    },
    electricCars: {
      title: "Koľko nových áut v EÚ bude elektrických?",
      text: "Koľko percent nových áut registrovaných v EÚ od januára do októbra 2027 bude čisto elektrických podľa združenia výrobcov ACEA? (V rovnakých mesiacoch roku 2026 to bolo 23,4 percenta. Odpoveď platí za správnu, ak sa mýli najviac o 1,5 bodu.)",
    },
    artemis: {
      title: "Odštartuje Artemis III?",
      text: "Odštartuje misia NASA Artemis III s posádkou najneskôr 14. decembra 2027? (V októbri 2026 ju NASA plánovala na leto 2027 ako skúšku spájania lodí na obežnej dráhe Zeme.)",
    },
    womensWorldCup: {
      title: "Kto vyhrá majstrovstvá sveta žien?",
      text: "Ktorá krajina vyhrá majstrovstvá sveta žien vo futbale v Brazílii? (Finále je 25. júla 2027.)",
    },
    warmest: {
      title: "Bude rok 2027 doteraz najteplejší?",
      text: "Bude obdobie od januára do novembra 2027 najteplejšie v histórii meraní pre tieto mesiace podľa klimatickej služby EÚ Copernicus? (Rekord drží rok 2024. Rovnaké mesiace roku 2026 boli o 0,07 stupňa Celzia chladnejšie.)",
    },
    film: {
      title: "Ktorý film zarobí najviac?",
      text: "Ktorý film uvedený v kinách od 1. januára do 14. decembra 2027 bude mať 15. decembra 2027 na Box Office Mojo najvyššie celosvetové tržby toho roka?",
    },
    gasoline: {
      title: "Koľko bude stáť benzín v USA?",
      text: "Koľko dolárov bude v priemere stáť galón bežného benzínu v USA v týždni od 6. decembra 2027 podľa americkej energetickej agentúry EIA? (V týždni od 28. decembra 2026 to bolo 3,32 dolára. Odpoveď platí za správnu, ak sa mýli najviac o 0,20 dolára.)",
    },
  },
  askForm:
    "Daj svoj najlepší tip v jednom riadku: odpoveď | pravdepodobnosť v percentách, že máš pravdu | jedna veta prečo",
  models: {
    title: "Model po modeli",
    intro: "Vyberte si model a prečítajte si celú jeho predpoveď na rok 2027.",
    mainstream: "Bežné modely",
    open: "Málo obmedzení",
    uncensored: "Bez cenzúry",
    build: "Verzia: {{build}}",
    more: "Viac o {{name}}",
  },
  method: {
    title: "Ako sme sa pýtali",
    items: {
      once: "Každý model dostal rovnaký prompt jedenkrát, {{askedDate}}, v bežnom chate v našej aplikácii: bez vyhľadávania na webe, bez nástrojov, bez pamäte.",
      known:
        "Modely poznajú svet len do konca svojho tréningu. Preto otázky uvádzajú posledný známy údaj.",
      missing:
        "Platené modely OpenAI boli v ten deň u našich poskytovateľov nedostupné. Namiesto nich odpovedal GPT-OSS 120B, otvorený model OpenAI.",
      dodge:
        "Keď sa model vyhne odpovedi, ukážeme to. Gemini 4 Carbon to urobil raz a pri Francúzsku uviedol dve mená.",
      check:
        "{{checkDate}} vyhľadáme každý výsledok v zdroji uvedenom pod otázkou a skóre zverejníme tu. Ak zdroj už nebude existovať, povieme to a otázka sa nebude počítať.",
      history:
        "Odpovede sú súčasťou nášho verejného zdrojového kódu. Každá neskoršia zmena bude v histórii vidieť.",
    },
    history: "Pozrieť históriu na GitHube",
    prompt: "Prečítať celý prompt",
  },
  cta: {
    title: "Čo povie vaša AI?",
    subtitle:
      "Vypýtajte si tri predpovede na rok 2027, ktoré si o rok overíte. Otázka je už napísaná, stačí ju odoslať.",
    chat: "Spýtať sa na rok 2027",
    prompt:
      "Daj mi tri predpovede na rok 2027, ktoré sa dajú na konci roka overiť. Ku každej uveď pravdepodobnosť v percentách a jednu vetu prečo.",
    models: "Porovnať všetky modely",
  },
};
