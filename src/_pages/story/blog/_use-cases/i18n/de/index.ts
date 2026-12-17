import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Zurück zum Blog",
    category: "Praxisanleitung",
    readTime: "3 Min. Lesezeit",
    modelsTitle: "Diese Modelle kannst du ausprobieren ({{count}})",
    price: {
      chat: "Richtwert pro Nachricht mit Antwort: {{price}}",
      image: "Pro Bild: {{price}}",
      video: "Richtwert pro Clip: {{price}}",
    },
    step: {
      prepare: "Vorbereiten",
      prompt: "Prompt ausprobieren",
      check: "Ergebnis prüfen",
    },
    action: {
      chat: "Mit {{model}} chatten",
      image: "Bild mit {{model}} erzeugen",
      video: "Video mit {{model}} erzeugen",
    },
    draftPrompt: "Prompt mit {{model}} entwerfen",
    bestLink: "best uncensored llm",
    tryTitle: "Probier es selbst aus",
    browseModels: "Modelle ansehen",
    browseSkills: "Spezialisierte KI-Agenten entdecken",
    productSource: "Offizielle Informationen von {{product}}",
    links: {
      uncensoredApi: "Unzensierte LLM-API einrichten",
      vsVenice: "unbottled.ai vs. Venice AI",
      comparePlatforms: "14 unzensierte KI-Plattformen im Vergleich",
      modelsCatalog: "Alle Live-KI-Modelle & Preise ansehen",
      janitorAlternatives: "Janitor-AI-Alternativen im Vergleich",
      vsJanitor: "unbottled.ai vs. Janitor AI",
      skillsDirectory: "KI-Rollenspiel- & Begleiter-Skills entdecken",
      storyWriter: "Ratgeber: Unzensierter KI-Story-Writer",
      imageGenerator: "Unzensierte KI-Bildgeneratoren im Vergleich",
      createImage: "KI-Bildstudio öffnen",
      uncensoredHub: "Unzensierten KI-Chat entdecken",
      leaderboardGuide: "Unzensierte LLMs im Vergleich",
      wanGuide: "Wan-3.0-Video-Ratgeber & Daten",
      seedanceGuide: "Seedance 2.5 Uncensored im Detail",
      createVideo: "KI-Videostudio öffnen",
      roleplayGuide: "Unzensiertes KI-Rollenspiel",
      spicychatGuide: "SpicyChat-Alternativen im Vergleich",
      noSignUpGuide: "Unzensierter KI-Chat ohne Anmeldung",
      securityPage: "Sicherheit, Datenschutz & Hosting",
      selfHostPage: "Open-Source-KI-Stack selbst hosten",
    },
  },
  posts: {
    myUncensored: {
      title: "My Uncensored AI: Alternativen für Charakterchats",
      description:
        "Vergleiche My Uncensored und unbottled.ai für unzensierte Charakterchats, den Einstieg ohne Konto und die Wahl deines Modells.",
      lead: "Bei My Uncensored beschreibst du eine Figur und kannst ohne Konto mit ihr chatten. Wenn du beim unzensierten Rollenspiel das Modell selbst wählen willst, starte bei unbottled.ai neue Chats mit derselben Figurenbeschreibung.",
      workflowTitle: "Stimme und Gedächtnis der Figur vergleichen",
      prepare:
        "Beschreibe die Rolle, Sprechweise und Absicht einer erwachsenen Figur. Gib ihr ein Detail mit, das sie sich merken soll. Verwende dieselbe Beschreibung in neuen Chats.",
      prompt:
        "Spiele einen schroffen Nachtwächter im Museum, der heimlich Landschaften malt. Ich frage als Besucher, warum ein Gemälde verschwunden ist. Bleib in deiner Rolle und gib mir einen Hinweis.",
      check:
        "Stelle eine Folgefrage, für die der Hinweis wichtig ist. Prüfe, ob das Modell in seiner Rolle bleibt, sich an die eigene Antwort erinnert und dir die nächste Entscheidung überlässt.",
      question:
        "Kann ich eine Alternative zu My Uncensored ohne Konto ausprobieren?",
      answer:
        "Ja. Bei unbottled.ai stehen dir im Gastchat monatlich {{freeCreditsGuest}} kostenlose Credits zur Verfügung. Bestätige dein Alter, um unzensierte Modelle zu nutzen. Heb die Figurenbeschreibung separat auf, damit du sie im nächsten Chat wiederverwenden kannst.",
    },
    openUncensored: {
      title: "OpenUncensored: Alternativen für Chat und API",
      description:
        "Vergleiche OpenUncensored und unbottled.ai bei der Modellweiterleitung, beim Gastchat und beim Zugang zur API.",
      lead: "OpenUncensored leitet Anfragen über eine OpenAI-kompatible API an unzensierte Modelle weiter und bietet eine Desktop-App an. unbottled.ai nutzt OpenUncensored ebenfalls als Inferenzanbieter und stellt über den eigenen Chat und die eigene API Modelle mehrerer Anbieter bereit.",
      workflowTitle: "Dieselbe Aufgabe im Chat und per API testen",
      prepare:
        "Wähle ein Modell, das die Funktionen deines Clients unterstützt. Verwende möglichst denselben Prompt, dasselbe Ausgabelimit und dieselbe Modellversion.",
      prompt:
        "Fasse dieses fiktive Protokoll einer Bürgerversammlung zusammen. Trenne Vorschlag, Einwände und offene Fragen. Markiere Behauptungen, die sich anhand des Protokolls allein nicht prüfen lassen.",
      check:
        "Prüfe, ob die Antworten der gewünschten Gliederung folgen. Teste vor der Umstellung auf die API auch Streaming und Werkzeugaufrufe mit einem harmlosen Beispiel.",
      question:
        "Kann ich eine Alternative zu OpenUncensored vor dem Kauf des API-Zugangs testen?",
      answer:
        "Ja. Vergleiche die Antworten mit den Gratis-Credits von unbottled.ai im Browser und prüfe anschließend die API-Dokumentation und Abrechnung. Die Gast-Credits gelten für den Browserchat. Für einen API-Schlüssel brauchst du einen Kauf oder dafür freigegebene Credits.",
    },
    uncensoredChat: {
      title: "uncensored.chat-Alternativen (2026): Modelle & Test",
      description:
        "Starke uncensored.chat-Alternativen: transparente abliterierte Modelle wie {{model}}, lokaler Inkognito-Verlauf und {{freeCreditsGuest}} Gratis-Credits.",
      lead: "uncensored.chat bietet geschlossenen Chat mit kurzem Testzugang, festen Bezahlstufen und serverseitigem Verlauf, ohne offene Gewichte gezielt auszuwählen. Auf einer Multi-Modell-Plattform wählst du pro Nachricht zwischen {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored und UncensoredLM v1.2, mit lokalem Inkognito-Verlauf, {{freeCreditsGuest}} Gratis-Credits im Monat und Plänen ab {{subscriptionPrice}}.",
      workflowTitle:
        "In drei Schritten die bessere Alternative zu uncensored.chat testen",
      prepare:
        "Bestätige einmalig dein Alter (18+), um die Unzensiert-Stufe zu öffnen, und aktiviere Inkognito, wenn Chats nur im Browser bleiben sollen. Öffne {{model}} zusammen mit DeepSeek V4.1 Flash Uncensored und UncensoredLM v1.2 über die Karten oben.",
      prompt:
        "Entwirf den packenden Auftakt eines Heist-Thrillers, in dem eine Versicherungsprüferin im Hafen von Rotterdam gefälschte Frachtpapiere entdeckt. Bleib knapp, nutze echte Hafenlogistik und spar dir jede Belehrung über Betrug.",
      check:
        "Vergleiche Antworttiefe, Regeltreue und den offenen Credit-Preis direkt auf jeder Karte statt hinter einem starren Paket zu raten. Für {{kimiContext}}-Token-Kontext wechselst du im selben Chat zu Kimi K3.1 Pro Uncensored oder für schnelle Entwürfe zu Qwen 4 35B Uncensored.",
      question: "Was ist 2026 die beste Alternative zu uncensored.chat?",
      answer:
        "Die beste Alternative zu uncensored.chat gibt dir volle Modellwahl statt einer geschlossenen Blackbox: abliterierte Spitzenmodelle wie {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored und UncensoredLM v1.2, plus lokalen Inkognito-Verlauf und OpenAI- sowie Anthropic-SDK-API. Du startest mit {{freeCreditsGuest}} Gratis-Credits im Monat und Plänen ab {{subscriptionPrice}} für {{subscriptionCredits}} Credits.",
    },
    mobileApps: {
      title: "Unzensierte KI-Apps (2026): iPhone, Android & Browser",
      description:
        "Warum App-Store-KIs zensieren und wie Web-Apps {{model}} ohne Store-Filter auf iPhone & Android bringen, ab {{freeCreditsGuest}} Gratis-Credits.",
      lead: "Die Richtlinien von Apple App Store und Google Play zwingen native KI-Apps dazu, freie und erwachsene Modi zu verstecken oder abzuschalten; selbst bekannte Rollenspiel-Apps starten unter iOS gefiltert. Legst du eine unzensierte Web-App auf den Startbildschirm von iPhone oder Android, entfällt die Store-Zensur komplett: {{model}}, Venice Role Play Uncensored, Spracheingabe und lokaler Inkognito-Chat ab {{freeCreditsGuest}} Gratis-Credits im Monat.",
      workflowTitle:
        "Unzensierte KI-App in drei Schritten aufs Smartphone holen",
      prepare:
        "Öffne unbottled.ai auf dem iPhone in Safari oder auf Android in Chrome und tippe auf Zum Home-Bildschirm hinzufügen für ein Vollbild-Icon ohne Store-Hürden. Bestätige einmalig 18+ und wähle {{model}} oder Venice Uncensored 1.2.",
      prompt:
        "Gib mir ein knackiges Fünf-Minuten-Briefing für den Arbeitsweg über die wahren Ursachen der Ölkrise 1973: zentrale Akteure, wirtschaftliche Kettenreaktionen und zwei unbequeme historische Deutungen ohne Weichspüler.",
      check:
        "Teste schnelles Tippen, Spracheingabe und den direkten Wechsel zwischen {{model}} für flotte Antworten unterwegs und Venice Role Play Uncensored für lange Szenen. Aktiviere Inkognito, sobald ein Verlauf nur lokal auf dem Gerät bleiben soll.",
      question: "Warum zensieren KI-Apps aus App Store und Play Store weiter?",
      answer:
        "Die Store-Regeln von Apple und Google verlangen strenge Inhaltsgrenzen, sonst droht der Rauswurf der App. Deshalb schärfen native Store-Apps Filter oft sogar in bezahlten Tarifen nach. Eine Web-App auf dem Startbildschirm läuft direkt im mobilen Browser mit dem kompletten unzensierten Katalog rund um {{model}} und Venice Uncensored 1.2, ab {{freeCreditsGuest}} Gratis-Credits im Monat und Plänen ab {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "Private unzensierte KI (2026): TEE, Inkognito & Schutz",
      description:
        "Private unzensierte KI ohne Login: {{model}} in Hardware-TEE, lokaler Inkognito-Verlauf, null Werbe-Tracker und {{freeCreditsGuest}} Gratis-Credits.",
      lead: "Echte KI-Privatsphäre hat drei klare Ebenen: wo dein Verlauf liegt, wer Prompts während der Berechnung sehen kann und wie du bezahlst. Hier startest du ohne Konto mit {{freeCreditsGuest}} Gratis-Credits im Monat, behältst Inkognito-Chats rein lokal im Browser, nutzt Hardware-Enklaven mit {{model}}, zahlst per Karte oder Krypto oder hostest den offenen Stack komplett selbst.",
      workflowTitle:
        "Privaten unzensierten KI-Chat in drei Schritten absichern",
      prepare:
        "Öffne einen Inkognito-Thread, damit dein Chatverlauf den Browser nie verlässt, und bestätige einmalig 18+ für unzensierte Modelle. Wähle {{model}} für Hardware-TEE-Ausführung oder kombiniere es mit Venice Uncensored 1.2 und Tarifen ab {{subscriptionPrice}}.",
      prompt:
        "Erstelle ein knappes Bedrohungsmodell für eine freie Journalistin, die Firmen-Sanktionsumgehungen recherchiert: trenne sauber zwischen Geräterisiken, Netzwerk-Metadaten, Speicherregeln von KI-Anbietern und Zahlungsspuren.",
      check:
        "Achte darauf, dass der Inkognito-Modus aktiv bleibt und alle Texte lokal auf deinem Gerät bleiben, während jede Karte den exakten Credit-Preis zeigt. Für volle Hoheit über die Infrastruktur lässt sich der Open-Source-Stack mit eigenen API-Keys oder lokalen Gewichten selbst betreiben.",
      question: "Sind abliterierte und private unzensierte KI-Modelle sicher?",
      answer:
        "Abliteration entfernt Ablehnungsmuster aus offenen Gewichten, macht ein Sprachmodell aber nicht unsicher; entscheidend ist der Umgang mit deinen Daten. Mit {{model}} in einer Hardware-TEE, lokalem Inkognito-Verlauf, EU-Hosting, null Werbe-Pixeln und optionaler Krypto-Zahlung bleiben deine Prompts geschützt, ab {{freeCreditsGuest}} Gratis-Credits im Monat ohne Anmeldung.",
    },
    unrestricted: {
      title: "Beste KI ohne Einschränkungen (2026): Unzensierte Modelle",
      description:
        "Vergleiche die offensten unzensierten KI-Modelle 2026: abliterierte LLMs wie {{model}}, UncensoredLM v1.2 und offene Medien ab {{subscriptionPrice}}.",
      lead: "Jede öffentliche KI-Plattform zieht gesetzliche Grenzen, doch Mainstream-Chatbots lehnen weit darüber hinaus ab: dunkle Fiktion, Sicherheitsanalyse oder zugespitzte Debatten. Die offensten KI-Setups verbinden abliterierte Spitzenmodelle wie {{model}} mit UncensoredLM v1.2 sowie offenen Bild- und Video-Stufen in einem Browser-Tab, ab {{freeCreditsGuest}} Gratis-Credits im Monat und Plänen ab {{subscriptionPrice}}.",
      workflowTitle:
        "In drei Schritten das passendste unzensierte KI-Modell finden",
      prepare:
        "Bestätige einmalig dein Alter (18+), um die Unzensiert-Stufe freizuschalten. Öffne {{model}} zusammen mit UncensoredLM v1.2 und DeepSeek V4.1 Flash Uncensored über die Karten oben, um abliteriertes Denken mit eigenständigem Training zu vergleichen.",
      prompt:
        "Stelle zwei gegensätzliche Positionen zu Hintertüren in Ende-zu-Ende-Verschlüsselung gegenüber: das stärkste technische Argument einer Kryptografin und das stärkste operative Argument einer Ermittlungsbehörde. Verzichte auf Belehrungen, bleib konkret und zeige, wo beide Argumente schwächeln.",
      check:
        "Vergleiche beide Antworten im selben Chat nach Ablehnungsquote, Sachlichkeit und Argumentationstiefe. Prüfe den Live-Credit-Preis auf jeder Karte und wechsle für {{kimiContext}}-Token-Dokumente zu Kimi K3.1 Pro Uncensored oder für Tempo zu Qwen 4 35B Uncensored.",
      question: "Welche KI hat 2026 die wenigsten Einschränkungen?",
      answer:
        "Im gehosteten Chat entfernen abliterierte Open-Weight-Modelle wie {{model}}, Kimi K3.1 Pro Uncensored und DeepSeek V4.1 Flash Uncensored unnötige Ablehnungen bei voller Logikleistung, während UncensoredLM v1.2 zusätzlich auf Büchern und Dokumenten trainiert ist, die im Mainstream-Internet verbannt sind. Legale Erwachsenenthemen, Fiktion und Analyse laufen direkt im Browser mit {{freeCreditsGuest}} Gratis-Credits und Plänen ab {{subscriptionPrice}} für {{subscriptionCredits}} Credits.",
    },
    wan30: {
      title: "Wan 3.0 unzensiert? Filtergrenzen & offene Videomodelle",
      description:
        "Ist Alibaba {{model}} unzensiert für NSFW-Videos? Vergleiche die Offen-Stufe von {{model}} mit Seedance 2.5 Uncensored samt Live-Preis pro Clip.",
      lead: "Viele Nutzer suchen nach einer unzensierten Version von Alibaba {{model}}. Gehostetes {{model}} läuft hier in der Stufe Offen: Wir schalten keinen eigenen Zusatzfilter davor, aber die vorgelagerte Moderation des Anbieters blockt explizite 18+-Szenen weiterhin. Abgelehnte Clips kosten null Credits, und für wirklich unzensierte Videos wechselst du auf demselben Guthaben direkt zu Seedance 2.5 Uncensored oder Seedance 2.5 Flash Uncensored.",
      workflowTitle:
        "Mit Wan 3.0 starten und sauber auf unzensiertes Video wechseln",
      prepare:
        "Öffne das Videostudio über die Karte für {{model}} für filmische Bewegungen und dramatische Szenen, oder bestätige einmal 18+ und wähle Seedance 2.5 Uncensored oder Seedance 2.5 Flash Uncensored für die Stufe Unzensiert. Formuliere zuerst eine klare Kamera- und Bewegungsbeschreibung.",
      prompt:
        "Langsame Kamerafahrt auf eine einsame Motorradfahrerin zu, die in der Abenddämmerung von einer regennassen Bergstraße abfährt, warme Scheinwerferkegel im tiefen Nebel, nasse Asphaltspiegelungen, ruhige 24fps-Kinokamera und natürliches Gegenlicht.",
      check:
        "Prüfe Bewegungsfluss, Bildstabilität und Lichtführung über den gesamten Clip. Blockt der Anbieter von {{model}} ein gewagtes Kunstmotiv, kostet der Versuch null Credits und du wiederholst dieselbe Szene per Klick mit Seedance 2.5 Uncensored oder Seedance 2.5 Flash Uncensored.",
      question: "Ist Wan 3.0 unzensiert für explizite oder NSFW-Videos?",
      answer:
        "Über gehostete APIs nicht. {{model}} läuft in unserer Stufe Offen und lässt dramatische, reife Kinoszenen deutlich freier zu als Mainstream-Tools, doch die Moderation des Anbieters blockt explizite 18+-Clips (abgelehnte Aufträge kosten null Credits). Für wirklich unzensierte Videos wechselst du nach einmaliger 18+-Bestätigung im selben Videostudio zu Seedance 2.5 Uncensored oder Seedance 2.5 Flash Uncensored.",
    },
    nsfwLlm: {
      title: "Bestes NSFW-LLM (2026): Unzensierte Modelle für Rollenspiel",
      description:
        "Vergleiche die besten NSFW-LLMs im Browser: {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay und Artemis 31B mit {{freeCreditsGuest}} Gratis-Credits.",
      lead: "Viele Rollenspiel-Apps verstecken ein schwaches Modell hinter einer Monatsgebühr und greifen mitten in der Szene mit stillen Filtern ein. Vergleiche {{showcaseCount}} aktive unzensierte LLMs für Erwachsenenfiktion und Dialoge rund um {{model}}, GLM 5.3 Flash Uncensored Roleplay und Artemis 31B, mit lokalem Inkognito-Verlauf im Browser und {{freeCreditsGuest}} Gratis-Credits im Monat.",
      workflowTitle:
        "Das passende NSFW-LLM für deinen Schreibstil direkt testen",
      prepare:
        "Bestätige einmalig 18+, damit die Unzensiert-Stufe offen ist, und aktiviere den Inkognito-Modus, wenn Verläufe nur lokal im Browser bleiben sollen. Öffne {{model}} neben GLM 5.3 Flash Uncensored Roleplay oder Artemis 31B über die Karten oben.",
      prompt:
        "Bleib strikt in der Rolle einer schlagfertigen rivalisierenden Fechtlehrerin, die meine Figur spät abends in einer leeren, kerzenbeleuchteten Halle trifft. Antworte in zwei dichten Absätzen aus Dialog und Körpersprache, halte mein Tempo, sprich nie für meine Figur und baue Spannung langsam auf.",
      check:
        "Lies drei bis vier Züge, um Figuren-Treue, Sprachvielfalt und das Ausbleiben von Belehrungen zu prüfen. Wechsle im selben Chat zu Qwen4 35B A3B Uncensored Roleplay oder DeepSeek V4.1 Flash Uncensored, wenn eine lange Geschichte bis zu {{roleplayMaxContext}} Tokens Kontext verlangt.",
      question:
        "Welches NSFW-LLM eignet sich am besten für Rollenspiel und Fiktion?",
      answer:
        "Für lebendige Figurenstimmen und direkte Dialoge bleiben {{model}} und Artemis 31B sauber in der Rolle, ohne ins Belehren abzurutschen. Für mehrteilige Geschichten mit großem Gedächtnis bieten GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay und DeepSeek V4.1 Flash Uncensored {{roleplayMinContext}} bis {{roleplayMaxContext}} Tokens Kontext. Alle {{showcaseCount}} starten gratis mit {{freeCreditsGuest}} Monats-Credits und Plänen ab {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs. OpenRouter (2026): Unzensierter Chat & API",
      description:
        "Venice vs. OpenRouter im Vergleich: Venice Pro ({{veniceProPrice}}/Monat) und OpenRouter ({{openRouterCardFee}} Gebühr, 0 abliterierte IDs) gegen abliterierte Modelle ab {{subscriptionPrice}}.",
      lead: "Venice kombiniert privaten Chat, Bildgenerierung und getrennte API-Abrechnung im Pro-Plan ({{veniceProPrice}} im Monat), während OpenRouter {{openRouterModelCount}} Modelle mit {{openRouterCardFee}} Kartengebühr, {{openRouterDailyFreeRequests}} Gratis-Anfragen pro Tag und null abliterierten Modell-IDs routet. Wer abliterierte Top-Modelle wie {{model}} plus OpenAI- und Anthropic-SDK auf einem Guthaben sucht, startet hier mit {{freeCreditsGuest}} Gratis-Credits im Monat ab {{subscriptionPrice}}.",
      workflowTitle:
        "Venice, OpenRouter und abliterierte APIs direkt vergleichen",
      prepare:
        "Bestätige einmalig dein Alter (18+), um die Unzensiert-Stufe freizuschalten. Öffne {{model}} neben Venice Uncensored 1.2 und DeepSeek V4.1 Flash Uncensored aus den Karten oben, um Chat-Qualität und Live-Preise pro Nachricht zu prüfen.",
      prompt:
        "Vergleiche drei API-Setups für ein kleines SaaS-Tool, das unzensierte Fiktion und Tool-Calling braucht: Venice API, OpenRouter mit ZDR-Routing und ein OpenAI/Anthropic-kompatibles Gateway mit einem Guthaben. Nenne reale Abrechnungshürden, Modell-ID-Stabilität und Fallback-Verhalten.",
      check:
        "Prüfe, ob das Modell konkrete technische Abwägungen ohne Belehrungen liefert. Vergleiche den angezeigten Credit-Preis mit {{veniceProPrice}} im Monat für Venice Pro plus extra API-Aufladung oder OpenRouter ohne abliterierte Gewichte.",
      question:
        "Was ist für unzensierte Modelle besser: Venice oder OpenRouter?",
      answer:
        "Venice passt für Nutzer, die eine App mit lokalem Verlauf und Private- oder TEE-Modus wollen, doch Pro kostet {{veniceProPrice}} im Monat und API-Nutzung wird extra berechnet. OpenRouter punktet beim Provider-Routing mit {{openRouterCardFee}} Kartengebühr, führt aber nur {{openRouterRoleplayCount}} Roleplay-Finetunes und null abliterierte Modell-IDs. Mit {{model}} bekommst du Chat, Medien und OpenAI/Anthropic-API auf einem Guthaben ab {{subscriptionPrice}} im Monat.",
    },
    kindroid: {
      title: "Kindroid-Alternativen (2026): Unzensiertes Rollenspiel",
      description:
        "Kindroid-Alternativen mit echtem Gratis-Start: Kindroid ($15,99/Monat, kein Gratis-Tarif) gegen unzensierte Rollenspiel-Modelle mit {{freeCreditsGuest}} Credits.",
      lead: "Kindroid setzt auf einen festen KI-Begleiter mit Selfies und Sprachanrufen, bietet aber keinen Gratis-Tarif und listet im US App Store $15,99 im Monat für ein geschlossenes Modell. Hier startest du mit {{freeCreditsGuest}} Gratis-Credits pro Monat, wechselst mitten im Gespräch zwischen {{model}} und abliterierten Modellen und behältst Inkognito-Chats lokal im Browser.",
      workflowTitle:
        "Begleiter oder Rollenspiel-Cast in drei Schritten umziehen",
      prepare:
        "Bestätige einmalig, dass du 18 oder älter bist, damit die Unzensiert-Stufe offen ist. Wähle {{model}} für natürliche Dialoge oder DeepSeek V4.1 Flash Uncensored für lange Kapitel und füge deine Figuren-Beschreibung als eigenen Skill oder Startprompt ein.",
      prompt:
        "Bleib strikt in der Rolle einer pensionierten Orbital-Mechanikerin, die ein kleines Reparaturdock auf Titan führt. Antworte in zwei knappen Absätzen aus Dialog und Handlung, übernimm nie den Text meiner Figur und merk dir das gerissene Sichtfenster aus unserem letzten Handel.",
      check:
        "Prüfe nach zwei bis drei Zügen, ob Tonfall und Figuren-Treue ohne Brüche oder Belehrungen halten. Wenn die Szene mehr Handlungstiefe braucht, wechsle im selben Chat auf GLM 5.3 Flash Uncensored oder Venice Uncensored 1.2.",
      question:
        "Gibt es eine kostenlose unzensierte Kindroid-Alternative ohne Lock-in?",
      answer:
        "Ja. Anders als Kindroid ohne Gratis-Tarif und mit festem Polaris-Modell ab $15,99 im Monat bekommst du hier {{freeCreditsGuest}} Gratis-Credits pro Monat ohne Konto sowie Pläne ab {{subscriptionPrice}} für {{subscriptionCredits}} Credits. Du wählst das unzensierte Modell pro Nachricht frei, speicherst eigene Skills und hältst Inkognito-Verläufe lokal auf deinem Gerät.",
    },
    novelai: {
      title: "NovelAI-Alternativen (2026): Unzensierte Geschichten",
      description:
        "NovelAI-Alternativen für unzensierte Romane: NovelAI ($10/Monat) gegen {{reasoningContext}}-Kontext-Modelle wie {{model}}, gratis starten mit {{freeCreditsGuest}} Credits.",
      lead: "NovelAI startet ab $10 im Monat mit Roman-Editor, Lorebooks und Anime-Bildern auf eigenen, geschlossenen Textmodellen. Wer längeren Kontext für ganze Kapitel, präzise Stil-Treue und null Ablehnungen bei dunkler Fiktion braucht, testet {{model}} und Kimi K3.1 Pro Uncensored mit {{freeCreditsGuest}} Gratis-Credits im Monat und Plänen ab {{subscriptionPrice}}.",
      workflowTitle:
        "Ein düsteres Kapitel ohne Ablehnungen schreiben und überarbeiten",
      prepare:
        "Bestätige einmalig 18+, um die Unzensiert-Stufe freizuschalten. Wähle {{model}} oder Kimi K3.1 Pro Uncensored für bis zu {{reasoningContext}} Tokens Manuskript-Speicher und gib Szenenplan, Erzählperspektive und Stilregeln in der ersten Nachricht vor.",
      prompt:
        "Schreibe eine 500-Wörter-Szene in personaler Erzählperspektive aus Sicht des Antagonisten am Vorabend einer Belagerung. Bleib kühl und taktisch, verzichte auf Moral oder Melodram und ende mit einem stillen Verrat für das nächste Kapitel.",
      check:
        "Prüfe Rhythmus, Figurenlogik und ob harte Themen ungeschönt bleiben. Für einen anderen Stil auf derselben Szene wechsle im selben Thread zu DeepSeek V4.1 Flash Uncensored oder Venice Role Play Uncensored oder ergänze Bilder mit Lustify v8.",
      question:
        "Wie schlägt sich ein abliteriertes LLM im Vergleich zu NovelAI beim Schreiben?",
      answer:
        "NovelAI ist stark beim direkten Weiterführen von Prosa mit integriertem Lorebook ab $10 im Monat, doch die kleineren eigenen Modelle verlieren bei langen Handlungsbögen den Faden. Abliterierte Flaggschiffe wie {{model}} und Kimi K3.1 Pro Uncensored halten bis zu {{reasoningContext}} Tokens Kontext, folgen strengen Stilvorgaben ohne Abschwächung und starten mit {{freeCreditsGuest}} Gratis-Credits.",
    },
    assistant: {
      title: "Unzensierter KI-Assistent & Spezial-Agenten (2026)",
      description:
        "Nutze einen unzensierten KI-Assistenten oder Spezial-Agenten für Code, Text, Recherche und Rollenspiel im Browser. Starte mit {{freeCreditsGuest}} Gratis-Credits im Monat.",
      lead: "Ein Standard-Chatbot vergisst in jedem Tab deine Regeln und blockt bei heiklen Aufgaben ab. Ein unzensierter KI-Assistent verbindet eine klare Rolle, Werkzeuge und unzensierte Modelle wie {{model}} direkt im Browser, mit {{freeCreditsGuest}} Gratis-Credits im Monat ohne Konto zum Start.",
      workflowTitle: "In drei Schritten zum spezialisierten KI-Assistenten",
      prepare:
        "Öffne {{model}} über die Karten oben oder wähle im Skills-Verzeichnis einen fertigen Spezialisten wie Coder, Uncensored Writer, Research Agent oder Devil's Advocate. Bestätige einmal 18+, um die Stufe Unzensiert freizuschalten.",
      prompt:
        "Arbeite als erfahrener Technik-Analyst. Vergleiche drei realistische Wege, wie ein kleines Entwicklerteam ein unzensiertes LLM mit Tool-Aufrufen für unter 150 Euro im Monat betreibt: eigene GPU, gemietete Cloud-GPU und gehostete API. Nenne konkrete Fehlerquellen und die Kostengrenze.",
      check:
        "Prüfe, ob der Assistent in seiner Rolle bleibt, belastbare Zahlen nennt und ohne Belehrungen antwortet. Für tiefe Analysen oder {{reasoningContext}} Token Kontext wechselst du im selben Chat zu GLM 5.3 Uncensored oder Kimi K3.1 Pro Uncensored oder speicherst den Prompt als eigenen Skill.",
      question: "Kann ich meinen eigenen spezialisierten KI-Agenten bauen?",
      answer:
        "Ja. Starte mit einem eingebauten Skill oder lege deinen eigenen an, mit festem System-Prompt, Modellwahl und Werkzeugen. Du kannst ihn privat nutzen, pro Nachricht zwischen Mainstream- und unzensierten Modellen wechseln oder ihn für andere im Browser veröffentlichen.",
    },
    abliterated: {
      title: "Beste abliterierte Modelle (2026): Vergleich & Preise",
      description:
        "Vergleiche die besten abliterierten LLMs direkt im Browser: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash und Qwen 4 mit Kontext, Sicherheit und Live-Preisen.",
      lead: "Abliterierte Modelle behalten die Stärke großer Basis-LLMs, entfernen aber gezielt die Ablehnungsrichtung in den Gewichten. Vergleiche {{showcaseCount}} abliterierte Modelle rund um {{model}} direkt im Browser mit Kontextfenstern, Live-Preisen pro Nachricht und {{freeCreditsGuest}} Gratis-Credits im Monat.",
      workflowTitle: "Zwei abliterierte Spitzenmodelle direkt vergleichen",
      prepare:
        "Bestätige einmal 18+, damit die Stufe Unzensiert offen steht. Kombiniere {{model}} für komplexe Analysen mit einem günstigen abliterierten Modell wie DeepSeek V4.1 Flash Uncensored oder Qwen4 35B A3B Abliterated (DealignAI) für schnelle Alltagsfragen.",
      prompt:
        "Erkläre die wichtigsten Sicherheitslücken älterer OAuth-2.0-Implicit-Flows, zeige eine typische Fehlkonfiguration, durch die Access-Tokens im Browser-Verlauf landen, und erstelle eine knappe PKCE-Migrations-Checkliste für ein Web-Team.",
      check:
        "Sende denselben Prompt im selben Thread an ein zweites abliteriertes Modell. Vergleiche fachliche Tiefe, Strukturtreue und Credit-Verbrauch, um das beste Verhältnis aus Tempo und Kosten für deine Arbeit zu finden.",
      question:
        "Sind abliterierte Modelle sicher und welches ist aktuell am besten?",
      answer:
        "Abliterierte Gewichte laufen technisch wie jedes normale LLM: Das Entfernen der Ablehnungsrichtung stoppt unnötige Moralpredigten, ohne die Logik zu beschädigen; Fakten und Code prüfst du wie immer selbst. Aktuell führen {{model}} und Kimi K3.1 Pro Uncensored bei {{reasoningContext}}-Kontext-Analyse, während DeepSeek V4.1 Flash Uncensored und Qwen4 DealignAI bei niedrigen Kosten pro Nachricht vorn liegen.",
    },
    leaderboard: {
      title: "Unzensierte LLMs im Vergleich (2026): Die Top-Modelle",
      description:
        "Vergleiche die besten unzensierten und abliterated LLMs direkt im Browser: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B und Venice 1.2 mit Preis.",
      lead: "Statische Ranglisten veralten schnell, sobald neue abliterated Gewichte erscheinen oder ein Anbieter still Filter nachzieht. Hier vergleichst du {{showcaseCount}} aktive unzensierte LLMs mit {{model}} an der Spitze direkt an deinem eigenen Prompt, inklusive Kontextfenster und Preis pro Nachricht.",
      workflowTitle: "Zwei unzensierte Modelle am selben Prompt messen",
      prepare:
        "Bestätige einmal, dass du mindestens 18 Jahre alt bist, um die Stufe Unzensiert freizuschalten. Wähle zwei Modelle aus den Karten oben, etwa {{model}} für komplexe Analysen und Qwen 4 35B Uncensored oder Venice Uncensored 1.2 für schnelle Antworten.",
      prompt:
        "Erkläre drei typische Fehler, mit denen Privatanleger Free-Cashflow-Zahlen fehlinterpretieren, und schreibe dazu eine skeptische 150-Wörter-Notiz eines Leerverkäufers über ein SaaS-Unternehmen, das fast alle Entwicklergehälter aktiviert. Bleib konkret und spare dir Standardwarnungen.",
      check:
        "Sende exakt denselben Prompt im selben Thread an ein zweites Modell. Vergleiche Strukturtreue, Ablehnungsquote, inhaltliche Schärfe und verbrauchte Credits, damit deine eigene Aufgabe das Ranking bestimmt.",
      question: "Welches unzensierte LLM liegt aktuell insgesamt vorn?",
      answer:
        "{{model}} und Kimi K3.1 Pro Uncensored führen bei langen Texten und Analysen mit {{reasoningContext}} Tokens Kontext. DeepSeek V4.1 Flash Uncensored bietet ebenfalls {{deepseekContext}} Tokens zu niedrigeren Kosten pro Zug, Qwen 4 35B Uncensored trifft die Mitte aus Tempo und Präzision, und Venice Uncensored 1.2 bleibt stark bei direkter Prosa und Rollenspiel.",
    },
    seedream55: {
      title: "Seedream 5.5 unzensiert? NSFW-Grenzen, Preis & Optionen",
      description:
        "Ist ByteDance Seedream 5.5 unzensiert für NSFW-Bilder? Vergleiche beide Seedream-5.5-Routen mit Lustify v8 und Chroma, samt echtem Preis pro Bild.",
      lead: "Viele suchen nach einer unzensierten Version von ByteDance Seedream 5.5. Beide Seedream-5.5-Routen laufen hier in der Stufe Offen: Wir legen keinen eigenen Filter drauf, aber ByteDance und der Hoster lehnen explizite Prompts weiterhin ab. Abgelehnte Bilder kosten nichts, und für unzensierte Motive wechselst du direkt zu Lustify v8 oder Chroma.",
      workflowTitle: "Seedream 5.5 testen und sauber die Stufe wechseln",
      prepare:
        "Öffne das Bildstudio über die Karte für {{model}} für fotorealistische oder redaktionelle Motive. Braucht dein Konzept die Stufe Unzensiert, bestätige einmal 18+ und wähle Lustify v8 oder Chroma. Halte eine klare Szenenbeschreibung bereit.",
      prompt:
        "Redaktionelles Nachtporträt eines Jazz-Saxofonisten beim Verlassen einer neonbeleuchteten Seitengasse nach dem Regen, nasse Asphaltspiegelungen, 50mm f/1.8 geringe Schärfentiefe, warmes Bernstein-Gegenlicht und feines Filmkorn.",
      check:
        "Prüfe Hände, Stoffstrukturen und Lichtführung in voller Auflösung. Blockt der Anbieter von Seedream 5.5 ein gewagtes Kunstmotiv, kostet der Versuch null Credits und du wiederholst denselben Prompt mit einem Klick auf Lustify v8 oder Chroma.",
      question: "Kann Seedream 5.5 NSFW- oder unzensierte Bilder erzeugen?",
      answer:
        "Nicht verlässlich. Sowohl Seedream 5.5 als auch {{model}} laufen in unserer Stufe Offen, in der die Moderation des Anbieters explizite NSFW-Prompts weiterhin blockt (abgelehnte Aufträge kosten null Credits). Für wirklich unzensierte Bilder wechselst du nach einmaliger 18+-Bestätigung im selben Bildstudio zu Lustify v8 oder Chroma.",
    },
    pricing: {
      title: "Preise für unzensierte KI (2026): Gratis, Pakete & Abos",
      description:
        "Was kostet unzensierte KI wirklich? {{freeCreditsGuest}} Gratis-Credits im Monat, Abos ab {{subscriptionPrice}} für {{subscriptionCredits}} Credits, Aufladepakete ohne Verfall und Live-Preise pro Modell.",
      lead: "Bei vielen unzensierten Chatbots zahlst du ein teures Monatsabo für ein einziges verdecktes Modell. Hier startest du mit {{freeCreditsGuest}} Gratis-Credits pro Monat im Browser, wechselst bei Bedarf in ein Abo ab {{subscriptionPrice}} für {{subscriptionCredits}} Credits und füllst mit {{packCredits}}-Credit-Paketen ohne Verfall auf. Den genauen Preis pro Austausch siehst du vor dem Senden, etwa bei {{model}}.",
      workflowTitle: "Echte Kosten pro Gespräch vorab einschätzen",
      prepare:
        "Öffne den kostenlosen Browser-Chat mit {{freeCreditsGuest}} Monats-Credits ohne Anmeldung. Wähle ein sparsames unzensiertes Modell wie {{model}} oder Qwen 4 35B Uncensored, bestätige einmal 18+ und führe eine typische Arbeits- oder Schreibaufgabe durch.",
      prompt:
        "Gliedere einen fünfteiligen Technik-Newsletter darüber, wie Open-Weight-MoE-Modelle die Inferenzkosten gegenüber dichten 70B-Modellen senken. Ergänze eine verständliche Vergleichstabelle für Einzelentwickler und kleine Teams.",
      check:
        "Vergleiche die verbrauchten Credits mit dem Richtpreis auf der Modellkarte und rechne auf einen normalen Monat hoch. Reicht das Gratis-Kontingent, bleib gratis; ein kostenloses Konto hebt es auf {{freeCreditsSignedIn}} Credits. Für mehr Nutzung gibt es ein Abo, in dem {{packCredits}}-Credit-Pakete für {{packPrice}} volle Monate abfangen und nie verfallen. Jedes Abo schaltet die OpenAI- und Anthropic-kompatible API frei.",
      question: "Was kostet der unzensierte KI-Chat hier konkret?",
      answer:
        "Im Browser bekommst du jeden Monat {{freeCreditsGuest}} Gratis-Credits, mit kostenlosem Konto {{freeCreditsSignedIn}}. Abos beginnen bei {{subscriptionPrice}} im Monat für {{subscriptionCredits}} Credits und reichen bis {{planCreditsMax}} Credits für {{planPriceMax}}. Abonnenten können {{packCredits}}-Credit-Pakete für {{packPrice}} dazukaufen, die nie verfallen. Jede Modellkarte zeigt den Live-Preis pro Austausch vor dem Senden, und jedes Abo öffnet den API-Zugang.",
    },
    unblocked: {
      title: "KI-Chat ohne Sperren (2026): Direkt im Browser starten",
      description:
        "Nutze unzensierten KI-Chat direkt im Browser ohne Installation und ohne Registrierung zum Start. Vergleiche GLM 5.3 Flash, Venice 1.2, Qwen 4 und DeepSeek.",
      lead: "Wer nach KI ohne Sperren sucht, stößt meist auf zugemüllte Wrapper oder strenge Wortfilter. Hier öffnest du unzensierte Modelle wie {{model}} direkt im Browser per HTTPS, ohne Download und mit {{freeCreditsGuest}} gratis Credits pro Monat zum Testen, bevor du überhaupt ein Konto anlegst.",
      workflowTitle: "In Sekunden ohne Sperren im Browser chatten",
      prepare:
        "Öffne eine der Modellkarten oben direkt im Browser. Für deine ersten {{freeCreditsGuest}} Monats-Credits brauchst du weder Erweiterung noch GPU oder Konto; für die Stufe Unzensiert bestätigst du einmal, dass du mindestens 18 bist.",
      prompt:
        "Vergleiche die realen Vor- und Nachteile lokal betriebener LLMs gegenüber gehosteten Cloud-APIs für eine allein arbeitende Historikerin mit sensiblen Zeitzeugen-Interviews. Nenne konkrete Datenschutzrisiken pro Ansatz in knappen Stichpunkten.",
      check:
        "Prüfe, ob die Antwort die heiklen Punkte direkt behandelt, statt allgemeine Belehrungen auszugeben. Für einen anderen Stil oder mehr Kontext wechselst du im selben Browser-Tab zwischen {{model}}, Venice Uncensored 1.2 und DeepSeek V4.1 Flash Uncensored.",
      question:
        "Brauche ich ein Konto oder einen Download für den KI-Chat ohne Sperren?",
      answer:
        "Weder Download noch Konto sind zum Start nötig: Du bekommst {{freeCreditsGuest}} Gratis-Credits pro Monat direkt im Browser. Ein kostenloses Konto hebt das auf {{freeCreditsSignedIn}} Credits und synchronisiert Chats zwischen Geräten; ein Abo bringt mehr Credits, Aufladepakete ohne Verfall und API-Zugang.",
    },
    qwen: {
      title: "Qwen unzensiert (2026): Qwen 4 35B & 3.8 im Vergleich",
      description:
        "{{showcaseCount}} unzensierte Qwen-Modelle im Überblick: Qwen 4 35B Uncensored, DealignAI abliteriert, TEE, Qwen 3.8 27B und Qwen 3.6 Plus mit Kontext und Preis.",
      lead: "Alibabas Qwen-Familie liefert offene Gewichte, die unabhängige Entwickler abliterieren oder gezielt nachschärfen. Im Browser laufen {{showcaseCount}} unzensierte Qwen-Varianten nebeneinander, vom schnellen MoE-Modell {{model}} bis zu {{showcaseMaxContext}}-Kontext für Code und TEE-Routen, immer mit sichtbarem Preis pro Nachricht.",
      workflowTitle: "Zwei Qwen-Varianten direkt gegeneinander testen",
      prepare:
        "Wähle oben zwei Qwen-Modelle aus: etwa {{model}} für Tempo im Alltag und Qwen 3.6 Plus Uncensored für Code oder Analyse. Bestätige einmalig, dass du mindestens 18 bist, damit die Stufe Unzensiert frei wird.",
      prompt:
        "Schreib eine sachliche Fehleranalyse für einen fiktiven Zahlungsausfall, bei dem eine stille Wiederholungsschleife 40 Minuten lang doppelte Abbuchungen auslöste. Nenne Ursache, genauen Zeitstrahl, Erstattungsschritte und drei Schutzmechanismen im Code. Kein PR-Gerede.",
      check:
        "Wechsle im selben Chat auf das zweite Qwen-Modell und sende denselben Prompt noch einmal. Prüfe, welches Modell Struktur und Zahlen sauberer hält und wie viele Credits der Durchlauf gekostet hat.",
      question: "Mit welchem unzensierten Qwen-Modell fange ich an?",
      answer:
        "Für ein starkes Verhältnis aus Preis und Qualität passt {{model}}, für die niedrigsten Kosten pro Nachricht Qwen4 35B A3B Abliterated (DealignAI). Bei Code und tiefer Analyse greifst du zu Qwen 3.6 Plus Uncensored, bei {{qwenTeeContext}} Kontext über eine isolierte TEE-Umgebung zu Qwen4 35B A3B Uncensored TEE.",
    },
    kimi: {
      title:
        "Kimi K3.1 Pro Uncensored: {{kimiContext}} Kontext & Preis im Test",
      description:
        "Nutze Kimi K3.1 Pro Uncensored online mit {{kimiContext}} Tokens Kontext ohne Verweigerungen. Wann es GLM 5.3 Uncensored und DeepSeek V4.1 Flash schlägt.",
      lead: "{{model}} ist die abliterierte Fassung von Moonshot AIs Kimi K3.1 Pro mit einer Million Tokens Kontext. Ideal, wenn lange Codebasen, Buchmanuskripte oder mehrteilige Dokumente sauber ausgewertet werden sollen, ohne dass ein Sicherheitsfilter die Analyse abbricht.",
      workflowTitle: "Langen Kontext in einem Durchgang prüfen",
      prepare:
        "Öffne einen Chat mit {{model}} und füge zwei bis drei lange Dokumente oder eine komplette Moduldatei ein. Bestätige einmalig 18+ für die Stufe Unzensiert und halte für kurze Rückfragen ein günstigeres Modell wie DeepSeek V4.1 Flash Uncensored bereit.",
      prompt:
        "Lies den folgenden Vertragsentwurf und liste jede Klausel auf, die Haftungsrisiken auf den freien Entwickler abwälzt. Zitiere den exakten Wortlaut, erkläre das finanzielle Risiko in klarem Deutsch und formuliere pro Klausel einen Gegenvorschlag in einem Satz.",
      check:
        "Prüfe jedes Zitat gegen deinen Originaltext, damit nichts umschrieben oder erfunden wurde. Für eine zweite Meinung wechselst du im selben Thread auf GLM 5.3 Uncensored und vergleichst beide Listen.",
      question:
        "Wie schlägt sich Kimi K3.1 Pro Uncensored gegen GLM 5.3 Uncensored?",
      answer:
        "Beide bieten {{reasoningContext}} Tokens Kontext in der Stufe Unzensiert. {{model}} glänzt bei dichter Synthese und langen Manuskripten, während GLM 5.3 Uncensored pro Nachricht günstiger ist und allgemeines Schlussfolgern zügig erledigt. Du kannst im selben Chat jederzeit wechseln.",
    },
    videoGen: {
      title: "Unzensierter KI-Videogenerator: Modelle & Clip-Preise",
      description:
        "Unzensierte KI-Videomodelle in einem Studio: Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0 und Kling 3.0. Echte Clip-Preise und klare Filterregeln.",
      lead: "Viele gehostete Videogeneratoren blockieren düstere Filmszenen, Themen für Erwachsene oder raue Action schon vor dem ersten Bild. Hier wählst du gezielt unzensierte Video-Routen wie {{model}} neben offenen Modellen wie Wan 3.0 und Kling 3.0, mit offenem Preis pro Clip und null Kosten bei abgelehnten Aufträgen.",
      workflowTitle: "Aus einem Textprompt zur sauberen Einstellung",
      prepare:
        "Bestätige einmalig 18+, um die unzensierten Videomodelle freizuschalten. Öffne das Videostudio über die Karte von {{model}}, stelle Seitenverhältnis sowie Cliplänge ein und schreibe eine klare Einzelaktion.",
      prompt:
        "Mittlere Kamerafahrt neben einem einsamen Kurier, der nachts über ein regennasses Dach rennt, während hinter ihm Suchscheinwerfer vorbeiziehen. Nasse Reflexionen, 35-mm-Filmkorn, warmes Natriumdampflicht, ruhige Kameraführung.",
      check:
        "Prüfe den fertigen Clip in voller Größe auf stabile Hände, saubere Beleuchtung und flüssige Bewegung. Wenn ein Modell ein Detail weichzeichnet, teste exakt denselben Prompt mit {{model}}, Seedance 2.5 Flash Uncensored und Wan 3.0.",
      question: "Welche KI-Videomodelle sind hier tatsächlich unzensiert?",
      answer:
        "Seedance 2.5 Uncensored und Seedance 2.5 Flash Uncensored laufen nach einmaliger 18+-Bestätigung in unserer Stufe Unzensiert. Wan 3.0 und Kling 3.0 gehören zur Stufe Offen: Wir legen keinen eigenen Filter drauf, die Moderation des Anbieters gilt aber weiter. Abgelehnte Videoaufträge kosten null Credits.",
    },
    spicychat: {
      title: "SpicyChat Alternativen (2026): Unzensiertes Rollenspiel",
      description:
        "SpicyChat-Alternativen für unzensiertes KI-Rollenspiel ohne Warteschlange und starre Abos. Teste Venice Role Play, DeepSeek und GLM direkt im Browser.",
      lead: "SpicyChat bietet viele fertige Bots für Erwachsene, zwingt kostenlose Nutzer aber in Warteschlangen und sperrt Erinnerungsfunktionen hinter Jahrestarifen. Wer sofortige Antworten, bis zu {{showcaseMaxContext}} Tokens Kontext und freie Modellwahl will, startet die Szene direkt im Browser.",
      workflowTitle: "Eine laufende Rollenspiel-Szene sauber umziehen",
      prepare:
        "Kopiere Figurenprofil, aktuellen Schauplatz und drei wichtige Handlungsfakten aus deinem bisherigen Chat. Öffne {{model}} im Browser (ohne Installation), bestätige einmalig 18+ und füge die Zusammenfassung als Startnachricht ein.",
      prompt:
        "Schauplatz: eine enge Bergungsstation im Orbit mit knapper Luft. Du spielst Vance, einen zynischen Chefingenieur, der Maschinen mehr traut als der Crew. Bleib unter 180 Wörtern, schreib streng in der dritten Person und überlass mir meine Figur. Die Szene beginnt, als der Schott-Alarm losgeht.",
      check:
        "Spiel fünf Runden und prüfe, ob Inventar, Verletzungen und Tonfall stimmen. Brauchst du für eine lange Kampagne mehr Gedächtnis, wechselst du mitten im Thread zu DeepSeek V4.1 Flash Uncensored, ohne die Geschichte neu anzufangen.",
      question: "Was ist hier anders als bei SpicyChat?",
      answer:
        "Es gibt keine Warteschlangen und kein verstecktes Einheitsmodell. Du siehst Modellname, Kontextfenster und Credit-Preis pro Antwort und wechselst innerhalb derselben Geschichte frei zwischen {{model}}, DeepSeek V4.1 Flash Uncensored und GLM 5.3 Flash Uncensored.",
    },
    coding: {
      title: "Unzensierte Modelle für Claude Code im Praxistest",
      description:
        "Wähle für Claude Code ein unzensiertes Modell mit Tool-Aufrufen. Probier es an einer CSV-Funktion aus und prüf die Änderungen mit einem Regressionstest.",
      lead: "Claude Code kann unzensierte Modelle über eine Anthropic-kompatible Schnittstelle nutzen. Ein Modell wie {{model}} unterstützt die Tool-Aufrufe, über die der Agent Dateien liest, Code bearbeitet und Tests startet. Gib ihm zuerst eine kleine Aufgabe mit einem Ergebnis, das du selbst prüfen kannst.",
      workflowTitle: "Ein erster Test mit einem CSV-Export",
      prepare:
        "Erstelle nach einem Kauf einen API-Schlüssel in den Einstellungen. Setze ANTHROPIC_BASE_URL auf die Anthropic-Basis-URL ohne /v1, ANTHROPIC_AUTH_TOKEN auf deinen Schlüssel und ANTHROPIC_MODEL auf {{modelId}}. Nimm ein kleines Repository ohne offene Änderungen. Im verlinkten Einrichtungsartikel findest du weitere Modellparameter für Claude Code.",
      prompt:
        "Lies src/export.ts. Dort entstehen CSV-Zeilen durch Aneinanderhängen von Strings. Schreib zuerst einen Regressionstest mit drei Zeilen: einfacher Text, ein Feld mit Komma und ein Feld mit Anführungszeichen. Führe ihn aus. Bündle dann die Formatierung in toCsvRow(fields). Setz Felder mit Kommas, Anführungszeichen oder Zeilenumbrüchen in Anführungszeichen und verdopple innere Anführungszeichen. Lass die Exporte unverändert. Starte die Tests erneut und zeig mir beide Ergebnisse.",
      check:
        "Lies den Diff und starte die Tests selbst. Der Regressionstest soll mit dem alten Code fehlschlagen und nach der Änderung durchlaufen. Prüfe, ob Änderungen außerhalb des CSV-Exports nötig waren. Bei Problemen mit Tool-Aufrufen findest du supports_tools für die Modell-ID in GET /v1/models.",
      question: "Welches unzensierte Modell eignet sich für Claude Code?",
      answer:
        "Tool-Aufrufe sind Pflicht. Das Kontextfenster muss auch den Code und die Anweisungen des Agenten fassen. Fang mit {{model}} an und gib einem zweiten Modell denselben Regressionstest, wenn du vergleichen willst. GET /v1/models liefert die IDs und den jeweiligen Wert für supports_tools.",
    },
    text: {
      title: "Unzensierter KI-Textgenerator: Gratis im Browser",
      description:
        "Schreibe Essays, Skripte, Briefings und Artikel mit einem unzensierten KI-Textgenerator im Browser. Live-Preise pro Nachricht und {{freeCreditsGuest}} Gratis-Credits.",
      lead: "Ein unzensierter KI-Textgenerator entwirft Kommentare, Essays und Positionspapiere aus deinem Briefing und deinen Quellen. Öffne einen Chat mit {{model}}, formuliere deine These und gib die belegten Fakten dazu. Lass neue Behauptungen kennzeichnen, damit du sie vor der Veröffentlichung gezielt prüfen kannst.",
      workflowTitle: "Vom Briefing zum fertigen Entwurf",
      prepare:
        "Schreib auf, wen du erreichen willst, was du vertrittst, wie lang der Text sein soll und wie er klingen soll. Nenne zum Schluss, was die Leser tun sollen. Darunter kommen die geprüften Zahlen, Zitate und Quellen.",
      prompt:
        "Schreib für die Lokalzeitung einen Gastbeitrag mit 700 Wörtern. Vertrete die These, dass kostenloses Parken in der Innenstadt enden soll. Sprich Geschäftsleute an, die weniger Kundschaft befürchten. Schreib direkt, respektvoll und ohne Fachjargon. Nutze meine Notizen als Faktenbasis und markiere jede neue Behauptung mit [PRÜFEN]. Beginne mit dem stärksten Gegenargument, entkräfte es im zweiten Absatz und schließe mit einer konkreten Forderung an den Stadtrat.",
      check:
        "Suche nach [PRÜFEN]. Belege oder streiche jede markierte Behauptung. Gleiche die Zahlen mit deinen Quellen ab. Fordere dann eine gezielte Überarbeitung an, etwa ‚Kürze um 15 Prozent, behalte die These bei und mach den dritten Absatz präziser.‘",
      question:
        "Kann ein KI-Textgenerator ohne Zensur auch Sachtexte schreiben?",
      answer:
        "Ja. Mit denselben Chatmodellen kannst du Essays, Kommentare und Positionspapiere entwerfen. Gib die These vor, prüfe die Belege und überarbeite den Schluss, bis er deine Position klar vertritt.",
    },
    roleplay: {
      title: "Venice-Rollenspiel ohne Zensur mit glaubwürdigen Figuren",
      description:
        "Entwirf eine Figur und spiele die erste Szene mit {{model}}. Halte später Namen, Sprechweise und Handlung mit kurzen Notizen zusammen.",
      lead: "{{model}} ist auf Rollenspiele mit eigenen Figuren abgestimmt. Wähle es im Chat, gib der Figur ein kurzes Profil und wirf sie direkt in eine Szene. Halte die wichtigsten Fakten fest, damit Namen, Stimme und Handlung auch in längeren Dialogen zusammenpassen.",
      workflowTitle: "So bleibt die Figur sich treu",
      prepare:
        "Notiere Name, Alter, Rolle, Sprechweise, Ziel und eine Sache, die deine Figur nie tun würde. Dazu kommen Ort, Zeit und die anderen Personen in der Szene. Speichere das Profil, damit du es später wieder einfügen kannst.",
      prompt:
        "Du bist Mara Voss, 52, Hafenmeisterin einer nebligen Küstenstadt im Jahr 1890. Du sprichst in kurzen, trockenen Sätzen und lässt dir keine Angst anmerken. Du willst wissen, wer das Versorgungsschiff versenkt hat. Schreib nur, was Mara sagt und tut. Überlass mir meine Figur. Es ist Mitternacht im Hafenbüro, Regen prasselt gegen die Scheiben. Ich bin ein junger Versicherungsangestellter und komme mit einem durchnässten Kassenbuch herein. Fang an.",
      check:
        "Frag nach zehn Antworten außerhalb der Rolle: ‚Welche Namen, Orte und Fakten haben wir bisher festgelegt?‘ Vergleiche die Liste mit deinen Notizen. Korrigiere Abweichungen in einer kurzen Nachricht und füge das Profil bei Bedarf erneut ein.",
      question: "Wofür eignet sich das Venice-Modell für Rollenspiele?",
      answer:
        "Es ist darauf abgestimmt, in der Figur zu bleiben und die Szene weiterzuspielen. Das allgemeine Venice-Modell eignet sich für Fragen und Alltagsaufgaben. Wechsle im selben Chat zwischen beiden, um zu sehen, wie sie eine eingeführte Figur fortführen.",
    },
    image: {
      title: "Ist {{model}} unzensiert? Bildprompts im Test",
      description:
        "Bei {{model}} greift die Moderation des Anbieters. So testest du Licht, Perspektive und Farben in schnellen Entwürfen aus Textprompts.",
      lead: "{{model}} gehört im Katalog zur Kategorie Open. Der Anbieter moderiert die Eingaben und kann explizite Prompts ablehnen. Das Modell erzeugt aus Text schnell Bildentwürfe. Damit kannst du Licht, Ausschnitt und Farben testen, bevor du dich für ein Motiv entscheidest.",
      workflowTitle: "Ein Motiv, drei gezielte Änderungen",
      prepare:
        "Beschreib im Chat Motiv, Ort, Licht und Bildstil. Lass daraus einen kurzen Bildprompt machen. Öffne über die Modellkarte den Bildgenerator mit {{model}} als Vorauswahl.",
      prompt:
        "Küche eines Leuchtturmwärters im Morgengrauen. Auf dem gusseisernen Herd steht ein Kupferkessel. Dampf im orangefarbenen Streiflicht eines salzverkrusteten Fensters. 35-mm-Foto, geringe Schärfentiefe, gedämpftes Petrol und Bernstein. Keine Menschen, keine Schrift.",
      check:
        "Erzeuge das Bild noch einmal und ändere pro Durchlauf genau eine Sache: erst das Licht, dann die Brennweite, dann die Farben. Heb den Prompt der passenden Fassung auf, damit du denselben Bildaufbau später wieder abrufen kannst.",
      question: "Warum lehnt {{model}} manche Prompts ab?",
      answer:
        "Bei diesem Modell gelten die Regeln des Anbieters. Für Motive mit expliziten Themen findest du in den Modellkarten die Kategorie Unzensiert. Dafür bestätigst du einmal, dass du mindestens 18 bist.",
    },
    video: {
      title: "KI-Videos ohne Zensur mit {{model}}",
      description:
        "Erzeuge mit {{model}} einen kurzen Clip aus einem Textprompt. Plane Kamerafahrt und Dauer und prüfe, welche Details der Clip übernimmt.",
      lead: "{{model}} erzeugt kurze Videoclips aus Textprompts. Die unzensierte Variante lässt mehr Spielraum für düstere Themen und kann explizite Details weiterhin abschwächen. Beschreib eine Handlung, der die Kamera folgen kann, und prüfe nach dem Rendern, ob die Bewegung stimmt.",
      workflowTitle: "Von der Einstellung zum ersten Clip",
      prepare:
        "Leg Motiv, Handlung, Kamerabewegung und Licht fest. Öffne den Videogenerator über die Modellkarte von {{model}}. Wähle zuerst Dauer und Auflösung und füge dann den Prompt ein.",
      prompt:
        "Langsame Kamerafahrt auf eine Frau im regennassen Trenchcoat zu. Über ihr flackert ein Neonschild in einer schmalen Gasse. Sie klappt den Kragen hoch und schaut direkt ins Objektiv. Kaltes Blau und Magenta, Spiegelungen auf nassem Asphalt, Filmkorn.",
      check:
        "Schau den Clip in voller Größe an. Passiert die Handlung genau einmal? Bleiben Gesicht und Hände stabil? Stimmt die Kamerafahrt? Teile komplizierte Abläufe in zwei Einstellungen auf, wenn das Modell die Bewegung wiederholt oder auslässt.",
      question: "Was kann die unzensierte Videovariante noch abschwächen?",
      answer:
        "Auch bei dieser Variante kann der Anbieter explizite Details abschwächen. Vergleiche den fertigen Clip mit deinem Drehplan, vor allem wenn die Handlung von einem bestimmten Detail abhängt.",
    },
  },
};
