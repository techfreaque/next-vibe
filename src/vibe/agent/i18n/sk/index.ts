import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  media: {
    remotePrivateAddress:
      "Táto adresa je súkromná alebo lokálna, preto sa súbor nepodarilo načítať. Pošli verejný odkaz alebo nahraj súbor.",
    remoteHostUnknown:
      "Stránka {{host}} neexistuje, preto sa súbor nepodarilo načítať. Skontroluj odkaz.",
    remoteImageMissing:
      "Odkaz nevedie na obrázok. Nahraj obrázok alebo zadaj priamy odkaz na súbor.",
    balanceTooLow:
      "Stojí to {{cost}} kreditov a zostatok je {{balance}}. Nič sa nevytvorilo a nič sa neúčtovalo.",
    priceAboveAccepted:
      "Toto volanie stojí približne {{credits}} kreditov, schválených je {{accepted}}. Nič sa neúčtovalo. Opýtaj sa používateľa a zavolaj nástroj znova s vyšším limitom.",
    remoteBlocked:
      "Táto stránka púšťa len prehliadače a blokuje automatické sťahovanie, takže tento odkaz sa nedá načítať. Požiadaj používateľa, aby súbor nahral, alebo použi priamy odkaz na súbor zo stránky, ktorá sťahovanie povoľuje.",
    remoteAccessDenied:
      "Server odmietol stiahnutie. Nahraj súbor alebo pošli priamy verejný odkaz, ktorý funguje bez prihlásenia.",
    remoteSignInRequired:
      "Odkaz otvára prihlasovaciu stránku, takže súbor nie je zdieľaný verejne. Požiadaj používateľa, aby nastavil zdieľanie na „Ktokoľvek s odkazom“ alebo súbor nahral.",
    pdfInImageTool:
      "Tento nástroj pracuje s obrázkami. Priložte PDF k rozhovoru, ak chcete prečítať text. Na analýzu strany ju nahrajte ako obrázok.",
    fileUnavailable:
      "Tento súbor nie je dostupný. Bol odstránený alebo patrí do chatu, ku ktorému nemáš prístup. Použi súbor z tohto chatu alebo požiadaj o nové nahratie.",
    storedFilesHint:
      "V tomto chate nie je uložený súbor s takým ID. Tvoje súbory uložené tu, od najnovšieho:\n{{files}}\nSkopíruj presne jednu z týchto ciest.",
    unsupportedImageFormat:
      "Obrázok je súbor {{format}}, ktorý obrazové modely neprečítajú. Pošlite ho ako PNG, JPEG, GIF alebo WebP.",
  },
  chat: {
    models: {
      descriptions: {
        uncensoredLmV11:
          "Vlastný model Uncensored.ai s odlišným pohľadom na svet. Ostatné modely v tejto skupine vychádzajú z bežných modelov, ktorým sa upravilo odmietanie odpovedí. Tento model sa trénoval aj na knihách a dokumentoch vylúčených z hlavného prúdu internetu, takže pri politike prichádza aj s názormi mimo hlavného prúdu. Hodí sa na politiku, alternatívne pohľady a temnú fikciu o tabuizovaných témach. Rozpráva priamo, bez zjemňovania scén a poučovania. Volá nástroje, pracuje len s textom a má kontext 65 536 tokenov. Je experimentálny, nehodí sa na programovanie a sporné tvrdenia môže podávať rovnako sebaisto ako potvrdené fakty. Jeho tvrdenia si preto overte.",
        freedomgptLiberty:
          "Vlajkový model bez cenzúry od Age of AI, ktorý pomohol vytvoriť túto kategóriu četbotov. Vychádza z otvorených váh a je doladený na priame odpovede bez poučovania. Odpovedá rýchlo a pohotovo. Kontext má 32 000 tokenov. Pri práci s nástrojmi, programovaní a dôkladnej analýze je silnejší Qwen 3.6 Plus Uncensored. Ak hľadáte model s odlišným pohľadom na svet, skúste UncensoredLM.",
        gabAiArya:
          "Asistent od Gab bez cenzúry, ktorého výrobca otvorene profiluje pravicovo. Odpovedá bez bežných obsahových obmedzení. Má kontext 131 000 tokenov, spracúva obrázky aj video a volá nástroje. Vyberte si ho, ak vám vyhovuje jeho názorové zameranie. Vlastný pohľad ponúka aj UncensoredLM. V programovaní je slabší a výrobca nezverejnil jeho základný model.",
        gemini31ProPreviewCustomTools:
          "Predbežný variant Gemini 3.1 Pro pre vlastné nástroje. Uprednostňuje nástroje, ktoré zadáte, pred použitím Bash. Hodí sa pre programovacích agentov a úlohy s viacerými nástrojmi. Prijíma text, obrázky, video a zvuk. Kontext: 1 milión tokenov. Novší Gemini 4 Argon ponúka výkon triedy Pro za podobnú cenu.",
        gemini31FlashImagePreview:
          "Gemini 3.1 Flash Image od Googlu v predbežnej verzii. Vytvára a upravuje obrázky priamo v čete a v jednej odpovedi kombinuje text s obrázkami. Patrí medzi najlacnejšie obrazové modely v katalógu. Používa bežné obsahové filtre, nevolá nástroje a má kontext 64 000 tokenov. Nano Banana Pro stojí viac, ale lepšie zvláda zložité zadania a čistejšie vykresľuje text. Tento starší model nahradil Nano Banana 2.1 približne za polovicu ceny za obrázok.",
        gemini31FlashLitePreview:
          "Predbežný úsporný model od Googlu na spracovanie veľkého množstva požiadaviek. Hodí sa na preklad, zoraďovanie výsledkov, získavanie údajov a rýchle konverzácie. Prijíma text, obrázky, video a zvuk. Kontext: 1 milión tokenov. Na veľmi náročné uvažovanie sa nehodí. Stále stojí menej ako jeho nástupca Gemini 3.5 Flash Lite.",
        gemini35Flash:
          "Model radu Flash od Googlu sa pri programovaní a uvažovaní približuje rade Pro. Umožňuje nastaviť úroveň uvažovania a prijíma text, obrázky, video a zvuk. Kontext: 1 milión tokenov. Novší Gemini 3.8 Flash stojí približne polovicu.",
        gemini3Flash:
          "Prvý model radu Gemini 3 Flash od Googlu. Rýchlo programuje a zvláda bežné uvažovanie. Prijíma text, obrázky, video a zvuk. Kontext: 1 milión tokenov. Je lacnejší ako jeho novší nástupca Gemini 3.8 Flash.",
        deepseekV32:
          "Model DeepSeek s otvorenými váhami z konca roka 2025. Riedka pozornosť znižuje cenu pri dlhom kontexte. Architektúra MoE má 671 miliárd parametrov. Model dobre programuje a analyzuje za nízku cenu. Spracúva len text. Novší DeepSeek V4.1 Flash stojí ešte menej.",
        deepseekV4Pro:
          "Vlajkový model DeepSeek s otvorenými váhami a licenciou MIT. Architektúra MoE má 1,6 bilióna parametrov, z toho 49 miliárd aktívnych. Zvláda dôkladné uvažovanie, náročné programovanie, analýzu celého projektu a prácu agentov vo viacerých krokoch. Volá nástroje, pracuje len s textom a má kontext 1 milión tokenov. Stojí zlomok ceny Claude Opus 5.5. Na rýchle bežné úlohy je lacnou voľbou DeepSeek V4.1 Flash.",
        deepseekV4Flash:
          "Rýchly model Flash od DeepSeek s architektúrou MoE a 284 miliardami parametrov. Dobre programuje, má kontext 1 milión tokenov a jedna správa stojí takmer nič. Spracúva len text. Nástupca DeepSeek V4.1 Flash stojí rovnako.",
        gpt55:
          "Bývalý špičkový univerzálny model OpenAI. Dobre uvažuje, programuje a analyzuje. Prijíma text aj obrázky a má kontext 1 milión tokenov. Patrí medzi drahšie modely. GPT-6.1 Sol zvláda rovnaké úlohy za výrazne nižšiu cenu. Slabšou stránkou je hranie rolí.",
        gpt55Pro:
          "Variant GPT-5.5 Pro s rozšíreným uvažovaním. Pri ťažkých a kritických úlohách využíva viac výpočtového výkonu. Patrí medzi najdrahšie modely v katalógu a oplatí sa najmä tam, kde nesprávna odpoveď stojí viac než jedna správa. Novší GPT-6 Astra stojí približne tretinu.",
        gpt54Pro:
          "Variant GPT-5.4 Pro s najvyšším výpočtovým rozpočtom na náročné uvažovanie, výskum a kritické analýzy. Má kontext 1 milión tokenov. Odpovedá pomaly a patrí medzi najdrahšie. GPT-6 Astra zvláda podobnú prácu asi za tretinu ceny.",
        gpt54:
          "Model OpenAI, ktorý priniesol programovanie na úrovni Codex do hlavného radu GPT. Prijíma obrázky, má kontext 1 milión tokenov a hodí sa na dlhé dokumenty, programovanie a analýzu. GPT-6.1 Sol je novší, má vyššie hodnotenie a stojí menej za správu.",
        gpt53Codex:
          "Špecialista OpenAI na programovanie s agentmi. Zvláda dlhé vývojové úlohy s nástrojmi, refaktorovanie aj ladenie. Kontext má 400 000 tokenov. Je silný v programovaní, slabší v tvorivom písaní a hraní rolí. GPT-6.1 Sol zvláda programovanie za podobnú cenu a má širšie využitie.",
        gpt53Chat:
          "GPT-5.3 Chat. Aktualizovaný konverzačný model ChatGPT. Odpovedá presnejšie, lepšie zohľadňuje kontext a menej odmieta alebo pridáva zbytočné výhrady.",
        gpt52Pro:
          "GPT-5.2 s rozšíreným uvažovaním na najťažšie úlohy, napríklad dôkladný výskum, zložitú matematiku a starostlivú kontrolu kódu. Odpovedá pomaly a je veľmi drahý. Novší model triedy Pro, GPT-6 Astra, stojí výrazne menej než polovicu.",
        gpt52:
          "Všestranný model OpenAI z konca roka 2025 na odborné úlohy, najmä programovanie, dlhé dokumenty a štruktúrovanú analýzu. Prijíma obrázky a má kontext 400 000 tokenov. Je spoľahlivý a GPT-6.1 Sol je novšou možnosťou za podobnú cenu.",
        gpt52_chat:
          "Rýchly konverzačný variant GPT-5.2 v štýle ChatGPT. Odpovedá bez dlhého uvažovania a má kontext 128 000 tokenov. Hodí sa na bežné rozhovory a prvé návrhy textov. Má kratší kontext než ostatné varianty. GPT-6.1 Terra zvláda rovnaké úlohy asi za polovicu ceny.",
        dolphin3_0_r1_mistral_24b:
          "Dolphin 3.0 R1 Mistral 24B je veľký jazykový model bez cenzúry založený na Mistral.",
        dolphinLlama3_70B:
          "Dolphin Llama 3 70B je veľký jazykový model bez cenzúry založený na Llama 3.",
        ownServer: "Model na serveri, ktorý pripojila táto inštalácia.",
        veniceUncensored:
          "Model bez cenzúry od Venice vychádza z Dolphin Mistral 24B. Má veľmi nízku mieru odmietania, hodí sa na fikciu a voľné rozhovory bez cenzúry. Prijíma obrázky, má kontext 128 000 tokenov a stojí málo. Doladenie odstránilo odmietanie odpovedí, no zachovalo pohľad modelu Mistral pri politike a temných scénach. Odlišný pohľad ponúka UncensoredLM. Na programovanie a náročnú analýzu je vhodnejší Qwen 3.6 Plus Uncensored.",
        veniceUncensoredRoleplay:
          "Model od Venice s 24 miliardami parametrov, doladený na hranie rolí bez odmietania. Postavy si držia spôsob reči aj počas dlhých príbehov, ktoré model neprerušuje poučovaním. Prijíma obrázky a má kontext 128 000 tokenov. Zachováva pohľad základného modelu. UncensoredLM ide ďalej pri najtemnejších a tabuizovaných témach. Tento model vyniká v dlhých príbehoch a práci s obrázkami. Na analýzu a programovanie vyberte iný model.",
        gemma4Uncensored:
          "Model Gemma 4 od Googlu s architektúrou MoE a 26 miliardami parametrov v upravenej verzii od Venice bez cenzúry. Je rýchly, lacný, spracúva obrázky a volá nástroje. Kontext má 256 000 tokenov. Pri citlivých témach odpovie, pričom si zachováva pohľad z tréningu Googlu. Na náročnejšie uvažovanie bez odmietania ponúka GLM 5.3 Flash Uncensored vyšší výkon za trochu vyššiu cenu.",
        qwen36PlusUncensored:
          "Model Qwen 3.6 Plus od Alibaby s odstráneným odmietaním cez Venice. Patrí medzi najsilnejšie modely bez cenzúry na programovanie a analýzu. Spracúva obrázky, volá nástroje a má kontext 256 000 tokenov. Zachováva pohľad pôvodného modelu. Odlišný politický pohľad ponúka UncensoredLM. Stojí viac ako modely Flash. Ďalšou výkonnou možnosťou je GLM 5.3 Uncensored s kontextom 1 milión tokenov a textovým vstupom.",
        glm47FlashHeretic:
          "GLM 4.7 Flash s odstráneným odmietaním. Odpovedá rýchlo, volá nástroje a jedna správa stojí pár centov. Hodí sa na četovanie bez cenzúry aj tvorivé písanie. Tréning a pohľad základného GLM zostali rovnaké. Pri dôkladnej analýze je slabší. Novší a schopnejší GLM 5.3 Flash Uncensored stojí o niečo viac.",
        mimoV26FlashAbliterated:
          "MiMo V2.6 Flash od Xiaomi s odstráneným odmietaním. Je rýchly, spracúva obrázky, volá nástroje a má kontext 1 milión tokenov. Hodí sa na veľké množstvo úloh bez cenzúry. Rýchlosť uprednostňuje pred hĺbkou a zachováva pohľad základného modelu. Pri podobných úlohách stojí viac ako dvojnásobok ceny GLM 5.3 Flash Uncensored.",
        glm54Obliteratus:
          "Necenzurovaná verzia GLM od Obliteratus na analýzu kódu a obrázkov. Dokáže používať nástroje a prispôsobiť hĺbku uvažovania.",
        museGlimmer15Abliterated:
          "Necenzurovaná verzia Muse od UncensoredLabs na písanie a rozvíjanie nápadov. Spracúva obrázky a používa nástroje.",
        glm54UncensoredPromo: "Bezplatná ponuka sa skončila.",
        cyberSeek1214:
          "Necenzurovaný model od DealignAI (build zo 14. decembra) na obrannú kontrolu kódu. Dokáže analyzovať snímky obrazovky, vysvetliť kód a usporiadať zistenia.",
        hy41FlashUncensored:
          "Necenzurovaný textový model odvodený od modelu Tencent, ktorý prevádzkuje Lyber. Zvláda rýchle rozhovory a volanie nástrojov.",
        mistral5NanoAbliterated:
          "Necenzurovaná verzia Mistralu od UncensoredLabs na rýchle návrhy textu a otázky k obrázkom. Dokáže uvažovať a používať nástroje.",
        glm54Abliterated:
          "Samostatná verzia GLM upravená abláciou na dlhé rozhovory a kontrolu kódu. Prijíma obrázky a používa nástroje.",
        arlen1:
          "Necenzurovaný model od Abliteration postavený na Kimi pre dlhšie technické úlohy. Číta diagramy, analyzuje kód a používa nástroje.",
        deepSeek1214Arnict:
          "Samostatná necenzurovaná verzia buildu zo 14. decembra od Arnict na priame odpovede. Spracúva obrázky a používa nástroje s vypnutým režimom uvažovania.",
        deepSeek1214ArnictThinking:
          "Samostatná necenzurovaná verzia buildu zo 14. decembra od Arnict so zapnutým režimom uvažovania. Spracúva obrázky a používa nástroje.",
        qwen3CoderNextTee:
          "Programátorský asistent na prácu s textom a nástrojmi. NanoGPT pred odoslaním požiadavky overí chránené hardvérové prostredie.",
        mistralNemoTee:
          "Ľahký textový asistent na bežné pokyny a používanie nástrojov. NanoGPT pred odoslaním požiadavky overí chránené hardvérové prostredie.",
        qwen3Vl30bTee:
          "Model na spracovanie pokynov, snímok obrazovky a dokumentov pomocou nástrojov. NanoGPT pred odoslaním požiadavky overí chránené hardvérové prostredie.",
        kimiK32Flash:
          "Rýchly model na uvažovanie nad textom, obrázkami a videom. Pri analýze vizuálnych materiálov môže používať nástroje.",
        ling33Flash:
          "Model na dlhé rozhovory, programovanie a otázky k obrázkom. Režim uvažovania je predvolene zapnutý a dá sa vypnúť.",
        hy41Flash:
          "Rýchly model od Tencent na otázky k obrázkom, uvažovanie a používanie nástrojov.",
        hy41FlashTee:
          "Model od Tencent, ktorý uvažuje, spracúva obrázky a používa nástroje. NanoGPT pred odoslaním požiadavky overí chránené hardvérové prostredie.",
        claudeOpus56:
          "Vlajkový model od Anthropic na zložité uvažovanie, kontrolu kódu a dlhšiu prácu s nástrojmi. Prijíma text aj obrázky.",
        claudeSonnet56:
          "Model od Anthropic na každodenné písanie, programovanie a prácu s nástrojmi. Prijíma text aj obrázky.",
        glm54Uncensored:
          "GLM 5.4, nová vlajková loď Z.ai, bez odmietnutí. Kód, dlhé texty, analýza a nástroje, pred odpoveďou premýšľa. Rozumie obrázkom, kontext 1M. Drahší než GLM 5.3 Uncensored, ktorý číta len text. Na politické postoje proti hlavnému prúdu zvoľ UncensoredLM.",
        glm53Uncensored:
          "Plný model GLM 5.3 od Z.AI s odstráneným odmietaním. Silná voľba bez cenzúry na programovanie, dlhé texty, analýzu a volanie nástrojov. Kontext má 1 milión tokenov. Pri politike zachováva pohľad základného GLM. Názory mimo hlavného prúdu ponúka UncensoredLM. Model je experimentálny, spracúva len text a je pomalší ako modely Flash. Na bežné úlohy je rýchlejší a lacnejší GLM 5.3 Flash Uncensored.",
        glm53FlashUncensored:
          "GLM 5.3 Flash od Z.AI s odstráneným odmietaním a architektúrou MoE s 320 miliardami parametrov. Je rýchly, lacný, spracúva obrázky a volá nástroje. Kontext má 1 milión tokenov. Hodí sa na každodennú prácu bez cenzúry a zachováva pohľad základného GLM aj pri politike. Odlišný pohľad ponúka UncensoredLM. Pri najťažších úlohách uvažovania zvoľte plný GLM 5.3 Uncensored.",
        veniceLustifyV8:
          "Variant SDXL od Venice.ai doladený na fotorealistický obsah pre dospelých. Obrázky nerozmazáva a neodmieta zadania. Patrí medzi najlacnejšie obrazové modely. Silnou stránkou je zobrazenie ľudského tela. V textoch v obrázkoch, zložitých scénach a rozmanitosti štýlov je slabší než Chroma.",
        veniceChroma:
          "Model s otvorenými váhami od Venice.ai vychádza z FLUX.1 schnell a bol pretrénovaný bez cenzúry. Zvláda dlhé zadania a rôzne výtvarné štýly vrátane explicitného obsahu. Cena za obrázok je nízka. Lustify v8 je viac zameraný na fotorealistickú nahotu. Tento model prijíma len text. Na úpravu existujúceho obrázka použite Qwen Edit Uncensored.",
        veniceQwenEdit:
          "Model od Venice.ai na úpravu obrázkov bez cenzúry vychádza z radu Qwen od Alibaby. Pridajte referenčný obrázok a pokyn na výmenu prvkov, zmenu štýlu, oblečenia alebo celej scény. Model obrázky nerozmazáva ani neodmieta pokyny. Stojí viac ako Chroma alebo Lustify v8, ktoré tvoria obrázky len z textu.",
        veniceFireredImageEdit:
          "Editor obrázkov od Venice.ai sa riadi slovným zadaním. Mení určené časti obrazu a ostatné zachováva. Patrí do kategórie bez cenzúry a neodmieta zadania. Označenie pre explicitný výstup má Qwen Edit Uncensored. Oba modely stoja rovnako, takže pri zložitých úpravách sa oplatí vyskúšať oba.",
        claudeOpus45:
          "Prvý cenovo dostupnejší Opus od Anthropicu vyšiel v novembri 2025. Vo svojej dobe patril medzi špičkové modely na programovanie a prácu s agentmi. Vyniká pri dôslednom písaní a zložitom kóde. Kontext má 200 000 tokenov. Pri kontroverzných témach je opatrný. Claude Opus 5.5 je novší a lacnejší.",
        claudeOpus46:
          "Opus od Anthropicu z februára 2026 bol prvým modelom radu s kontextovým oknom 1 milión tokenov. Zvláda dlhé programovanie s agentmi, dôkladnú analýzu a presné písanie. Patrí medzi drahšie modely a používa bežné filtre. Pri kontroverzných témach je opatrný. Claude Opus 5.5 je novší a lacnejší.",
        claudeOpus47:
          "Opus z roku 2026 medzi verziami 4.6 a 4.8. Zvláda dôkladné uvažovanie, zložité programovanie a dlhé texty s kontextom 1 milión tokenov. Patrí medzi drahšie modely a pri kontroverzných témach je opatrný. Nahradil ho Claude Opus 5.5 s nižšou cenou za správu.",
        claudeOpus48:
          "Posledné vydanie Opus 4 je určené na dlhú prácu agentov, zložité programovanie a veľmi dlhé výstupy. Prijíma obrázky a má kontext 1 milión tokenov. Patrí medzi drahšie modely, používa bežné obsahové filtre a pri kontroverzných témach je opatrný. Claude Opus 5.5 je novší a lacnejší.",
        claudeSonnet46:
          "Sonnet od Anthropicu zo začiatku roka 2026 vylepšil programovanie, prácu agentov a kancelárske úlohy oproti verzii 4.5. Má kontext 1 milión tokenov. Používa bežné filtre a pri kontroverzných témach je opatrný. Nahradil ho Claude Sonnet 5.5 s nižšou cenou za správu.",
        claudeHaiku45:
          "Malý model od Anthropicu z októbra 2025. Rýchlo odpovedá, dobre zvláda bežné programovanie a spracúva obrázky. Kontext má 200 000 tokenov. Používa bežné filtre a pri kontroverzných témach je opatrný. Claude Haiku 5.5 stojí približne desatinu.",
        glm5_1:
          "Programovací model od Z.AI na dlhé úlohy. Podľa výrobcu vie na jednej úlohe pracovať celé hodiny. Dobre plánuje, programuje a zvláda prácu agentov s viacerými krokmi. Pracuje len s textom, má otvorené pravidlá pre obsah a kontext 200 000 tokenov. Novší GLM-5.3 stojí zlomok ceny, ale patrí do nižšej výkonovej triedy. Výkonnejšou otvorenou voľbou je Kimi K3.",
        glm5: "Vlajkový model od Z.AI s otvorenými váhami zo začiatku roka 2026. Je určený na návrh systémov a dlhú prácu agentov. Dobre uvažuje a programuje, spracúva len text a má otvorené pravidlá pre obsah. Kontext má 200 000 tokenov. Novší GLM-5.3 je oveľa lacnejší, ale patrí do nižšej výkonovej triedy. Výkonnejšou otvorenou alternatívou je Kimi K3.",
        glm5Turbo:
          "Rýchlejší GLM-5 doladený na opakované kroky agentov. Rýchlo generuje odpovede, presne rozdeľuje úlohy na kroky a dlhšie si drží ich smer. Hodí sa na automatizáciu s častým volaním nástrojov. Pracuje len s textom, má otvorené pravidlá pre obsah a kontext 200 000 tokenov. GLM-5.3 zvláda podobnú prácu za zlomok ceny.",
        glm46:
          "Vydanie Z.AI zo septembra 2025 rozšírilo kontext na 200 000 tokenov a zlepšilo programovanie aj prácu s agentmi. Je to všestranný dvojjazyčný model s otvorenými pravidlami pre obsah a textovým vstupom. GLM-5.3 je novší a lacnejší.",
        glm47:
          "Čínsko-anglický model od Z.AI z decembra 2025. Programuje a uvažuje lepšie ako verzia 4.6. Hodí sa na četovanie, analýzu a úlohy agentov. Spracúva len text, má otvorené pravidlá pre obsah a kontext 200 000 tokenov. Novší GLM-5.3 stojí približne štvrtinu.",
        glm47Flash:
          "Malý a rýchly GLM 4.7 patrí medzi najlacnejšie modely v ponuke. Hodí sa na rýchle rozhovory, jednoduché volania nástrojov a hromadné spracovanie textu. Kontext má 200 000 tokenov. Pri dôkladnom uvažovaní je slabší. Novší GLM-5.3 Flash stojí približne dvojnásobok.",
        kimiK2:
          "Model Moonshot AI s otvorenými váhami z júla 2025. Architektúra MoE má bilión parametrov. Presadil sa programovaním a volaním nástrojov agentmi. Je rýchly, spracúva len text, má otvorené pravidlá pre obsah a kontext 262 000 tokenov. Nemá režim rozšíreného uvažovania. Novší vlajkový Kimi K3 stojí približne dvojnásobok.",
        kimiK2_5:
          "Kimi od Moonshot AI z januára 2026 je multimodálny a prijíma obrázky. Dobre programuje s dlhým kontextom, premieňa snímky obrazovky na kód a zvláda tvorivé písanie. Má otvorené pravidlá pre obsah a kontext 262 000 tokenov. Kimi K3 je novší, ale stojí približne dvojnásobok.",
        kimiK2_6:
          "Kimi K2.6 od Moonshot AI je určený na dlhé programátorské úlohy, tvorbu rozhraní zo zadania alebo snímok obrazovky a súbežnú prácu viacerých podagentov. Je rýchly a výkonný, prijíma obrázky, má otvorené pravidlá pre obsah a kontext 262 000 tokenov. Kimi K3 je novší a drahší.",
        claudeSonnet45:
          "Sonnet od Anthropicu zo septembra 2025 sa presadil programovaním a dlhými samostatnými reláciami agentov. Stále dobre programuje a píše. V ponuke má kontext 1 milión tokenov. Pri kontroverzných témach je opatrný a pri hraní rolí slabší. Claude Sonnet 5.5 je novší a stojí menej za správu.",
        grok4:
          "Vlajkový model od xAI z júla 2025 vždy uvažuje pred odpoveďou. Vyniká v matematike, vede a analýze a používa voľnejšie pravidlá obsahu ako väčšina bežných modelov. Odpovedá pomalšie ako jednoduché konverzačné modely. Novší Grok 4.7 stojí viac.",
        grok4Fast:
          "Starší model Grok od xAI zameraný na rýchlosť. Lacný variant Fast už výrobca ukončil, takže pod týmto názvom teraz beží Grok 4.3 za cenu Grok 4.3. Spracúva obrázky, volá nástroje, má otvorené pravidlá pre obsah a kontext 1 milión tokenov. Nástupca Grok 4.7 uvažuje dôkladnejšie a jeho výstup stojí približne dvojnásobok. Na rýchle a lacné rozhovory stoja MiniMax M3.1 Flash a DeepSeek V4.1 Flash zlomok ceny.",
        grok43:
          "Neskoršia verzia Grok 4 má trvalo zapnuté uvažovanie a kontext 1 milión tokenov. Je určená na prácu agentov a hĺbkový výskum, spracúva obrázky, volá nástroje a má otvorené pravidlá pre obsah. Stojí rovnako ako Grok 4. Novší Grok 4.7 je drahší.",
        grok420Beta:
          "Bývalý vlajkový model xAI s kontextovým oknom 2 milióny tokenov, volaním nástrojov agentmi a obrazovým vstupom. Pri otvorených pravidlách pre obsah zvláda rozsiahle dokumenty a dlhú prácu agentov. Grok 4.7 je novší a drahší.",
        gpt5Pro:
          "GPT-5 s rozšíreným uvažovaním od OpenAI z roku 2025 na najťažšie otázky. Odpovedá dôkladne, ale pomaly a na staršiu generáciu je veľmi drahý. Novší model GPT-6 Astra triedy Pro stojí menej.",
        gpt5Codex:
          "GPT-5 Codex. Špecializovaný model OpenAI na programovanie a náročné technické úlohy.",
        gpt51Codex:
          "GPT-5.1 doladený na programovanie s agentmi v OpenAI Codex. Zvláda dlhé cykly úprav, spúšťania a opráv v reálnych projektoch. Má kontext 400 000 tokenov a pri programovaní ponúka dobrý pomer ceny a výkonu. Menej sa hodí na voľné rozhovory a písanie. Novší GPT-6.1 Sol ho prekonáva.",
        gpt51:
          "Aktualizácia GPT-5 od OpenAI z novembra 2025 pridala prispôsobivé uvažovanie a srdečnejší tón. Dlhšie uvažuje len nad náročnými otázkami. Je to schopný univerzálny model s kontextom 400 000 tokenov a obrazovým vstupom. GPT-6.1 Sol je novší a presnejší za o niečo vyššiu cenu za správu.",
        gpt5: "Vlajkový model OpenAI z augusta 2025 spojil rýchle odpovede a dôkladné uvažovanie. Stále spoľahlivo četuje, píše a programuje, spracúva obrázky a má kontext 400 000 tokenov. Novší a výkonnejší GPT-6.1 Sol stojí o niečo viac za správu.",
        gpt54Mini:
          "Menší variant GPT-5.4 dobre uvažuje, programuje a používa nástroje za nižšiu cenu. Prijíma obrázky a má kontext 400 000 tokenov. Hodí sa na veľa konverzácií a prácu podagentov. Novší GPT-6 Luna stojí oveľa menej za správu a uprednostňuje rýchlosť pred hĺbkou.",
        gpt54Nano:
          "Najmenší variant GPT-5.4 od OpenAI je určený na triedenie, získavanie údajov a rýchle volania podagentov. Je lacný, rýchly, pracuje s obrázkami a volá nástroje. Na dôkladnú analýzu je príliš slabý. Novší úsporný GPT-6 Luna stojí ešte menej.",
        gpt5Mini:
          "Kompaktný GPT-5 na bežné úlohy, krátke odpovede, súhrny a jednoduché volania nástrojov. Má kontext 400 000 tokenov. Je lacný a rýchly, pri dôkladnej analýze slabší. Novší GPT-6 Luna stojí približne tretinu.",
        gpt5Nano:
          "Najmenší model radu GPT-5 od OpenAI stále patrí k najlacnejším v ponuke. Hodí sa na triedenie, označovanie a krátke odpovede pri veľkom objeme. Na programovanie a dôkladnú analýzu je slabý. Novší úsporný GPT-6 Luna stojí o niečo viac.",
        gptOss120b:
          "Model OpenAI s otvorenými váhami a licenciou Apache 2.0. Architektúra MoE má spolu 117 miliárd parametrov. Model dobre uvažuje a programuje za pár centov, volá nástroje a pracuje len s textom. Kontext má 131 000 tokenov. Jeho pravidlá obsahu sú voľnejšie než pri rade GPT-6 od OpenAI. GLM-5.3 stojí približne rovnako a ponúka kontext 1 milión tokenov.",
        kimiK2Thinking:
          "Variant modelu Kimi K2 z novembra 2025 uvažuje aj pri stovkách nadväzujúcich volaní nástrojov a drží sa úlohy. Hodí sa na výskum a prácu agentov s viacerými krokmi za nízku cenu. Má otvorené pravidlá pre obsah, spracúva len text a je pomalší ako bežný K2. Novšou možnosťou je Kimi K3.",
        minimaxM27:
          "Model MiniMax pre praktické úlohy agentov, napríklad ladenie, finančné modelovanie, tvorbu dokumentov a spoluprácu viacerých agentov. Je schopný, lacný, spracúva len text, má otvorené pravidlá pre obsah a kontext 196 000 tokenov. Nahradil ho lacnejší a výkonnejší multimodálny MiniMax M3.1 Flash s kontextom 1 milión tokenov.",
        mimoV2Pro:
          "Vlajkový model Xiaomi z radu MiMo V2 je určený na koordináciu agentov a dlhé vývojové úlohy. Má kontext 1 milión tokenov, dobre uvažuje a programuje za nízku cenu. Pracuje len s textom a má otvorené pravidlá pre obsah. MiMo V2.6 Pro je novší a o niečo lacnejší.",
        glm45Air:
          "Ľahký GLM 4.5 s architektúrou MoE a 106 miliardami parametrov, z ktorých je aktívnych len 12 miliárd. Odpovedá rýchlo a lacno. Na bežné rozhovory a jednoduché úlohy má kontext 128 000 tokenov a textový vstup. V uvažovaní zaostáva za novšími modelmi. GLM-5.3 Flash je novší a lacnejší.",
        glm45v:
          "Obrazový model od Z.AI vychádza z GLM-4.5-Air s architektúrou MoE a 106 miliardami parametrov. Spracúva snímky obrazovky, grafy a fotky, četuje a volá nástroje. Má kontext 64 000 tokenov a slabšie uvažovanie než novšie modely. GLM-5.3 Flash je novší a lacnejší.",
        geminiFlash25Lite:
          "Najlacnejší Gemini od Googlu z roku 2025 stojí pár centov za správu. Má kontext 1 milión tokenov a prijíma text, obrázky, video a zvuk. Hodí sa na hromadné označovanie, preklady a krátke odpovede. Pri uvažovaní je slabší. Novší Gemini 3.5 Flash Lite stojí takmer štvornásobok.",
        geminiFlash25Flash:
          "Hybridný model z radu Flash od Googlu z roku 2025 s nastaviteľným rozsahom uvažovania. Má kontext 1 milión tokenov a prijíma text, obrázky, video a zvuk. Je rýchly a lacný na súhrny a bežné rozhovory. Novší a výkonnejší Gemini 3.8 Flash stojí približne dvojnásobok.",
        geminiFlash25Pro:
          "Model od Googlu z roku 2025 s kontextom 1 milión tokenov. Vo svojej dobe dobre analyzoval dlhé dokumenty a programoval. Novší model triedy Pro, Gemini 4 Argon, stojí o niečo viac.",
        deepseekV31:
          "Hybridný model DeepSeek z augusta 2025 prepína medzi rýchlou odpoveďou a uvažovaním krok za krokom. Je schopný a lacný pri programovaní, má architektúru MoE s 671 miliardami parametrov a otvorenými váhami a spracúva len text. Novší DeepSeek V4.1 Flash stojí približne tretinu.",
        deepseekR1:
          "Model s otvorenými váhami z januára 2025 ukázal, že aj zobrazené uvažovanie môže byť lacné. Stále dobre zvláda matematiku a logiku, ale odpovedá pomaly a zdĺhavo. K politickým témam, ktoré Čína považuje za citlivé, sa vyjadruje zdržanlivo. Novší DeepSeek V4.1 Flash stojí zlomok ceny.",
        qwen3235bFree:
          "Qwen3 235B od Alibaby s otvorenými váhami a architektúrou MoE má 22 miliárd aktívnych parametrov. Dobre programuje a uvažuje za nízku cenu, volá nástroje a má kontext 131 000 tokenov. Spracúva len text. Novší Qwen 3.8 Flash spracúva aj obrázky a stojí približne rovnako.",
        deepseekR1Distill:
          "Malá destilovaná verzia DeepSeek R1 založená na modeli Qwen lacno uvažuje krok za krokom. Pracuje len s textom a má kontext 32 000 tokenov. Už ho neposkytuje žiadny poskytovateľ. Nahradil ho výkonnejší DeepSeek V4.1 Flash. Spracúva aj obrázky, má kontext 1 milión tokenov a stojí takmer nič.",
        qwen257b:
          "Malý model od Alibaby z roku 2024 so 7 miliardami parametrov a otvorenými váhami. Lacno a rýchlo zvláda jednoduché rozhovory, krátke úpravy textu a základné preklady. Kontext má 32 000 tokenov. V programovaní a analýze zaostáva za novšími modelmi. Qwen 3.8 Flash je výkonnejšou voľbou za mierne vyššiu cenu.",
        fluxPro:
          "Osvedčený model radu FLUX.1 od Black Forest Labs na tvorbu obrázkov z textu. Má čisté kompozície, drží sa zadania a rýchlo odpovedá. Prijíma len text. FLUX.2 Pro stojí približne polovicu a prijíma aj referenčné obrázky. Tento model má zmysel najmä pri zadaniach, ktoré sú už preň vyladené.",
        flux2Max:
          "Najvyššia trieda radu FLUX.2 od Black Forest Labs. Vytvára obrázky z textu a upravuje ich podľa referencií. Má najlepšie detaily a konzistentnosť z radu, no stojí niekoľkonásobok ceny FLUX.2 Pro. Hodí sa na hlavné vizuály a náročné úpravy podľa viacerých referencií. Pri bežnej práci si vystačíte s FLUX.2 Pro. Nástupca FLUX.3 je ostrejší a lacnejší za obrázok.",
        flux2Klein4b:
          "FLUX.2 Klein 4B. Najrýchlejší a najúspornejší obrazový model od Black Forest Labs na veľké množstvo požiadaviek. Nahradil ho FLUX.3 Klein.",
        riverflowV2Pro:
          "Riverflow V2 Pro. Najvýkonnejší obrazový model od Sourceful. Ponúka presnú kontrolu nad výsledkom a bezchybne vykresľuje text.",
        riverflowV2Fast:
          "Riverflow V2 Fast. Najrýchlejší obrazový model od Sourceful pre produkčné nasadenia a úlohy, pri ktorých záleží na krátkom čase odozvy.",
        riverflowV2MaxPreview:
          "Riverflow V2 Max Preview. Najvýkonnejší predbežný variant od Sourceful tvoril obrázky z textu aj z obrázkov. Poskytovateľ predbežnú verziu ukončil. Použite Riverflow V2 Pro.",
        riverflowV2StandardPreview:
          "Riverflow V2 Standard Preview. Štandardný predbežný variant od Sourceful tvoril obrázky z textu aj z obrázkov a prekonával rad Riverflow 1. Poskytovateľ predbežnú verziu ukončil. Použite Riverflow V2 Pro.",
        riverflowV2FastPreview:
          "Riverflow V2 Fast Preview. Najrýchlejší a najlacnejší predbežný variant od Sourceful tvoril obrázky z textu aj z obrázkov. Poskytovateľ predbežnú verziu ukončil. Použite Riverflow V2 Fast.",
        flux2Flex:
          "FLUX.2 Flex. Obrazový model od Black Forest Labs vyniká v zložitom vykresľovaní textu, typografii a úpravách podľa viacerých referenčných obrázkov.",
        flux2Pro:
          "Všestranný FLUX.2 od Black Forest Labs na tvorbu aj úpravu obrázkov. Prijíma text a referenčné obrázky, zachováva vzhľad postáv a výrobkov a dobre zvláda dlhé zadania. Stojí stredne veľa. Otvorená kategória používa voľnejšie pravidlá obsahu než Imagen 4. Explicitný obsah podporujú Chroma a Lustify v8. Ak naozaj záleží na detailoch, použite FLUX.2 Max.",
        gemini3ProImagePreview:
          "Gemini 3 Pro Image od Googlu v predbežnej verzii. Lepšie ako základný Nano Banana dodržiava zložité zadania, kreslí čitateľný text do obrázkov a upravuje nahraté obrázky. Používa bežné filtre, nevolá nástroje a má kontext 64 000 tokenov. Stojí niekoľkonásobok ceny Nano Banana, takže sa oplatí, keď záleží na kvalite.",
        gpt5ImageMini:
          "GPT-5 Image Mini od OpenAI spája jazykové schopnosti GPT-5 Mini s tvorbou a úpravou obrázkov v jednom čete. Spracúva obrázky a má kontext 400 000 tokenov. Používa bežné filtre a nevolá nástroje. Stojí viac ako Nano Banana a približne rovnako ako Nano Banana Pro. Porovnajte ich na vlastnom zadaní. OpenRouter ho ukončí 1. decembra 2026. V čete použite Nano Banana 2.1 alebo GPT Image 2.6 Flare, ak chcete výsledky od OpenAI.",
        gpt5Image:
          "GPT-5 spojený s obrazovým modelom OpenAI. V jednej konverzácii môžete četovať, pridávať obrázky a vytvárať alebo upravovať vizuály slovnými pokynmi. Model nevolá nástroje a má vysokú cenu za správu. Lacnejšou možnosťou je GPT-5 Image Mini. Oplatí sa porovnať aj Nano Banana Pro.",
        gpt54Image2:
          "Spája uvažovanie GPT-5.4 s tvorbou obrázkov GPT Image 2. V tom istom čete prejdete od analýzy alebo programovania k hotovým obrázkom. Prijíma obrázky, nevolá nástroje a stojí veľa. GPT-5 Image Mini je výrazne lacnejší. Ďalšími možnosťami sú Nano Banana a Nano Banana Pro.",
        seedream45:
          "Model od ByteDance na tvorbu aj úpravu obrázkov. Dobre zvláda portréty, zachováva vzhľad objektov a spája niekoľko obrázkov do jednej scény. Cena je podobná ako pri FLUX.2 Pro. Otvorená kategória má voľnejšie pravidlá obsahu ako bežné modely. Explicitné zadania nepodporuje. Je ďalšou možnosťou, keď vám vzhľad z FLUX.2 Pro nevyhovuje. Nahradil ho Seedream 5.5 za polovicu ceny.",
        cassetteMusic:
          "CassetteAI Music. Pomocou Fal.ai rýchlo vytvorí hudbu z textu. Skladby môžu mať až tri minúty.",
        musicgenStereo:
          "Stereofónny MusicGen od Meta s otvoreným zdrojovým kódom. Z textového opisu žánru, nálady alebo nástrojov tvorí inštrumentálnu hudbu bez spevu a textu. Je lacný a hodí sa na podkladovú hudbu a slučky. Pre skladby so spevom použite ElevenLabs Music alebo Sonauto Song.",
        modelsLabMusicGen:
          "Model od ModelsLab na tvorbu hudby z textu s výstupom MP3, WAV alebo FLAC. Tvorí podkladovú hudbu a znelky podľa zadania. Stojí niekoľkonásobne viac ako Lyria 3 alebo MusicGen Stereo. Základný model nie je zdokumentovaný. Kvalitu za nižšiu cenu ponúka Lyria 3.",
        modelsLabElevenlabsMusic:
          "Model od ElevenLabs tvorí podľa zadania celé skladby so spevom a textom vo viacerých jazykoch aj inštrumentálne skladby. Používa bežné obsahové filtre. Patrí medzi drahšie hudobné modely a hodí sa na dotiahnuté skladby pripravené do rádia. Lacnejšie celé skladby so spevom vytvorí Sonauto Song.",
        modelsLabSonautoSong:
          "Sonauto tvorí celé skladby so spevom a textom v rôznych žánroch za nízku cenu. Patrí do otvorenej kategórie a má voľnejšie pravidlá obsahu než ElevenLabs. Produkčná kvalita kolíše. Čistejšiu zvukovú zmes ponúkajú ElevenLabs Music a Lyria 3 Pro Preview za vyššiu cenu.",
        modelsLabLyria3:
          "Lyria 3 od Googlu vytvára z textového zadania pôvodné skladby dlhé približne 30 sekúnd vo vysokej produkčnej kvalite a za nízku cenu. Platia filtre Googlu. Celé skladby vytvorí Lyria 3 Pro Preview.",
        modelsLabWan27T2V:
          "Wan 2.7 od Alibaby tvorí videá do 10 sekúnd (cez ModelsLab do 15 sekúnd) v rozlíšení až 1080p. Podporuje rôzne pomery strán, zvuk a voliteľný prvý aj posledný záber. Má strednú cenu za sekundu a široké využitie. Na lacnejšie skúšky sa hodí Seedance 1.5 Pro, na vernejší obraz Veo 3.1. Nástupca Wan 3.0 pri rovnakej cene za 720p vytvára videá do 30 sekúnd.",
        modelsLabWan26I2V:
          "Wan 2.6 od Alibaby na tvorbu videa z obrázka. Rozhýbe úvodný záber aj so zvukom. Klipy majú 5 alebo 10 sekúnd v rozlíšení 720p alebo 1080p na šírku či na výšku. Cena za sekundu je podobná ako pri Wan 2.7. Na zadanie posledného záberu alebo ďalšie pomery strán použite Wan 2.7 T2V.",
        modelsLabWan26I2VFlash:
          "Rýchly variant Wan 2.6 na tvorbu videa z obrázka. Skracuje čakanie na 5- alebo 10-sekundový klip v rozlíšení 720p alebo 1080p. Má rovnakú cenu za sekundu ako Wan 2.6 I2V. Pri rýchlom variante nie je uvedená podpora zvuku. Štandardný variant zvuk podporuje.",
        modelsLabOmnihuman15:
          "OmniHuman 1.5 od ByteDance rozhýbe človeka z jednej fotografie podľa zvukovej stopy. Vytvára hovoriace a spievajúce postavy aj gestá. Špecializuje sa na avatarov a dabing. Stojí viac za sekundu ako väčšina modelov strednej triedy. Na scény bez hovoriaceho človeka použite Kling 3.0 alebo Wan 2.7.",
        modelsLabSeedance15Pro:
          "Seedance 1.5 Pro od ByteDance cez cloud BytePlus vytvára z textu videá so zvukom, v rozlíšení od 480p do 1080p na šírku aj na výšku. Patrí k najlacnejším modelom za klip a rozlíšenie 480p stojí polovicu sadzby 720p. Hodí sa na skúšanie nápadov a väčšie množstvo videí. Seedance 2.0 pridáva ovládanie záberov, konzistentnejší vzhľad a 4K.",
        modelsLabVeo31:
          "Vlajkový video model od Googlu. Vytvára realistické filmové klipy od 4 do 8 sekúnd v rozlíšení až 4K, so zvukom, dialógmi a efektmi. Umožňuje určiť prvý aj posledný záber. Je najdrahším video modelom v katalógu a hodí sa na hotové zábery. Návrhy pripravíte za zlomok ceny cez Veo 3.1 Fast.",
        modelsLabVeo31Fast:
          "Rýchlejší a lacnejší Veo 3.1 od Googlu. Vytvára rovnaké klipy od 4 do 8 sekúnd so zvukom, v rozlíšení až 4K a s ovládaním záberov, za približne tretinu až polovicu ceny plného Veo 3.1. Pri náročných záberoch má o niečo nižšiu vernosť. Na bežnú prácu ponúka dobrý pomer ceny a kvality. Veo 3.1 Lite stojí ešte menej.",
        modelsLabKlingV25TurboI2V:
          "Kling 2.5 Turbo na tvorbu videa z obrázka. Rýchlo a lacno rozhýbe statický obrázok do krátkeho klipu so živým pohybom. Podpora zvuku nie je uvedená. Kling 3.0 pridáva zvuk a až 15-sekundové klipy za vyššiu cenu.",
        modelsLabKlingV25TurboT2V:
          "Kling 2.5 Turbo vytvára z textu klipy dlhé 5 alebo 10 sekúnd v pomere 16:9, 9:16 alebo 1:1. Je medzi najlacnejšími v katalógu a ponúka dobrý pohyb bez zvuku. Kling 3.0 T2V pridáva zvuk a až 15-sekundové videá.",
        modelsLabKlingV21MasterT2V:
          "Kling 2.1 Master je prémiový variant radu 2.1. Z textu tvorí verné klipy dlhé 5 alebo 10 sekúnd. Patrí medzi najdrahšie možnosti a stojí približne trojnásobok ceny novšieho Kling 3.0 T2V, ktorý pridáva zvuk. Oplatí sa najmä pri zadaniach, ktoré tu už dobre fungujú.",
        modelsLabKlingV21MasterI2V:
          "Kling 2.1 Master animuje obrázok do verného 5- alebo 10-sekundového klipu. Stojí približne trojnásobok ceny novšieho Kling 3.0 so zvukom. Vyberte si ho, ak potrebujete jeho konkrétny vzhľad. Lacnou alternatívou je Kling V2.5 Turbo I2V.",
        modelsLabKling30T2V:
          "Kling 3.0 Pro od Kuaishou tvorí klipy od 3 do 15 sekúnd so zvukom v rozlíšení 720p. Podporuje prvý a posledný záber aj pomery 16:9, 9:16 a 1:1. Ponúka živý, presvedčivý pohyb za strednú cenu. Pre 1080p a viac použite Veo 3.1 Fast alebo Hailuo 3. Pri tvorbe z obrázka je lacnejší Kling 3.0 Std.",
        modelsLabLtx2ProT2V:
          "LTX-2 Pro od Lightricks tvorí z textu klipy dlhé približne 6 až 10 sekúnd v rozlíšení 2K alebo 4K. Ponúka strednú cenu za toto rozlíšenie a lacnejšiu cestu k 4K ako Veo 3.1. Podpora zvuku tu nie je uvedená. Zvuk v rozlíšení 4K ponúka Veo 3.1 Fast.",
        modelsLabLtx23ProI2V:
          "LTX 2.3 Pro od Lightricks animuje obrázok do 6- až 10-sekundového klipu v rozlíšení 2K alebo 4K. Je novší a o niečo drahší ako LTX 2 Pro. Hodí sa, keď má obrázok vo vysokom rozlíšení zostať ostrý aj v pohybe. Podpora zvuku nie je uvedená.",
        modelsLabHailuo23T2V:
          "Hailuo 2.3 od MiniMax tvorí video z textu alebo z úvodného obrázka. Vyniká v živom pohybe, napríklad pri tanci alebo akcii. Klipy majú 6 alebo 10 sekúnd, rozlíšenie až 1080p a pomer 16:9. Nemá zvuk a stojí stredne veľa. Hailuo 3 pridáva zvuk, 2K a ovládanie záberov za približne dvojnásobnú cenu.",
        modelsLabHailuo23I2V:
          "Hailuo 2.3 od MiniMax premení obrázok na 6- alebo 10-sekundové video s výrazným prirodzeným pohybom. Nemá zvuk. Hailuo 2.3 Fast I2V zvláda rovnakú úlohu s menším dôrazom na detaily za približne polovicu ceny.",
        modelsLabHailuo23FastI2V:
          "Rýchly a úsporný Hailuo 2.3 I2V vytvára z obrázka 6- alebo 10-sekundové klipy za približne polovicu ceny štandardného variantu. Oplatí sa na návrhy a väčšie množstvo klipov. Má menej detailov a nepodporuje zvuk.",
        modelsLabSora2:
          "Sora 2 od OpenAI tvorí 4-, 8- alebo 12-sekundové klipy s vierohodnou fyzikou, zosúladeným zvukom a dialógmi v rozlíšení 720p. Táto trasa podporuje len pomer 16:9. Cena je stredná až vyššia. Sora 2 Pro vykresľuje rovnaké dĺžky detailnejšie asi za trojnásobok ceny.",
        modelsLabSora2Pro:
          "Prémiový variant Sora 2 od OpenAI. Tvorí vernejšie 4-, 8- alebo 12-sekundové klipy so zosúladeným zvukom v rozlíšení 720p. Táto trasa podporuje len pomer 16:9. Ide o jeden z najdrahších modelov, vhodný na hotové zábery. Na návrhy stojí Sora 2 približne tretinu.",
        modelsLabGen4Aleph:
          "Aleph od Runway upravuje existujúce videá. Dokáže pridávať a odstraňovať objekty, meniť štýl, osvetlenie aj uhol kamery. Podporuje rôzne pomery strán vrátane širokých filmových formátov. Je drahší ako väčšina modelov na tvorbu videa. Nové klipy zo zadania vytvorí Veo 3.1 Fast alebo Kling 3.0.",
        modelsLabLipsync2:
          "lipsync-2 od Sync zosúladí pohyb úst v existujúcom videu s novým zvukom. Hodí sa na dabing, preložený hovorený komentár a opravu dialógov. Upravuje existujúce zábery. Hovoriacu postavu z jednej fotografie vytvorí Omnihuman 1.5.",
        modelsLabGrokT2V:
          "Grok Imagine od xAI tvorí z textu klipy od 1 do 15 sekúnd v rozlíšení 480p alebo 720p. Voliteľne možno určiť prvý záber. Pracuje rýchlo a ponúka strednú cenu. Otvorená kategória má voľnejšie pravidlá obsahu ako Veo alebo Sora. Explicitný obsah nepodporuje. Grok Imagine Video 1.5 pridáva 1080p. Tento starší model nahradil Grok Imagine Video 1.5 Lite za menej ako polovicu ceny.",
        modelsLabGrokI2V:
          "Grok Imagine od xAI premení obrázok na klip v HD s dĺžkou až 15 sekúnd. Je o niečo lacnejší ako Grok T2V a hodí sa na rýchle rozhýbanie záberu. Vyššie rozlíšenie ponúka Grok Imagine Video 1.5. Lacnejšou náhradou je Grok Imagine Video 1.5 Lite.",
        klingV30Std:
          "Štandardný variant Kling 3.0 od Kuaishou. Podobne ako Kling 3.0 T2V v triede Pro tvorí klipy dlhé od 3 do 15 sekúnd v rozlíšení 720p so zvukom a ovládaním záberov. Pri tvorbe z obrázka stojí menej. Pri zadaní len z textu býva lacnejší Kling 3.0 T2V.",
        klingVideoO1:
          "Multimodálny model Kling vytvára a upravuje videá podľa referencií. Tvorí klipy dlhé 5 alebo 10 sekúnd v rozlíšení 720p so zvukom a ovládaním prvého aj posledného záberu. Stojí stredne veľa. Pre prácu s referenciami je dobrou voľbou. Čistý text premení na video lacnejšie Kling 3.0 T2V.",
        veo31Lite:
          "Najlacnejší variant Veo 3.1 od Googlu vytvára klipy dlhé od 4 do 8 sekúnd v rozlíšení 720p alebo 1080p so zvukom. Podporuje určenie prvého aj posledného záberu. Nepodporuje 4K. Hodí sa na hromadnú tvorbu krátkych videí pre sociálne siete. Ak záleží na kvalite, použite Veo 3.1 Fast.",
        seedance2:
          "Seedance 2.0 od ByteDance vytvára klipy dlhé od 4 do 15 sekúnd so zvukom v rozlíšení od 480p po 4K. Podporuje prvý aj posledný záber a referenčné vstupy na zachovanie vzhľadu postáv. Patrí do vyššej cenovej kategórie. Oplatí sa pri scénach s opakujúcimi sa postavami. Návrhy do 720p vytvorí lacnejšie Seedance 2.0 Fast.",
        seedance2Fast:
          "Rýchlejší a lacnejší Seedance 2.0 od ByteDance vytvára klipy do 15 sekúnd so zvukom a ovládaním záberov. Maximum je 720p. Stojí asi 60 % ceny plného modelu. Hodí sa na návrhy a klipy pre sociálne siete. Pre 1080p alebo 4K použite plný Seedance 2.0.",
        happyhorse11:
          "Druhé vydanie video modelu HappyHorse od Alibaby. Prijíma text, obrázky aj referencie a vytvára klipy od 3 do 15 sekúnd v rozlíšení 720p alebo 1080p. Táto trasa nepodporuje zvuk. V 720p stojí rovnako ako HappyHorse 1.0, v 1080p menej. Podľa Alibaby zlepšuje pohyb a konzistentnosť. Z dvojice je predvolenou voľbou. Cena je stredná.",
        happyhorse10:
          "Prvé vydanie video modelu HappyHorse od Alibaby. Prijíma text, obrázky aj referencie a vytvára klipy od 3 do 15 sekúnd v rozlíšení 720p alebo 1080p. Táto trasa nepodporuje zvuk. V 720p stojí rovnako ako HappyHorse 1.1, v 1080p viac. Novšia verzia sa preto zvyčajne oplatí viac. Verzia 1.0 má zmysel pri zadaniach doladených priamo pre ňu.",
        modelsLabGen4T2ITurbo:
          "Rýchlejší a lacnejší variant obrazového modelu Gen-4 od Runway tvorí z textu za menej ako tretinu ceny Gen4 Image. Hodí sa na rýchle návrhy a skúšanie filmového vzhľadu Runway. Úpravy podľa referenčného obrázka ponúkajú FLUX.2 Pro alebo Seedream 4.5.",
        modelsLabGen4Image:
          "Gen-4 od Runway tvorí z textu obrázky známe filmovým vzhľadom. Patrí medzi drahšie obrazové modely a oplatí sa, keď chcete konkrétne vzhľad Runway. Na lacné skúšky použite Gen4 T2I Turbo. Úpravy podľa referenčného obrázka zvládne FLUX.2 Pro.",
        modelsLabWan27T2I:
          "Wan 2.7 od Alibaby patrí do rovnakej rodiny ako video modely Wan. Tvorí obrázky z textu za cenu v dolnej časti strednej kategórie. Je všestranný pri ilustráciách a scénach. Referenčné obrázky nepodporuje. Na úpravy použite Qwen Image 3 alebo Seedream 4.5.",
        modelsLabGrokT2I:
          "Grok Imagine od xAI tvorí obrázky z textu lacno a rýchlo. Je v otvorenej kategórii a má voľnejšie pravidlá obsahu ako Imagen 4. Explicitný obsah nepodporuje. Hodí sa na výrazné obrázky na počkanie. Novší Grok Imagine Image 2.0 upravuje obrázky podľa referencií a stojí o niečo viac.",
        modelsLabZImageBase:
          "Plná nedestilovaná verzia základného modelu Z-Image s otvorenými váhami z laboratória Tongyi od Alibaby. Je medzi najlacnejšími v katalógu. Oproti Z Image Turbo vytvára rozmanitejšie obrázky, no trvá mu to dlhšie. Hodí sa na experimentovanie aj hromadnú tvorbu. Dotiahnuté finálne vizuály ponúka FLUX.2 Pro.",
        modelsLabZImageTurbo:
          "Destilovaná zrýchlená verzia modelu Z-Image s otvorenými váhami z laboratória Tongyi od Alibaby. Vytvorí obrázok v niekoľkých krokoch za jednu z najnižších cien v katalógu. Za túto cenu ponúka dobrý fotorealizmus a čitateľný text. Má menšiu rozmanitosť než Z Image Base a pri zložitých zadaniach zaostáva za FLUX.2 Pro.",
        modelsLabFluxPro11Ultra:
          "Variant Flux Pro 1.1 s vysokým rozlíšením vytvára obrázky s približne 4 megapixelmi len z textu. Patrí k drahším modelom a hodí sa na veľké obrázky pripravené na tlač. Na úpravy a prácu s viacerými referenciami je lacnejší a pružnejší FLUX.2 Pro.",
        modelsLabImagen4Ultra:
          "Najvyššia trieda radu Imagen 4 od Googlu. Najpresnejšie dodržiava zadania v rámci radu a vykresľuje čistý čitateľný text. Filtre Googlu platia v plnom rozsahu. Stojí približne trojnásobok ceny Imagen 4 Fast, preto sa hodí na finálne výstupy. Menej obmedzení má FLUX.2 Pro. Explicitný obsah podporuje Chroma.",
        modelsLabImagen4:
          "Štandardný Imagen 4 od Googlu ponúka fotorealistické detaily, dobrú typografiu a spoľahlivé dodržanie zadania za strednú cenu. Platia filtre Googlu a pri citlivých zadaniach môže model odmietnuť. Návrhy vytvorí Imagen 4 Fast približne za polovicu. Na finálny výstup slúži Imagen 4 Ultra.",
        modelsLabImagen4Fast:
          "Rýchly variant Imagen 4 od Googlu je najlacnejší model radu. Hodí sa na návrhy a hromadnú tvorbu. Oproti Imagen 4 a Ultra zachytáva menej detailov a menej presne dodržiava zadanie. Platia bežné filtre. Ešte lacnejšiu hromadnú tvorbu s voľnejšími pravidlami obsahu ponúka Z Image Turbo.",
        modelsLabQwenT2I:
          "Qwen od Alibaby tvorí obrázky z textu. Rad Qwen vyniká vo vykresľovaní textu v obrázkoch vrátane čínskych znakov, preto sa hodí na plagáty, nápisy a makety. Patrí k najlacnejším v katalógu. Na úpravy existujúcich obrázkov použite Qwen Image 3.",
        modelsLabRealtimeT2I:
          "Rozhranie od ModelsLab na tvorbu obrázkov v reálnom čase uprednostňuje rýchlosť. Patrí do najnižšej cenovej kategórie v ponuke. Hodí sa na rýchle nápady, náhľady a skúšanie zadaní pred použitím FLUX.2 Pro alebo Imagen 4. Na hotové vizuály a zložité scény je slabšie.",
        claudeSonnet5:
          "Prvý Sonnet 5 od Anthropicu vyvažuje programovanie, prácu agentov a analýzu. Prijíma obrázky a má kontext 1 milión tokenov. Používa bežné filtre, pri kontroverzných témach je opatrný a pri hraní rolí slabší. Claude Sonnet 5.5 je novší a stojí rovnako.",
        claudeOpus5:
          "Prvý Opus 5 od Anthropicu je určený na najťažšie úlohy agentov a analýzu. Prijíma obrázky a má kontext 1 milión tokenov. Patrí k drahším modelom, používa bežné filtre a pri kontroverzných témach je opatrný. Claude Opus 5.5 je novší a lacnejší.",
        claudeOpus5Fast:
          "Claude Opus 5 Fast. Rýchly variant modelu Claude Opus 5 na veľké množstvo požiadaviek s krátkym časom odozvy. Kontext: 1 milión tokenov.",
        claudeFable5:
          "Prvý model Fable od Anthropicu. Zvláda špičkové uvažovanie, dôkladné spájanie poznatkov, tvorivú prácu a dlhodobé plánovanie. Prijíma obrázky a má kontext 1 milión tokenov. Patrí k najdrahším modelom a používa bežné filtre. Claude Fable 5.2 je novší a lacnejší. Na programovanie použite Claude Opus 5.5.",
        grok45:
          "Grok 4.5 od xAI je model na uvažovanie so silnou analýzou a programovaním. Spracúva obrázky, má kontext 500 000 tokenov a otvorené pravidlá pre obsah. Novší Grok 4.7 stojí rovnako.",
        grok46:
          "Grok 4.6 zlepšil uvažovanie a programovanie oproti 4.5. Prijíma obrázky, má kontext 500 000 tokenov a používa voľnejšie pravidlá obsahu xAI. Stále je schopným modelom v otvorenej kategórii. Nástupca Grok 4.7 stojí rovnako.",
        gpt56Luna:
          "Rýchly a lacný variant radu GPT-5.6 od OpenAI na bežné rozhovory a krátke úlohy. Prijíma obrázky a má kontext 1 milión tokenov. Na dôkladnú analýzu sa nehodí. Novší GPT-6 Luna stojí približne polovicu.",
        gpt56LunaPro:
          "Luna s lepším programovaním a dodržiavaním pokynov za rovnakú nízku cenu ako základný model. Hodí sa na lacnú pomoc s kódom a štruktúrované úlohy. Kontext má 1 milión tokenov. Novší GPT-6 Luna stojí približne polovicu.",
        gpt56Terra:
          "Stredná trieda radu GPT-5.6 od OpenAI. Zvláda programovanie, analýzu aj četovanie, prijíma obrázky a má kontext 1 milión tokenov. Pri hraní rolí je slabšia. Novší GPT-6.1 Terra stojí približne polovicu.",
        gpt56TerraPro:
          "Terra s rozšíreným uvažovaním na náročnejšie analýzy za rovnakú cenu ako základný model. Kontext má 1 milión tokenov. Pri hraní rolí je slabší. Novší GPT-6.1 Terra stojí približne polovicu. Dôkladnejšie uvažovanie ponúka GPT-6.1 Sol.",
        gpt56Sol:
          "Najvyššia trieda radu GPT-5.6 od OpenAI na zložité uvažovanie, programovanie, písanie a analýzu. Prijíma obrázky a má kontext 1 milión tokenov. Má vyššiu cenu a bežné filtre. Novší GPT-6.1 Sol stojí približne polovicu.",
        gpt56SolPro:
          "Sol s rozšíreným uvažovaním na najťažšie úlohy za rovnakú cenu ako základný model. Má kontext 1 milión tokenov a bežné filtre. Pri hraní rolí je slabší. Novší GPT-6.1 Sol stojí polovicu. Najdôkladnejšie uvažovanie ponúka GPT-6 Astra.",
        gemini36Flash:
          "Gemini 3.6 Flash od Googlu rýchlo odpovedá a dobre programuje. Prijíma text, obrázky, video a zvuk. Má kontext 1 milión tokenov. Na bežné úlohy stále stačí. Novší model je Gemini 3.8 Flash.",
        gemini35FlashLite:
          "Najľahší model Gemini od Googlu prijíma text, obrázky, video a zvuk, volá nástroje a má kontext 1 milión tokenov. Hodí sa na veľa jednoduchých úloh, napríklad súhrny, označovanie a krátke odpovede. Používa bežné filtre a nemá pokročilé uvažovanie. GPT-6 Luna aj Claude Haiku 5.5 stoja menej.",
        gemini37Flash:
          "Gemini 3.7 Flash priniesol lepšie uvažovanie a analýzu do radu Flash. Prijíma text, obrázky, video a zvuk a má kontext 1 milión tokenov. Hodí sa na bežnú prácu. Jeho nástupcom je Gemini 3.8 Flash.",
        kimiK3:
          "Kimi K3 od Moonshot AI je špičkový model na programovanie, analýzu, tvorivé písanie a dlhú prácu agentov. Spracúva obrázky aj video, volá nástroje a má kontext 1 milión tokenov. Používa voľnejšie pravidlá obsahu ako americkí poskytovatelia. Novší a výkonnejší Kimi K3.1 Pro stojí takmer dvojnásobok.",
        glm52:
          "GLM-5.2 od Z.AI dobre uvažuje, rýchlo odpovedá a má kontext 1 milión tokenov. Hodí sa na programovanie a analýzu dlhých vstupov. Pracuje len s textom a má otvorené pravidlá pre obsah. Novší GLM-5.3 stojí približne tretinu.",
        minimaxM3:
          "Bývalý vlajkový MiniMax dobre programuje, uvažuje a analyzuje. Spracúva obrázky aj video, volá nástroje a má kontext 1 milión tokenov. Jeho pravidlá obsahu sú voľnejšie než pri bežných poskytovateľoch. Nástupca MiniMax M3.1 Flash je citeľne lepší v práci agentov aj programovaní a stojí najviac polovicu.",
        qwen37Flash:
          "Mimoriadne lacný model Flash od Alibaby patrí k najúspornejším v katalógu. Spracúva text, obrázky aj video, volá nástroje a má kontext 1 milión tokenov. Hodí sa na hromadné úlohy a krátke rozhovory. Pri náročnom uvažovaní je plytší. Novší Qwen 3.8 Flash je schopnejší, ale stojí niekoľkonásobne viac.",
        qwen38Max:
          "Špičkový Qwen od Alibaby na uvažovanie, programovanie a analýzu. Spracúva obrázky aj video, volá nástroje a má kontext 1 milión tokenov. Jeho pravidlá obsahu sú voľnejšie ako pri amerických poskytovateľoch. Patrí k drahším otvoreným modelom. Ak stačí len textový vstup, DeepSeek V4 Pro dosahuje podobnú úroveň za výrazne menej ako polovicu ceny.",
        mimoV25:
          "Úsporný MiMo V2.5 od Xiaomi rýchlo odpovedá a dobre programuje. Prijíma text, obrázky, video a zvuk, má otvorené pravidlá pre obsah a kontext 1 milión tokenov. Novší MiMo V2.6 Flash stojí menej ako tretinu.",
        mimoV25Pro:
          "MiMo V2.5 Pro od Xiaomi zvláda dôkladné uvažovanie a programovanie za nízku cenu. Spracúva len text, má otvorené pravidlá pre obsah a kontext 1 milión tokenov. Novší nástupca MiMo V2.6 Pro stojí viac.",
        metaMuseSpark12:
          "Muse Spark 1.2 od Meta je multimodálny model na uvažovanie. Spracúva text, obrázky a video s kontextom 1 milión tokenov. Dobre analyzuje rôzne druhy vstupov a má otvorené pravidlá pre obsah. Nie je označený ako model na programovanie. Novší Meta Muse Spark 1.3 stojí rovnako.",
        mistralMedium35:
          "Medium 3.5 je model strednej triedy z francúzskeho laboratória Mistral AI. Programuje, analyzuje, prijíma obrázky a má kontext 262 000 tokenov. Používa bežné filtre. Novší Mistral Large 4 stojí menej ako polovicu.",
        claudeOpus55:
          "Najvýkonnejší Claude od Anthropicu na náročnú každodennú prácu. Hodí sa na najťažšie programovanie, dlhé úlohy agentov, dôkladnú analýzu aj kvalitné písanie. Prijíma obrázky, volá nástroje a má kontext 1 milión tokenov. Je drahší a používa bežné filtre. Odmieta citlivé požiadavky a slabšie hrá roly. Claude Sonnet 5.5 zvládne väčšinu dennej práce za polovicu.",
        claudeSonnet55:
          "Všestranný Claude od Anthropicu na bežnú prácu. Dobre programuje, pracuje s agentmi, analyzuje a píše za polovicu ceny Opus 5.5. Prijíma obrázky, volá nástroje a má kontext 1 milión tokenov. Pre bežné filtre sa menej hodí na hranie rolí a kontroverzné témy. Stojí rovnako ako GPT-6.1 Sol a Gemini 4 Argon.",
        claudeHaiku55:
          "Najrýchlejší a najlacnejší Claude od Anthropicu. Hodí sa na krátke rozhovory a jednoduché programovanie. Spracúva obrázky, volá nástroje a má kontext 1 milión tokenov. Jedna správa stojí pár centov. Používa bežné filtre a je slabší pri hraní rolí a citlivých témach. Stojí rovnako ako GPT-6 Luna. Náročnejšie úlohy zvládne Claude Sonnet 5.5.",
        claudeFable51:
          "Fable 5.1 od Anthropicu ponúka špičkové uvažovanie na dôkladné spájanie poznatkov, dlhodobé plánovanie a presné písanie. Má kontext 1 milión tokenov. Patrí k drahším modelom, používa bežné filtre, pri kontroverzných témach je opatrný a pri hraní rolí slabší. Nástupca Claude Fable 5.2 stojí menej. Na programovanie sa lepšie hodí Claude Opus 5.5.",
        claudeFable52:
          "Špičkový model na uvažovanie od Anthropicu a najdrahší Claude. Je určený na dôkladné spájanie poznatkov, výskum, dlhodobé plánovanie a kvalitné písanie. Prijíma obrázky, volá nástroje a má kontext 1 milión tokenov. Stojí približne dvojnásobok ceny Opus 5.5 a používa bežné filtre. Pri programovaní je Claude Opus 5.5 výhodnejší.",
        gpt6Astra:
          "Predchádzajúci vlajkový model radu Astra podporuje text, obrázky aj nástroje. Nahradil ho GPT-6.2 Astra.",
        gpt61Sol:
          "Predchádzajúce vydanie radu Sol podporuje text, obrázky aj nástroje. Nahradil ho GPT-6.2 Sol.",
        gpt61Terra:
          "Vyvážený model strednej triedy od OpenAI. Dobre programuje, analyzuje aj četuje, prijíma obrázky, volá nástroje a má kontext 1 milión tokenov. Stojí polovicu ceny GPT-6.1 Sol. Používa bežné filtre a pri hraní rolí je slabší. DeepSeek V4 Pro ponúka vyšší výkon za menej a s voľnejšími pravidlami obsahu.",
        gpt6Luna:
          "Ľahký GPT-6 od OpenAI odpovedá rýchlo a za pár centov. Prijíma obrázky, volá nástroje a má kontext 1 milión tokenov. Hodí sa na krátke otázky a jednoduché úlohy. Pri dôkladnom uvažovaní a hraní rolí je slabší. Stojí rovnako ako Claude Haiku 5.5. DeepSeek V4.1 Flash je ešte lacnejší a má voľnejšie pravidlá obsahu.",
        gemini4Argon:
          "Vlajkový Gemini od Googlu na špičkové uvažovanie, programovanie a analýzu. Prijíma text, obrázky, video a zvuk, volá nástroje a má kontext 1 milión tokenov. Hodí sa na nahrávky, videá aj väčšie množstvo snímok obrazovky. Používa bežné filtre a stojí rovnako ako Claude Sonnet 5.5 a GPT-6.1 Sol. Gemini 4 Carbon zvláda najťažšie úlohy dôkladnejšie. Gemini 4 Hydrogen je rýchlejší a o štvrtinu lacnejší.",
        gemini38Flash:
          "Model radu Flash od Googlu rýchlo odpovedá a dobre programuje aj analyzuje. Prijíma text, obrázky, video a zvuk, volá nástroje a má kontext 1 milión tokenov. Používa bežné filtre. Stojí výrazne menej ako polovicu ceny Gemini 4 Argon, ale výrazne viac ako rýchle otvorené modely, napríklad Qwen 3.8 Flash. Gemini 4 Hydrogen je citeľne schopnejší a rýchlejší za takmer dvojnásobnú cenu.",
        grok47:
          "Grok od xAI s pokročilým uvažovaním a programovaním. Prijíma obrázky, volá nástroje a má kontext 500 000 tokenov, polovicu oproti väčšine vlajkových modelov v ponuke. Otvorené pravidlá pre obsah mu umožňujú odpovedať na viac tém než bežné modely, no niektoré obmedzenia stále platia. Stojí podobne ako Qwen 3.8 Max. Lacný variant Grok Fast už xAI neponúka. Na rýchly a lacný čet s voľnejšími pravidlami obsahu sa hodí MiniMax M3.1 Flash alebo Meta Muse Ember.",
        kimiK31Pro:
          "Najvýkonnejší Kimi od Moonshot AI. Vyniká v uvažovaní, programovaní, tvorivom písaní a dlhej práci agentov. Spracúva obrázky a video, volá nástroje a má kontext 1 milión tokenov. Má voľnejšie pravidlá obsahu než americkí poskytovatelia. Stojí rovnako ako Claude Sonnet 5.5. Kimi K3 sa mu výkonom približuje za o niečo viac ako polovicu ceny.",
        gpt62Sol: "Sol pracuje s textom a obrázkami, píše kód a volá nástroje.",
        gpt63Astra:
          "Vlajkový model OpenAI na programovanie vo veľkých projektoch, technické analýzy a prácu so snímkami obrazovky či diagramami.",
        qwen4DealignAI:
          "DealignAI v tejto verzii Qwen4 oslabilo mechanizmy odmietania. Model zvládne rozhovor, písanie aj kódovanie, podporuje nástroje a voliteľné uvažovanie.",
        qwen4Creekside:
          "Creekside prevádzkuje samostatnú verziu Heretic na dlhé rozhovory, tvorbu konceptov a textové úlohy s nástrojmi.",
        deepSeekV41FlashCoralBricks:
          "Ablovaná verzia DeepSeek Flash od CoralBricks rozumie obrázkom, používa nástroje súbežne a vracia štruktúrovaný JSON.",
        abliteratedLargeFlashV2:
          "Necenzurovaná verzia DeepSeek Flash od Abliteration AI prijíma obrázky a pri programovaní a analýze dokáže používať nástroje.",
        ling32FlashUncensored:
          "Ablovaná verzia Ling Flash od Lyberu rozumie obrázkom, používa nástroje a vracia štruktúrované výstupy. Uvažovanie sa dá vypnúť.",
        kimiK31ProUncensoredTee:
          "Kimi K3.1 Pro Uncensored TEE. Necenzurovaný model, ktorý dokáže uvažovať, analyzovať obrázky a volať nástroje. NanoGPT prevádzkuje túto verziu v dôveryhodnom prostredí vykonávania (TEE).",
        deepseekV41Flash1214UncensoredTee:
          "DeepSeek V4.1 Flash Uncensored TEE, build zo 14. decembra. Necenzurovaný model, ktorý dokáže uvažovať, analyzovať obrázky a volať nástroje. NanoGPT prevádzkuje túto verziu v dôveryhodnom prostredí vykonávania (TEE).",
        subqSavant15:
          "Model s dlhým kontextom na analýzu rozsiahlych zbierok dokumentov, sledovanie závislostí v kóde a používanie nástrojov pri viackrokových úlohách.",
        synth26FlashR:
          "Necenzurovaný model od Lucidity na hranie rolí a príbehy. Používa nástroje a ani v dlhom chate nestratí niť.",
        qwen4Fp8Abliterated:
          "Malý Qwen4 od Alibaby bez odmietania. Číta obrázky, volá nástroje a zvládne veľmi dlhé rozhovory. Uvažovanie si zapnete podľa potreby.",
        qwen4UncensoredTee:
          "Verzia Qwen4 doladená spoločnosťou Phala beží v izolovanom prostredí s atestáciou. Analyzuje obrázky aj videá a dokáže používať nástroje.",
        glm53FlashRoleplay:
          "RouterHub doladil tento GLM Flash na dialógy postáv a beletriu. Model má stále zapnuté uvažovanie a podporuje nástroje.",
        gemma4RouterHub:
          "Textová Gemma od RouterHubu sa hodí na tvorivé písanie aj príbehy, ktoré sa rozvíjajú počas viacerých scén.",
        qwen4Roleplay:
          "Qwen od RouterHubu je určený na dlhšie hranie rolí a dialógy postáv. Podporuje nástroje aj voliteľné uvažovanie.",
        deepseekV41Flash1214:
          "Vydanie DeepSeek zo 14. decembra vyhodnocuje text aj obrázky, uvažuje a dokáže použiť nástroje.",
        deepseekV41Flash1214Uncensored:
          "Necenzurované vydanie DeepSeek zo 14. decembra na písanie príbehov, analýzu a prácu s obrázkami.",
        inkling2MiniOrca:
          "Necenzurovaný Inkling 2 Mini od Orcy rozumie obrázkom, používa nástroje a rýchlo uvažuje.",
        deepseek1214Obliteratus:
          "DeepSeek V4.1 Flash zo 14. decembra v necenzurovanej verzii od Obliteratus. Na kybernetickú bezpečnosť, programovanie s nástrojmi a prácu s obrázkami.",
        deepseekRsi:
          "Vlastný DeepSeek V4.1 Flash od OpenUncensored, dotrénovaný a bez cenzúry. Na kód, príbehy, analýzy a obrázky.",
        kimiK31ProObliteratus:
          "Kimi K3.1 Pro v necenzurovanej verzii od Obliteratus pri programovaní používa nástroje a vyhodnocuje text aj obrázky.",
        gemini4Helium:
          "Rýchly model Gemini 4 od Google na kódovanie, analýzu a uvažovanie s textom, obrázkami, videom a zvukom v 1M kontexte. Používa štandardné filtre Google.",
        mistral5Flash:
          "Rýchly multimodálny model Mistral s 1M kontextovým oknom, videním, uvažovaním a volaním nástrojov za nízku cenu.",
        mistral5Nano:
          "Kompaktný a veľmi lacný model Mistral s 1M kontextom, podporou obrázkov, uvažovaním a nástrojmi pre veľký objem úloh.",
        museGlimmer15:
          "Multimodálny model Meta Muse Glimmer 1.5 spracúva text, obrázky a video v 1M kontexte s uvažovaním a nástrojmi.",
        intellect4:
          "Otvorený 284B MoE model od Prime Intellect na uvažovanie, programovanie a analýzu dlhého kontextu s nástrojmi.",
        nexIc:
          "Multimodálny agentný model od Nex AGI na kódovanie, analýzu a prácu s nástrojmi pre text a obrázky.",
        hydra1Flash:
          "Rýchly model od Perplexity s 1M kontextom na analýzu, uvažovanie a volanie nástrojov.",
        museGlimmer1530bUncensored:
          "Meta Muse Glimmer 1.5 30B bez odmietnutí vďaka ortogonálnej abliterácii. Rýchly necenzurovaný chat, tvorivé písanie a nástroje.",
        inkling2SmallUncensored:
          "Inkling 2 Small od Thinking Machines Lab bez odmietnutí. Necenzurované kódovanie, analýza, čítanie obrázkov a nástroje.",
        inkling2MiniUncensored:
          "Kompaktný Inkling 2 Mini od Thinking Machines Lab bez odmietnutí. Rýchly necenzurovaný chat, videnie a nástroje.",
        nemochonkNano95bUncensored:
          "Mistral NemoChonk Nano 95B bez odmietnutí vďaka ortogonálnej abliterácii. Rýchly necenzurovaný chat, príbehy a nástroje.",
        hy4Uncensored:
          "Tencent Hy4 bez odmietnutí. Necenzurované uvažovanie v 1M kontexte, kódovanie, analýza obrázkov a nástroje.",
        museImage2:
          "Rýchly model od Meta na generovanie a úpravu obrázkov v rôznych pomeroch strán s referenčnými obrázkami za nízku cenu.",
        apexFlash1Abliterated:
          "Apex Flash 1 bez odmietnutí. Číta obrázky, používa nástroje a na požiadanie si odpoveď najprv premyslí.",
        glm53Abliterated:
          "GLM 5.3 bez odmietnutí. Len text; vždy uvažuje a pri programovaní a analýze používa nástroje.",
        glm53UncensoredTee:
          "Necenzurovaný GLM 5.3 od Phaly beží v izolovanom prostredí s atestáciou. Len text; vždy uvažuje a používa nástroje.",
        qwen38_27bHeabsy:
          "Qwen 3.8 27B od Heabsy bez odmietnutí na prácu s textom: nástroje, výstup v JSON a voliteľné uvažovanie.",
        qwen38_27bUncensoredTee:
          "Necenzurovaná verzia Qwen 3.8 27B v izolovanom prostredí s atestáciou. Číta obrázky, používa nástroje a vie uvažovať.",
        qwen4AbliteratedRouterHub:
          "Qwen4 od RouterHub bez odmietnutí na dlhé texty, s nástrojmi a uvažovaním, ktoré sa dá vypnúť.",
        gemma4ChimeraXHeretic:
          "Verzia Gemmy 4 na kreatívne písanie, živé dialógy a hranie rolí. Číta obrázky a používa nástroje.",
        gemma4_31bGembrainHeretic:
          "Komunitná verzia Gemmy 4 31B na fikciu a hranie rolí. Uvažuje, číta obrázky a používa nástroje.",
        gemma4_31bSdftHereticRp:
          "Verzia Gemmy 4 31B stavaná na hranie rolí a dialógy postáv. Číta obrázky, uvažuje a používa nástroje.",
        gemma4UncensoredTee:
          "Necenzurovaná Gemma 4 v izolovanom prostredí s atestáciou. Len text, s nástrojmi na kód a rýchle odpovede.",
        abliteratedModel:
          "Multimodálny model od Abliteration AI bez odmietnutí. Číta obrázky a uvažuje, ale nepoužíva nástroje.",
        deepseekV4ProQwen35_9bHeretic:
          "Malý Qwen3.5 9B, ktorého DeepSeek V4 Pro naučil matematiku a prírodné vedy, bez odmietnutí. Odpovedá priamo.",
        inkling2Small:
          "Model s otvorenými váhami od Thinking Machines Lab. Pri programovaní používa nástroje a dokáže uvažovať na základe obrázkov aj textu.",
        qwenFlash:
          "Cenovo dostupný Qwen na dlhé dokumenty, rýchle odpovede a prácu s nástrojmi. Pri náročnejších úlohách môžete zapnúť uvažovanie.",
        happywanPrime:
          "Rýchlejší režim HappyWan vytvorí klip z opisu alebo úvodného obrázka so synchronizovaným zvukom.",
        flux31VideoFast:
          "Rýchlejší a lacnejší režim FLUX 3.1 rozhýbe fotografiu alebo vytvorí klip z textu so synchronizovaným zvukom.",
        gpt62Astra:
          "Astra zvláda zložitý vývoj a analýzu. Pracuje s textom a obrázkami a volá nástroje.",
        superGemma426b:
          "Model Gemma 4 doladený autorom Jiunsong spracuje text spolu s jedným obrázkom a dokáže volať nástroje.",
        deepseekV41FlashCsf:
          "DeepSeek V4.1 Flash, abliterovaný autorom jcartu, spracúva text, uvažuje a volá nástroje.",
        maiImage27:
          "Model od Microsoftu na tejto trase vytvára z textu obrázky v rozlíšení 1K.",
        maiImage27Flash:
          "Rýchlejší variant MAI Image 2.7 vytvára z textu obrázky v rozlíšení 1K.",
        qwen4Max:
          "Vlajkový model od Alibaby a prvý Qwen 4. Zvláda špičkové uvažovanie, programovanie a analýzu, prijíma obrázky a video, volá nástroje a má kontext 1 milión tokenov. Používa voľnejšie pravidlá obsahu ako americkí poskytovatelia. Uvažuje pred každou odpoveďou, preto odpovede chvíľu trvajú. Nahrádza Qwen 3.8 Max a je o štvrtinu lacnejší.",
        kimiK31ProUncensored:
          "Najvýkonnejší Kimi od Moonshot AI s odstráneným odmietaním. Patrí k špičkovým modelom bez cenzúry na uvažovanie, programovanie, dlhé písanie a volanie nástrojov. Pracuje len s textom a má kontext 1 milión tokenov. Pri politike zachováva pohľad základného modelu. Názory mimo hlavného prúdu ponúka UncensoredLM. Stojí niekoľkonásobok ceny výkonného GLM 5.3 Uncensored.",
        hy4: "Hy4, vlajková loď Tencentu. Predvolene uvažuje, programuje, číta obrázky, volá nástroje, kontext 1M. Bežné filtre za nízku cenu na svoju triedu. Je to nové meno, preto ho vyskúšaj na vlastných promptoch. Hy4 Flash je jeho lacnejší a rýchlejší súrodenec.",
        hy4Flash:
          "Malý Hy4 od Tencentu. Číta text a obrázky, programuje, volá nástroje, kontext 1M. Jeden z najlacnejších modelov v katalógu, stavaný na veľké objemy. Rýchlosť namiesto hĺbky: ťažké úlohy prenechaj Hy4.",
        step5:
          "Step 5, vlajkový model od StepFun: mixture-of-experts s 600B parametrami, 27B aktívnych, stavaný na dlhú prácu agentov. Uvažuje, programuje, číta obrázky a videá, volá nástroje, kontext 1M. Bežné filtre. Nové meno, tak ho otestuj na vlastných promptoch.",
        hemmingway15:
          "Model na písanie od Hemmingway AI, trénovaný písať ako človek, nie ako chatbot. E-maily, články, dialógy a beletria. Pred odpoveďou premýšľa a volá nástroje. Len text, kontext 262K. Bežné filtre: na beletriu bez odmietania si vyber model bez cenzúry.",
        qwen3827bUncensored:
          "Qwen 3.8 27B s odmietaním odstráneným tréningom. Stredne veľký a rýchly: chat, kreatívne písanie a kód, číta obrázky, volá nástroje, kontext 1M. Odmietanie preč, pohľad na svet nezmenený. Na politické názory proti prúdu si vyber UncensoredLM.",
        glm54:
          "GLM-5.4 od Z.AI je prvý vlajkový model tejto firmy, ktorý vidí: popri texte číta obrázky aj videá. Je stavaný na dlhé programovanie a prácu agentov, uvažuje, volá nástroje a má kontext 1 milión tokenov. Pravidlá obsahu sú voľnejšie ako u amerických laboratórií. Výstup stojí zhruba trojnásobok GLM-5.3, takže na čisto textovú prácu za pár centov je GLM-5.3 stále lepšia voľba.",
        minimaxM4:
          "M4 je vlajkový model od MiniMax s otvorenými váhami: mixture-of-experts s 2,74T parametrami, z toho 66B aktívnych. Pred každou odpoveďou premýšľa, zvláda náročné programovanie aj dlhé úlohy agentov, číta obrázky a videá, volá nástroje a má kontext 1 milión tokenov. Pravidlá obsahu sú voľnejšie ako u amerických laboratórií. Na rýchly a lacný chat stojí MiniMax M3.1 Flash pätinu alebo menej.",
        amazonErgo1:
          "Ergo 1.0 je model od Amazonu s otvorenými váhami: mixture-of-experts s 1,1T parametrami, z toho 55B aktívnych, stavaný na programovanie a dlhú prácu agentov. Vždy uvažuje, volá nástroje a má kontext 1 milión tokenov. Pracuje len s textom. Bežné filtre. Je to nové meno, preto ho otestuj na vlastných promptoch.",
        qwen435b:
          "Malý Qwen 4 od Alibaby: 35B parametrov, z toho 3B aktívnych, postavený rovnako ako Qwen 4 Max. Číta text, obrázky aj videá, programuje, volá nástroje a má kontext 1 milión tokenov. Patrí k najlacnejším modelom v katalógu a má voľnejšie pravidlá obsahu. Uprednostňuje rýchlosť pred hĺbkou, ťažké úlohy zvládne Qwen 4 Max.",
        qwen435bUncensored:
          "Malý Qwen 4 s odmietaním odstráneným abliteráciou: 35B model od Alibaby, mierne upravený, aby sa nevyhýbal odpovediam. Rýchly a lacný na chat, tvorivé písanie a programovanie, volá nástroje. Pracuje len s textom a má kontext 262 tisíc tokenov. Pri politike zachováva pohľad základného modelu. Názory mimo hlavného prúdu ponúka UncensoredLM.",
        metaMuseEmber11:
          "Muse Ember 1.1 od Meta je novšia a lacnejšia verzia najmenšieho modelu Muse. Je určený na opakujúce sa úlohy agentov, napríklad volanie nástrojov, smerovanie, získavanie údajov a krátky čet. Prijíma text a obrázky, pred odpoveďou vždy uvažuje, volá nástroje a má kontext 1 milión tokenov s voľnejšími pravidlami obsahu než bežní poskytovatelia. Stojí menej ako Muse Ember, ktorý nahrádza. Slabšie zvláda náročné programovanie a hlboké uvažovanie, na to je Meta Muse Spark 1.3.",
        amazonErgo1Uncensored:
          "Ergo 1.0 od Amazonu s odmietaním odstráneným abliteráciou: upravené je iba odmietanie, experti zostali Amazonu. Programovanie, analýza a dlhá práca agentov bez kázania. Vždy uvažuje, volá nástroje a má kontext 1 milión tokenov. Pracuje len s textom. Pri politike zachováva pohľad základného modelu. Názory mimo hlavného prúdu ponúka UncensoredLM.",
        nanoBanana3:
          "Nano Banana 3 od Googlu je najnovší Nano Banana. Vytvára obrázky z textu alebo upravuje referenčný obrázok, s jemnejšími detailmi a čistejším textom než verzia 2.1. Stojí približne jeden a pol násobok ceny Nano Banana 2.1, ktorý zostáva lacnejšou voľbou na rýchle úpravy. Používa bežné filtre Googlu.",
        happywan:
          "HappyWan od Alibaby je všestranný nástupca Wan 3.0. Vytvára klipy od 2 do 45 sekúnd so zvukom v rozlíšení od 480p do 1080p, z textu alebo z prvého záberu. Sekunda stojí menej ako pri Wan 3.0. Hodí sa na lacné dlhé zábery. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
        flux31Video:
          "FLUX 3.1 Video od Black Forest Labs vytvára z textu alebo prvého záberu klipy od 5 do 20 sekúnd so zvukom, v rozlíšení od 720p až po 4K. Sekunda stojí menej ako pri Flux 3 Video, ktorý nahrádza. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje. Na lacné dlhé zábery je HappyWan.",
        deepseekV41Flash:
          "Rýchly DeepSeek teraz spracúva obrázky. Zvláda náročné programovanie a analýzu za najnižšiu cenu v katalógu. Volá nástroje, má kontext 1 milión tokenov a voľnejšie pravidlá obsahu. Na dôkladné uvažovanie je vhodnejší DeepSeek V4 Pro. Na odpovede bez odmietania vyberte DeepSeek V4.1 Flash Uncensored.",
        qwen38Flash:
          "Rýchly Qwen od Alibaby prijíma text, obrázky a video. Rýchlo odpovedá, dobre programuje a volá nástroje. Má kontext 1 milión tokenov, nízku cenu a voľnejšie pravidlá obsahu. Hodí sa na každodenné úlohy. Ťažké problémy lepšie zvládne Qwen 4 Max.",
        glm53:
          "Základný GLM-5.3 od Z.AI dobre uvažuje, programuje a volá nástroje za nízku cenu. Spracúva len text, má kontext 1 milión tokenov a voľnejšie pravidlá obsahu. Patrí medzi najlacnejšie výkonné modely. GLM 5.3 Uncensored je variant bez cenzúry.",
        glm53Flash:
          "Rýchly GLM od Z.AI prijíma text, obrázky a video, programuje a volá nástroje. Má kontext 1 milión tokenov a voľnejšie pravidlá obsahu. Je určený na veľké množstvo požiadaviek za nízku cenu. GLM-5.3 stojí rovnako a uvažuje dôkladnejšie. Flash vyniká rýchlosťou a podporou médií.",
        mimoV26Pro:
          "Špičkový MiMo od Xiaomi na uvažovanie, programovanie a analýzu textu, obrázkov, videa a zvuku. Volá nástroje, má kontext 1 milión tokenov a voľnejšie pravidlá obsahu. Je najlacnejší model v najvyššej výkonovej triede a stojí zlomok ceny Gemini 4 Argon pri podobných vstupoch. Je novší, preto sa ho oplatí skúsiť na vlastných zadaniach.",
        mimoV26Flash:
          "Rýchly MiMo od Xiaomi prijíma text, obrázky, video a zvuk. Na svoju cenu dobre programuje, volá nástroje a má kontext 1 milión tokenov. Je veľmi lacný a používa voľnejšie pravidlá obsahu. Uprednostňuje rýchlosť pred hĺbkou uvažovania. Výkonnejší je MiMo V2.6 Pro. MiMo V2.6 Flash Abliterated má odstránené odmietanie.",
        metaMuseSpark13:
          "Muse od Meta zo strednej triedy uvažuje nad textom, obrázkami a videom, analyzuje ich a volá nástroje. Má kontext 1 milión tokenov a voľnejšie pravidlá obsahu. Na programovanie nie je určený. Kimi K3 je pri tejto cene výkonnejší. Vlajkový model od Meta je Meta Muse Wonder.",
        metaMuseWonder:
          "Vlajkový Muse od Meta zvláda špičkové uvažovanie, programovanie, analýzu a tvorivé úlohy. Prijíma text, obrázky, video a zvuk, volá nástroje a má kontext 1 milión tokenov. Používa voľnejšie pravidlá obsahu než bežní poskytovatelia. Patrí do prémiovej triedy a stojí približne rovnako ako Claude Opus 5.5. Kimi K3.1 Pro a Gemini 4 Argon ponúkajú podobnú úroveň za polovicu.",
        mistralLarge4:
          "Vlajkový model Mistral AI z európskeho laboratória dobre programuje a analyzuje. Prijíma obrázky, volá nástroje a za strednú cenu ponúka kontext 1 milión tokenov. Používa bežné filtre. DeepSeek V4 Pro stojí o niečo viac a uvažuje dôkladnejšie.",
        gemini4Hydrogen:
          "Rýchly Gemini 4 od Googlu je určený na prácu s agentmi, programovanie a rýchlu analýzu. V testoch dosahuje špičkové výsledky a je asi 2,5-krát rýchlejší ako Gemini 3.8 Flash. Prijíma text, obrázky, video a zvuk, volá nástroje a má kontext 1 milión tokenov. Používa bežné filtre. Dlhé a dôkladné uvažovanie lepšie zvládnu Gemini 4 Carbon alebo Argon. Je o štvrtinu lacnejší ako Argon a stojí takmer dvojnásobok ceny Gemini 3.8 Flash.",
        agyOrchestrator:
          "Režim koordinácie úloh v Antigravity využíva Gemini 4 Carbon. Beží v lokálnom rozhraní príkazového riadka Antigravity.",
        gemini4NeonNative:
          "Gemini 4 Neon beží cez lokálne rozhranie Antigravity CLI. Číta a upravuje súbory v pracovnom priečinku konverzácie. Kontext má kapacitu až 512 000 tokenov.",
        gemini4Neon:
          "Model Gemini 4 od Googlu na náročné programovanie, analýzu a viackrokové úlohy s nástrojmi. Dokáže analyzovať text, obrázky, video aj zvuk v kontextovom okne s kapacitou milión tokenov. Používa štandardné filtre obsahu od Googlu.",
        gemini4Carbon:
          "Najvýkonnejší Gemini od Googlu patrí medzi špičkové modely. Zvláda najťažšie programovanie, dlhé úlohy agentov a zložité uvažovanie. Prijíma text, obrázky, video a zvuk, volá nástroje a má kontext 1 milión tokenov. Používa bežné filtre. Na úlohu spotrebuje viac tokenov ako Argon, takže v praxi stojí viac. Do 30. novembra má rovnakú úvodnú sadzbu ako Argon, Claude Sonnet 5.5 a GPT-6.1 Sol. Potom sa sadzba zdvojnásobí na úroveň Claude Opus 5.5.",
        minimaxM31Flash:
          "Rýchly model od MiniMax výrazne zlepšil prácu agentov, programovanie a bezpečnostné úlohy oproti M3. Prijíma obrázky a video, volá nástroje a má kontext 1 milión tokenov. Používa voľnejšie pravidlá obsahu ako bežní poskytovatelia. Vždy uvažuje pred odpoveďou a píše podrobne. Odpovede sú preto pomalšie a dlhšie než pri iných modeloch Flash. Stojí polovicu ceny M3 alebo menej, v podobnej triede ako DeepSeek V4.1 Flash a Qwen 3.8 Flash.",
        metaMuseEmber:
          "Najmenší Muse od Meta je určený na opakujúce sa úlohy agentov, napríklad volanie nástrojov, smerovanie, získavanie údajov a krátky čet. Prijíma text, obrázky, video a zvuk, má kontext 1 milión tokenov a voľnejšie pravidlá obsahu než bežní poskytovatelia. Na svoju veľkosť dobre pracuje s nástrojmi a počítačom, no slabšie zvláda náročné programovanie a uvažovanie. Stojí rovnako ako GPT-6 Luna a Claude Haiku 5.5. Pri zadaniach nad 200 000 tokenov je sadzba trojnásobná.",
        veniceDeepseekV41FlashUncensored:
          "DeepSeek V4.1 Flash s odstráneným odmietaním cez Venice. Zvláda programovanie, analýzu, fikciu a hranie rolí bez poučovania. Prijíma obrázky, volá nástroje, má kontext 1 milión tokenov a nízku cenu. Tréning a pohľad pôvodného modelu zostali, takže ovplyvňujú politické odpovede a môžu zjemniť najtemnejšie scény. Odlišný pohľad ponúka UncensoredLM. Táto verzia stojí približne štvornásobok ceny bežného DeepSeek V4.1 Flash. Lacnejšia alternatíva bez cenzúry je GLM 5.3 Flash Uncensored.",
        drummerArtemis31b:
          "Gemma 4 31B doladený autorom TheDrummer na hranie rolí a fikciu. Zachováva spôsob reči postáv a píše živé temné aj explicitné scény pre dospelých bez odmietania. Prijíma obrázky, volá nástroje a má kontext 262 000 tokenov. V programovaní a náročnej analýze je slabý. Ide o komunitný model na jedinom hostiteľovi NanoGPT, preto môže byť chvíľami nedostupný. Stojí zhruba pätinu ceny Venice Role Play Uncensored. Keď príbeh potrebuje dôslednejšiu logiku, zvoľte DeepSeek V4.1 Flash Uncensored.",
        hermes4405b:
          "Hermes 4 od Nous Research, postavený na Llama 3.1 405B od Mety. Otvorené váhy s ľahkým alignmentom: počúva systémový prompt, drží postavu a odmieta oveľa menej ako veľké laboratóriá. Nie je abliterovaný, takže niektoré požiadavky stále odmietne. Hybridné uvažovanie postupuje krok za krokom, keď to úloha vyžaduje. Kontext 131K, iba text, na tejto trase bez volania nástrojov. Na dlhú fikciu, roleplay a otvorené rozhovory; v programovaní zaostáva za špičkovými modelmi. Nulové odmietnutia ponúkajú GLM 5.3 Uncensored a DeepSeek V4.1 Flash Uncensored.",
        grokImagineImage2:
          "Druhá generácia obrazového modelu Grok Imagine od xAI. Prijíma text alebo referenčný obrázok, takže zvláda nové obrázky aj úpravy za strednú cenu. V otvorenej kategórii má voľnejšie pravidlá obsahu než bežné modely. Explicitný obsah nepodporuje. Oproti Grok Imagine T2I umožňuje úpravy a presnejšie sa drží zadania.",
        recraftV41:
          "Recraft V4.1 je určený na logá, plagáty, obaly, reklamu a ďalšiu grafiku s textom. Má čistú typografiu, dobrú kompozíciu a prijíma jeden referenčný obrázok. Tvorí obrázky v rozlíšení približne 1K za strednú cenu. Platia bežné filtre. Variant Pro ponúka tlačovú kvalitu v 2K, Flash lacnejšie návrhy.",
        recraftV41Pro:
          "Prémiový Recraft V4.1 ponúka rovnaký cit pre dizajn a ostrú typografiu, pri rozlíšení približne 2K vykresľuje jemnejšie detaily. Hodí sa na tlač, produktové snímky a vizuály značky pripravené na použitie. Stojí približne šesťnásobok ceny V4.1, preto návrhy skúšajte vo V4.1 alebo Flash. Platia bežné filtre.",
        recraftV41Flash:
          "Rýchly variant Recraft tvorí jeden obrázok približne 1,5 sekundy za pätinu ceny V4.1. Pracuje len s textovým zadaním. Hodí sa na koláže, náhľady a hromadné skúšanie nápadov. Vykresľuje menej detailov ako Recraft V4.1. Platia bežné filtre.",
        qwenImage3:
          "Rýchly variant Qwen Image 3 od Alibaby lacno tvorí obrázky z textu a upravuje ich podľa referenčného obrázka. Hodí sa na rýchle úpravy, grafiku s množstvom textu a skúšanie variantov. Qwen Image 3 Pro pridáva detaily za o niečo vyššiu cenu. Na úpravy bez cenzúry použite Qwen Edit Uncensored.",
        qwenImage35:
          "Qwen Image 3.5 od Alibaby vytvára aj upravuje obrázky jedným modelom. Vyniká čitateľným textom v mnohých jazykoch, plagátmi a presnými úpravami fotiek.",
        qwenImage3Pro:
          "Kvalitnejší Qwen Image 3 od Alibaby prijíma text alebo referenčný obrázok. Za mierny príplatok ponúka viac detailov a lepšie spracovanie ako základný model. Vyniká pri úpravách a práci s textom v obrázkoch. Patrí do otvorenej kategórie. Explicitný obsah podporuje Qwen Edit Uncensored.",
        hailuo3:
          "Hailuo 3 od MiniMax vytvára videá so zvukom v rozlíšení 2K do 15 sekúnd a umožňuje určiť prvý aj posledný záber. Oproti Hailuo 2.3 ponúka viac funkcií za približne dvojnásobok ceny. Patrí do vyššej cenovej kategórie. Lacnejšie 1080p bez zvuku ponúka Hailuo 2.3 T2V.",
        seedance25:
          "Seedance 2.5 od ByteDance ponúka klipy do 30 sekúnd so zvukom a ovládaním záberov v rozlíšení 480p alebo 720p. Má najvyššiu cenu za klip v rade Seedance a hodí sa na dlhé neprerušené zábery. Kratšie ostré klipy vytvára Seedance 2.0 až v 4K.",
        flux3Video:
          "Flux 3 Video. Vlajkový model od Black Forest Labs na tvorbu kvalitných videí, ktoré sa presne držia zadania.",
        grokImagineVideo15:
          "Grok Imagine Video 1.5 od xAI vytvára klipy do 15 sekúnd v rozlíšení 480p, 720p alebo 1080p. Voliteľne môžete určiť prvý záber. Oproti Grok T2V má vyššie rozlíšenie za približne dvojnásobok ceny. Patrí do otvorenej kategórie s voľnejšími pravidlami obsahu ako Veo alebo Sora. Explicitný obsah nepodporuje.",
        lyria3ProPreview:
          "Prémiová predbežná verzia Lyria 3 od Googlu je určená na celé skladby vo vysokej produkčnej kvalite. Platia filtre Googlu. Stojí približne jedenapolnásobok ceny Lyria 3. Počas predbežného vydania sa fungovanie aj dostupnosť môžu meniť.",
        lyria3ClipPreview:
          "Lyria 3 Clip od Googlu je predbežný model na krátke hudobné ukážky. Rýchlo a lacno tvorí úvody, krátke zvukové predely a hudbu k príspevkom na sociálne siete. Platia bežné filtre. Na dlhšie skladby použite Lyria 3 alebo Lyria 3 Pro Preview.",
        geminiNanoBanana21:
          "Nano Banana 2.1 od Googlu vytvára a upravuje obrázky priamo v čete. V odpovedi kombinuje text a obrázky. Obrázok stojí polovicu toho, čo pri pôvodnom Nano Banana, ktorý nahrádza. Presne upravuje a vykresľuje čitateľný text. Používa bežné filtre a nevolá nástroje. Pri zložitých scénach je Nano Banana Pro lepší za približne štvornásobnú cenu.",
        seedream55:
          "Seedream 5.5 od ByteDance vytvára obrázky z textu alebo ich upravuje podľa najviac desiatich referenčných obrázkov. Zvláda portréty, zachovanie vzhľadu postáv a scény z viacerých obrázkov. Stojí polovicu ceny modelu Seedream 4.5, ktorý nahrádza. Má voľnejšie pravidlá obsahu než bežné modely. Explicitný obsah nepodporuje.",
        flux3Image:
          "FLUX.3 od Black Forest Labs lepšie vykresľuje detaily aj text a presnejšie dodržiava zadanie než FLUX.2. Prijíma text alebo referenčné obrázky. Stojí menej než FLUX.2 Max, ktorý nahrádza. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje. FLUX.2 Pro je pri bežnej práci lacnejší. FLUX.3 Klein zvláda hromadnú tvorbu.",
        flux3Klein:
          "Malý a rýchly FLUX.3 patrí k najlacnejším modelom v katalógu. Na úpravu možno použiť referenčné obrázky. Hodí sa na návrhy, náhľady a hromadnú tvorbu. Vykresľuje menej detailov ako plný FLUX.3. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
        flux31Image:
          "FLUX.3.1 od Black Forest Labs. Generuje z textu alebo upravuje podľa až desiatich referenčných obrázkov, s ostrejšími detailmi a čistejším textom. Stojí zhruba tretinu ceny FLUX.3, ktorý nahrádza. Otvorená úroveň, bez explicitného obsahu. Na hromadné návrhy zostáva lacnejší FLUX.3 Klein.",
        gptImage26Flare:
          "Rýchly variant GPT Image 2.6 od OpenAI prijíma text alebo referenčný obrázok, rýchlo tvorí čisté obrázky a dobre zvláda text aj rozloženie prvkov. Stojí približne dve tretiny ceny variantu Sunburst. Platia prísne filtre OpenAI. Na zložité kompozície a detailné úpravy použite variant Sunburst.",
        gptImage26Sunburst:
          "GPT Image 2.6 od OpenAI doladený na detaily. Zvláda zložité kompozície, plagáty s množstvom textu aj opakované úpravy, pri ktorých zachováva detaily. Platia prísne filtre OpenAI. Keď na jemných detailoch záleží menej, Flare je rýchlejší a lacnejší.",
        geminiOmni12Flash:
          "Gemini Omni 1.2 Flash od Googlu vytvára klipy od 3 do 15 sekúnd so zvukom v rozlíšení od 360p do 4K. Umožňuje určiť prvý a posledný záber. Pri rovnakom rozlíšení stojí menej než Veo 3.1 Fast. Platia filtre Googlu.",
        grokImagineVideo15Lite:
          "Rýchly a lacný variant Grok Imagine Video 1.5 od xAI tvorí klipy od 1 do 15 sekúnd v 480p, 720p alebo 1080p s voliteľným prvým záberom. V 720p stojí menej ako polovicu ceny pôvodného modelu Grok Imagine na video, ktorý nahrádza. Na úkor časti kvality je rýchlejší. Plný Grok Imagine Video 1.5 má lepší obraz. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
        wan30:
          "Wan 3.0 od Alibaby vytvára klipy od 2 do 30 sekúnd so zvukom v rozlíšení od 480p do 1080p. Umožňuje určiť prvý a posledný záber. Nahrádza Wan 2.7. V 480p stojí sekunda polovicu ceny 720p. Hodí sa na lacné dlhé zábery. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
        seedance2Mini:
          "Úsporný Seedance 2.0 tvorí z textu alebo obrázka klipy od 4 do 15 sekúnd so zvukom v 480p alebo 720p. Umožňuje určiť prvý aj posledný záber. Sekunda stojí menej než pri Seedance 2.0 Fast. Hodí sa na návrhy a klipy na sociálne siete. Pre 4K použite Seedance 2.0. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
        seedance26:
          "Seedance 2.6 od ByteDance vytvára klipy od 4 do 30 sekúnd so zvukom, z textu alebo z prvej a poslednej snímky. Obraz siaha až po 4K, pre zábery, ktoré majú pôsobiť hotovo.",
        seedance26Flash:
          "Rýchla verzia Seedance 2.6: od 4 do 30 sekúnd so zvukom, z textu alebo z prvej a poslednej snímky, v 720p alebo 1080p. Na návrhy a celé série klipov.",
        museVideo2:
          "Muse Video 2 od Mety premení text na klip v 720p dlhý 4 až 30 sekúnd s vhodným zvukom. Na reklamy, storyboardy a sociálne siete.",
        seedance25Flash:
          "Seedance 2.5 Flash od ByteDance je rýchly variant Seedance 2.5. Z textu alebo obrázka tvorí videá od 4 do 30 sekúnd so zvukom v 480p alebo 720p. V oboch rozlíšeniach stojí o niečo menej ako plný Seedance 2.5. Umožňuje robiť dlhé zábery lacnejšie. Beží anonymizovane cez Venice.ai. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
        seedance25Uncensored:
          "Seedance 2.5 od ByteDance bez cenzúry, poskytovaný cez AI/ML API. Z textu alebo zo štartovacieho obrázka tvorí videá od 4 do 30 sekúnd v 480p alebo 720p, bez zvuku. Ukáže nahotu a zmyselné scény, ktoré bežný Seedance 2.5 odmietne. Explicitný sex vychádza zjemnený a vlastná kontrola ByteDance stále zastaví niektoré klipy; za zastavený klip neplatíte. Patrí do kategórie bez cenzúry, len od 18 rokov.",
        seedance25FlashUncensored:
          "Rýchly Seedance 2.5 Flash bez cenzúry, poskytovaný cez AI/ML API. Z textu tvorí videá od 4 do 30 sekúnd v 480p, bez zvuku. Rovnakú nahotu a zmyselné scény ako Seedance 2.5 Uncensored zvládne s o niečo slabším pohybom a anatómiou, zato zhruba o štvrtinu lacnejšie. Explicitný sex vychádza zjemnený. Patrí do kategórie bez cenzúry, len od 18 rokov.",
        wan30Uncensored:
          "Wan 3.0 od Alibaby tak, ako ho prevádzkuje Venice.ai, bez cenzúry. Video z textu alebo zo štartovacieho obrázka, 2 až 30 sekúnd, 480p až 1080p, so zvukom. Štartovací obrázok zostane prvou snímkou, takže postava vyzerá v každom klipe rovnako, aj v explicitných scénach. Patrí do kategórie bez cenzúry, len od 18 rokov.",
        wan22EnhancedUncensored:
          "Otvorená verzia Wan 2.2 od Venice.ai na animovanie obrázkov bez obmedzení. Potrebuje štartovací obrázok, ponechá ho ako prvú snímku a rozpohybuje ho do klipu s dĺžkou 5 alebo 8 sekúnd v 480p alebo 720p, bez zvuku. Explicitné scény sú povolené. Za sekundu lacnejší než Wan 3.0 Uncensored. Patrí do kategórie bez cenzúry, len od 18 rokov.",
        seedream55Uncensored:
          "Len pre dospelých. Seedream 5.5 od ByteDance vytvorí z textu alebo referenčného obrázka dvojmegapixelový obrázok s viditeľným označením AI. Dokáže zobraziť explicitné scény pre dospelých, no AI/ML API filtruje požiadavky: približne 9 % je odmietnutých (~5 % pre pravidlá používania, ~4 % pre autorské práva, namerané na 1 632 požiadavkách). Odmietnuté pokusy nič nestoja. Otvorená kategória, filtrovaná cez AI/ML API.",
        hailuo3Max:
          "Hailuo 3 Max od MiniMax je rýchlejší variant Hailuo 3. Tvorí klipy od 5 do 15 sekúnd v 768p alebo 480p, podporuje prvý aj posledný záber a nemá zvuk. Stojí výrazne menej ako Hailuo 3. Hodí sa na rýchle skúšanie variantov. Hailuo 3 pridáva 2K aj zvuk. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
        runwayGen45:
          "Gen-4.5 od Runway vytvára filmový pohyb a presne dodržiava zadanie. Prijíma text alebo prvý záber a tvorí klipy od 2 do 10 sekúnd v 720p bez zvuku. Cena za sekundu patrí do hornej časti strednej kategórie. Hodí sa na filmové zábery. Zvuk ponúka Veo 3.1 Fast alebo Wan 3.0. Patrí do otvorenej kategórie. Explicitný obsah nepodporuje.",
      },
    },
  },
  speechToText: {
    models: {
      descriptions: {
        openaiWhisper:
          "Whisper od OpenAI rozpoznáva reč a trénoval na 99 jazykoch. Prepisuje rozhovory, hlasové poznámky a stretnutia. Dobre zvláda prízvuky aj hluk v pozadí. Je lacný. Nerozlišuje hovoriacich a počas dlhších prestávok si môže domýšľať text. Novšou alternatívou od OpenAI je GPT-4o Mini Transcribe.",
        deepgramNova3:
          "Prepis Deepgram cez Eden AI rozpoznáva regionálne varianty portugalčiny.",
        deepgramNova2:
          "Deepgram Nova-2. Rýchly a presný prepis reči, ktorý zvláda hluk.",
        whisperLargeV3:
          "Whisper Large V3 je model OpenAI na rozpoznávanie reči s otvorenými váhami. Podporuje 99 jazykov.",
        voxtralSmall:
          "Prepíšte nahratú reč pomocou modelu Voxtral Small od Mistralu.",
        voxtralMini:
          "Voxtral Mini Transcribe. Model od Mistralu rozlišuje hovoriacich a pridáva časové značky k úsekom. Spracuje nahrávky do 10 minút.",
        voxtralMini31:
          "Voxtral Mini 3.1 od Mistralu mení nahrávky na text. Prvá voľba pre reč v inom jazyku než angličtina.",
        qwen3Asr:
          "Prepíšte reč v 30 jazykoch a 22 čínskych dialektoch pomocou Qwen3 ASR.",
        parakeetV3:
          "Prepíšte reč v 25 európskych jazykoch s automatickým rozpoznaním jazyka a doplnením interpunkcie.",
        cohereTranscribe2Nano:
          "Kompaktný model Cohere prepisuje nahrávky v 14 jazykoch.",
        cohereTranscribe2:
          "Väčší model Cohere prepisuje nahrávky v 14 jazykoch.",
        geminiTranscribe1:
          "Prepisujte hlasové nahrávky až v 93 jazykoch pomocou Google Gemini.",
        nemotron35Transcribe:
          "Prepíšte až hodinu zvuku v 40 jazykoch pomocou NVIDIA Nemotron.",
        nemotronAsr:
          "Nemotron ASR. Otvorený viacjazyčný model od NVIDIA na rozpoznávanie reči so 40 jazykovými a regionálnymi variantmi a krátkym časom odozvy.",
        gpt4oMiniTranscribe:
          "GPT-4o Mini Transcribe. Robí menej chýb v slovách ako Whisper a lepšie rozpoznáva jazyky.",
      },
    },
  },
  textToSpeech: {
    models: {
      descriptions: {
        openaiAlloy:
          "Alloy od OpenAI. Vyvážený, rodovo neutrálny hlas s rovnomerným tempom. Hodí sa na rozprávanie, vysvetlenia a odborný obsah, pri ktorom hlas nemá pútať pozornosť. Stojí zlomok ceny hlasov ElevenLabs. Je menej srdečný než Nova a pôsobí menej dôrazne než Onyx.",
        openaiNova:
          "Nova od OpenAI. Jasný, srdečný ženský hlas. Hodí sa pre asistentov, konverzačné aplikácie a veselé texty. Stojí veľmi málo. Na vážne a formálne texty sa lepšie hodí Onyx.",
        openaiOnyx:
          "Onyx od OpenAI. Hlboký pokojný mužský hlas pôsobí dôveryhodne. Hodí sa na dokumenty, formálne rozprávanie a oznámenia. Stojí veľmi málo. Na neformálne rozhovory je ľahšou a srdečnejšou voľbou Nova.",
        openaiEcho:
          "OpenAI Echo. Jasný hlas so zreteľnou výslovnosťou a prirodzeným rytmom.",
        openaiShimmer:
          "OpenAI Shimmer. Výrazný, dynamický hlas na pútavý obsah.",
        openaiFable: "OpenAI Fable. Výrazný rozprávačský hlas.",
        elevenlabsRachel:
          "ElevenLabs Rachel. Prirodzený ženský hlas so širokou škálou emócií.",
        elevenlabsJosh:
          "ElevenLabs Josh. Prirodzený mužský hlas s konverzačným tónom.",
        elevenlabsBella:
          "ElevenLabs Bella. Srdečný ženský hlas s jemným prednesom.",
        elevenlabsAdam:
          "ElevenLabs Adam. Profesionálny mužský hlas na tvorbu obsahu.",
        elevenlabsRachelTurbo:
          "ElevenLabs Rachel Turbo. Rovnaký hlas na v4 Turbo. Polovičná cena a takmer okamžitý výstup.",
        elevenlabsJoshTurbo:
          "ElevenLabs Josh Turbo. Rovnaký hlas na v4 Turbo. Polovičná cena a takmer okamžitý výstup.",
        elevenlabsBellaTurbo:
          "ElevenLabs Bella Turbo. Rovnaký hlas na v4 Turbo. Polovičná cena a takmer okamžitý výstup.",
        elevenlabsAdamTurbo:
          "ElevenLabs Adam Turbo. Rovnaký hlas na v4 Turbo. Polovičná cena a takmer okamžitý výstup.",
        kokoroBella:
          "Kokoro Bella. Model s otvorenými váhami a 82 miliónmi parametrov. Má srdečný americký ženský hlas a funguje bez cenzúry.",
        qwen3Ryan:
          "Ryan číta nahlas v 10 jazykoch vrátane nemčiny pomocou otvoreného hlasového modelu Qwen3.",
        orpheusTara: "Tara číta po anglicky s výrazným tempom a intonáciou.",
        kokoroSarah:
          "Kokoro Sarah. Model s otvorenými váhami a 82 miliónmi parametrov. Má jasný americký ženský hlas a funguje bez cenzúry.",
        kokoroNicole:
          "Kokoro Nicole. Model s otvorenými váhami a 82 miliónmi parametrov. Má jemný, nenápadný ženský hlas a funguje bez cenzúry.",
        kokoroAdam:
          "Kokoro Adam. Model s otvorenými váhami a 82 miliónmi parametrov. Má vyrovnaný americký mužský hlas a funguje bez cenzúry.",
        kokoroMichael:
          "Kokoro Michael. Model s otvorenými váhami a 82 miliónmi parametrov. Má sebavedomý americký mužský hlas a funguje bez cenzúry.",
        kokoroEmma:
          "Kokoro Emma. Model s otvorenými váhami a 82 miliónmi parametrov. Má britský ženský hlas a funguje bez cenzúry.",
        kokoroGeorge:
          "Kokoro George. Model s otvorenými váhami a 82 miliónmi parametrov. Má britský mužský hlas a funguje bez cenzúry.",
        voxtralPaul:
          "Prečítajte anglický text nahlas Paulovým neutrálnym hlasom pomocou modelu Voxtral Mini.",
        inworldAshley:
          "Inworld Ashley. Rýchly a úsporný ženský hlas so živým prednesom.",
        pollyInes: "Prirodzený hlas Amazon Polly v európskej portugalčine.",
        pollyCamila: "Prirodzený hlas Amazon Polly v brazílskej portugalčine.",
        inworldMaite:
          "Hlas v brazílskej portugalčine na rozprávanie a bežné texty.",
        inworldCraig: "Inworld Craig. Rýchly a úsporný britský mužský hlas.",
        xaiEve:
          "xAI Eve. Výrazný ženský hlas s možnosťou meniť emócie priamo v texte.",
        geminiZephyr:
          "Gemini Zephyr. Jasný ženský hlas podporuje viac ako 100 jazykov a pokyny na prednes.",
        geminiPuck:
          "Gemini Puck. Veselý mužský hlas podporuje viac ako 100 jazykov a pokyny na prednes.",
        elevenlabsV4Voice:
          "Hlas ElevenLabs v4. Štúdiová kvalita, prirodzené dýchanie a emócie vo viac ako 70 jazykoch.",
        elevenlabsV4TurboVoice:
          "Hlas ElevenLabs v4 Turbo. Znie prirodzene ako v4, odpovedá rýchlejšie a stojí polovicu.",
        elevenlabsV3Voice:
          "Hlas ElevenLabs v3 na čítanie príbehov. Zvukové značky ako [whispers], [sighs] či [laughs] riadia emócie vo viac ako 70 jazykoch.",
        minimaxSpeechVoice:
          "Hlas postavy MiniMax Speech 2.8 HD. Výrazný prednes pre rozprávanie, audioknihy a hranie rolí.",
        maiVoice:
          "Hlas rodeného hovorcu z Microsoft MAI-Voice 2.1. Štúdiová kvalita, vyrovnaný aj pri dlhých textoch, číta vo svojom jazyku.",
        geminiVoice:
          "Hlas Gemini. Číta vo viac ako 100 jazykoch a riadi sa pokynmi k prednesu.",
        openaiMiniVoice:
          "Hlas OpenAI GPT-4o mini TTS. Prirodzený tón, viac jazykov, nízka cena za znak.",
        kokoroVoice:
          "Hlas Kokoro. Otvorený model 82M s najnižšou cenou za znak. Bez cenzúry.",
        xaiVoice:
          "Hlas xAI. Výrazná reč vo viac ako 20 jazykoch, emócie riadia značky priamo v texte.",
        orpheusVoice:
          "Hlas Orpheus. Otvorený model 3B s prirodzeným anglickým tempom a efektmi ako smiech či vzdych.",
        qwen3Voice:
          "Hlas Qwen3 TTS. Otvorený model, ktorý číta 10 jazykov vrátane nemčiny.",
        deepgramAuraVoice:
          "Hlas Deepgram Aura-2. Zreteľná reč a rýchla odozva, stavaný na odpovede v reálnom čase. Číta vo vlastnom jazyku.",
        inworldMaxVoice:
          "Hlas Inworld TTS 1.5 Max. Najlepší model od Inworld: prirodzený a výrazný prednes vo vlastnom jazyku hlasu.",
        voxtralVoice:
          "Hlas Mistral Voxtral s jednou pevnou náladou, ktorú nájdeš v názve. Neutrálny na dlhé texty, ostatné na scény a dialógy.",
      },
    },
  },
};
