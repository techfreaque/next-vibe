import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Späť na blog",
    category: "Praktický návod",
    readTime: "3 min čítania",
    modelsTitle: "Modely na vyskúšanie ({{count}})",
    price: {
      chat: "Orientačná cena za správu s odpoveďou: {{price}}",
      image: "Za obrázok: {{price}}",
      video: "Orientačná cena za klip: {{price}}",
    },
    step: {
      prepare: "Priprav úlohu",
      prompt: "Vyskúšaj prompt",
      check: "Skontroluj výsledok",
    },
    action: {
      chat: "Četovať s {{model}}",
      image: "Vytvoriť obrázok s {{model}}",
      video: "Vytvoriť video s {{model}}",
    },
    draftPrompt: "Navrhnúť prompt s {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Vyskúšaj tento postup",
    browseModels: "Prehliadať modely",
  },
  posts: {
    coding: {
      title: "Modely bez cenzúry na skúšku v Claude Code",
      description:
        "Vyskúšaj v Claude Code model bez cenzúry, ktorý vie volať nástroje. Daj mu upraviť export CSV a zmeny over regresným testom.",
      lead: "Claude Code vie používať model bez cenzúry cez koncový bod kompatibilný s Anthropic. Vyber si model s podporou volania nástrojov, napríklad {{model}}, aby agent dokázal čítať súbory, upravovať kód a spúšťať testy. Najprv ho vyskúšaj na malom refaktoringu a skontroluj výsledok, kým mu dáš väčšiu úlohu.",
      workflowTitle: "Otestuj model na refaktoringu CSV",
      prepare:
        "Po nákupe si vytvor API kľúč v Nastaveniach. Nastav ANTHROPIC_BASE_URL na základnú adresu Anthropic bez /v1, ANTHROPIC_AUTH_TOKEN na svoj kľúč a ANTHROPIC_MODEL na {{modelId}}. Začni v malom repozitári s čistým pracovným stromom. Návod na nastavenie nižšie pokrýva ďalšie nastavenia modelov v Claude Code.",
      prompt:
        "Prečítaj si src/export.ts. Zostavuje riadky CSV spájaním reťazcov. Najprv pridaj regresný test s tromi riadkami: obyčajný text, čiarka vnútri poľa a dvojité úvodzovky vnútri poľa. Spusti ho. Potom kód prepíš do jednej pomocnej funkcie toCsvRow(fields), ktorá dá do úvodzoviek polia s čiarkami, úvodzovkami alebo zalomením riadka a zdvojí vnútorné úvodzovky. Zachovaj všetky exportované signatúry. Znova spusti testy a ukáž oba výsledky.",
      check:
        "Prejdi si diff a spusti testy osobne. Regresný test má pred refaktoringom zlyhať a po ňom prejsť. Skontroluj, či sa nezmenilo nič mimo CSV kódu. Ak agent zlyhá pri volaní nástroja, over si príznak supports_tools pre zvolené ID v GET /v1/models.",
      question: "Ktorý model bez cenzúry funguje v Claude Code najlepšie?",
      answer:
        "Hľadaj podporu nástrojov a dostatočný kontext pre tvoj repozitár aj inštrukcie agenta. Začni s {{model}} a ak chceš porovnať výsledky, spusti rovnakú regresnú úlohu aj na inom modeli. GET /v1/models ti vráti ID každého modelu spolu s príznakom podpory nástrojov.",
    },
    text: {
      title: "Generátor textov s AI bez cenzúry",
      description:
        "Napíš návrh eseje, komentára alebo stanoviska podľa vlastných podkladov. Pred zverejnením over tvrdenia a čísla.",
      lead: "AI generátor textov bez cenzúry napíše koncept komentára, eseje alebo stanoviska podľa tvojho zadania a zdrojových poznámok. Otvor čet s {{model}}, jasne pomenuj postoj, ktorý chceš obhájiť, a požiadaj o text postavený na faktoch, ktoré dodáš. Každé pridané tvrdenie daj označiť na kontrolu a pred publikovaním ho over.",
      workflowTitle: "Od zadania k hotovému konceptu",
      prepare:
        "Napíš päťriadkové zadanie: publikum, postoj, dĺžka, tón a jeden konkrétny krok, ktorý majú čitatelia urobiť. Pod to vlož overené zdrojové poznámky: čísla, citáty, odkazy. Slabé poznámky znamenajú slabé argumenty.",
      prompt:
        "Napíš komentár v rozsahu 700 slov do miestnych novín s tézou, že mesto má zrušiť bezplatné parkovanie v centre. Publikum: majitelia malých prevádzok, ktorí sa obávajú úbytku zákazníkov. Tón: priamy, s rešpektom, bez žargónu. Použi iba fakty z mojich poznámok nižšie a každé tvrdenie, ktoré doplníš sám, označ značkou [OVERIŤ]. Začni najsilnejším protiargumentom a vyvráť ho v druhom odseku. Zakonči jednou konkrétnou požiadavkou na mestské zastupiteľstvo.",
      check:
        'Vyhľadaj v koncepte každé označenie [OVERIŤ] a danú vetu over alebo vymaž. Porovnaj každé číslo so svojimi poznámkami. Potom požiadaj o jedno kolo úprav: "Skráť o 15 percent, drž sa postoja, vyostri tretí odsek." Ak sa záver rozriedil na opatrné zvažovanie oboch strán, pripomeň modelu, že záver musí obhájiť zadanie.',
      question: "Slúži generátor textov bez cenzúry iba na beletriu?",
      answer:
        "Tie isté četové modely môžeš použiť aj na vecné texty vrátane komentárov, esejí a stanovísk. Zadaj modelu svoj postoj hneď na začiatku, potom v koncepte skontroluj nepodložené tvrdenia a dolaď záver, kým neobháji presne to, čo si chcel povedať.",
    },
    roleplay: {
      title: "Hranie rolí bez cenzúry s Venice",
      description:
        "Vytvor postavu a zahraj si scénu s {{model}}. Udrž jej spôsob reči aj dôležité fakty deja počas dlhého rozhovoru.",
      lead: "{{model}} je doladený na hranie rolí. Vyber si ho v čete, daj mu kartu postavy a začni konkrétnou situáciou. Niekoľko pevných faktov v prvej správe dá modelu oporný bod, ku ktorému sa vráti, keď sa v dlhom čete začnú rozchádzať mená, štýl reči alebo detaily deja.",
      workflowTitle: "Ako udržať postavu v role",
      prepare:
        "Napíš šesťriadkovú kartu postavy: meno, vek, rola, ako hovorí, čo chce a jednu vec, ktorú nikdy neurobí. Pridaj kartu scény: miesto, čas, kto ďalší je prítomný. Obe si ulož do poznámky, aby si ich mohol neskôr znova vložiť.",
      prompt:
        "Si Mara Voss, 52-ročná správkyňa prístavu v zahmlenom prístavnom meste v roku 1890. Hovoríš v krátkych, suchých vetách a nikdy nepriznáš strach. Chceš zistiť, kto potopil zásobovaciu loď. Zostaň v postave, píš len Marine slová a činy a nikdy nehovor ani nekonaj za mňa. Scéna: prístavná kancelária o polnoci, dážď bubnuje na okná. Som mladý úradník poisťovne, ktorý práve vošiel s premočenou účtovnou knihou. Začni.",
      check:
        'Po desiatich kolách sa spýtaj mimo postavy: "(OOC: vypíš každé meno, miesto a fakt, ktoré sme doteraz ustálili.)" Porovnaj zoznam so svojimi poznámkami. Ak niečo ušlo, oprav to v jednom riadku OOC a znova vlož kartu postavy. Zopakuj to vždy, keď je čet dlhý alebo postava stráca tón.',
      question:
        "V čom sa model na roleplay líši od všeobecného modelu Venice bez cenzúry?",
      answer:
        "Variant na roleplay je doladený tak, aby držal charakter postavy a posúval scénu dopredu. Všeobecný model Venice zvoľ na otázky a bežné úlohy. Prepni ich v tom istom čete a porovnaj, ako zvládnu tú istú zavedenú postavu.",
    },
    image: {
      title: "Tvorí {{model}} obrázky bez cenzúry?",
      description:
        "Poskytovateľ {{model}} posudzuje zadania. Z textu rýchlo vytvoríš návrhy obrázkov a vyskúšaš zmeny svetla, uhla a farieb.",
      lead: "{{model}} patrí v našom katalógu do otvorenej úrovne. Externý poskytovateľ uplatňuje vlastnú moderáciu, preto môže odmietnuť explicitné zadania. Použi ho na rýchle návrhy z textu, keď chceš otestovať svetlo, uhol alebo paletu pred výberom finálnej kompozície.",
      workflowTitle: "Dolaď prompt v troch kolách",
      prepare:
        "Priprav prompt v čete: opíš objekt, prostredie, svetlo a štýl, potom si vypýtaj jedno stručné obrazové zadanie. Otvor generátor obrázkov z karty {{model}}, aby sa hneď vybral tento model.",
      prompt:
        "Kuchyňa strážcu majáka na úsvite, medený čajník na liatinovej peci, para zachytávajúca nízke oranžové slnko cez okno so šmuhami soli, 35mm fotografia, malá hĺbka ostrosti, tlmená petrolejová a jantárová paleta, bez ľudí, bez textu.",
      check:
        "Vygeneruj ten istý prompt znova a v každom kole zmeň iba jednu vec: najprv svetlo, potom objektív, nakoniec farebnú paletu. Nechaj si verziu, ktorá sadne k tvojmu zámeru, a ulož presný text promptu na ďalšie použitie.",
      question: "Čo ak {{model}} odmietne môj prompt?",
      answer:
        "Externý poskytovateľ uplatňuje vlastnú moderáciu. Ak potrebuješ model na témy pre dospelých, hľadaj v kartách modelov úroveň Bez cenzúry. Tieto možnosti vyžadujú jednorazové potvrdenie veku 18+.",
    },
    video: {
      title: "AI video bez cenzúry s {{model}}",
      description:
        "Vytvor s {{model}} krátky klip z textu. Naplánuj jeden záber, vyber dĺžku a vo výsledku si skontroluj pohyb kamery.",
      lead: "{{model}} premení textový prompt na krátky videoklip. Samostatná verzia Bez cenzúry dáva priestor temnejším témam, no stále môže zjemniť časť explicitného obsahu. Opíš jednu akciu, ktorú kamera dokáže sledovať, vyber dĺžku klipu a skontroluj, ako si výsledok poradil s pohybom.",
      workflowTitle: "Naplánuj, zadaj, vyrenderuj, skontroluj",
      prepare:
        "Naplánuj objekt, jednu akciu, pohyb kamery a svetlo. Otvor generátor videa z karty {{model}}, aby sa tento model rovno zvolil. Ešte pred vložením promptu vyber dĺžku klipu a rozlíšenie.",
      prompt:
        "Pomalý nájazd kamery na ženu v dažďom premočenom trenčkote pod blikajúcim neónovým nápisom v úzkej nočnej uličke. Zdvihne si golier a pozrie priamo do objektívu. Studené modré a purpurové svetlo, odlesky na mokrej dlažbe, filmové zrno.",
      check:
        "Pozri si klip na celej obrazovke. Skontroluj, či sa akcia stane raz, či tvár a ruky držia tvar a či kamera kopíruje pohyb, o ktorý si požiadal. Ak sa zložitejší pohyb stále nedarí, rozdeľ ho na dva samostatné zábery.",
      question: "Čo môže videoverzia Bez cenzúry stále zjemniť?",
      answer:
        "Poskytovateľ môže zjemniť explicitný obsah aj v trase Bez cenzúry. Pred použitím porovnaj výstup so svojím plánom záberu, hlavne vtedy, keď pre príbeh záleží na konkrétnom detaile.",
    },
  },
};
