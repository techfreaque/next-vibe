import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "NanoGPT Alternativen: Pay-per-Use und unzensierte KI (2026)",
    description:
      "NanoGPT hat PRO gedeckelt, den Preis erhöht und Datenlecks bei Anbietern offengelegt. Vergleich: {{appName}}, OpenRouter, Venice, Featherless, Arli AI.",
    category: "Vergleich",
    imageAlt: "NanoGPT Alternativen für Pay-per-Use und unzensierte Modelle",
    keywords:
      "NanoGPT Alternativen, NanoGPT Alternative, nano-gpt Alternative, Seiten wie NanoGPT, NanoGPT vs OpenRouter, KI ohne Abo, KI nach Verbrauch, unzensierte KI API, abliterierte Modelle API, Featherless Alternative, NanoGPT PRO, NanoGPT alternatives, pay as you go AI, uncensored AI API, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Vergleich",
    readTime: "9 Min. Lesezeit",
    title: "NanoGPT-Alternativen für Pay-per-Use und unzensierte Modelle",
    subtitle:
      "{{count}} Alternativen und {{appName}}, verglichen anhand ihrer Preis-, Datenschutz- und Modellseiten, geprüft am {{date}}.",
  },
  intro: {
    lead: "NanoGPT kann eine Sache sehr gut: jedes Modell, Bezahlung nach Verbrauch, ab zehn Cent. 2026 hat es aber auch seinen PRO-Tarif gedeckelt, den Preis erhöht, einmal die Registrierung pausiert und offengelegt, dass Prompts bei mehreren vorgelagerten Anbietern offenlagen.",
    p2: "Offen gesagt: Wir kaufen bei NanoGPT ein. {{appName}} leitet heute {{nanoGptModels}} Modelle über NanoGPT, davon {{nanoGptUncensored}} unzensiert. Hier sind die Alternativen, geprüft am {{date}}, und wo NanoGPT weiter vorne liegt.",
  },
  subject: {
    title: "NanoGPT heute",
    intro: "Laut Preis-, AGB-, Datenschutz- und Blogseiten.",
    plans:
      "Preis: Bezahlung nach Verbrauch ab $0.10 in Krypto oder $1 per Karte. PRO: {{plans}}, mit 60 Mio. Input-Tokens pro Woche auf ausgewählten offenen Modellen und 100 Bildern pro Tag. Claude, GPT, Gemini und Grok gehen vom Guthaben ab.",
    filter:
      "Filter: ab 18, kein pauschales Verbot von Inhalten für Erwachsene. Die AGB verbieten sexuelle Inhalte mit Minderjährigen und Deepfakes echter Personen.",
    privacy:
      "Datenschutz: Verlauf standardmäßig im Browser, verschlüsselte Synchronisierung optional. NanoGPT protokolliert Prompts laut eigener Aussage im Normalbetrieb nicht, manche Routen erlauben aber Training.",
    extra:
      "Gebühren: die meisten Modelle zum Listenpreis. Wer einen Anbieter wählt, Private Mode nutzt oder einen eigenen Schlüssel einsetzt, zahlt rund 5 % mehr.",
  },
  why: {
    title: "Warum Nutzer sich umsehen",
    intro: "Vier Gründe, jeder aus einer öffentlichen Quelle.",
    exposure:
      "Datenlecks bei Anbietern. Im November 2026 legte NanoGPT offen, dass Prompts und Antworten bei mehreren vorgelagerten Anbietern wochen- bis monatelang offenlagen, und strich diese Routen.",
    caps: "Deckel. PRO ging im Februar 2026 von unbegrenztem Input auf 60 Mio. Input-Tokens pro Woche, dazu kommen Burst-Limits.",
    paused:
      "Registrierung pausiert. Im März 2026 wurden neue PRO-Anmeldungen wegen Missbrauch und Instabilität gestoppt.",
    reliability:
      "Zuverlässigkeit. Bewertungen klagen über fehlgeschlagene Tool-Aufrufe, die trotzdem Geld kosten.",
  },
  criteria: {
    title: "Was du vor dem Wechsel vergleichen solltest",
    intro: "Fünf Fragen entscheiden.",
    one: "Abrechnung: pro Token, pro Nachricht, Pauschaltarif, und die Mindestaufladung.",
    two: "Modelle: Wie viele unzensierte und abliterierte, und sind Claude, GPT und Gemini auch dabei?",
    three:
      "Datenschutz: Wer protokolliert Prompts, welche Routen erlauben Training, was bleibt auf deinem Gerät?",
    four: "API: OpenAI- oder Anthropic-Format, und welcher Tarif schaltet sie frei?",
    five: "Medien: Bilder, Video, Stimme und Musik mit demselben Guthaben.",
  },
  table: {
    title: "Alle im direkten Vergleich",
  },
  us: {
    title: "{{appName}}: jede Art von Modell, ein Guthaben",
    intro:
      "{{modelCount}} Chatmodelle in einem Chat. Die Filterstufe wählst du pro Nachricht.",
    models:
      "Im aktuellen Katalog stehen {{totalModels}} Modelle: {{modelCount}} für den Chat ({{uncensored}} unzensierte, {{mainstream}} Mainstream-Modelle und {{open}} offene) und {{mediaCount}} für Bilder, Videos, Musik, Sprachsynthese und Transkription. {{ownModel}} ist mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind. Das Ergebnis ist ein Modell mit politischen Gegenpositionen.",
    fit: "NanoGPT an Bord: {{nanoGptModels}} unserer Modelle laufen über NanoGPT, darunter {{nanoGptExamples}}. Dazu {{imageModels}} Bild-, {{videoModels}} Video- und {{musicModels}} Musikmodelle mit demselben Guthaben.",
    privacy:
      "Datenschutz: Inkognito-Chats bleiben im lokalen Speicher deines Browsers, kein Konto nötig.",
    price:
      "Preis: {{guestCredits}} Gratis-Credits im Monat ohne Konto, {{freeCredits}} mit Konto, {{maxCredits}} mit Newsletter. Abos: {{planList}}. Credit-Pakete stocken ein aktives Abo auf und verfallen nie.",
    api: "API: OpenAI- und Anthropic-kompatible Endpunkte. Jeder Kauf schaltet sie frei.",
    weak: "Wo wir schwächer sind: NanoGPT führt weit mehr Modelle und berechnet die meisten zum Listenpreis. Wir schlagen {{markup}} % auf, und vor dem Kauf von Credit-Paketen brauchst du ein Abo.",
    ownLink: "{{ownModel}} ansehen",
    directoryLink: "Alle abliterierten Modelle mit Kontext und Preis",
  },
  list: {
    title: "Die dokumentierten Alternativen im Einzelnen",
    intro:
      "Die Plattformen mit vollem Profil in unseren Vergleichsdaten, geprüft an ihren eigenen Seiten. Modell-Hoster mit Pauschaltarif und Gateways stehen in der Tabelle oben.",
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
    title: "Wann NanoGPT trotzdem die richtige Wahl ist",
    intro: "Manchmal ist das Original das bessere Angebot.",
    one: "Du willst die breiteste Modellliste zum Listenpreis und überhaupt kein Abo.",
    two: "Du zahlst kleine Beträge in Krypto, ab zehn Cent, oder willst API-Zahlungen ohne Konto.",
    three:
      "Du arbeitest fast nur mit offenen Modellen, und das PRO-Tokenkontingent reicht dir für den Monat.",
    versusLink: "{{appName}} vs. NanoGPT: der direkte Vergleich",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Was ist die beste Alternative zu NanoGPT?",
      a: "Für Entwickler mit Abrechnung pro Token: OpenRouter. Für Datenschutz und eine kreative App: Venice. Für offene und unzensierte Modelle zum Pauschalpreis: Featherless oder Arli AI. Für unzensierte, offene und Mainstream-Modelle plus Medien in einem Chat mit einem Guthaben: {{appName}}.",
    },
    free: {
      q: "Gibt es eine kostenlose Alternative zu NanoGPT?",
      a: "OpenRouter hat tägliche Limits für Gratismodelle. LM Studio und Ollama sind auf eigener Hardware kostenlos. {{appName}} gibt {{guestCredits}} Gratis-Credits im Monat ohne Konto und {{freeCredits}} mit Konto, {{maxCredits}} mit Newsletter.",
    },
    filter: {
      q: "Welche Alternativen haben unzensierte Modelle?",
      a: "Venice, uncensored.ai, Featherless, Arli AI, Infermatic und {{appName}} bieten alle unzensierte oder abliterierte Modelle. OpenRouter hat wenige. Auf {{appName}} werden sie nach einer einmaligen 18+-Bestätigung freigeschaltet.",
    },
    privacy: {
      q: "Welche Alternative ist für vertrauliche Prompts am sichersten?",
      a: "Ein lokaler Runner wie LM Studio oder Ollama hält Prompts auf deinem Rechner. Bei gehosteten Diensten prüfst du, welche vorgelagerten Anbieter sie nutzen und ob sie protokollieren. Jedes gehostete Modell sieht den Prompt, den es beantwortet.",
    },
    move: {
      q: "Kann ich wechseln, ohne meinen Code umzuschreiben?",
      a: "Größtenteils. NanoGPT, OpenRouter und {{appName}} sprechen das OpenAI-Format, du änderst also nur Basis-URL, Schlüssel und Modell-ID. {{appName}} spricht zusätzlich das Anthropic-Format.",
    },
  },
  cta: {
    title: "Jedes Modell. Ein Guthaben.",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat, kein Konto nötig. Inkognito starten und ein beliebiges Modell wählen.",
    start: "Inkognito-Chat starten",
    models: "Alle Modelle vergleichen",
  },
};
