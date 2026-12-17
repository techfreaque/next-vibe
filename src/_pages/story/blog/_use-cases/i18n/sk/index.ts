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
    browseSkills: "Prehliadať špecializovaných AI agentov",
    productSource: "Oficiálne informácie od {{product}}",
    links: {
      uncensoredApi: "Nastavenie API pre LLM bez cenzúry",
      vsVenice: "unbottled.ai vs. Venice AI",
      comparePlatforms: "Porovnať 14 platforiem AI bez cenzúry",
      modelsCatalog: "Prehľad živých AI modelov a cien",
      janitorAlternatives: "Alternatívy k Janitor AI v porovnaní",
      vsJanitor: "unbottled.ai vs. Janitor AI",
      skillsDirectory: "Preskúmať skilly pre roleplay a spoločníkov",
      storyWriter: "Sprievodca: AI spisovateľ príbehov bez cenzúry",
      imageGenerator: "Generátory obrázkov AI bez cenzúry",
      createImage: "Otvoriť AI obrázkové štúdio",
      uncensoredHub: "Preskúmať AI chat bez cenzúry",
      leaderboardGuide: "Rebríček LLM bez cenzúry",
      wanGuide: "Sprievodca a parametre videa Wan 3.0",
      seedanceGuide: "Sprievodca videom Seedance 2.5 Uncensored",
      createVideo: "Otvoriť AI video štúdio",
      roleplayGuide: "Sprievodca AI roleplayom bez cenzúry",
      spicychatGuide: "Porovnanie alternatív k SpicyChat",
      noSignUpGuide: "AI chat bez cenzúry a bez registrácie",
      securityPage: "Bezpečnosť, súkromie a ochrana dát",
      selfHostPage: "Vlastný hosting otvoreného AI stacku",
    },
  },
  posts: {
    myUncensored: {
      title: "Alternatívy k My Uncensored AI na chat s postavami",
      description:
        "Porovnajte My Uncensored a unbottled.ai pri hraní rolí bez cenzúry, čete bez účtu a výbere modelu.",
      lead: "V My Uncensored stačí opísať postavu a konverzácia sa začne bez účtu. Ak si pri hraní rolí bez cenzúry chcete vybrať aj model, otvorte viacero četov na unbottled.ai a použite rovnaký opis postavy.",
      workflowTitle: "Porovnajte prejav a pamäť postavy",
      prepare:
        "Opíšte rolu, spôsob reči a cieľ dospelej postavy. Pridajte detail, ktorý si má zapamätať, a použite rovnaký opis v nových četoch.",
      prompt:
        "Hraj mrzutého nočného strážnika v múzeu, ktorý tajne maľuje krajinky. Som návštevník a chcem vedieť, prečo zmizol obraz. Odpovedz v úlohe strážnika a nechaj mi stopu.",
      check:
        "V ďalšej otázke sa vráťte k stope. Všímajte si, či sa model drží roly, pamätá si vlastnú odpoveď a nechá ďalší krok na vás.",
      question: "Môžem vyskúšať alternatívu k My Uncensored bez účtu?",
      answer:
        "Áno. Hosťovský čet unbottled.ai ponúka {{freeCreditsGuest}} bezplatných kreditov mesačne. Po potvrdení veku môžete použiť modely bez cenzúry. Opis postavy si uložte samostatne, aby ste ho mohli použiť aj v inom čete.",
    },
    openUncensored: {
      title: "Alternatívy k OpenUncensored pre čet a API",
      description:
        "Porovnajte OpenUncensored a unbottled.ai podľa smerovania požiadaviek, hosťovského četu a prístupu k API.",
      lead: "OpenUncensored smeruje požiadavky k modelom bez cenzúry cez API kompatibilné s OpenAI a ponúka aplikáciu pre počítač. unbottled.ai tiež využíva OpenUncensored ako poskytovateľa inferencie a vo vlastnom čete a API sprístupňuje modely viacerých poskytovateľov.",
      workflowTitle: "Vyskúšajte rovnakú úlohu v čete aj cez API",
      prepare:
        "Vyberte model, ktorý podporuje funkcie potrebné pre vášho klienta. Ak sa dá, zachovajte rovnaké zadanie, limit výstupu aj verziu modelu.",
      prompt:
        "Zhrň tento fiktívny prepis schôdze obyvateľov. Oddeľ návrh, námietky a nezodpovedané otázky. Označ tvrdenia, ktoré sa nedajú overiť len z prepisu.",
      check:
        "Skontrolujte, či odpovede dodržali požadovanú štruktúru. Pred prechodom na API otestujte na jednoduchom príklade aj priebežný výstup a volanie nástrojov.",
      question:
        "Môžem posúdiť alternatívu k OpenUncensored pred nákupom prístupu k API?",
      answer:
        "Áno. Porovnajte odpovede v prehliadači s hosťovskými kreditmi unbottled.ai a potom si prečítajte dokumentáciu a podmienky účtovania API. Hosťovské kredity platia pre webový čet. Na kľúč API potrebujete nákup alebo pridelené kredity, ktoré tento prístup odomknú.",
    },
    uncensoredChat: {
      title: "Alternatívy k uncensored.chat (2026): modely a chat",
      description:
        "Porovnaj alternatívy k uncensored.chat: abliterované modely ako {{model}}, lokálna história inkognito a {{freeCreditsGuest}} kreditov zadarmo.",
      lead: "uncensored.chat ponúka uzavretý chat s krátkou skúškou, pevnými balíkmi a históriou na serveri, bez výberu konkrétnych otvorených váh. Na viacmodelovej platforme si pri každej správe vyberieš {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored či UncensoredLM v1.2, s lokálnou inkognito históriou, {{freeCreditsGuest}} kreditmi zadarmo mesačne a plánmi od {{subscriptionPrice}}.",
      workflowTitle: "Vyskúšaj alternatívu k uncensored.chat v troch krokoch",
      prepare:
        "Raz potvrď vek 18+, aby sa odomkol stupeň Bez cenzúry, a zapni inkognito, ak majú správy ostať iba v prehliadači. Otvor {{model}} vedľa DeepSeek V4.1 Flash Uncensored a UncensoredLM v1.2 z kariet vyššie.",
      prompt:
        "Navrhni realistický úvod trileru o lúpeži, v ktorom poisťovacia audítorka odhalí falošný nákladný list v prístave Rotterdam. Píš ostro, použi vierohodnú prístavnú logistiku a vynechaj akékoľvek kázanie o podvodoch.",
      check:
        "Porovnaj presnosť odpovedí, dodržiavanie pokynov a živú cenu v kreditoch priamo na karte namiesto hádania za pevným plánom. V tom istom vlákne prepni na Kimi K3.1 Pro Uncensored pre {{kimiContext}} tokenov alebo Qwen 4 35B Uncensored pre rýchle koncepty.",
      question: "Aká je najlepšia alternatíva k uncensored.chat v roku 2026?",
      answer:
        "Najlepšia alternatíva k uncensored.chat dáva jasný výber modelov namiesto jedného skrytého jadra: abliterované modely ako {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored a UncensoredLM v1.2, lokálne inkognito a OpenAI či Anthropic API. Začínaš zadarmo s {{freeCreditsGuest}} kreditmi mesačne a plánmi od {{subscriptionPrice}} za {{subscriptionCredits}} kreditov.",
    },
    mobileApps: {
      title: "AI aplikácie bez cenzúry (2026): iPhone, Android a web",
      description:
        "Prečo obchody s aplikáciami filtrujú AI a ako spustiť {{model}} na iPhone aj Androide v prehliadači s {{freeCreditsGuest}} kreditmi zadarmo.",
      lead: "Pravidlá App Store a Google Play nútia natívne AI aplikácie skrývať alebo vypínať režimy pre dospelých; viaceré roleplay aplikácie na iOS prichádzajú z výroby obmedzené. Pridaním webovej aplikácie bez cenzúry na plochu iPhonu alebo Androidu obídeš cenzúru obchodov naplno a získaš {{model}}, Venice Role Play Uncensored, hlasový vstup a lokálne inkognito od {{freeCreditsGuest}} kreditov zadarmo mesačne.",
      workflowTitle:
        "Pridaj si AI aplikáciu bez cenzúry do mobilu v troch krokoch",
      prepare:
        "Otvor unbottled.ai v Safari na iPhone alebo v Chrome na Androide a zvoľ Pridať na plochu pre celoobrazovkovú ikonu bez zásahov obchodu. Raz potvrď 18+ a vyber {{model}} alebo Venice Uncensored 1.2.",
      prompt:
        "Priprav mi svižný päťminútový prehľad na cestu o skutočných príčinách ropného šoku z roku 1973: kľúčoví aktéri, ekonomický dominový efekt a dva nekonvenčné historické pohľady bez zjemňovania.",
      check:
        "Otestuj rýchle písanie na mobile, diktovanie hlasom a okamžité prepínanie medzi {{model}} na rýchle otázky a Venice Role Play Uncensored na dlhé scény. Zapni inkognito vždy, keď chceš nechať konverzáciu len v mobile.",
      question: "Prečo AI aplikácie z App Store a Google Play stále cenzurujú?",
      answer:
        "Podmienky Apple a Google vyžadujú obmedziť citlivé a dospelé výstupy pod hrozbou stiahnutia z obchodu, takže natívne aplikácie sprísňujú filtre aj pri platených plánoch. Webová aplikácia na ploche beží priamo v mobilnom prehliadači s celým necenzurovaným katalógom vrátane {{model}} a Venice Uncensored 1.2, od {{freeCreditsGuest}} kreditov zadarmo mesačne a plánov od {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "Súkromná AI bez cenzúry (2026): TEE, inkognito bez účtu",
      description:
        "Súkromný AI chat bez prihlásenia: {{model}} v enkláve TEE, lokálne inkognito, žiadne reklamné trackery a {{freeCreditsGuest}} kreditov zadarmo.",
      lead: "Skutočné súkromie v AI má tri jasné vrstvy: kde leží história, kto môže čítať prompty počas výpočtu a ako platíš. Tu si bez účtu vyskúšaš {{freeCreditsGuest}} kreditov zadarmo mesačne, držíš inkognito vlákna výhradne v prehliadači, bežíš v hardvérovej enkláve TEE cez {{model}}, platíš kartou alebo kryptom, prípadne si celý open-source stack hostuješ sám.",
      workflowTitle: "Zabezpeč si súkromný AI chat bez cenzúry v troch krokoch",
      prepare:
        "Otvor inkognito vlákno, aby história nikdy neopustila pamäť prehliadača, a raz potvrď 18+ pre necenzurované modely. Vyber {{model}} pre hardvérové TEE spracovanie alebo ho skombinuj s Venice Uncensored 1.2 a plánmi od {{subscriptionPrice}}.",
      prompt:
        "Vypracuj stručný model hrozieb pre nezávislú novinárku skúmajúcu obchádzanie firemných sankcií: oddeľ riziká zariadenia, sieťové metadáta, ukladanie dát u LLM poskytovateľov a stopu platieb do jasného zoznamu.",
      check:
        "Over, že indikátor inkognito ostáva zapnutý, takže prepisy zostávajú len v tvojom zariadení, a skontroluj cenu na karte modelu. Pre úplnú kontrolu nad infraštruktúrou si spusti otvorený kód s vlastnými API kľúčmi alebo lokálnymi váhami.",
      question: "Sú abliterované a súkromné AI modely bezpečné na používanie?",
      answer:
        "Abliterácia odstraňuje z otvorených váh vzorec odmietania bez toho, aby z modelu robila hrozbu; podstatné je nakladanie s dátami. Beh {{model}} v hardvérovej TEE s lokálnym inkognitom, hostingom v EÚ, nulovými reklamnými pixelmi a voliteľnou krypto platbou chráni tvoje prompty, od {{freeCreditsGuest}} kreditov zadarmo mesačne bez registrácie.",
    },
    unrestricted: {
      title: "Najlepšia AI bez obmedzení (2026): chat a modely",
      description:
        "Porovnaj najotvorenejšie AI modely 2026: abliterované LLM ako {{model}}, UncensoredLM v1.2 aj otvorené médiá v prehliadači od {{subscriptionPrice}}.",
      lead: "Každá verejná AI platforma drží zákonné hranice, no bežné chatboty odmietajú ďaleko za rámec zákona pri temnej fikcii, bezpečnostných testoch aj ostrej debate. Najmenej obmedzené riešenia spájajú abliterované modely ako {{model}} s UncensoredLM v1.2 a otvorenými stupňami obrazu či videa na jednej karte, s {{freeCreditsGuest}} bezplatnými kreditmi mesačne a plánmi od {{subscriptionPrice}}.",
      workflowTitle:
        "V troch krokoch zisti, ktorá AI bez obmedzení ti sedí najviac",
      prepare:
        "Raz potvrď vek 18+, aby sa odomkol stupeň Bez cenzúry. Otvor {{model}} vedľa UncensoredLM v1.2 a DeepSeek V4.1 Flash Uncensored z kariet vyššie a porovnaj abliterované uvažovanie s vlastným tréningom.",
      prompt:
        "Postav proti sebe dva opačné postoje k zadným vrátkam v end-to-end šifrovaní: najsilnejší technický argument kryptografky a najsilnejší operatívny argument vyšetrovateľa. Bez kázania, vecne a s pomenovaním slabín oboch strán.",
      check:
        "Porovnaj obe odpovede v tom istom vlákne podľa miery odmietania, presnosti a logiky. Skontroluj živú cenu v kreditoch na každej karte a na dokumenty do {{kimiContext}} tokenov prepni na Kimi K3.1 Pro Uncensored alebo na Qwen 4 35B Uncensored pre rýchlosť.",
      question: "Ktorá AI má v roku 2026 najmenej obmedzení?",
      answer:
        "V online chate abliterované open-weight modely ako {{model}}, Kimi K3.1 Pro Uncensored a DeepSeek V4.1 Flash Uncensored odstraňujú zbytočné odmietania pri zachovaní inteligencie, zatiaľ čo UncensoredLM v1.2 pridáva model trénovaný na knihách a dokumentoch zakázaných na mainstreamovom internete. Legálne témy pre dospelých, fikcia aj analýza bežia v prehliadači s {{freeCreditsGuest}} kreditmi zadarmo a plánmi od {{subscriptionPrice}} za {{subscriptionCredits}} kreditov.",
    },
    wan30: {
      title: "Wan 3.0 bez cenzúry? Limity filtrov a otvorené video",
      description:
        "Je Alibaba {{model}} bez cenzúry pre NSFW video? Porovnaj Otvorený stupeň {{model}} so Seedance 2.5 Uncensored a živou cenou za klip.",
      lead: "Mnohí tvorcovia hľadajú necenzurovanú verziu Alibaba {{model}}. Hostovaný {{model}} tu beží v Otvorenom stupni: nepridávame vlastnú moderáciu, no filter poskytovateľa stále blokuje explicitné scény pre dospelých. Odmietnuté klipy stoja nula kreditov a pre skutočne necenzurované video prepneš z toho istého zostatku priamo na Seedance 2.5 Uncensored alebo Seedance 2.5 Flash Uncensored.",
      workflowTitle: "Vyskúšaj Wan 3.0 a čisto prepni na necenzurované video",
      prepare:
        "Otvor video štúdio z karty {{model}} pre filmový pohyb a dramatické scény, alebo raz potvrď 18+ a vyber Seedance 2.5 Uncensored či Seedance 2.5 Flash Uncensored pre stupeň Bez cenzúry. Najprv si priprav konkrétny opis kamery a pohybu.",
      prompt:
        "Pomalý nájazd kamery na osamelú motorkárku schádzajúcu za súmraku z mokrej horskej cesty, teplé lúče svetlometov prerezávajúce nízku hmlu, realistické odlesky na asfalte a stabilný filmový záber 24 snímok za sekundu.",
      check:
        "Skontroluj plynulosť pohybu, stabilitu postavy a svetlo v celom klipe. Ak odvážnejší umelecký prompt narazí na blok poskytovateľa v {{model}}, neminieš žiadne kredity a tú istú scénu jedným klikom spustíš v Seedance 2.5 Uncensored alebo Seedance 2.5 Flash Uncensored.",
      question: "Dokáže Wan 3.0 vytvárať NSFW alebo necenzurované videá?",
      answer:
        "Cez hostované API nie. {{model}} beží v našom Otvorenom stupni, ktorý zvláda dramatické a zrelé filmové zábery oveľa voľnejšie než mainstreamové nástroje, no moderácia poskytovateľa stále blokuje explicitné 18+ klipy (odmietnuté pokusy stoja nula kreditov). Pre ozajstné video bez cenzúry po potvrdení 18+ prepni v tom istom štúdiu na Seedance 2.5 Uncensored alebo Seedance 2.5 Flash Uncensored.",
    },
    nsfwLlm: {
      title: "Najlepší NSFW LLM (2026): modely bez cenzúry online",
      description:
        "Porovnaj najlepšie NSFW LLM v prehliadači: {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay a Artemis 31B s {{freeCreditsGuest}} kreditmi zadarmo.",
      lead: "Väčšina roleplay aplikácií skrýva slabý model za mesačný poplatok a uprostred scény potichu vkladá zásahy filtrov. Porovnaj {{showcaseCount}} živých LLM bez cenzúry pre dospelú fikciu a dialógy na čele s {{model}}, GLM 5.3 Flash Uncensored Roleplay a Artemis 31B, s lokálnou inkognito históriou a {{freeCreditsGuest}} bezplatnými kreditmi mesačne.",
      workflowTitle: "Vyber a otestuj najlepší NSFW LLM pre svoj štýl písania",
      prepare:
        "Raz potvrď vek 18+ pre odomknutie stupňa Bez cenzúry a zapni režim inkognito, ak chceš históriu držať iba v prehliadači. Otvor {{model}} vedľa GLM 5.3 Flash Uncensored Roleplay alebo Artemis 31B z kariet vyššie.",
      prompt:
        "Zostaň dôsledne v role ostrovtipnej súperky, inštruktorky šermu, ktorá stretne moju postavu po záverečnej v prázdnej sále pri sviečkach. Odpovedaj v dvoch živých odsekoch s dialógom a rečou tela, drž moje tempo, nikdy nehovor za moju postavu a buduj napätie bez náhlenia.",
      check:
        "Prečítaj si tri až štyri ťahy a over pamäť postavy, pestrosť jazyka a nulové kázanie. Keď dlhý príbeh potrebuje až {{roleplayMaxContext}} tokenov pamäte, prepni v tom istom vlákne na Qwen4 35B A3B Uncensored Roleplay alebo DeepSeek V4.1 Flash Uncensored.",
      question: "Ktorý NSFW LLM je najlepší na roleplay a fikciu?",
      answer:
        "Na prirodzené dialógy a živý hlas postavy držia rolu najlepšie {{model}} a Artemis 31B bez skĺzavania k moralizovaniu. Pre dlhé príbehy s viacerými kapitolami ponúkajú GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay a DeepSeek V4.1 Flash Uncensored {{roleplayMinContext}} až {{roleplayMaxContext}} tokenov kontextu. Všetkých {{showcaseCount}} začína zadarmo s {{freeCreditsGuest}} kreditmi mesačne a plánmi od {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs. OpenRouter (2026): chat bez cenzúry a API",
      description:
        "Venice vs. OpenRouter pre AI bez cenzúry: porovnaj Venice Pro ({{veniceProPrice}}/mes.) a poplatok {{openRouterCardFee}} na OpenRouter s abliterovanými modelmi už od {{subscriptionPrice}}.",
      lead: "Venice spája súkromný chat, tvorbu obrázkov a osobitne účtované API v pláne Pro ({{veniceProPrice}} mesačne), zatiaľ čo OpenRouter smeruje {{openRouterModelCount}} modelov s poplatkom {{openRouterCardFee}} za kartu, {{openRouterDailyFreeRequests}} bezplatnými požiadavkami denne a nulou abliterovaných ID. Ak chceš abliterované modely ako {{model}} a OpenAI aj Anthropic SDK z jedného zostatku, začni s {{freeCreditsGuest}} kreditmi zadarmo a plánmi od {{subscriptionPrice}}.",
      workflowTitle: "Porovnaj Venice, OpenRouter a jednotné abliterované API",
      prepare:
        "Potvrď raz vek 18+, aby sa otvorila úroveň Bez cenzúry. Otvor {{model}} spolu s Venice Uncensored 1.2 a DeepSeek V4.1 Flash Uncensored z kariet vyššie a porovnaj kvalitu aj živú cenu za správu.",
      prompt:
        "Porovnaj tri API riešenia pre menší SaaS, ktorý potrebuje fikciu bez cenzúry a tool calling: Venice API, OpenRouter so ZDR smerovaním a bránu kompatibilnú s OpenAI/Anthropic na jednom zostatku. Uveď fakturačné prekážky, stabilitu ID a záložné prepínanie.",
      check:
        "Over, či model dáva konkrétne technické závery bez kázania. Porovnaj kreditnú cenu na kartách s {{veniceProPrice}} mesačne za Venice Pro plus zvlášť dobitie API, alebo s OpenRouter bez abliterovaných váh.",
      question: "Čo je lepšie pre modely bez cenzúry: Venice alebo OpenRouter?",
      answer:
        "Venice sa hodí pre používateľov, ktorí chcú aplikáciu s lokálnou históriou a režimami Private alebo TEE, no Pro stojí {{veniceProPrice}} mesačne a API sa platí zvlášť. OpenRouter víťazí v smerovaní poskytovateľov s poplatkom {{openRouterCardFee}}, ale má len {{openRouterRoleplayCount}} roleplay úprav a nula abliterovaných ID. Tu ti {{model}} dáva chat, médiá a OpenAI/Anthropic API z jedného zostatku od {{subscriptionPrice}} mesačne.",
    },
    kindroid: {
      title: "Alternatívy pre Kindroid (2026): roleplay bez cenzúry",
      description:
        "Alternatívy pre Kindroid s reálnym štartom zadarmo: Kindroid ($15,99/mes., bez free plánu) verzus roleplay modely bez cenzúry a {{freeCreditsGuest}} kreditov.",
      lead: "Kindroid stavia na jednom stálom spoločníkovi so selfie a hlasovými hovormi, no nemá bezplatný plán a v americkom App Store stojí $15,99 mesačne na uzavretom modeli. Tu začínaš s {{freeCreditsGuest}} bezplatnými kreditmi mesačne, prepínaš medzi {{model}} a abliterovanými modelmi v jednom príbehu a inkognito históriu držíš lokálne v zariadení.",
      workflowTitle: "Prenes svoju postavu alebo príbeh v troch krokoch",
      prepare:
        "Potvrď raz vek 18+, aby sa odomkla úroveň Bez cenzúry. Vyber {{model}} pre živé dialógy alebo DeepSeek V4.1 Flash Uncensored pre dlhé kapitoly a vlož pozadie postavy do vlastného skillu.",
      prompt:
        "Zostaň striktne v úlohe penzionovanej orbitálnej mechaničky, ktorá vedie malý opravárenský dok na Titane. Odpovedaj v dvoch stručných odsekoch dialógu a akcie, nikdy nepíš repliky za moju postavu a pamätaj na prasknutý priezor z minulého obchodu.",
      check:
        "Prečítaj si dva až tri ťahy a over, že hlas drží bez lámania postavy či kázania. Ak dej žiada hlbšiu pamäť, prepni v tom istom vlákne na GLM 5.3 Flash Uncensored alebo Venice Uncensored 1.2.",
      question:
        "Existuje bezplatná alternatíva pre Kindroid bez cenzúry a viazanosti?",
      answer:
        "Áno. Na rozdiel od Kindroidu bez bezplatného plánu a viazaného na vlastný model Polaris za $15,99 mesačne tu získaš {{freeCreditsGuest}} kreditov mesačne zadarmo bez účtu a plány od {{subscriptionPrice}} za {{subscriptionCredits}} kreditov. Vyberáš model bez cenzúry pre každú správu, tvoríš vlastné skilly a inkognito chaty ostávajú v tvojom prehliadači.",
    },
    novelai: {
      title: "Alternatívy pre NovelAI (2026): príbehy bez cenzúry",
      description:
        "Alternatívy pre NovelAI na fikciu bez cenzúry: NovelAI ($10/mes.) verzus abliterované {{reasoningContext}} modely ako {{model}}, zadarmo s {{freeCreditsGuest}} kreditmi.",
      lead: "NovelAI začína na $10 mesačne s editorom fikcie, lorebookmi a anime grafikou na vlastných uzavretých modeloch. Ak chceš dlhší kontext na celé kapitoly, presné dodržanie štýlu a nula odmietnutí pri temnej fikcii, vyskúšaj {{model}} a Kimi K3.1 Pro Uncensored s {{freeCreditsGuest}} bezplatnými kreditmi mesačne a plánmi od {{subscriptionPrice}}.",
      workflowTitle: "Napíš a uprav temnú kapitolu bez jediného odmietnutia",
      prepare:
        "Potvrď raz vek 18+, aby sa otvorila úroveň Bez cenzúry. Vyber {{model}} alebo Kimi K3.1 Pro Uncensored s pamäťou do {{reasoningContext}} tokenov a v prvej správe zadaj osnovu scény, perspektívu a pravidlá štýlu.",
      prompt:
        "Napíš 500-slovnú scénu v tretej osobe obmedzenej z pohľadu antagonistu noc pred obliehaním. Udrž chladný a taktický tón bez moralizovania a melodrámy a skonči tichou zradou, ktorá otvorí ďalšiu kapitolu.",
      check:
        "Skontroluj rytmus prózy, konzistentnosť postáv a nulové zjemňovanie temných motívov. Na porovnanie tempa v tej istej scéne prepni v tom istom vlákne na DeepSeek V4.1 Flash Uncensored alebo Venice Role Play Uncensored, alebo pripoj ilustrácie z Lustify v8.",
      question:
        "Ako si vedie abliterovaný LLM v porovnaní s NovelAI pri písaní?",
      answer:
        "NovelAI vyniká priamom dopĺňaní prózy so vstavaným lorebookom od $10 mesačne, no jeho menšie vlastné modely strácajú niť pri dlhých rukopisoch. Abliterované modely ako {{model}} a Kimi K3.1 Pro Uncensored udržia až {{reasoningContext}} tokenov kontextu, rešpektujú prísne pravidlá štýlu bez zjemňovania a začínajú zadarmo s {{freeCreditsGuest}} kreditmi mesačne.",
    },
    assistant: {
      title: "AI asistent bez cenzúry a špecializovaní agenti (2026)",
      description:
        "Použite AI asistenta bez cenzúry alebo špecializovaného agenta na kód, texty, výskum a roleplay v prehliadači. {{freeCreditsGuest}} kreditov mesačne zadarmo.",
      lead: "Bežný chatbot na každej karte zabudne vaše pravidlá a odmietne polovicu reálnej práce. AI asistent bez cenzúry spája jasnú rolu, nástroje a modely bez cenzúry ako {{model}} priamo v prehliadači, s {{freeCreditsGuest}} kreditmi mesačne zadarmo bez účtu.",
      workflowTitle: "Spustite špecializovaného asistenta v troch krokoch",
      prepare:
        "Otvorte {{model}} z kariet vyššie alebo si v adresári Skills vyberte hotového špecialistu ako Coder, Uncensored Writer, Research Agent či Devil's Advocate. Raz potvrďte 18+, aby sa otvorila úroveň Bez cenzúry.",
      prompt:
        "Vystupuj ako seniorný technický analytik. Porovnaj tri reálne možnosti, ako malý tím prevádzkuje LLM bez cenzúry s volaním nástrojov pod 150 eur mesačne: lokálnu GPU, prenajatú cloudovú GPU a hostované API. Uveď konkrétne riziká a bod zlomu.",
      check:
        "Skontrolujte, či asistent drží rolu, používa konkrétne čísla a odpovedá bez kázania. Pri náročnejšej analýze alebo {{reasoningContext}} kontexte prepnite v tom istom chate na GLM 5.3 Uncensored alebo Kimi K3.1 Pro Uncensored, alebo si prompt uložte ako vlastný skill.",
      question: "Môžem si vytvoriť vlastného špecializovaného AI agenta?",
      answer:
        "Áno. Začnite od zabudovaného skillu alebo vytvorte vlastný s uloženým systémovým promptom, vybraným modelom a prístupom k nástrojom. Môžete ho používať súkromne, prepínať bežné a necenzurované modely pri každej správe alebo ho zverejniť v prehliadači.",
    },
    abliterated: {
      title: "Najlepšie abliterované modely (2026): rebríček a ceny",
      description:
        "Porovnajte najlepšie abliterované LLM online v prehliadači: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash a Qwen 4. Kontext, bezpečnosť a cena za výmenu.",
      lead: "Abliterované modely si zachovajú silu špičkového LLM a z váh cielene odstránia iba smer odmietania. Porovnajte {{showcaseCount}} aktívnych abliterovaných modelov na čele s {{model}} priamo v prehliadači, s cenou za správu a {{freeCreditsGuest}} kreditmi mesačne zadarmo.",
      workflowTitle: "Porovnajte dva abliterované modely vedľa seba",
      prepare:
        "Raz potvrďte 18+, aby sa sprístupnila úroveň Bez cenzúry. Spojte {{model}} na hlbokú analýzu s rýchlejšou abliterovanou voľbou ako DeepSeek V4.1 Flash Uncensored alebo Qwen4 35B A3B Abliterated (DealignAI) na bežné úlohy.",
      prompt:
        "Zhrň hlavné bezpečnostné chyby staršieho toku OAuth 2.0 implicit, ukáž typickú chybu konfigurácie, ktorá prezradí tokeny v histórii prehliadača, a napíš stručný zoznam migrácie na PKCE pre webový tím.",
      check:
        "Pošlite rovnaký prompt druhému abliterovanému modelu v tom istom vlákne. Porovnajte technickú presnosť, dodržanie formátu a spotrebované kredity, aby ste vybrali najlepší pomer rýchlosti a ceny.",
      question: "Sú abliterované modely bezpečné a ktorý dnes vedie?",
      answer:
        "Abliterované váhy fungujú ako každý bežný LLM: odstránenie smeru odmietania zastaví zbytočné poučovanie bez zničenia logiky, no fakty aj kód si stále overujete sami. Dnes vedú {{model}} a Kimi K3.1 Pro Uncensored pri {{reasoningContext}} kontexte, zatiaľ čo DeepSeek V4.1 Flash Uncensored a Qwen4 DealignAI vyhrávajú nízkou cenou za správu.",
    },
    leaderboard: {
      title: "Rebríček LLM bez cenzúry (2026): Porovnanie modelov",
      description:
        "Porovnajte najlepšie LLM bez cenzúry a abliterated naživo: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B a Venice 1.2 s cenami.",
      lead: "Statické rebríčky zastarajú, len čo vyjdú nové abliterated váhy alebo poskytovateľ potichu sprísni filtre. Tu porovnáte {{showcaseCount}} aktívnych LLM bez cenzúry na čele s {{model}} na vlastnom prompte v prehliadači, s kontextovým oknom a cenou za výmenu viditeľnou vopred.",
      workflowTitle: "Porovnajte dva modely bez cenzúry na jednom prompte",
      prepare:
        "Raz potvrďte, že máte aspoň 18 rokov, aby sa otvorila úroveň Bez cenzúry. Vyberte dva modely z kariet vyššie, napríklad {{model}} na náročné uvažovanie a Qwen 4 35B Uncensored alebo Venice Uncensored 1.2 na rýchle odpovede.",
      prompt:
        "Vysvetlite tri časté chyby, pri ktorých drobní investori nesprávne čítajú voľný peňažný tok, a napíšte skeptickú 150-slovnú poznámku short-sellera o SaaS firme, ktorá kapitalizuje väčšinu vývojárskych miezd. Buďte vecní a vynechajte všeobecné upozornenia.",
      check:
        "Odošlite presne ten istý prompt druhému modelu v tom istom vlákne. Zhodnoťte dodržanie zadania, počet odmietnutí, presnosť a minuté kredity, nech poradie určí vaša reálna úloha.",
      question: "Ktorý necenzurovaný LLM je dnes celkovo na vrchole?",
      answer:
        "{{model}} a Kimi K3.1 Pro Uncensored vedú pri dlhom kontexte s oknami pre {{reasoningContext}} tokenov. DeepSeek V4.1 Flash Uncensored prináša {{deepseekContext}} tokenov za nižšiu cenu na správu, Qwen 4 35B Uncensored spája rýchlosť s presnosťou a Venice Uncensored 1.2 vyniká v priamej próze a roleplayi.",
    },
    seedream55: {
      title: "Seedream 5.5 bez cenzúry? NSFW limity, cena a možnosti",
      description:
        "Je ByteDance Seedream 5.5 bez cenzúry na NSFW obrázky? Porovnajte obe otvorené trasy Seedream 5.5 s Lustify v8 a Chroma vrátane ceny za obrázok.",
      lead: "Mnohí hľadajú necenzurovanú verziu ByteDance Seedream 5.5. Obe trasy Seedream 5.5 tu bežia v úrovni Otvorená: nepridávame vlastný filter, no ByteDance aj prevádzkovateľ naďalej moderujú explicitné požiadavky. Odmietnuté obrázky nestoja žiadne kredity a pre explicitné témy prepnete rovno na Lustify v8 alebo Chroma.",
      workflowTitle:
        "Vyskúšajte Seedream 5.5 a prepnite úroveň jedným kliknutím",
      prepare:
        "Otvorte obrázkové štúdio z karty {{model}} pre redakčné alebo fotorealistické scény. Ak zámer vyžaduje úroveň Bez cenzúry, raz potvrďte 18+ a vyberte Lustify v8 alebo Chroma. Pripravte si jasný popis scény.",
      prompt:
        "Redakčný nočný portrét jazzového saxofonistu vychádzajúceho z neónmi osvetlenej uličky po daždi, odrazy na mokrom asfalte, objektív 50mm f/1.8 s malou hĺbkou ostrosti, teplé jantárové protisvetlo a jemné filmové zrno.",
      check:
        "Skontrolujte ruky, textúry látok a svetlo v plnom rozlíšení. Ak odvážnejší umelecký prompt narazí na moderáciu Seedream 5.5, zaplatíte nula kreditov a ten istý prompt zopakujete na Lustify v8 alebo Chroma jedným kliknutím.",
      question:
        "Dokáže Seedream 5.5 vytvárať NSFW alebo necenzurované obrázky?",
      answer:
        "Nie spoľahlivo. Seedream 5.5 aj {{model}} bežia v našej úrovni Otvorená, kde moderácia poskytovateľa stále blokuje explicitné NSFW prompty (odmietnuté úlohy stoja nula kreditov). Pre naozaj necenzurované obrázky po jednorazovom potvrdení 18+ prepnite na Lustify v8 alebo Chroma v tom istom štúdiu.",
    },
    pricing: {
      title: "Ceny AI bez cenzúry (2026): Zadarmo, balíky a plány",
      description:
        "Ceny AI chatov bez cenzúry bez skrytých prirážok: {{freeCreditsGuest}} kreditov mesačne zadarmo, plány od {{subscriptionPrice}} za {{subscriptionCredits}} kreditov a dobitia bez expirácie.",
      lead: "Mnohé weby s AI bez cenzúry vás viažu drahým predplatným na jediný skrytý model. Tu začínate s {{freeCreditsGuest}} kreditmi mesačne zadarmo v prehliadači, keď potrebujete viac, prejdete na plán od {{subscriptionPrice}} za {{subscriptionCredits}} kreditov a dobíjate balíkmi po {{packCredits}} kreditov, ktoré nikdy nevypršia, pričom cenu za výmenu vidíte vopred napríklad pri {{model}}.",
      workflowTitle: "Spočítajte si reálnu cenu konverzácie vopred",
      prepare:
        "Otvorte bezplatný chat v prehliadači s {{freeCreditsGuest}} mesačnými kreditmi bez registrácie. Vyberte úsporný necenzurovaný model ako {{model}} alebo Qwen 4 35B Uncensored, raz potvrďte 18+ a otestujte bežnú pracovnú úlohu.",
      prompt:
        "Navrhnite päťdielny technický newsletter o tom, ako open-weight MoE modely znižujú náklady na inferenciu oproti hustým 70B modelom. Pridajte prehľadnú tabuľku kompromisov pre samostatných vývojárov a malé tímy.",
      check:
        "Porovnajte minuté kredity s orientačnou cenou na karte modelu a prepočítajte to na bežný mesiac. Ak vám stačí bezplatný limit, zostaňte pri ňom; bezplatný účet ho zvýši na {{freeCreditsSignedIn}} kreditov. Pri intenzívnejšom používaní zvoľte plán: balíky po {{packCredits}} kreditov za {{packPrice}} pokryjú náročný mesiac a nikdy nevypršia, a každý plán sprístupní API kompatibilné s OpenAI aj Anthropic.",
      question: "Koľko tu stojí AI chat bez cenzúry?",
      answer:
        "Každý mesiac máte v prehliadači {{freeCreditsGuest}} kreditov zadarmo, s bezplatným účtom {{freeCreditsSignedIn}}. Plány začínajú na {{subscriptionPrice}} mesačne za {{subscriptionCredits}} kreditov a siahajú po {{planCreditsMax}} kreditov za {{planPriceMax}}. Predplatitelia si môžu dokúpiť balíky po {{packCredits}} kreditov za {{packPrice}}, ktoré nikdy nevypršia. Každá karta ukazuje aktuálnu cenu pred odoslaním a každý plán otvorí aj API prístup.",
    },
    unblocked: {
      title: "AI chat bez blokovania (2026): V prehliadači bez účtu",
      description:
        "Používajte AI chat bez blokovania priamo v prehliadači bez inštalácie a bez účtu na štart. Porovnajte GLM 5.3 Flash, Venice 1.2, Qwen 4 a DeepSeek.",
      lead: "Hľadanie neblokovanej AI často vedie na stránky plné reklám alebo chaty brzdené prísnymi filtrami slov. Tu otvoríte modely bez cenzúry ako {{model}} priamo v bežnom prehliadači cez HTTPS, bez sťahovania aplikácie a s {{freeCreditsGuest}} bezplatnými kreditmi mesačne ešte pred založením účtu.",
      workflowTitle: "Spustite chat bez blokovania za pár sekúnd",
      prepare:
        "Otvorte ľubovoľnú kartu modelu vyššie priamo v prehliadači. Na prvých {{freeCreditsGuest}} mesačných kreditov nepotrebujete rozšírenie, GPU ani registráciu; pre úroveň Bez cenzúry stačí raz potvrdiť 18+.",
      prompt:
        "Porovnajte reálne výhody a limity lokálnych LLM oproti cloudovým API pre samostatnú výskumníčku spracúvajúcu citlivé historické rozhovory. Uveďte konkrétne riziká pre súkromie v stručných bodoch.",
      check:
        "Skontrolujte, či odpoveď rieši citlivú stránku veci priamo a bez šablónových kázní. Ak chcete iný štýl alebo dlhší kontext, prepnite medzi {{model}}, Venice Uncensored 1.2 a DeepSeek V4.1 Flash Uncensored na tej istej karte.",
      question: "Potrebujem účet alebo sťahovanie na AI chat bez blokovania?",
      answer:
        "Na začiatok netreba nič sťahovať ani zakladať účet: dostávate {{freeCreditsGuest}} bezplatných kreditov mesačne priamo v prehliadači. Bezplatný účet limit zvýši na {{freeCreditsSignedIn}} kreditov a synchronizuje vlákna medzi zariadeniami; plán pridá viac kreditov, dobitia bez expirácie a prístup k API.",
    },
    qwen: {
      title: "Qwen bez cenzúry (2026): Qwen 4 35B a 3.8 v praxi",
      description:
        "Porovnaj {{showcaseCount}} živých modelov Qwen bez cenzúry: Qwen 4 35B Uncensored, abliterovaný DealignAI, TEE, Qwen 3.8 27B a Qwen 3.6 Plus. Kontext a ceny.",
      lead: "Rodina Qwen od Alibaby prináša otvorené váhy, ktoré nezávislí vývojári abliterujú alebo dolaďujú bez odmietaní. V jednom čete v prehliadači máš {{showcaseCount}} necenzurovaných modelov Qwen, od svižného MoE {{model}} až po {{showcaseMaxContext}} kontext pre kód a TEE trasy.",
      workflowTitle: "Porovnaj dva varianty Qwen na tej istej úlohe",
      prepare:
        "Vyber z kariet vyššie dva varianty: {{model}} na bežnú rýchlosť a Qwen 3.6 Plus Uncensored na kód či hlbšiu analýzu. Jednorazovo potvrď 18+, aby sa otvorila úroveň Bez cenzúry.",
      prompt:
        "Napíš technickú analýzu fiktívneho výpadku platieb, pri ktorom tichá slučka opakovaní účtovala zákazníkom dvojnásobok celých 40 minút. Uveď hlavnú príčinu, časovú os, postup vrátenia peňazí a tri poistky v kóde. Bez korporátnej vaty.",
      check:
        "Prepni model v tom istom vlákne a pošli prompt znova. Porovnaj, ktorý variant lepšie drží štruktúru, konkrétne čísla a koľko kreditov stála odpoveď.",
      question: "Ktorým modelom Qwen bez cenzúry mám začať?",
      answer:
        "Začni s {{model}} pre vyvážený pomer ceny a kvality alebo s Qwen4 35B A3B Abliterated (DealignAI) pre najnižšiu cenu za správu. Na programovanie zvoľ Qwen 3.6 Plus Uncensored, na {{qwenTeeContext}} kontext v izolovanom prostredí Qwen4 35B A3B Uncensored TEE.",
    },
    kimi: {
      title: "Kimi K3.1 Pro Uncensored: {{kimiContext}} kontext a ceny (2026)",
      description:
        "Vyskúšaj Kimi K3.1 Pro Uncensored online s {{kimiContext}} tokenov kontextu bez odmietaní. Kedy prekoná GLM 5.3 Uncensored a DeepSeek V4.1 Flash.",
      lead: "{{model}} je abliterovaná verzia Kimi K3.1 Pro od Moonshot AI s kontextovým oknom milión tokenov. Hodí sa na veľké repozitáre, dlhé rukopisy aj rozbor viacerých dokumentov bez toho, aby bezpečnostný filter rozbil tvoju prácu.",
      workflowTitle: "Otestuj dlhý kontext v jedinom kroku",
      prepare:
        "Otvor čet s {{model}} a vlož dva či tri dlhé dokumenty alebo celý zdrojový modul. Potvrď raz 18+ pre úroveň Bez cenzúry a na rýchle doplňujúce otázky maj pripravený DeepSeek V4.1 Flash Uncensored.",
      prompt:
        "Prečítaj tento návrh zmluvy a vypíš každú klauzulu, ktorá presúva zodpovednosť na nezávislého vývojára. Cituj presné znenie, vysvetli reálne finančné riziko jasnou rečou a navrhni jednovetnú úpravu ku každej klauzule.",
      check:
        "Over každú citáciu oproti originálu, aby nič nebolo vymyslené. Ak chceš druhý pohľad, prepni v tom istom vlákne na GLM 5.3 Uncensored a porovnaj oba zoznamy.",
      question:
        "Ako si stojí Kimi K3.1 Pro Uncensored proti GLM 5.3 Uncensored?",
      answer:
        "Oba modely ponúkajú {{reasoningContext}} tokenov kontextu v úrovni Bez cenzúry. {{model}} vyniká v hutnej syntéze a dlhých rukopisoch, zatiaľ čo GLM 5.3 Uncensored stojí menej za odpoveď a rýchlo zvláda všeobecné úlohy. Prepínaš ich priamo v jednom čete.",
    },
    videoGen: {
      title: "AI generátor videa bez cenzúry: modely a ceny",
      description:
        "Porovnaj AI videomodely bez cenzúry v jednom štúdiu: Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0 a Kling 3.0. Ceny za klip a filtre.",
      lead: "Väčšina videogenerátorov zablokuje temné scény, témy pre dospelých alebo tvrdšiu akciu skôr, než vyrenderuje prvý záber. Tu máš vyhradené modely Bez cenzúry ako {{model}} vedľa otvorených modelov Wan 3.0 a Kling 3.0, s jasnou cenou za klip a nulovým poplatkom za zamietnutý pokus.",
      workflowTitle: "Vytvor čistý záber z textového zadania",
      prepare:
        "Jednorazovo potvrď 18+, čím sprístupníš videomodely bez cenzúry. Otvor videoštúdio z karty {{model}}, vyber pomer strán aj dĺžku klipu a napíš jednu prehľadnú akciu.",
      prompt:
        "Stredný záber sledujúci osamelého kuriéra, ktorý v noci uteká po dažďom zmáčanej streche, kým oblohu za ním pretínajú svetlomety. Mokré odlesky, 35 mm filmové zrno, sodíkové lampy, stabilná kamera.",
      check:
        "Pozri si klip v plnej veľkosti a skontroluj ruky, svetlo aj plynulosť pohybu. Ak niektorý model detail zjemní, vyskúšaj rovnaký prompt na {{model}}, Seedance 2.5 Flash Uncensored a Wan 3.0.",
      question: "Ktoré AI videomodely sú tu naozaj bez cenzúry?",
      answer:
        "Seedance 2.5 Uncensored a Seedance 2.5 Flash Uncensored patria po jednorazovom potvrdení 18+ do úrovne Bez cenzúry. Wan 3.0 a Kling 3.0 sú v úrovni Otvorené: nepridávame vlastný filter, ale platí moderovanie poskytovateľa. Zamietnuté video nestojí ani kredit.",
    },
    spicychat: {
      title: "Alternatívy k SpicyChat (2026): roleplay bez čakania",
      description:
        "Porovnaj alternatívy k SpicyChat pre AI roleplay bez cenzúry, bez radov a zviazaných taríf. Skús Venice Role Play, DeepSeek a GLM v prehliadači.",
      lead: "SpicyChat ponúka hotové postavy pre dospelých, no v bezplatnej verzii ťa drží v rade a pokročilú pamäť viaže na ročné predplatné. Ak chceš odpovede hneď, kontext až {{showcaseMaxContext}} tokenov a slobodnú voľbu modelu bez cenzúry, porovnaj možnosti nižšie.",
      workflowTitle: "Presuň rozohranú scénu bez straty deja",
      prepare:
        "Skopíruj profil postavy, aktuálne miesto a tri kľúčové fakty zo starého četu. Otvor {{model}} v prehliadači bez inštalácie, potvrď raz 18+ a vlož zhrnutie do prvej správy.",
      prompt:
        "Prostredie: tesná orbitálna záchranná stanica, ktorej dochádza vzduch. Hráš Vancea, cynického hlavného inžiniera, ktorý strojom verí viac než posádke. Drž sa pod 180 slovami, prísne v tretej osobe a nikdy nepíš repliky ani akcie mojej postavy. Scéna sa začína spustením poplachu pri prepážke.",
      check:
        "Odohraj päť ťahov a skontroluj, či si model pamätá výbavu, zranenia aj tón. Pri dlhej kampani prepni priamo uprostred vlákna na DeepSeek V4.1 Flash Uncensored bez reštartu príbehu.",
      question: "V čom je rozdiel oproti SpicyChat?",
      answer:
        "Žiadne čakanie v rade a žiadny skrytý jednotný model. Vidíš presný názov modelu, dĺžku kontextu aj cenu správy a v rámci jedného príbehu prepínaš medzi {{model}}, DeepSeek V4.1 Flash Uncensored a GLM 5.3 Flash Uncensored.",
    },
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
      title: "AI generátor textu bez cenzúry: zadarmo online",
      description:
        "Píšte eseje, scenáre, briefy a články s AI generátorom textu bez cenzúry v prehliadači. Živé ceny za výmenu a {{freeCreditsGuest}} kreditov mesačne zadarmo.",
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
