import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Grok-Alternative für Videos im Vergleich | {{appName}}",
    description:
      "Grok Imagine gegen Wan 3.0, Seedance, Hailuo und Veo: Wer kann Start- und Endbild, Referenzen, lange Takes oder Videobearbeitung? Und: Ist Wan 3.0 unzensiert?",
    category: "Medien-Guide",
    imageAlt: "Grok Imagine neben den Alternativen, verglichen nach Kontrolle",
    keywords:
      "Grok Alternative für Videos, Grok Imagine Alternative, Grok Video Alternative, Wan 3.0 unzensiert, Wan 3.0 uncensored, KI-Video Start- und Endbild, KI-Video Referenzbild, Seedance vs Grok, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Medien-Guide",
    readTime: "9 Min. Lesezeit",
    title:
      "Grok-Alternativen für Videos: welches Modell welche Kontrolle bietet",
    subtitle:
      "Was Grok Imagine bei xAI kann, was es hier kann, und {{count}} Alternativen, sortiert nach der Kontrolle, die du wirklich brauchst.",
  },
  intro: {
    lead: "Wer eine Grok-Alternative für Videos sucht, vermisst meist genau eine Funktion: das Schlussbild festlegen, einen längeren Take, eine Referenz, die ein Gesicht hält, oder einen vorhandenen Clip bearbeiten. Einiges davon kann Grok Imagine über die eigene API von xAI. Dieser Guide zeigt, welche anderen Videomodelle das können und welche davon heute auf {{appName}} laufen.",
    p2: "Zuerst: was Grok Imagine laut xAI-Doku bietet. Dann eine Live-Tabelle mit {{grokName}} und {{count}} Alternativen aus unserer Registry, die Kontrollen einzeln verglichen, eine Beispieleingabe und eine klare Antwort auf die meistgesuchte Frage: Ist Wan 3.0 unzensiert?",
  },
  grok: {
    title: "Was Grok Imagine bei xAI kann",
    intro:
      "Aus der API-Doku von xAI. Nicht alles davon läuft bei jedem Anbieter.",
    modes:
      "Text zu Video, Bild zu Video (das Bild wird zum Startbild) und Referenz zu Video: bis zu 14 Referenzbilder bei grok-imagine-video-1.5, bis zu 7 beim klassischen Modell.",
    frames:
      "Bei den 1.5-Modellen: ein Schlussbild, Start- plus Schlussbild und bis zu 4 Keyframes an festen Zeitpunkten. Das klassische Modell lehnt Schlussbilder und Keyframes ab.",
    reference:
      "Referenz-Audio: bis zu 3 vorgegebene Stimmen. Eigenes Audio nur für ausgewählte Partner.",
    edit: "Bearbeiten und Verlängern laufen über das klassische grok-imagine-video. Bearbeitet werden Clips bis 8,7 Sekunden, zurück kommen höchstens 720p. Verlängerungen hängen 2 bis 10 Sekunden an.",
    specs:
      "Clips von 1 bis 15 Sekunden, 480p bis 1080p, 9 Seitenverhältnisse, standardmäßig mit Tonspur. Kein Kamera- oder Bewegungsparameter: Die Bewegung kommt aus dem Prompt.",
    hereFirstOnly:
      "Auf {{appName}} läuft {{grokName}} über eine Route, die nur ein Startbild annimmt, bis {{grokMax}} Sekunden. Schlussbilder, Keyframes, Referenzen aus mehreren Bildern, Bearbeiten und Verlängern sind Funktionen der xAI-API, die wir für Grok nicht durchreichen. Die Alternativen unten decken Start- und Endbild, lange Takes und Bearbeitung mit demselben Guthaben ab.",
    hereBookends:
      "Auf {{appName}} nimmt {{grokName}} ein Start- und ein Schlussbild an, bis {{grokMax}} Sekunden. Keyframes, Referenzen aus mehreren Bildern, Bearbeiten und Verlängern sind Funktionen der xAI-API, die wir für Grok nicht durchreichen.",
  },
  table: {
    title: "Grok Imagine und {{count}} Alternativen auf einen Blick",
    intro:
      "Live aus unserer Video-Registry. Ein Klick auf den Namen öffnet die Modellseite.",
    colModel: "Modell",
    colFirst: "Startbild",
    colLast: "Schlussbild",
    colFootage: "Bearbeitet Videos",
    colAudio: "Eigener Ton",
    colMax: "Längster Clip",
    colPrice: "Ein Clip",
    yes: "Ja",
    no: "Nein",
    seconds: "{{seconds}} s",
    clip: "{{price}} ({{seconds}} s)",
    footnote:
      "Die Spalten zu Bildern, Videos und Ton zeigen, was unsere Routen heute durchreichen, nicht jede Funktion eines Labors. Ein Clip ist die Standardlänge einer Anfrage, inklusive unseres Aufschlags. Längster Clip ist das Maximum pro Anfrage.",
  },
  controls: {
    title: "Nach der Kontrolle wählen, die du brauchst",
    intro: "Sechs Funktionen, die bei Grok fehlen. Wer welche hat.",
    bookendsTitle: "Start- und Endbild",
    bookends:
      "Hier nehmen {{bookendNames}} ein Start- und ein Schlussbild an. Du legst fest, wo die Einstellung beginnt und endet, das Modell füllt die Bewegung dazwischen. Grok Imagine 1.5 kann das über die xAI-API, nicht über unsere Route.",
    longTitle: "Lange Takes am Stück",
    long: "Der längste Einzelclip hier: {{longestName}}, bis {{longestSeconds}} Sekunden. Modelle für lange Takes in dieser Liste: {{longNames}}. Grok Imagine endet bei 15 Sekunden.",
    referenceTitle: "Referenzen für Gesichter, Stil und Stimme",
    reference:
      "Was die Labore dokumentieren: Grok Imagine 1.5 nimmt bis zu 14 Referenzbilder. Alibaba nennt für Wan 3.0 mehrere Referenzbilder, -videos und -audios. Die H3-API von MiniMax nimmt bis zu 9 Referenzbilder, 3 Referenzvideos und 3 Audioclips, aber nicht zusammen mit Bild zu Video. ByteDance gibt an, dass Seedance 2.0 Bilder, Audio und Video als Referenz nutzt.",
    referenceHere:
      "Hier nimmt der Videogenerator Referenzdateien an: ein Bild, einen Clip oder Audio. Auf Routen über OpenRouter reichen wir sie als Referenz durch, was das Modell daraus macht, entscheidet das Modell. Eine Übersicht pro Modell führen wir noch nicht, also erst mit einem kurzen, günstigen Clip testen. Setzt du zusätzlich Start- oder Schlussbild, haben die Bilder Vorrang und der Job läuft als Bild zu Video.",
    motionTitle: "Kamera und Bewegung",
    motion:
      "Keine der gelesenen APIs hat einen Parameter für Kamerafahrten. Die Bewegung kommt aus dem Prompt: Bewegung, Tempo und Richtung benennen. ByteDance gibt an, dass Seedance 2.0 Kamerabewegung aus einem Referenzvideo übernehmen kann.",
    editTitle: "Einen vorhandenen Clip ändern",
    edit: "{{editNames}} nehmen vorhandenes Material als Eingabe. Damit änderst du einen Clip, statt einen neuen zu erzeugen.",
    audioTitle: "Ton im selben Durchgang",
    audio:
      "{{audioNames}} können Ton gleich mit dem Video liefern. Grok Imagine hängt bei xAI standardmäßig eine Tonspur an.",
  },
  example: {
    title: "Beispiel: eine Einstellung mit Start- und Endbild",
    intro: "Ein Job, bei dem beide Bilder feststehen, als Eingabe formuliert.",
    filename: "start-und-endbild.txt",
    prompt:
      "Startbild: Foto eines leeren Hafens im Morgengrauen (dein Upload)\nSchlussbild: derselbe Hafen mit einem roten Fischerboot am Steg (dein Upload)\nPrompt: Langsame Fahrt nach vorn vom Ende des Stegs. Ein rotes Fischerboot kommt von links und legt an. Möwen, leichter Wind, ruhiges Wasser. Keine Menschen im Bild.\nLänge: 8 Sekunden. Seitenverhältnis: 16:9.",
    step1:
      "Videogenerator öffnen und ein Modell mit Ja in beiden Bildspalten wählen.",
    step2: "Beide Fotos als Start- und Schlussbild hochladen, Prompt einfügen.",
    step3:
      "Mit der kürzesten Länge auf dem günstigsten passenden Modell entwerfen, dann die beste Fassung rendern.",
    illustrative:
      "Das ist eine von uns geschriebene Beispieleingabe. Einen erzeugten Clip zeigen wir nicht: Ergebnisse hängen von Modell und Durchlauf ab.",
  },
  wan: {
    title: "Ist Wan 3.0 unzensiert?",
    intro: "Nein. Drei Fakten erklären, warum.",
    weights:
      "Wan 3.0 gibt es nur per API. Alibaba bietet es in Model Studio als wan3.0-video und wan3.0-video-prime an: 2 bis 30 Sekunden, bis 1080p, mit Ton.",
    open: "Wan-3.0-Gewichte zum Herunterladen gibt es nicht. Alibabas Wan-Video-GitHub hat am {{date}} kein Wan-3.0-Repository. Das neueste offene Wan-Generierungsmodell dort ist Wan 2.2 unter Apache 2.0.",
    here: "Wan 3.0 läuft hier über eine gehostete Route, bis {{wanMax}} Sekunden, mit Start- und Schlussbild und Ton. Wie jedes Videomodell hier steht es hinter der Moderation seines Anbieters.",
    callout:
      "Unzensiert heißt auf {{appName}}: Chat- und Bildmodelle. Video läuft auf Mainstream-Modellen mit den Filtern ihrer Anbieter, Wan 3.0 eingeschlossen. Ohne die Moderation eines Hosts laufen nur offene Gewichte auf eigener Hardware.",
  },
  limits: {
    title: "Die Grenzen, offen gesagt",
    intro: "Gut zu wissen, bevor du Credits ausgibst.",
    filters:
      "Jedes Videomodell hier stammt von einem Mainstream-Labor und läuft hinter der Moderation seines Anbieters. Explizite sexuelle Inhalte, echte Personen des öffentlichen Lebens, Minderjährige und Gewaltdarstellungen können vorher abgelehnt werden. Ein fehlgeschlagener Job kostet nichts.",
    reference:
      "Referenzdateien müssen für den Anbieter erreichbar sein. Ein Link auf eine Webseite oder einen gesperrten Host schlägt fehl.",
    time: "Ein Clip dauert etwa eine bis mehrere Minuten.",
    changes:
      "Video-APIs ändern sich schnell. Die Laborfunktionen oben wurden am {{date}} geprüft. Lies die Doku des Labors, bevor du darauf baust.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Was ist die beste Grok-Alternative für Videos?",
      a: "Die mit der Kontrolle, die dir fehlt. Start- und Endbild: {{bookendNames}}. Lange Takes: {{longestName}}, bis {{longestSeconds}} Sekunden. Vorhandene Clips bearbeiten: {{editNames}}. Alle laufen mit einem Guthaben auf {{appName}}.",
    },
    bookends: {
      q: "Gibt es eine Grok-Imagine-Alternative mit Start- und Schlussbild?",
      a: "Ja. Hier nehmen {{bookendNames}} beides an. Grok Imagine 1.5 kann es über die eigene API von xAI.",
    },
    here: {
      q: "Kann ich Grok Imagine für Videos auf {{appName}} nutzen?",
      a: "Ja. {{grokName}} läuft hier, bis {{grokMax}} Sekunden, mit einem Bild als Startbild. Keyframes, Referenzen aus mehreren Bildern, Bearbeiten und Verlängern sind xAI-Funktionen, die wir für Grok nicht durchreichen.",
    },
    wan: {
      q: "Ist Wan 3.0 unzensiert?",
      a: "Nein. Wan 3.0 ist ein gehostetes API-Modell von Alibaba ohne öffentliche Gewichte. Jeder Anbieter betreibt es hinter Moderation, wir auch. Unzensiert heißt auf {{appName}}: Chat- und Bildmodelle.",
    },
    local: {
      q: "Kann ich Wan 3.0 lokal laufen lassen?",
      a: "Stand {{date}} nicht: Alibabas Wan-Video-GitHub enthält keine Wan-3.0-Gewichte. Das neueste offene Wan-Generierungsmodell dort ist Wan 2.2 unter Apache 2.0.",
    },
    reference: {
      q: "Welches Videomodell nimmt ein Referenzvideo an?",
      a: "Bei den Labor-APIs: Wan 3.0 und MiniMax H3 nehmen Referenzvideos an, und laut ByteDance übernimmt Seedance 2.0 daraus die Kamerabewegung. Hier gehen Referenzclips auf OpenRouter-Routen durch. Teste mit einem kurzen Clip, eine Übersicht pro Modell führen wir noch nicht.",
    },
    compareLink: "Alle KI-Videogeneratoren hier im Vergleich",
    grokChatLink: "Grok-Alternativen für den Chat",
    imageLink: "Unzensierter KI-Bildgenerator: Modelle und Preise live",
  },
  sources: {
    title: "Quellen",
    intro:
      "Externe Fakten auf dieser Seite, geprüft am {{date}}. Bildunterstützung, Cliplängen und Preise stammen aus unserer Video-Registry.",
    xaiGeneration:
      "xAI-Doku, Videogenerierung: Modelle, 1 bis 15 Sekunden, Auflösungen, Seitenverhältnisse, Schlussbild und Keyframes bei 1.5, Ton standardmäßig, Bearbeiten und Verlängern.",
    xaiReference:
      "xAI-Doku, Referenz zu Video: bis zu 14 Referenzbilder bei 1.5, 7 beim klassischen Modell, vorgegebene Referenzstimmen.",
    wanDocs:
      "Alibaba Cloud Model Studio, Videogenerierung: wan3.0-video und wan3.0-video-prime, Start- und Schlussbild, Referenzen, 2 bis 30 Sekunden, Ton.",
    wanGithub:
      "Wan-Video auf GitHub: offene Repositories bis Wan 2.2 (Apache 2.0), kein Wan 3.0.",
    minimax:
      "MiniMax-API-Doku, Videogenerierung V2: Start- und Schlussbild, bis zu 9 Referenzbilder, 3 Referenzvideos, 3 Audioclips.",
    seedance:
      "ByteDance Seed, Seedance 2.0: Bild-, Audio- und Videoreferenzen für Darstellung, Licht, Schatten und Kamerabewegung.",
    openrouter:
      "OpenRouter-Doku, Videogenerierung: Frame-Bilder und Referenzeingaben, Frames haben Vorrang.",
    own: "Unsere Seite: Video-Registry sowie Routen- und Abrechnungslogik des Generators, live gelesen, wenn diese Seite rendert.",
  },
  cta: {
    title: "Kontrolle wählen. Einstellung drehen.",
    subtitle:
      "Jedes Modell der Tabelle läuft im Videogenerator mit einem Guthaben. Günstig entwerfen, die beste Fassung rendern.",
    create: "Videogenerator öffnen",
    models: "Alle Modelle vergleichen",
  },
};
