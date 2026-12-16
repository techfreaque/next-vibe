import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Súvisiace návody a porovnania",
  topics: {
    home: {
      title: "AI čet bez cenzúry: vyberte si model | {{appName}}",
      description:
        "Otvorte si AI čet bez cenzúry priamo v prehliadači s kreditmi pre hostí zdarma. Vyberte si model a históriu inkognito uchovajte v tomto zariadení.",
      heading: "Ako začať čet bez cenzúry?",
      answer:
        "Otvorte čet inkognito a vyberte si model bez cenzúry. Raz potvrďte, že máte aspoň 18 rokov. Bezplatné kredity pre hostí môžete minúť aj bez vytvorenia účtu.",
      link: "Otvoriť AI čet bez cenzúry",
    },
    guest: {
      title: "AI čet bez cenzúry a bez účtu: kredity zadarmo",
      description:
        "Vyskúšaj AI modely bez cenzúry priamo v prehliadači, bez e-mailu a karty. Mesačné kredity pre hostí a história v inkognito režime len v tomto zariadení.",
      heading: "Čo ak sa mi minú kredity pre hostí?",
      answer:
        "Kredity pre hostí sa obnovujú každý mesiac. Môžete počkať alebo si založiť bezplatný účet a získať ďalšie kredity. História inkognito zostáva v tomto prehliadači.",
      link: "Četovať bez registrácie",
    },
    api: {
      title: "API pre LLM bez cenzúry (2026): OpenAI a Anthropic SDK",
      description:
        "Volaj abliterované LLM, UncensoredLM a médiá cez OpenAI alebo Anthropic SDK. Živé ID modelov, ceny a ukážky kódu. Akýkoľvek nákup odomkne prístup k API.",
      heading: "Ako odošlem prvú požiadavku cez API?",
      answer:
        "Prístup k API získate po akomkoľvek nákupe. Vytvorte kľúč, nastavte v SDK adresu uvedenú nižšie a použite ID z tabuľky. Pred volaním modelu bez cenzúry raz potvrďte, že máte aspoň 18 rokov.",
      link: "Použiť API pre LLM bez cenzúry",
    },
    platforms: {
      title: "Najlepšie AI platformy bez cenzúry (2026)",
      description:
        "Porovnaj 14 AI platforiem bez cenzúry: Venice, NanoGPT, OpenRouter, Janitor AI, lokálne nástroje a {{appName}}. Reálne ceny, filtre, súkromie a API.",
      heading: "Ktorú platformu vyskúšať ako prvú?",
      answer:
        "Na rýchle vyskúšanie v prehliadači siahni po službe s kreditmi pre hostí zadarmo. Pre vývojárov rozhodujú ID modelov, ceny a podpora API. Ak chceš úplne lokálnu prevádzku, spusti modely cez Ollama alebo LM Studio.",
      link: "Porovnať platformy AI bez cenzúry",
    },
    gpt5: {
      title: "{{lab}} {{model}}: pôvodné parametre a aktuálny nástupca",
      description:
        "Hľadáš {{model}}? Pozri si pôvodné parametre a zisti, ako {{successor}} spracúva požiadavky odoslané pôvodnému modelu na {{appName}}.",
      heading: "Čo sa stane, keď dnes vyberieš GPT-5?",
      answer:
        "Otvor si stránku uvedeného nástupcu a pozri si dostupný model. Pôvodné požiadavky na GPT-5 v {{appName}} spracúva nástupca s vlastnou cenou, kontextovým oknom a nástrojmi. Údaje nižšie slúžia na porovnanie s pôvodným GPT-5.",
      link: "Pozrieť parametre GPT-5 a jeho nástupcu",
    },
    lustify: {
      title: "Lustify v8 online: obrázky z textu bez cenzúry",
      description:
        "Vyskúšaj Lustify v8 v prehliadači. Pozri si cenu za obrázok a zisti, ako napísať zadanie pre model bez cenzúry.",
      heading: "Ako napísať zadanie pre Lustify v8",
      answer:
        "Opíš motív, pózu, výrez, svetlo a štýl. Vygeneruj obrázok a potom meň vždy jeden detail, aby si videl, na čo model reaguje. Na úpravu existujúcej fotky vyber model na úpravu obrázkov.",
      link: "Pozrieť model Lustify v8 a cenu",
    },
    venice: {
      title: "Venice Uncensored 1.2 online: čet, cena a ID pre API",
      description:
        "Vyskúšaj Venice Uncensored 1.2 v čete. Pozri si cenu, kontextové okno a presné ID pre API. Porovnaj ho s verziou Role Play.",
      heading: "Ako vyskúšať Venice Uncensored 1.2?",
      answer:
        "Spusť čet z tejto stránky, ak chceš písať text alebo klásť otázky. Na dlhší rozhovor v role vyber samostatnú verziu Role Play. Na volanie modelu z kódu si skopíruj presné ID pre API zo špecifikácie.",
      link: "Pozrieť údaje o Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 a V4 Pro: parametre, nástupca a ceny",
      description:
        "Porovnaj DeepSeek R1 s V4 Pro. Zisti, ktorý model spracúva staré požiadavky na R1 a čo ponúka V4 Pro pri dlhých vstupoch.",
      heading: "DeepSeek R1 dnes: ktorý model použiť?",
      answer:
        "Ak chceš zopakovať výsledok R1, použi pôvodný model s rovnakými nastaveniami tam, kde je ešte dostupný. Na {{appName}} požiadavky na R1 preberá V4.1 Flash. Pri dlhých vstupoch porovnaj kontextové okná a zváž V4 Pro. Na čet bez cenzúry vyber V4.1 Flash Uncensored.",
      link: "Porovnať DeepSeek R1 s V4 Pro",
    },
    wan30: {
      title: "Je Wan 3.0 bez cenzúry? Pravidlá a cena za klip",
      description:
        "Wan 3.0 od Alibaba premení text alebo obrázok na video so zvukom dlhé až 30 sekúnd. Pozrite si, aké filtre platia na {{appName}} a koľko stojí jeden klip.",
      heading: "Je Wan 3.0 bez cenzúry?",
      answer:
        "Na {{appName}} nie. Wan 3.0 je v úrovni Otvorené: nepridávame vlastný filter, ale poskytovateľ si drží moderovanie a zamietnutá úloha nič nestojí. Pre video bez cenzúry na {{appName}} prepni na Seedance 2.5 Uncensored alebo Seedance 2.5 Flash Uncensored, na obrázky použi Lustify v8 či Chroma.",
      link: "Wan 3.0: filtre a cena za klip",
    },
    seedance25: {
      title: "Je Seedance 2.5 Flash bez cenzúry? Filtre a cena",
      description:
        "Seedance 2.5 Flash tvorí video so zvukom do 30 s. Porovnaj Otvorenú verziu so Seedance 2.5 Uncensored a Flash Uncensored na {{appName}}.",
      heading: "Je Seedance 2.5 Flash bez cenzúry?",
      answer:
        "Bežný Seedance 2.5 Flash patrí do úrovne Otvorené: platí moderovanie poskytovateľa a zamietnutý pokus nič nestojí. Na video bez cenzúry vyber na {{appName}} Seedance 2.5 Uncensored alebo Seedance 2.5 Flash Uncensored po jednorazovom potvrdení 18+.",
      link: "Seedance 2.5 Flash: filtre a cena",
    },
    seedream45: {
      title: "Seedream 4.5: pravidlá NSFW, cena obrázka, úpravy",
      description:
        "Seedream 4.5 od ByteDance generuje a upravuje obrázky z textu a referenčných fotiek. Pozrite si hranice NSFW, cenu za obrázok a možnosti bez cenzúry.",
      heading: "Vytvorí Seedream 4.5 obrázky NSFW?",
      answer:
        "Nedá sa na to spoľahnúť. Seedream 4.5 patrí do našej úrovne Otvorené: mierne filtre, pričom ByteDance aj hostiteľ si držia vlastné pravidlá obsahu, takže explicitné zadania môžu zamietnuť ešte u seba. My navrch žiadny filter nepridávame. Na explicitné obrázky prepnite na Lustify v8 alebo Chroma z úrovne Bez cenzúry. Seedream 5.5 je novšia verzia tohto modelu.",
      link: "Seedream 4.5: hranice NSFW a cena",
    },
    liberty: {
      title: "FreedomGPT Liberty online, bez inštalácie aplikácie",
      description:
        "Píšte si s FreedomGPT Liberty v prehliadači bez aplikácie a účtu FreedomGPT. Porovnajte ho s ďalšími modelmi bez cenzúry v jednom čete, s cenou za správu.",
      heading: "Je to aplikácia FreedomGPT?",
      answer:
        "Nie. {{appName}} prevádzkuje Liberty, vlastný model FreedomGPT, cez API od FreedomGPT, takže s ním píšete v prehliadači bez aplikácie aj účtu FreedomGPT. Na akom modeli je Liberty postavený, FreedomGPT neuvádza. Patrí do našej úrovne Bez cenzúry: raz potvrdíte, že máte aspoň 18 rokov, a potom jeho odpovede porovnáte s ďalšími modelmi bez cenzúry v tom istom vlákne.",
      link: "FreedomGPT Liberty v prehliadači",
    },
    arya: {
      title: "Gab AI Arya: online čet, ID v API a cena",
      description:
        "Píšte si s Gab AI Arya v prehliadači alebo ju volajte cez API ako gab-ai-arya. Porovnajte jej odpovede s UncensoredLM a bežnými modelmi v tom istom vlákne.",
      heading: "Dá sa Arya používať cez API?",
      answer:
        "Áno. Vlastné API Gab vyžaduje aktívny plán Plus. Na {{appName}} sprístupní API kompatibilné s OpenAI akýkoľvek nákup a Arya tam odpovedá pod ID modelu gab-ai-arya, cez vlastné API Gab. V prehliadači raz potvrdíte, že máte aspoň 18 rokov, a Aryu sa pýtate popri ďalších modeloch v jednom čete.",
      link: "Gab AI Arya: čet a API",
    },
    fable52: {
      title: "Claude Fable 5.2: parametre, cena a ID v API",
      description:
        "Claude Fable 5.2 je špičkový model Anthropic na uvažovanie s kontextom 1M tokenov. Pozrite si cenu za správu, vstupy a ID v API a potom si s ním píšte online.",
      heading: "Čo je Claude Fable 5.2?",
      answer:
        "Špičkový model Anthropic na uvažovanie, stavaný na hĺbkovú syntézu a plánovanie na mnoho krokov dopredu. Na {{appName}} nahrádza Fable 5.1: čety a volania API, ktoré uvádzajú Fable 5.1 alebo Fable 5, bežia na 5.2. Číta text aj obrázky, volá nástroje a zvládne 1M tokenov kontextu. Jeho ID v API je claude-fable-5.2. Filtre Anthropic si ponecháva; ak chcete odpovede bez nich, zvoľte model bez cenzúry.",
      link: "Claude Fable 5.2: parametre a cena",
    },
    deepseekR1: {
      title: "DeepSeek R1: parametre, nástupca a čet online",
      description:
        "DeepSeek R1 je otvorený model na uvažovanie z januára 2025. Jeho parametre, ktorý model dnes na {{appName}} vybavuje dopyty na R1 a kedy zvoliť V4 Pro.",
      heading: "Čo je DeepSeek R1 a čo ho nahradilo?",
      answer:
        "Otvorený model DeepSeek na uvažovanie z januára 2025: 671 miliárd parametrov, kontext 164 000 tokenov, len text. Na {{appName}} je to vyradený model: čety a volania API s R1 spracúva DeepSeek V4.1 Flash, lacná voľba na každý deň. Na dlhé uvažovanie zvoľte DeepSeek V4 Pro s kontextom 1 milión tokenov. Odpovede bez odmietania vám dá DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek R1: parametre a nástupca",
    },
    deepseekV4Pro: {
      title: "DeepSeek V4 online: čet s V4 Pro, cena a ID pre API",
      description:
        "Vyskúšaj model Pro z rodiny DeepSeek V4. Pozri si kontext, cenu a ID pre API a zisti, kedy vybrať DeepSeek Flash na čet bez cenzúry.",
      heading: "Ktorý model DeepSeek V4 si vybrať?",
      answer:
        "V4 Pro použi na dlhý text, kód alebo úlohy s volaním nástrojov. Na prvú skúšku otvor čet a daj mu vyriešiť jeden konkrétny problém. Na odpovede bez cenzúry prejdi na DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek V4 Pro: kontext 1M a API",
    },
    deepseekFlashUncensored: {
      title: "DeepSeek V4.1 Flash Uncensored: abliterovaný, online",
      description:
        "Četujte online s DeepSeek V4.1 Flash Uncensored: abliterovaný DeepSeek s kontextom 1M, vstupom obrázkov a API ID venice-deepseek-v4.1-flash-uncensored.",
      heading: "Čo je DeepSeek V4.1 Flash Uncensored?",
      answer:
        "Abliterovaná verzia DeepSeek V4.1 Flash od Venice.ai: bežný model, mierne upravený tak, aby sa prestal vyhýbať odpovediam. Rovnaký tréning aj pohľad na svet: rámec DeepSeek stále formuje politické odpovede. Číta obrázky, volá nástroje a zvládne kontext 1 milión tokenov. API ID: venice-deepseek-v4.1-flash-uncensored. Raz potvrdíte, že máte aspoň 18 rokov. Lacnejšia alternatíva bez cenzúry je GLM 5.3 Flash Uncensored.",
      link: "DeepSeek V4.1 Flash Uncensored v prehliadači",
    },
    glmFlashUncensored: {
      title: "GLM 5.3 Flash Uncensored: abliterovaný GLM, čet a API",
      description:
        "GLM 5.3 Flash Uncensored je GLM od Z.AI bez odmietania: MoE s 320 miliardami parametrov, kontext 1M, číta obrázky, volá nástroje. Čet online aj API.",
      heading: "Čo je GLM 5.3 Flash Uncensored?",
      answer:
        "GLM 5.3 Flash od Z.AI po abliterácii: odmietanie je preč, tréning aj pohľad na svet zostávajú, vrátane politiky. Mixture-of-experts s 320 miliardami parametrov číta obrázky, volá nástroje a zvládne kontext 1 milión tokenov; poskytujú ho Venice.ai, NanoGPT a ďalší hostitelia. API ID: glm-5.3-flash-uncensored. Raz potvrdíte, že máte aspoň 18 rokov. Na najťažšie uvažovanie prejdite na GLM 5.3 Uncensored.",
      link: "GLM 5.3 Flash Uncensored: čet a API",
    },
  },
};
