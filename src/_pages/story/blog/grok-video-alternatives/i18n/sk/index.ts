import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatívy ku Grok Imagine pre video | {{appName}}",
    description:
      "Grok Imagine verzus Wan 3.0, Seedance, Hailuo a Veo: kto prijme prvý a posledný záber, referencie, dlhé zábery či úpravu videa. Je Wan 3.0 bez cenzúry?",
    category: "Sprievodca médiami",
    imageAlt: "Grok Imagine vedľa alternatív, porovnané podľa kontroly",
    keywords:
      "alternatíva ku Grok pre video, alternatíva Grok Imagine, Grok video alternatíva, Wan 3.0 bez cenzúry, Wan 3.0 uncensored, AI video prvý a posledný záber, AI video referenčný obrázok, Seedance vs Grok, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Sprievodca médiami",
    readTime: "9 min čítania",
    title: "Alternatívy ku Grok Imagine pre video: ktorý model dá akú kontrolu",
    subtitle:
      "Čo Grok Imagine dokáže v xAI, čo dokáže u nás a {{count}} alternatív zoradených podľa kontroly, ktorú naozaj potrebujete.",
  },
  intro: {
    lead: "Kto hľadá alternatívu ku Groku pre video, väčšinou mu chýba jedna vec: určiť posledný záber, dlhší záber, referencia, ktorá udrží tvár, alebo úprava klipu, ktorý už má. Časť z toho Grok Imagine ponúka vo vlastnom API xAI. Tento sprievodca ukazuje, ktoré iné video modely to majú a ktoré z nich dnes bežia na {{appName}}.",
    p2: "Najprv: čo Grok Imagine ponúka podľa dokumentácie xAI. Potom živá tabuľka s {{grokName}} a {{count}} alternatívami z nášho registra, porovnanie funkcií jednej po druhej, ukážkový vstup a jasná odpoveď na najhľadanejšiu otázku: je Wan 3.0 bez cenzúry?",
  },
  grok: {
    title: "Čo Grok Imagine dokáže v xAI",
    intro: "Z dokumentácie API xAI. Nie všetko beží u každého poskytovateľa.",
    modes:
      "Text na video, obrázok na video (obrázok sa stane prvým záberom) a referencie na video: až 14 referenčných obrázkov v grok-imagine-video-1.5, až 7 v klasickom modeli.",
    frames:
      "V modeloch 1.5: posledný záber, prvý aj posledný záber a až 4 kľúčové zábery v pevných časoch. Klasický model posledný záber aj kľúčové zábery odmieta.",
    reference:
      "Referenčný zvuk: až 3 prednastavené hlasy. Vlastný zvuk len pre dôveryhodných partnerov.",
    edit: "Úpravy a predĺženie bežia na klasickom grok-imagine-video. Upraví klipy do 8,7 sekundy a vráti najviac 720p. Predĺženie pridá 2 až 10 sekúnd.",
    specs:
      "Klipy od 1 do 15 sekúnd, 480p až 1080p, 9 pomerov strán, zvuková stopa predvolene. Žiadny parameter kamery ani pohybu: pohyb vzniká z promptu.",
    hereFirstOnly:
      "Na {{appName}} beží {{grokName}} cez trasu, ktorá prijme iba prvý záber, do {{grokMax}} sekúnd. Posledný záber, kľúčové zábery, referencie z viacerých obrázkov, úpravy a predĺženie sú funkcie API xAI, ktoré pre Grok neposúvame. Alternatívy nižšie pokryjú prvý aj posledný záber, dlhé zábery a úpravy z toho istého zostatku.",
    hereBookends:
      "Na {{appName}} prijme {{grokName}} prvý aj posledný záber, do {{grokMax}} sekúnd. Kľúčové zábery, referencie z viacerých obrázkov, úpravy a predĺženie sú funkcie API xAI, ktoré pre Grok neposúvame.",
  },
  table: {
    title: "Grok Imagine a {{count}} alternatív na jednom mieste",
    intro:
      "Naživo z nášho registra video modelov. Kliknutím na názov otvoríte stránku modelu.",
    colModel: "Model",
    colFirst: "Prvý záber",
    colLast: "Posledný záber",
    colFootage: "Upravuje video",
    colAudio: "Vlastný zvuk",
    colMax: "Najdlhší klip",
    colPrice: "Jeden klip",
    yes: "Áno",
    no: "Nie",
    seconds: "{{seconds}} s",
    clip: "{{price}} ({{seconds}} s)",
    footnote:
      "Stĺpce záberov, videa a zvuku ukazujú, čo naše trasy dnes posúvajú, nie každú funkciu laboratória. Jeden klip je predvolená dĺžka požiadavky vrátane našej prirážky. Najdlhší klip je maximum na jednu požiadavku.",
  },
  controls: {
    title: "Vyberte podľa kontroly, ktorú potrebujete",
    intro: "Šesť funkcií, ktoré v Groku chýbajú. Kto ktorú má.",
    bookendsTitle: "Prvý a posledný záber",
    bookends:
      "Tu {{bookendNames}} prijmú prvý aj posledný záber. Vy určíte, kde záber začína a končí, model doplní pohyb medzi nimi. Grok Imagine 1.5 to robí v API xAI, nie cez našu trasu.",
    longTitle: "Dlhé zábery naraz",
    long: "Najdlhší jednotlivý klip tu: {{longestName}}, do {{longestSeconds}} sekúnd. Modely na dlhé zábery v tomto zozname: {{longNames}}. Grok Imagine končí pri 15 sekundách.",
    referenceTitle: "Referencie pre tváre, štýl a hlas",
    reference:
      "Čo dokumentujú laboratóriá: Grok Imagine 1.5 prijme až 14 referenčných obrázkov. Alibaba uvádza pre Wan 3.0 viacero referenčných obrázkov, videí a zvukov. API H3 od MiniMax prijme až 9 obrázkov, 3 videá a 3 zvukové klipy ako referenciu, nie však spolu s režimom obrázok na video. ByteDance uvádza, že Seedance 2.0 používa obrázky, zvuk a video ako referencie.",
    referenceHere:
      "Tu generátor videa prijíma referenčné súbory: obrázok, klip alebo zvuk. Na trasách cez OpenRouter ich posúvame ako referenciu a model rozhodne, ako ich použije. Podporu podľa jednotlivých modelov zatiaľ nezverejňujeme, preto najprv skúste krátky, lacný klip. Ak nastavíte aj prvý alebo posledný záber, zábery majú prednosť a úloha beží ako obrázok na video.",
    motionTitle: "Kamera a pohyb",
    motion:
      "Žiadne z API, ktoré sme čítali, nemá parameter dráhy kamery. Pohyb vzniká z promptu: pomenujte pohyb, rýchlosť a smer. ByteDance uvádza, že Seedance 2.0 dokáže prevziať pohyb kamery z referenčného videa.",
    editTitle: "Zmena klipu, ktorý už máte",
    edit: "{{editNames}} berú existujúce video ako vstup. Slúžia na zmenu klipu namiesto tvorby nového.",
    audioTitle: "Zvuk v tom istom kroku",
    audio:
      "{{audioNames}} vedia vrátiť zvuk spolu s videom. Grok Imagine v xAI predvolene pridáva zvukovú stopu.",
  },
  example: {
    title: "Príklad: záber s prvým a posledným snímkom",
    intro: "Úloha s pevne danými oboma zábermi, zapísaná ako vstup.",
    filename: "zaber-dva-snimky.txt",
    prompt:
      "Prvý záber: fotka prázdneho prístavu za úsvitu (váš súbor)\nPosledný záber: ten istý prístav s červenou rybárskou loďou pri móle (váš súbor)\nPrompt: Pomalý nájazd z konca móla. Červená rybárska loď pripláva zľava a priviaže sa. Čajky, slabý vietor, pokojná voda. V zábere nikto.\nDĺžka: 8 sekúnd. Pomer strán: 16:9.",
    step1:
      "Otvorte generátor videa a vyberte model s Áno v oboch stĺpcoch záberov.",
    step2: "Nahrajte obe fotky ako prvý a posledný záber a vložte prompt.",
    step3:
      "Skúšobnú verziu urobte v najkratšej dĺžke na najlacnejšom vhodnom modeli, potom vygenerujte finálnu.",
    illustrative:
      "Toto je ukážkový vstup, ktorý sme napísali my. Vygenerovaný klip neukazujeme: výsledok závisí od modelu aj behu.",
  },
  wan: {
    title: "Je Wan 3.0 bez cenzúry?",
    intro: "Nie. Prečo, vysvetľujú tri fakty.",
    weights:
      "Wan 3.0 je dostupný iba cez API. Alibaba ho ponúka v Model Studio ako wan3.0-video a wan3.0-video-prime: 2 až 30 sekúnd, do 1080p, so zvukom.",
    open: "Váhy Wan 3.0 sa nedajú stiahnuť. Alibabin GitHub Wan-Video k {{date}} nemá repozitár Wan 3.0. Najnovší otvorený generačný model Wan je tam Wan 2.2 pod licenciou Apache 2.0.",
    here: "Wan 3.0 tu beží cez hostovanú trasu, do {{wanMax}} sekúnd, s prvým aj posledným záberom a zvukom. Ako každý video model u nás je za moderáciou svojho poskytovateľa.",
    callout:
      "Bez cenzúry na {{appName}} znamená chatové a obrázkové modely. Video beží na mainstreamových modeloch s filtrami ich poskytovateľov, vrátane Wan 3.0. Bez moderácie hostiteľa bežia iba otvorené váhy na vlastnom hardvéri.",
  },
  limits: {
    title: "Obmedzenia na rovinu",
    intro: "Dobré vedieť, kým minete kredity.",
    filters:
      "Každý video model tu pochádza z mainstreamového laboratória a beží za moderáciou svojho poskytovateľa. Explicitný sexuálny obsah, skutočné verejné osobnosti, maloletí a krvavé násilie môžu byť odmietnuté ešte pred vami. Neúspešná úloha nič nestojí.",
    reference:
      "Referenčné súbory musia byť pre poskytovateľa dostupné. Odkaz na webovú stránku alebo zablokovaný server zlyhá.",
    time: "Klip trvá približne minútu až niekoľko minút.",
    changes:
      "Video API sa menia rýchlo. Funkcie laboratórií vyššie sme overili {{date}}. Skôr než na nich postavíte, pozrite si ich dokumentáciu.",
  },
  faq: {
    title: "Časté otázky",
    best: {
      q: "Aká je najlepšia alternatíva ku Groku pre video?",
      a: "Tá, ktorá má kontrolu, čo vám chýba. Prvý a posledný záber: {{bookendNames}}. Dlhé zábery: {{longestName}}, do {{longestSeconds}} sekúnd. Úprava existujúcich klipov: {{editNames}}. Všetky bežia z jedného zostatku na {{appName}}.",
    },
    bookends: {
      q: "Existuje alternatíva ku Grok Imagine s prvým a posledným záberom?",
      a: "Áno. Tu {{bookendNames}} prijmú oba. Grok Imagine 1.5 to podporuje vo vlastnom API xAI.",
    },
    here: {
      q: "Môžem na {{appName}} používať Grok Imagine na video?",
      a: "Áno. {{grokName}} tu beží do {{grokMax}} sekúnd s obrázkom ako prvým záberom. Kľúčové zábery, referencie z viacerých obrázkov, úpravy a predĺženie sú funkcie xAI, ktoré pre Grok neposúvame.",
    },
    wan: {
      q: "Je Wan 3.0 bez cenzúry?",
      a: "Nie. Wan 3.0 je hostovaný API model od Alibaby bez verejných váh. Každý poskytovateľ ho prevádzkuje s moderáciou, my tiež. Bez cenzúry na {{appName}} znamená chatové a obrázkové modely.",
    },
    local: {
      q: "Môžem spustiť Wan 3.0 lokálne?",
      a: "K {{date}} nie: Alibabin GitHub Wan-Video neobsahuje váhy Wan 3.0. Najnovší otvorený generačný model Wan je tam Wan 2.2 pod licenciou Apache 2.0.",
    },
    reference: {
      q: "Ktorý video model prijme referenčné video?",
      a: "V API laboratórií: Wan 3.0 a MiniMax H3 prijímajú referenčné videá a podľa ByteDance Seedance 2.0 z nich preberá pohyb kamery. U nás referenčné klipy prechádzajú na trasách OpenRouter. Testujte krátkym klipom, podporu podľa modelov zatiaľ nezverejňujeme.",
    },
    compareLink: "Všetky AI generátory videa u nás v porovnaní",
    grokChatLink: "Alternatívy ku Groku na chat",
    imageLink: "Necenzurovaný AI generátor obrázkov: modely a ceny naživo",
  },
  sources: {
    title: "Zdroje",
    intro:
      "Externé fakty na tejto stránke, overené {{date}}. Podpora záberov, dĺžky klipov a ceny pochádzajú z nášho registra video modelov.",
    xaiGeneration:
      "Dokumentácia xAI, generovanie videa: modely, 1 až 15 sekúnd, rozlíšenia, pomery strán, posledný záber a kľúčové zábery pri 1.5, zvuk predvolene, úpravy a predĺženie.",
    xaiReference:
      "Dokumentácia xAI, referencie na video: až 14 referenčných obrázkov pri 1.5, 7 pri klasickom modeli, prednastavené referenčné hlasy.",
    wanDocs:
      "Alibaba Cloud Model Studio, generovanie videa: wan3.0-video a wan3.0-video-prime, prvý a posledný záber, referencie, 2 až 30 sekúnd, zvuk.",
    wanGithub:
      "Wan-Video na GitHube: otvorené repozitáre po Wan 2.2 (Apache 2.0), žiadny Wan 3.0.",
    minimax:
      "Dokumentácia API MiniMax, generovanie videa V2: prvý a posledný záber, až 9 obrázkov, 3 videá a 3 zvukové klipy ako referencia.",
    seedance:
      "ByteDance Seed, Seedance 2.0: obrazové, zvukové a video referencie pre herecký výkon, svetlo, tieň a pohyb kamery.",
    openrouter:
      "Dokumentácia OpenRouter, generovanie videa: obrázky záberov a referenčné vstupy, zábery majú prednosť.",
    own: "Naša strana: register video modelov a logika trás a účtovania generátora, čítané naživo pri vykreslení stránky.",
  },
  cta: {
    title: "Vyberte kontrolu. Natočte záber.",
    subtitle:
      "Každý model z tabuľky beží v generátore videa z jedného zostatku. Lacné skúšky, finálna verzia nakoniec.",
    create: "Otvoriť generátor videa",
    models: "Porovnať všetky modely",
  },
};
