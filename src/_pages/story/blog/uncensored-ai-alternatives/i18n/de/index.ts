import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "uncensored.ai-Alternativen (2026): Chat, Modelle & API",
    description:
      "Vergleiche uncensored.ai-Alternativen: {{appName}} mit UncensoredLM, abliterierten Modellen, Bildstudio & Gratis-Credits, Venice, NanoGPT, FreedomGPT & lokal.",
    category: "Vergleich",
    imageAlt: "uncensored.ai Alternativen im direkten Vergleich",
    keywords:
      "uncensored.ai Alternativen, uncensored.ai Alternative, UncensoredLM Alternative, unzensierter KI Chat, unzensierte KI API, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Vergleich",
    readTime: "8 Min. Lesezeit",
    title: "uncensored.ai Alternativen mit mehr Modellen und Medien",
    subtitle:
      "{{count}} Alternativen und {{appName}} im Vergleich, geprüft anhand der eigenen Preis-, API- und Datenschutzseiten.",
  },
  intro: {
    lead: "uncensored.ai bietet genau ein Modell ohne Weichspüler (UncensoredLM) mit 32K Kontext und einem festen Pro-Tarif. Wer zusätzlich abliterierte Reasoning-Modelle, Bild- und Videogenerierung oder eine Multi-Modell-API braucht, stößt schnell an Grenzen.",
    p2: "Hier sind die echten Alternativen, direkt anhand ihrer eigenen Seiten geprüft. Wettbewerberdaten Stand {{date}}, uncensored.ai erneut geprüft am {{uaiDate}}. Transparenzhinweis: Wir binden UncensoredLM über die API von uncensored.ai direkt in {{appName}} ein, neben {{veniceModels}} Venice-Modellen und Mainstream-Spitzenmodellen, und benennen ehrlich auch die Stärken von uncensored.ai.",
  },
  uai: {
    title: "Was uncensored.ai bietet",
    intro:
      "Aus den eigenen Seiten und App-Bundles von uncensored.ai, geprüft am {{uaiDate}}.",
    model:
      "Modell: ein einziges Modell (uncensored-lm) mit 32.768 Token Kontextfenster. Keine Modellauswahl für abliterierte oder Mainstream-Modelle.",
    price:
      "Preis: Gratis-Tarif mit täglichem Antwortlimit (Standard: 3 Antworten pro Tag). Pro kostet {{proPrice}} pro Monat oder {{annualPrice}} pro Jahr, beworben mit lebenslang festem Preis.",
    api: "API: OpenAI-ähnliches Request-Format auf einem Supabase-Endpunkt für {{apiPrice}} pro Anfrage (1 $ = 20 Credits, mindestens 5 $ Aufladung), getrennt vom Pro-Abo.",
    media:
      "Medien: Sprachmodus sowie Bild- und Dokumentanalyse in der App. Keine Bild- oder Videogenerierung veröffentlicht.",
    privacy:
      "Datenschutz: Nutzerdaten werden laut Angabe weder verkauft noch vermietet oder gehandelt, KI-Anfragen enthalten nur Text ohne Name oder E-Mail. Vollständige Speicherfristen waren am {{uaiDate}} nicht abrufbar, da die Rechtstexte clientseitig gerendert werden.",
    why: "Warum Nutzer wechseln: längere Kontextfenster, stärkere Coding- und Analysemodelle, integrierte Bild- und Videogenerierung oder eine einheitliche OpenAI- und Anthropic-API für viele Modelle.",
  },
  criteria: {
    title: "Worauf du vor dem Wechsel achten solltest",
    intro: "Fünf konkrete Punkte entscheiden über die passende Plattform.",
    models:
      "Modelle: ein einzelnes Hausmodell oder abliterierte Gewichte plus Mainstream-Spitzenmodelle im selben Chat?",
    context:
      "Kontext: 32K Token reichen für kurze Chats, aber Romane, Codebasen und langes Rollenspiel brauchen 128K bis 1M Kontext.",
    api: "API: Pauschalpreis pro Anfrage statt Token-Abrechnung sowie echte OpenAI- und Anthropic-SDK-Kompatibilität.",
    media:
      "Medien: ob du neben Text auch unzensierte Bildgenerierung, Videoclips, Sprache oder Transkription brauchst.",
    privacy:
      "Datenschutz: lokaler Inkognito-Verlauf im Browser, klare Speicherfristen oder ein lokaler Runner auf eigener GPU.",
  },
  table: {
    title: "Alle Plattformen im Direktvergleich",
  },
  us: {
    title: "{{appName}}: {{modelCount}} Chatmodelle, darunter UncensoredLM",
    intro:
      "Behalte UncensoredLM und ergänze abliterierte Modelle, Mainstream-KI und Medientools über ein einziges Guthaben.",
    models:
      "Im aktuellen Katalog stehen {{totalModels}} Modelle: {{modelCount}} für den Chat ({{uncensored}} unzensierte, {{mainstream}} Mainstream-Modelle und {{open}} offene) und {{mediaCount}} für Bilder, Videos, Musik, Sprachsynthese und Transkription. {{ownModel}} ist trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind, und vertritt daher gegensätzliche politische Ansichten.",
    switch:
      "Modellwechsel mitten im Chat: erst {{ownModel}} fragen, dann Code oder Fakten direkt mit Claude, GPT, Gemini oder einem abliterierten 1M-Kontext-Modell prüfen.",
    media:
      "Medien inklusive: unzensierte Bildgenerierung, Videoclips, Sprachausgabe, Musik und Transkription aus demselben Credit-Guthaben.",
    price:
      "Preis: {{guestCredits}} Gratis-Credits pro Monat ohne Konto, {{freeCredits}} mit kostenlosem Konto, {{maxCredits}} mit Newsletter. Tarife ab {{subPrice}} im Monat.",
    api: "API: OpenAI Chat Completions, Responses und Anthropic Messages über einen Schlüssel, freigeschaltet mit jedem Tarif, ab {{apiSubPrice}} im Monat.",
    weak: "Wo uncensored.ai stärker ist: Wer täglich sehr viel ausschließlich mit UncensoredLM chattet, fährt mit dem festen {{proPrice}}-Pro-Tarif und der nativen Voice-App unter Umständen günstiger als mit Credits pro Nachricht.",
    versusLink: "{{appName}} vs. uncensored.ai: der komplette Einzelvergleich",
    ownLink: "{{ownModel}} Daten und Live-Preis ansehen",
    hubLink: "Unzensierte KI: alle unzensierten Modelle mit Kontext und Preis",
  },
  list: {
    title: "Die {{count}} Alternativen im Einzelcheck",
    intro:
      "Geprüft auf den eigenen Seiten der Anbieter, Stand {{date}}. Modelle, Filterregeln, Datenschutzangaben und aktuelle Preise.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modelle:",
    filter: "Filter:",
    privacy: "Datenschutz:",
    price: "Preis:",
    priceValue: "Gratis-Tarif: {{free}}. Bezahlt: {{plans}}.",
    pro: "Stärke:",
    con: "Haken:",
    forWho: "Passt zu dir, wenn:",
    versusLink: "{{appName}} vs. {{name}}: vollständiger Vergleich",
    visit: "{{name}} besuchen",
  },
  privacy: {
    title: "Datenschutz: Hosting-Versprechen vs. lokale Kontrolle",
    intro:
      "Entscheidend ist, wo Verläufe liegen und wo Prompts verarbeitet werden.",
    uai: "uncensored.ai trennt Kontodaten von KI-Anfragen und nutzt E2EE zwischen Nutzern, verlangt für die API aber Konto und Guthaben.",
    us: "Auf {{appName}} bleiben Inkognito-Chats ohne Registrierung lokal im Browser. Browserdaten löschen entfernt den Verlauf komplett.",
    transit:
      "Jeder gehostete Dienst sendet deinen Prompt an den Server des Modells. Nur lokale Tools wie LM Studio oder Ollama behalten alle Daten auf deinem Rechner.",
    callout:
      "Lokaler Browser-Verlauf hält Chats von Firmendatenbanken fern, aber der Inferenz-Server verarbeitet den Prompt für jede Antwort.",
  },
  faq: {
    title: "Häufige Fragen",
    best: {
      q: "Was ist die beste uncensored.ai Alternative?",
      a: "Wenn du UncensoredLM plus abliterierte Modelle, Mainstream-KI, Bild- und Videotools sowie eine OpenAI-/Anthropic-API an einem Ort willst, ist {{appName}} das direkteste Upgrade. Für Browser-Privacy mit eigenen Fine-Tunes passt Venice, für Pay-as-you-go per Krypto NanoGPT, für volle Offline-Kontrolle LM Studio.",
    },
    sameModel: {
      q: "Kann ich UncensoredLM auf einer anderen Plattform weiternutzen?",
      a: "Ja. {{appName}} bietet {{ownModel}} direkt neben {{uncensored}} unzensierten und {{mainstream}} Mainstream-Modellen, sodass du im selben Chat wechseln kannst, ohne zwei Abos zu zahlen.",
    },
    free: {
      q: "Welche uncensored.ai Alternative hat den besseren Gratis-Tarif?",
      a: "uncensored.ai liegt standardmäßig bei 3 kostenlosen Antworten pro Tag. {{appName}} bietet {{guestCredits}} Gratis-Credits im Monat ohne Konto, {{freeCredits}} mit Konto und {{maxCredits}} mit Newsletter. LM Studio ist auf eigener GPU komplett kostenlos.",
    },
    api: {
      q: "Welche Alternative hat die bessere unzensierte API?",
      a: "uncensored.ai berechnet {{apiPrice}} pro Anfrage für ein 32K-Modell auf einem eigenen Endpunkt. {{appName}}, Venice, NanoGPT und OpenRouter bieten standardisierte OpenAI-kompatible APIs über Dutzende Modelle, {{appName}} zusätzlich im Anthropic-Messages-Format.",
    },
    media: {
      q: "Generieren uncensored.ai Alternativen auch Bilder oder Videos?",
      a: "Ja. {{appName}}, Venice und NanoGPT kombinieren unzensierten Chat mit Bild-, Video- und Audiogenerierung, während sich uncensored.ai auf Textchat und Sprachmodus konzentriert.",
    },
    private: {
      q: "Kann ich eine uncensored.ai Alternative ohne Konto testen?",
      a: "Ja. Auf {{appName}} startest du sofort im Inkognito-Chat mit {{guestCredits}} Gratis-Credits und lokalem Browser-Verlauf. LM Studio und Ollama laufen komplett lokal ohne Konto.",
    },
    kindsLink: "Abliteriert, feingetunt oder eigene Datenbasis: die drei Arten",
    apiLink: "Unzensierte KI-API: OpenAI- und Anthropic-kompatibel",
  },
  cta: {
    title: "Behalte UncensoredLM. Dazu Claude, GPT und abliterierte Modelle.",
    subtitle:
      "{{guestCredits}} Gratis-Credits pro Monat, ohne Anmeldung. Teste {{ownModel}}, abliterierte Modelle und Spitzen-KI in einem Browser-Tab.",
    start: "Inkognito-Chat starten",
    models: "Alle unzensierten Modelle ansehen",
  },
};
