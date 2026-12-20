import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Claude-Alternativen (2026): Unzensierte KI ohne Limits",
    description:
      "Claude-5-Stunden-Limit oder Ablehnungen bei Fiktion? Vergleiche {{appName}}, DeepSeek, Kimi, GLM, Venice und GPT bei unzensiertem Chat, Kontext & Credits.",
    category: "Vergleich",
    imageAlt: "Claude-Alternativen, Mainstream und unzensiert, im Vergleich",
    keywords:
      "Claude Alternativen, Claude Alternative, Claude AI Alternative, Seiten wie Claude, Claude Alternative ohne Limit, Claude Alternative ohne Filter, unzensierte Claude Alternative, Claude vs ChatGPT, Claude vs Gemini, Claude Pro Alternative, Claude alternatives, Claude alternative no filter, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Vergleich",
    readTime: "10 Min. Lesezeit",
    title: "Unzensierte Claude-Alternativen ohne Nutzungslimits",
    subtitle:
      "{{count}} Alternativen und {{appName}}, von Mainstream-Assistenten bis zu unzensierten Modellen. Geprüft an ihren eigenen Seiten am {{date}}.",
  },
  intro: {
    lead: "Claude gehört zu den besten Schreibern und Programmierern überhaupt. Es gehen ihm aber auch im ungünstigsten Moment die Nachrichten aus, und seine Nutzungsrichtlinie verbietet erotischen Chat in jedem Tarif.",
    p2: "Es gibt also zwei Arten von Alternativen: andere Mainstream-Assistenten für den Moment, in dem du ans Limit stößt, und unzensierte Modelle für das, was Claude ablehnt. Hier sind beide, geprüft am {{date}}. Wir bieten Claude ebenfalls an und sagen deshalb, wo es weiter vorne liegt.",
  },
  subject: {
    title: "Claude heute",
    intro:
      "Laut Anthropics Preis-, Nutzungsrichtlinien- und Datenschutzseiten.",
    plans:
      "Preis: gratis mit Limits, die alle 5 Stunden und jede Woche zurückgesetzt werden. Bezahlt: {{plans}}. Anthropic nennt keine genauen Nachrichtenzahlen und hat bestätigt, dass es die Limits zu Stoßzeiten an Werktagen verschärft.",
    filter:
      "Filter: Die Nutzungsrichtlinie verbietet sexuell explizite Inhalte und erotischen Chat sowie Inhalte, die drastische Gewalt verherrlichen. Eine Stufe für Erwachsene gibt es nicht.",
    privacy:
      "Datenschutz: Du entscheidest, ob deine Chats das Modell trainieren. Mit Training werden anonymisierte Chats bis zu fünf Jahre gespeichert, ohne 30 Tage.",
    extra:
      "Medien: keine Bild- oder Videoerzeugung. Claude zeichnet Diagramme und Schaubilder per Code und hat einen Sprachmodus.",
  },
  why: {
    title: "Warum Nutzer sich umsehen",
    intro: "Vier Gründe, jeder aus einer öffentlichen Quelle.",
    limits:
      "Nutzungslimits. Anthropic bestätigte im März 2026, dass es die 5-Stunden-Limits zu Stoßzeiten verkürzt.",
    refusals:
      "Ablehnungen. Neuere Claude-Modelle sperren sich gegen fiktive Prämissen und deuten die Absicht falsch.",
    adult:
      "Keine Stufe für Erwachsene. Erotischer Chat ist in jedem Tarif und über jede App verboten.",
    price:
      "Preis. Mehr Nutzung heißt Max für $100 oder Ultra für $200 im Monat.",
  },
  criteria: {
    title: "Was du vor dem Wechsel vergleichen solltest",
    intro: "Fünf Fragen entscheiden.",
    one: "Qualität: Schreiben, Programmieren und logisches Denken an deinen eigenen Aufgaben, nicht an Benchmarks.",
    two: "Limits: Nachrichtendeckel, Rücksetzfenster oder Bezahlung nach Verbrauch ohne Deckel.",
    three:
      "Filter: Was das Modell ablehnt, und ob du ein anderes wählen kannst.",
    four: "Datenschutz: Trainingseinstellungen, Speicherdauer und was auf deinem Gerät bleibt.",
    five: "Extras: Bilder, Video, Websuche, eine API und was jedes davon kostet.",
  },
  table: {
    title: "Alle im direkten Vergleich",
  },
  us: {
    title: "{{appName}}: Claude plus Modelle ohne seine Regeln",
    intro:
      "{{modelCount}} Chatmodelle in einem Chat, Claude inklusive. Du wechselst das Modell pro Nachricht und behältst den Thread.",
    models:
      "Im aktuellen Katalog stehen {{totalModels}} Modelle: {{modelCount}} für den Chat ({{uncensored}} unzensierte, {{mainstream}} Mainstream-Modelle und {{open}} offene) und {{mediaCount}} für Bilder, Videos, Musik, Sprachsynthese und Transkription. {{ownModel}} ist mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind. Das Ergebnis ist ein Modell mit politischen Gegenpositionen.",
    fit: "Kein 5-Stunden-Fenster: Du zahlst pro Nachricht aus einem Guthaben und machst weiter, solange Credits da sind. Bilder, Video und Musik laufen über dasselbe Guthaben.",
    privacy:
      "Datenschutz: Inkognito-Chats bleiben im lokalen Speicher deines Browsers, kein Konto nötig.",
    price:
      "Preis: {{guestCredits}} Gratis-Credits im Monat ohne Konto, {{freeCredits}} mit Konto, {{maxCredits}} mit Newsletter. Abos: {{planList}}.",
    api: "API: OpenAI- und Anthropic-kompatible Endpunkte, Claude inklusive. Jeder Kauf schaltet sie frei.",
    weak: "Wo Claude gewinnt: Claude Code, Projects und Cowork sind Anthropics eigene Apps, und wer Claude selbst täglich intensiv nutzt, fährt mit einem Claude-Tarif günstiger als pro Nachricht mit unserem Aufschlag von {{markup}} %. Auch auf {{appName}} folgt Claude Anthropics Richtlinie.",
    ownLink: "{{ownModel}} ansehen",
    directoryLink: "Alle abliterierten Modelle mit Kontext und Preis",
  },
  list: {
    title: "Die dokumentierten Alternativen im Einzelnen",
    intro:
      "Die Plattformen mit vollem Profil in unseren Vergleichsdaten, geprüft an ihren eigenen Seiten. ChatGPT, Gemini, Grok und die anderen Assistenten stehen in der Tabelle oben.",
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
    title: "Wann Claude trotzdem die richtige Wahl ist",
    intro: "Für viel Arbeit ist es das.",
    one: "Du programmierst den ganzen Tag in Claude Code, und der Tarif deckt das ab.",
    two: "Du arbeitest in Projects und willst Anthropics eigene Apps auf jedem Gerät.",
    three: "Deine Texte berühren nie Inhalte, die die Richtlinie verbietet.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Was ist die beste Alternative zu Claude?",
      a: "Als allgemeiner Assistent: ChatGPT oder Gemini. Für Recherche mit Quellen: Perplexity. Für offene Modelle mit weniger Ablehnungen: Kimi, GLM oder DeepSeek. Für unzensierte Modelle neben Claude in einem Thread: {{appName}}.",
    },
    free: {
      q: "Gibt es eine kostenlose Alternative zu Claude?",
      a: "ChatGPT, Gemini, Grok, DeepSeek und Mistral haben alle Gratis-Stufen mit Limits. LM Studio und Ollama sind auf eigener Hardware kostenlos. {{appName}} gibt {{guestCredits}} Gratis-Credits im Monat ohne Konto und {{freeCredits}} mit Konto, {{maxCredits}} mit Newsletter, Claude inklusive.",
    },
    filter: {
      q: "Gibt es ein unzensiertes Claude?",
      a: "Nein. Claudes Gewichte sind geschlossen, und seine Richtlinie gilt überall. Was funktioniert: ein anderes Modell für die Szenen, die Claude ablehnt. Auf {{appName}} werden {{uncensored}} unzensierte Modelle nach einer einmaligen 18+-Bestätigung freigeschaltet, im selben Thread wie Claude.",
    },
    privacy: {
      q: "Welche Claude-Alternative ist am privatesten?",
      a: "Ein lokales Modell in LM Studio oder Ollama schickt deinen Prompt nirgendwohin. Bei gehosteten Diensten achte auf ein Training-Opt-out und kurze Speicherdauer. Inkognito auf {{appName}} hält den Chatverlauf in deinem Browser.",
    },
    move: {
      q: "Kann ich Claude nach dem Wechsel weiter nutzen?",
      a: "Ja. {{appName}}, OpenRouter, NanoGPT und Poe bieten alle Claude-Modelle an. Nutz Claude für das, was es am besten kann, und wechsle für den Rest das Modell.",
    },
  },
  cta: {
    title: "Claude behalten. Mauern loswerden.",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat, kein Konto nötig. Claude und unzensierte Modelle in einem Chat.",
    start: "Inkognito-Chat starten",
    models: "Alle Modelle vergleichen",
  },
};
