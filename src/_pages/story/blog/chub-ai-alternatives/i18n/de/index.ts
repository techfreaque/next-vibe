import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chub-AI-Alternativen für Rollenspiel und Figurenkarten",
    description:
      "Vergleiche Alternativen zu Chub AI: Rollenspiel direkt im Browser, Import eigener Figurenkarten, kostenlose Einstiege und Programme für lokale Modelle.",
    category: "Vergleich",
    imageAlt: "Chub-AI-Alternativen für Figurenrollenspiel im Vergleich",
    keywords:
      "Chub AI Alternativen, Chub AI Alternative, Seiten wie Chub AI, chub.ai Alternative, Chub Venus Alternative, Character Cards Chat, unzensierte Character AI, Lorebook Rollenspiel, KI Rollenspiel ohne Filter, Chub AI App Alternative, Janitor AI vs Chub, Chub AI alternatives, sites like Chub AI, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Vergleich",
    readTime: "9 Min. Lesezeit",
    title: "Chub-AI-Alternativen für Figurenrollenspiele",
    subtitle:
      "{{count}} Alternativen und {{appName}}, geprüft an ihren eigenen Preis-, Filter- und Hilfeseiten am {{date}}.",
  },
  intro: {
    lead: "Bei Janitor AI und Character Tavern kannst du nach Figuren stöbern und gleich loschatten. Hast du schon Chub-Karten als PNG- oder JSON-Dateien, kannst du sie in SillyTavern oder RisuAI importieren und das Modell selbst wählen.",
    p2: "Also: Wohin mit deinen Figuren? Jede Option unten haben wir am {{date}} an ihren eigenen Seiten geprüft. Wir sind eine davon und sagen auch, wo Chub weiter vorne liegt.",
  },
  subject: {
    title: "Chub AI heute",
    intro:
      "Was Chubs eigene Dokumentation sagt, plus was unabhängige Tests über die Bezahlschranke berichten.",
    plans:
      "Preis: {{plans}} für die eigenen Modelle mit unbegrenzten Nachrichten, laut Chubs Dokumentation. Tester berichten, dass Kartenzahlung 2026 gestrichen wurde und der Tarif in Krypto bezahlt wird.",
    filter:
      "Filter: Chub nennt sich unzensiert und schränkt Figuren nicht ein. Karten sind als SFW oder NSFW markiert, die NSFW-Suche ist in manchen Regionen gesperrt.",
    privacy:
      "Datenschutz: Laut Chub wurden die Mars-Modelle nicht mit Chub-Chats trainiert. Mit eigenem Backend gilt für alles, was du schickst, die Richtlinie dieses Anbieters.",
    extra:
      "Gratisweg: ein paar Testnachrichten und ein kleines Tageskontingent auf einem Basismodell, oder du bindest einen eigenen API-Schlüssel oder ein lokales Modell an.",
  },
  why: {
    title: "Warum Nutzer sich umsehen",
    intro: "Drei Gründe tauchen immer wieder auf.",
    paywall:
      "Die Bezahlschranke hat sich verschoben. Die günstigere Mercury-Stufe ist weg, der Gratis-Chat ist pro Tag gedeckelt, Swipes zählen mit, und bezahlt wird nur noch in Krypto.",
    mobile:
      "Keine offizielle App. Chubs iOS-Eintrag ist verschwunden, Nachahmer-Apps nutzen jetzt seinen Namen.",
    setup:
      "Hürden beim Einrichten. Eine gute Sitzung setzt immer noch voraus, dass du dich mit Presets, Modellen und Kontexteinstellungen auskennst.",
  },
  criteria: {
    title: "Was du vor dem Umzug prüfen solltest",
    intro: "Fünf Fragen entscheiden, wo deine Figuren landen.",
    one: "Karten: Lassen sich Chubs PNG- oder JSON-Karten importieren, oder baust du alles neu?",
    two: "Gedächtnis: Lorebooks, angeheftete Fakten oder Zusammenfassungen, die eine lange Geschichte zusammenhalten.",
    three:
      "Filter: Welche Inhalte für Erwachsene jede Stufe erlaubt, und ob es eine Altersprüfung gibt.",
    four: "Preis: Gratiskontingent, Pauschaltarif oder Bezahlung pro Nachricht, und wie du bezahlen kannst.",
    five: "Geräte: Browser, Handy-App oder eine lokale Installation, die du selbst pflegst.",
  },
  table: {
    title: "Alle im direkten Vergleich",
  },
  us: {
    title: "{{appName}}: Figuren auf jedem Modell",
    intro:
      "{{modelCount}} Chatmodelle in einem Chat. Deine Figur bleibt, das Modell dahinter kann pro Nachricht wechseln.",
    models:
      "Im aktuellen Katalog stehen {{totalModels}} Modelle: {{modelCount}} für den Chat ({{uncensored}} unzensierte, {{mainstream}} Mainstream-Modelle und {{open}} offene) und {{mediaCount}} für Bilder, Videos, Musik, Sprachsynthese und Transkription. {{ownModel}} ist mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind. Das Ergebnis ist ein Modell mit politischen Gegenpositionen.",
    fit: "Figuren: Starte den Rollenspiel-Skill oder bau deine eigene Figur als Skill, dann teil sie oder behalte sie für dich. Das Gedächtnis trägt Fakten über Chats hinweg.",
    privacy:
      "Datenschutz: Inkognito-Chats bleiben im lokalen Speicher deines Browsers, kein Konto nötig.",
    price:
      "Preis: {{guestCredits}} Gratis-Credits im Monat ohne Konto, {{freeCredits}} mit Konto, {{maxCredits}} mit Newsletter. Abos: {{planList}}, bezahlt per Karte oder Krypto. Credit-Pakete stocken ein aktives Abo auf.",
    api: "API: dieselben Modelle über OpenAI- und Anthropic-kompatible Endpunkte. Jeder Kauf schaltet sie frei.",
    weak: "Wo Chub gewinnt: Die Kartenbibliothek ist weit größer, und es gibt Lorebooks mit Stichwort-Triggern. Unser Kartenimport übernimmt die Figur, aber nicht ihr Lorebook. Wichtiges Hintergrundwissen trägst du selbst in die Beschreibung ein.",
    ownLink: "{{ownModel}} ansehen",
    skillLink: "Rollenspiel-Skill starten",
  },
  list: {
    title: "Die dokumentierten Alternativen im Einzelnen",
    intro:
      "Die Plattformen mit vollem Profil in unseren Vergleichsdaten, geprüft an ihren eigenen Seiten. Die übrigen stehen in der Tabelle oben.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modelle:",
    filter: "Filter:",
    price: "Preis:",
    priceValue: "Gratis-Stufe: {{free}}. Bezahlt: {{plans}}.",
    pro: "Stärke:",
    con: "Haken:",
    forWho: "Passt, wenn:",
    versusLink: "{{appName}} vs. {{name}}: der ganze Vergleich",
    visit: "{{name}} besuchen",
  },
  stay: {
    title: "Wann Chub trotzdem die richtige Wahl ist",
    intro: "Manchmal ist das Original das bessere Angebot.",
    one: "Du willst die größte öffentliche Bibliothek an Community-Karten und Lorebooks an einem Ort.",
    two: "Du betreibst schon ein eigenes Backend. Dafür taugt Chub als kostenloses Frontend.",
    three:
      "Du zahlst ohnehin in Krypto und willst unbegrenzte Nachrichten in einem Pauschaltarif.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Was ist die beste Alternative zu Chub AI?",
      a: "Kommt darauf an, was dir fehlt. Eine große Figurenbibliothek im Browser: Janitor AI oder Character Tavern. Volle Kontrolle mit eigenen Karten und Lorebooks: SillyTavern oder RisuAI. Ein Begleiter, der sich an dich erinnert: Kindroid oder Nomi. Figuren auf unzensierten, offenen und Mainstream-Modellen mit einem Guthaben: {{appName}}.",
    },
    free: {
      q: "Gibt es eine kostenlose Alternative zu Chub AI?",
      a: "Ja. Perchance und Character Tavern sind im Browser gratis. SillyTavern, RisuAI und KoboldCpp sind freie Software: Du zahlst nur das Modell oder betreibst es lokal. {{appName}} gibt {{guestCredits}} Gratis-Credits im Monat ohne Konto und {{freeCredits}} mit Konto, {{maxCredits}} mit Newsletter.",
    },
    filter: {
      q: "Welche Chub-Alternativen erlauben NSFW-Rollenspiel?",
      a: "Janitor AI, CrushOn, SpicyChat und Venice erlauben Text für Erwachsene nach ihren eigenen Regeln, meist nach einer Altersprüfung. Character.AI nicht. Auf {{appName}} werden unzensierte Modelle nach einer einmaligen 18+-Bestätigung freigeschaltet. Inhalte mit Minderjährigen verbietet jeder Dienst.",
    },
    privacy: {
      q: "Welche Alternative hält mein Rollenspiel privat?",
      a: "Ein lokales Setup: SillyTavern oder KoboldCpp mit einem Modell auf dem eigenen PC schickt kein Wort nach außen. Gehostet bleiben Inkognito-Chats auf {{appName}} im lokalen Speicher deines Browsers. Jedes gehostete Modell sieht trotzdem die Nachrichten, die es beantwortet.",
    },
    move: {
      q: "Kann ich meine Chub-Figuren mitnehmen?",
      a: "Ja, sobald du die Kartendatei hast (.png oder .json). Einen Karten-Download beschreibt Chub in seiner Doku nicht, schau also auf der Seite der Figur nach. SillyTavern, RisuAI und Agnaistic importieren die Karte unverändert. Auf {{appName}} meldest du dich an, legst einen Skill an und wählst „Karte importieren“. Karten im Format V1, V2 und V3 bringen Name, Beschreibung, Persönlichkeit, Szenario, erste Nachricht, Beispieldialoge und Tags mit, bei PNG-Karten wird das Bild zum Avatar. Lorebooks, alternative Begrüßungen und Skripte bleiben draußen. Jede Figur lässt sich als V2-Karte wieder exportieren.",
    },
  },
  cta: {
    title: "Deine Figuren. Jedes Modell.",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat, kein Konto nötig. Rollenspiel starten und das Modell wechseln, wenn die Geschichte es verlangt.",
    start: "Rollenspiel starten",
    chat: "Inkognito-Chat öffnen",
  },
};
