import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Beste KI-Videogeneratoren (2026): Kling, Seedance, Veo",
    description:
      "Vergleiche {{modelCount}} Live-KI-Videomodelle: {{kling}}, {{seedance25}}, {{veo}} & {{wan30Uncensored}}. Echte Clip-Preise, Ton & ohne Wasserzeichen.",
    category: "Modellvergleich",
    imageAlt: "{{appName}}: KI-Videogeneratoren im direkten Vergleich",
    keywords:
      "unzensierter KI-Videogenerator, bester KI-Videogenerator, KI Video Generator, KI-Video erstellen, Kling vs Seedance, Seedance 2.0, Seedance 2.5, Kling 3.0, Veo 3.1 vs Sora 2, Veo 3.1, Sora 2, Wan 3.0, Hailuo 3, Grok Imagine Video, Gemini Omni, Runway Gen-4.5, Bild zu Video KI, Text zu Video KI, KI-Video ohne Wasserzeichen, KI-Video Preis pro Sekunde, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Modellvergleich",
    readTime: "10 Min. Lesezeit",
    title: "Beste KI-Videogeneratoren im Test: {{modelCount}} Live-Modelle",
    subtitle:
      "Kling vs Seedance, Veo, Wan, Hailuo, Grok Imagine und Gemini Omni. Ehrlicher Filter-Status, echter Preis pro Sekunde, Cliplängen, Frames und Ton.",
  },
  intro: {
    lead: "Auf {{appName}} laufen unzensierte Videomodelle neben denen der großen Labs. {{videoTiers}} Die übrigen Videomodelle von {{labCount}} Labs laufen in unserer offenen Stufe hinter den Filtern ihrer Anbieter. Insgesamt {{modelCount}} Videomodelle, Clips ab {{cheapestClipPrice}}, ohne Wasserzeichen von uns. Auf demselben Guthaben stehen außerdem {{uncensoredImageCount}} unzensierte Bildmodelle und {{uncensoredChatCount}} unzensierte Chatmodelle bereit, darunter abliterierte Modelle und UncensoredLM, trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind.",
    p2: "Weiter unten: jedes Live-Videomodell aus unserer Modellregistry nebeneinander (Eingaben, Frame-Steuerung, Länge, Auflösung, Ton und echter Preis pro Sekunde), Empfehlungen je Aufgabe, Duelle, wie du einen Clip im Chat oder auf der Seite des Videogenerators erzeugst, und die ehrlichen Grenzen.",
  },
  table: {
    title: "Alle {{modelCount}} Videomodelle im Überblick",
    intro:
      "Jedes aktuelle Modell von {{labCount}} Labs, sortiert nach Preis pro Sekunde, das günstigste zuerst. Inklusive unserer Marge von {{markup}} %. 1 Credit = {{creditValue}}.",
    colModel: "Modell",
    colInput: "Eingabe",
    colFrames: "Frames",
    colLength: "Länge",
    colResolution: "Auflösung",
    colAudio: "Ton",
    colRate: "Credits / Sek.",
    colClip: "Chat-Clip",
    i2v: "Text oder Bild",
    t2v: "Text",
    v2v: "Text und Video",
    videoAudio: "Video und Audio",
    framesFirst: "Startframe",
    framesFirstLast: "Start- und Endframe",
    framesNone: "Keine Frame-Steuerung",
    secondsFixed: "{{max}} s",
    seconds: "{{min}} bis {{max}} s",
    resolutionDefault: "Anbieter-Standard",
    audioYes: "Nativer Ton",
    audioNo: "Stumm",
    withImage: "Mit Bild: {{credits}}",
    clipValue: "{{credits}} Credits, {{seconds}} s",
    footnote:
      'Credits / Sek. ist der Satz bei der Standardauflösung des Modells. Wo die Auflösung den Preis ändert, steht jeder Satz in der kleinen Zeile darunter. "Mit Bild" ist der Satz, wenn ein angehängtes Bild den Job auf die Bild-Route desselben Modells verschiebt. Chat-Clip zeigt, was eine Anfrage aus dem Chat kostet: {{seconds}} Sekunden angefragt, auf die nächste Länge gerundet, die das Modell unterstützt.',
    allModels: "Alle Modelle mit vollständigen Daten ansehen",
  },
  picks: {
    title: "Der beste KI-Videogenerator für jede Aufgabe",
    intro:
      "Den einen Besten gibt es nicht. Es gibt das passende Modell für die Szene. Sechs Aufgaben, die Modelle dafür und die harten Fakten zu jedem.",
    factLine:
      "{{rate}} Credits/s · bis {{max}} s · {{resolution}} · {{audio}} · {{frames}}",
    quality: {
      title: "Beste Qualität: die finale Einstellung",
      body: "Wenn der Clip das Endprodukt ist. Kinoreifer Realismus, glaubwürdige Physik, Feinschliff. Diese Modelle liegen am oberen Preisende. Also den Prompt erst auf einem günstigen Modell festzurren, dann hier rendern.",
    },
    budget: {
      title: "Am günstigsten: Entwürfe und Masse",
      body: "Prompts testen, Bewegung ausfeilen, Social-Kanäle in Serie bespielen. Weniger Details, deutlich kleinere Rechnung. Die meisten deiner Versuche gehören hierher.",
    },
    long: {
      title: "Längste Clips: eine durchgehende Einstellung",
      body: "Bis zu {{longestSeconds}} Sekunden in einem einzigen Clip. Weniger Schnitte, weniger sichtbare Nahtstellen. {{chatLength}}",
    },
    frames: {
      title: "Start- und Endframe festlegen",
      body: "Du gibst das erste und das letzte Bild vor, das Modell füllt die Bewegung dazwischen. Übergänge, Produkt-Reveals, saubere Loops. {{lastFrameCount}} Modelle nehmen einen Endframe an.",
    },
    audio: {
      title: "Nativer Ton im selben Durchgang",
      body: "Bild und Ton in einer Generierung: Atmo, Effekte und bei manchen Modellen Dialog. Kein separater Tonschritt, kein manuelles Synchronisieren. {{audioCount}} Modelle erzeugen Ton nativ.",
    },
    editing: {
      title: "Spezialisten: Avatare, Lipsync, Videobearbeitung",
      body: "Nicht für neue Szenen aus einem Prompt. Omnihuman 1.5 animiert eine Person aus einem Foto und einer Tonspur. Lipsync 2 passt die Mundbewegungen in vorhandenem Material an eine neue Stimme an. Gen4 Aleph bearbeitet vorhandenes Material: Objekte hinzufügen oder entfernen, Stil und Licht ändern, Kamerawinkel wechseln.",
    },
  },
  versus: {
    title: "Im Duell: die meistgesuchten Vergleiche",
    intro:
      "Die Vergleiche, die immer wieder auftauchen. Wofür jedes Modell gebaut ist und wann du welches nimmst.",
    pairTitle: "{{a}} vs {{b}}",
    klingSeedance:
      "{{a}} ist der Preis-Leistungs-Tipp der Kling-3-Reihe: lebendige, überzeugende Bewegung, nativer Ton, Start- und Endframe, Clips bis {{aMax}} Sekunden. Der Haken: Bei 720p ist Schluss. {{b}} geht bis 4K und nimmt Referenzmaterial an, das wiederkehrende Figuren über mehrere Einstellungen konsistent hält. Pro Sekunde: {{aRate}} Credits für {{a}}, {{bRate}} für {{b}}. Entwürfe und Social-Clips: {{a}}. Story-Szenen mit derselben Figur von Einstellung zu Einstellung: {{b}}.",
    veoSora:
      "{{a}} ist Googles Flaggschiff: kinoreifer Realismus, nativer Ton mit Dialog und Effekten, Start- und Endframe, ein Bild als Eröffnungsszene, bis 4K. {{b}} kommt von OpenAI und ist für glaubwürdige Physik bekannt. Auf dieser Plattform nimmt es nur Text an, nur im Querformat. Maximale Länge: {{aMax}} Sekunden bei {{a}}, {{bMax}} bei {{b}}. Pro Sekunde: {{aRate}} Credits gegen {{bRate}}. Du brauchst Ton oder ein Startbild: {{a}}. Reiner Text-Prompt, längere Einstellung: {{b}}.",
    hailuoWan:
      "{{a}} setzt auf Schärfe: 2K-Ausgabe, nativer Ton, Start- und Endframe, Clips bis {{aMax}} Sekunden. {{b}} setzt auf Länge: bis {{bMax}} Sekunden am Stück, nativer Ton, Frame-Steuerung, 480p bis 1080p und eine günstige 480p-Stufe für Entwürfe. Pro Sekunde: {{aRate}} Credits für {{a}}, {{bRate}} für {{b}}. Knackig scharfe Kurzszenen: {{a}}. Lange Einstellungen mit kleinem Budget: {{b}}.",
    grokGemini:
      "{{a}} kommt von xAI: 480p bis 1080p, optionaler Startframe, kein Ton, Clips bis {{aMax}} Sekunden. {{b}} kommt von Google: nativer Ton, Start- und Endframe, 360p bis 4K, Clips bis {{bMax}} Sekunden. Pro Sekunde: {{aRate}} Credits gegen {{bRate}}. Ton und Frame-Steuerung: {{b}}. Schnelle stumme Clips in jeder Länge ab einer Sekunde: {{a}}.",
    verdict:
      "Kein Modell gewinnt jede Aufgabe. Fang günstig an: {{cheapestName}} kostet {{minRate}} Credits pro Sekunde. Du brauchst Ton? {{audioCount}} Modelle erzeugen ihn nativ. Das Ende soll feststehen? {{lastFrameCount}} nehmen einen Endframe an. Premium zahlst du nur für den Render, den du behältst.",
  },
  chat: {
    title: "Videos direkt aus jedem Chat erstellen",
    intro:
      "Keine extra App, kein neues Konto. Frag in einem beliebigen Chat auf {{appName}}, und die KI ruft den Videogenerator für dich auf.",
    steps: {
      ask: {
        title: "Beschreib die Szene",
        body: 'Motiv, Bewegung, Kamera, Stimmung. In normalen Worten. "Ein Fuchs rennt im Morgengrauen durch frischen Schnee, tiefe Kamerafahrt." Die KI macht daraus eine Generierungsanfrage.',
      },
      model: {
        title: "Standardmodell oder deine Wahl",
        body: 'Die Video-Einstellung deines Skills bestimmt das Modell, {{defaultModel}}, solange du nichts änderst. Lieber ein anderes? Schreib es in den Prompt: "nimm Kling 3.0". Die KI reicht genau dieses Modell weiter.',
      },
      image: {
        title: "Bild anhängen und animieren",
        body: "Häng ein Bild an, und es wird zum Startframe. Das ist Bild zu Video. Kann dein Modell kein Bild annehmen, erfährst du das vor jeder Abbuchung und siehst, welche Modelle es können.",
      },
      lastFrame: {
        title: "Endframe festlegen",
        body: "Häng ein zweites Bild an und sag, dass es das Ende ist. Das Modell animiert vom einen zum anderen. Klappt bei {{lastFrameCount}} Modellen, und beide Frames müssen Bilder sein. Zusätzlich kannst du Bilder, Audio oder Video als Referenz für den Look mitgeben.",
      },
      result: {
        title: "Ansehen, behalten",
        body: "Der Clip läuft direkt im Chat und landet in deinem eigenen Speicher. Inkognito-Chats binden ihn an deine Browser-Sitzung. Rechne mit etwa einer Minute bis zu mehreren Minuten pro Clip.",
      },
    },
    toolPage:
      "{{chatSettings}}",
    toolLink: "Videogenerator öffnen",
  },
  pricing: {
    title: "Was KI-Video hier kostet",
    intro:
      "Credits pro Sekunde mal Sekunden. Das ist die ganze Formel. Ein Guthaben bezahlt jedes Modell.",
    perSecond:
      "Jedes Modell hat einen Satz pro Sekunde: was der Anbieter uns berechnet, plus unsere Marge, aufgerundet auf ein Zehntel Credit. 1 Credit = {{creditValue}}.",
    cheapest:
      "Günstigster Chat-Clip gerade: {{cheapestClipName}}, {{cheapestClipCredits}} Credits ({{cheapestClipPrice}}). Niedrigster Satz: {{cheapestName}} mit {{minRate}} Credits pro Sekunde.",
    priciest:
      "Teuerster Chat-Clip: {{priciestClipName}}, {{priciestClipCredits}} Credits ({{priciestClipPrice}}). Höchster Satz: {{priciestName}} mit {{maxRate}} Credits pro Sekunde.",
    resolution:
      "Höhere Auflösung kostet pro Sekunde mehr, wenn ein Modell nach Auflösung abrechnet. Die Tabelle zeigt diese Sätze.",
    failed:
      "Credits werden erst abgebucht, wenn der Clip geliefert ist. Ein fehlgeschlagener Auftrag oder ein Timeout kostet nichts. {{videoRefusals}}",
    reported:
      "Routen über OpenRouter rechnen die tatsächlich gemeldeten Anbieterkosten plus Marge ab. Die finale Abbuchung kann deshalb leicht von der Tabelle abweichen.",
    sub: "Monatstarife: vier Größen, ab {{subCredits}} Credits für {{subPrice}}.",
    pack: "Credit-Pakete: Aufstockung für Abonnenten, {{packCredits}} Credits für {{packPrice}}. Sie verfallen nie. Aktuell möglich: {{payment}}.",
    link: "Tarife und Credit-Pakete ansehen",
  },
  watermark: {
    title: "KI-Video ohne Wasserzeichen",
    intro:
      "{{appName}} stempelt nichts auf deinen Clip. Du bekommst die Rohdatei.",
    ours: "Kein Wasserzeichen, kein Logo, kein Overlay von uns. Du lädst das Video genau so herunter, wie das Modell es geliefert hat.",
    provenance:
      "Manche Labs betten selbst unsichtbare Herkunftsmarker oder Metadaten ein. Google versieht die Ausgabe seiner Videomodelle mit SynthID. Das kommt vom Lab, nicht von uns.",
    storage:
      "Jeder Clip landet in deinem eigenen Speicher. In Inkognito-Chats gehört er deiner Browser-Sitzung.",
  },
  limits: {
    title: "Die Grenzen, ungeschönt",
    intro:
      "Video ist die Königsdisziplin der generativen KI. Kenn die Grenzen, bevor du Credits ausgibst.",
    time: "Ein Clip braucht etwa eine Minute bis zu mehreren Minuten. Lange Jobs können ins Timeout laufen, und ein Timeout kostet nichts.",
    cost: "Video ist der teuerste Medientyp auf {{appName}}. Entwirf auf einem günstigen Modell, render den finalen Clip auf einem Premium-Modell.",
    filters:
      "Die meisten Videomodelle hier stammen von Mainstream-Labs und laufen hinter der Moderation ihres Anbieters. Explizite sexuelle Inhalte, echte Personen des öffentlichen Lebens, Minderjährige oder Gewaltdarstellungen können dort abgelehnt werden. {{videoRefusals}} Bei {{softenedVideos}} kann die Ausgabeprüfung des Anbieters einen Clip trotzdem stoppen.",
    snap: "Jedes Modell unterstützt eigene Längen. Eine Anfrage rastet auf die nächstgelegene ein, deshalb laufen manche Chat-Clips etwas kürzer oder länger als {{seconds}} Sekunden.",
    legacy:
      "Ältere Modelle ({{legacyCount}}) fehlen in dieser Tabelle. In der vollständigen Modellliste stehen sie weiterhin.",
    callout:
      "{{videoTiers}} Alle anderen Videomodelle laufen hinter den Filtern ihrer Anbieter.",
  },
  others: {
    title: "Auch am Markt: Overchat AI",
    intro:
      "Noch eine Anlaufstelle für KI-Video. Die Angaben stammen von den eigenen Seiten von Overchat (overchat.ai, Dezember 2026) und können sich ändern.",
    item1:
      "Overchat AI ist eine Multimodell-App für Web, iOS und Android. Für Video nennen die Seiten Seedance 2.5, Kling 3, Veo 3.1, Grok Imagine und MiniMax Hailuo.",
    item2:
      "Die Preise richten sich nach einem monatlichen Videokontingent: Der Gratis-Plan enthält 0 Videos, bezahlte Pläne beginnen bei 7 $ im Monat für 20 Videos (Nano).",
    item3:
      'Die Nutzungsbedingungen verbieten Inhalte, die "defamatory, obscene, abusive" (verleumderisch, obszön, beleidigend) oder illegal sind. Zu Inhalten für Erwachsene steht dort nichts Genaueres.',
    verdict:
      "Unser Urteil: ein praktisches Bündel von Mainstream-Videomodellen mit festem Monatskontingent. Weil die Bedingungen Obszönes verbieten, taugt es nicht als unzensierter Videogenerator. Bei uns zahlst du pro Sekunde aus einem Guthaben, ohne Monatslimit für Videos.",
    overchatLink: "Overchat AI (externe Seite)",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Welcher KI-Videogenerator ist der beste?",
      a: "Der, der zu deiner Einstellung passt. Kinoreifer Realismus mit Ton: {{veo}}. Lange Einstellungen am Stück: {{longestName}}, bis {{longestSeconds}} Sekunden. Szenen für Erwachsene: {{explicitVideos}}. Günstige Entwürfe: {{cheapestName}}. Eine sprechende Person aus einem Foto: {{omnihuman}}. Alle {{modelCount}} laufen über ein Guthaben auf {{appName}}, du kannst also bei jedem Clip wechseln.",
    },
    klingVsSeedance: {
      q: "Kling vs Seedance: Was ist besser?",
      a: "Das sind zwei verschiedene Werkzeuge, also zählen die Fakten. {{kling}}: {{klingFacts}}. {{seedance}}: {{seedanceFacts}}. Entwirf mit dem günstigeren und rendere mit dem, dessen Steuerung deine Einstellung braucht.",
    },
    imageToVideo: {
      q: "Wie mache ich mit KI aus einem Bild ein Video?",
      a: "Häng das Bild in einem beliebigen Chat an und beschreib die Bewegung. Es wird zum Startframe. {{i2vCount}} von {{modelCount}} Modellen nehmen ein Bild an. Kann deins das nicht, wird die Anfrage abgelehnt, bevor etwas abgebucht wird. Bei Modellen, die es unterstützen, legst du mit einem zweiten Bild den Endframe fest.",
    },
    watermark: {
      q: "Gibt es einen KI-Videogenerator ohne Wasserzeichen?",
      a: "Ja. {{appName}} fügt kein Wasserzeichen, kein Logo und kein Overlay hinzu. Du lädst die Rohdatei herunter. Manche Labs betten von sich aus unsichtbare Marker ein: Google SynthID bei seinen Videomodellen.",
    },
    cost: {
      q: "Was kostet KI-Videogenerierung?",
      a: "Gerade {{cheapestClipPrice}} bis {{priciestClipPrice}} pro Chat-Clip, je nach Modell. Jedes Modell hat einen Satz pro Sekunde: was der Anbieter uns berechnet, plus unsere Marge. 1 Credit = {{creditValue}}. Fehlgeschlagene Jobs kosten nichts.",
    },
    free: {
      q: "Kann ich KI-Videos kostenlos erstellen?",
      a: "Neue Konten bekommen Gratis-Credits. Video gehört zum Teuersten, was du generieren kannst, deshalb reichen sie höchstens für ein paar Clips. Der günstigste Clip ist gerade {{cheapestClipName}} mit {{cheapestClipCredits}} Credits. Danach: ein Tarif, ab {{subPrice}} im Monat.",
    },
    length: {
      q: "Wie lang kann ein KI-Video sein?",
      a: "Bis zu {{longestSeconds}} Sekunden in einem Clip, mit {{longestName}}. Die meisten Modelle hören deutlich früher auf. {{chatLength}}",
    },
    uncensored: {
      q: "Gibt es einen unzensierten KI-Videogenerator?",
      a: "Ja. {{videoTiers}} {{wanSpecs}} Alle anderen Videomodelle laufen hinter den Filtern ihrer Anbieter.",
    },
    imageLink: "Unzensierter KI-Bildgenerator: Live-Modelle und Preise",
    abliteratedLink: "Abliterierte Modelle online: direkt im Browser testen",
    noSignUpLink: "Unzensierter KI-Chat ohne Anmeldung: Gast-Credits",
    apiLink: "Unzensierte KI-API: OpenAI- und Anthropic-kompatibel",
    faqLink: "Unzensierte KI: Fragen und klare Antworten",
    modelsLink: "Alle Modelle mit Daten und Preisen ansehen",
    pricingLink: "Tarife und Preise ansehen",
  },
  partners: {
    body: "Du machst Content über KI-Video? Das {{appName}}-Partnerprogramm zahlt dir einen wiederkehrenden Anteil an jeder Zahlung, die du vermittelst.",
    link: "Partner werden",
  },
  cta: {
    title: "Modell wählen. Szene drehen.",
    subtitle:
      "Volle Kontrolle im Videogenerator: Modell, Länge, Seitenverhältnis, Auflösung, Frames. Oder frag einfach in einem beliebigen Chat auf {{appName}}.",
    generate: "Video generieren",
    models: "Alle Modelle ansehen",
  },
};
