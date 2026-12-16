import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{appName}}: Kostenloser unzensierter KI-Chat ohne Anmeldung",
    description:
      "Öffne {{appName}} als Gast, wähle ein unzensiertes Modell und chatte los. Erfahre, wie Gratis-Credits funktionieren und wo Inkognito-Chats gespeichert werden.",
    category: "Ratgeber",
    imageAlt: "Ein unzensierter KI-Chat, der ohne Anmeldeformular startet",
    keywords:
      "unzensierter KI Chat ohne Anmeldung, KI Chat ohne Anmeldung, KI Chat kostenlos ohne Anmeldung, KI ohne Registrierung, anonymer KI Chat, KI Chat ohne Konto, KI Chat ohne Login, privater KI Chat, kostenloser KI Chat ohne Registrierung, Inkognito KI Chat, Chatbot ohne E-Mail, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Ratgeber",
    readTime: "6 Min. Lesezeit",
    title: "{{appName}} ohne Anmeldung nutzen",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat für Gäste, {{modelCount}} Chat-Modelle, {{uncensored}} davon unzensiert, und ein Inkognito-Verlauf, der in deinem Browser bleibt.",
  },
  intro: {
    lead: "Öffne {{appName}} und tipp los. Keine E-Mail, keine Handynummer, keine Karte. Gäste bekommen {{guestCredits}} Gratis-Credits im Monat für alle {{modelCount}} Chat-Modelle, {{uncensored}} davon unzensiert nach einer einmaligen 18+-Bestätigung. Der Inkognito-Verlauf bleibt in deinem Browser. Unzensiert gibt es hier in zwei Formen: Mainstream-Modelle, denen die Verweigerungen herausgeschnitten wurden, und UncensoredLM, trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind.",
    p2: "Weiter unten: Gast-Credits, kostenloses Konto und bezahlte Pläne live aus unserer Konfiguration, die günstigsten Einstiegsmodelle je Inhaltsstufe, was anonym hier ehrlich bedeutet und wann sich ein Konto lohnt.",
  },
  tiers: {
    title: "Ohne Anmeldung vs. kostenloses Konto vs. Pläne",
    intro:
      "Credits und Pläne kommen live aus unserer Preiskonfiguration. Starte als Gast. Ein Konto lohnt sich, wenn du mehr Credits oder einen synchronisierten Verlauf willst, ein Plan, wenn du API-Schlüssel brauchst.",
    colTier: "Tarif",
    colPrice: "Preis",
    colCredits: "Credits / Monat",
    colSignup: "Anmeldung",
    colHistory: "Chat-Verlauf",
    colApi: "API-Zugang",
    guestName: "Gast",
    freeAccountName: "Kostenloses Konto",
    free: "Kostenlos",
    noSignup: "Ohne Anmeldung",
    emailOnly: "E-Mail",
    browserOnly: "Nur im Browser",
    syncedOrBrowser: "Synchronisiert oder Inkognito",
    chatOnly: "Nicht enthalten",
    apiIncluded: "Enthalten",
    perMonth: "{{price}} / Monat",
    freeAccountCredits: "{{freeCredits}} ({{maxCredits}} mit Newsletter)",
  },
  guest: {
    title: "Was du ohne Konto bekommst",
    intro:
      "Ohne Anmeldung heißt nicht Demo. Es ist das volle Produkt, mit Kontingent.",
    credits:
      "{{guestCredits}} Gratis-Credits jeden Monat, ohne Konto, ohne Karte. Das Kontingent erneuert sich monatlich.",
    models:
      "Alle {{modelCount}} Chat-Modelle von {{labCount}} Laboren: Mainstream, offen und unzensiert, in einer Modellauswahl.",
    uncensored:
      "Auch die {{uncensored}} unzensierten Modelle, nach einmaliger 18+-Bestätigung.",
    media:
      "Bild-, Video-, Musik- und Sprachgenerierung aus denselben Credits: {{imageModels}} Bildmodelle, {{videoModels}} Videomodelle.",
    mediaLink: "Bilder, Videos und Musik erstellen",
  },
  starters: {
    title: "Die günstigsten Modelle für den Einstieg",
    intro:
      "Die zwei günstigsten Textmodelle jeder Stufe, direkt aus unserem Modellregister. Günstig heißt nicht schwach: Mit diesen reichen {{guestCredits}} Credits am weitesten.",
    footnote:
      "Pro Nachricht meint einen Referenz-Austausch über die günstigste Route. Mit {{cheapestModel}} reichen {{guestCredits}} Gast-Credits für etwa {{guestMessages}} kurze Nachrichten. Lange Chats und lange Antworten kosten mehr.",
  },
  table: {
    model: "Modell",
    context: "Kontext",
    price: "Pro Nachricht",
    chat: "Testen",
    chatLink: "Mit {{model}} chatten",
  },
  anonymous: {
    title: "Was anonym hier bedeutet und was nicht",
    intro:
      "Privat ist nicht unsichtbar. Hier die ehrliche Fassung, ohne Versprechen, die nicht in unserer Datenschutzerklärung stehen.",
    yesTitle: "Was bei dir bleibt",
    noEmail:
      "Kein Name, keine E-Mail, keine Handynummer. Für eine Antwort brauchen wir nichts davon.",
    incognito:
      "Inkognito-Chats liegen in deinem Browser, nicht auf unseren Servern. Browserdaten löschen, und der Verlauf ist weg.",
    trackers:
      "Keine Tracker von Drittanbietern, keine Werbepixel, kein Fingerprinting. Ein einziges Erstanbieter-Cookie sagt unserem Server, mit welchem Browser er spricht.",
    noTitle: "Wer deine Nachricht trotzdem sieht",
    provider:
      "Der KI-Anbieter: Jede Nachricht geht über unseren Server an das Unternehmen, das das Modell betreibt. Es sieht den Prompt, um ihn zu beantworten. So funktioniert jede gehostete KI.",
    media:
      "Generierte Medien: Bilder, Audio und Videos, die ohne Konto entstehen, speichern wir auf unseren Servern, damit du sie ansehen und herunterladen kannst. Registrierst du dich nie, löschen wir sie nach 4 Monaten automatisch.",
    network:
      "Das Netzwerk: Wie jede Website sieht unser Server die Verbindung, die dein Browser aufbaut. Ein VPN verbirgt deine Adresse auch vor uns.",
    callout:
      "Ein Prompt, der deinen Rechner nie verlassen darf? Das kann kein gehosteter Chat versprechen. Dann lass ein Modell lokal laufen oder hoste selbst.",
    policyLink: "Datenschutzerklärung lesen",
  },
  steps: {
    title: "In unter einer Minute zur Antwort",
    intro: "Vier Schritte. Keiner davon ist ein Formular.",
    open: {
      title: "Inkognito-Chat öffnen",
      body: "Ein Klick von jeder Seite aus. Kein Kontobildschirm davor.",
    },
    pick: {
      title: "Modell wählen",
      body: "Günstig starten, jederzeit wechseln. Beim Modellwechsel behält der Chat seinen Verlauf.",
    },
    confirm: {
      title: "18+ bestätigen, wenn du unzensiert willst",
      body: "Unzensierte Modelle fragen einmalig nach einer 18+-Bestätigung und den Nutzungsbedingungen. Mainstream- und offene Modelle brauchen nichts davon.",
    },
    ask: {
      title: "Fragen",
      body: "{{guestCredits}} Credits im Monat. Sind sie aufgebraucht, wartest du auf den nächsten Monat oder legst ein kostenloses Konto an.",
    },
  },
  account: {
    title: "Wann sich ein kostenloses Konto lohnt",
    intro: "Nie Pflicht. Manchmal nützlich.",
    credits:
      "Bis zu {{freeCredits}} Gratis-Credits im Monat mit bestätigter E-Mail statt {{guestCredits}}.",
    newsletter:
      "Bestätige den Newsletter, und aus dem Monatskontingent werden {{maxCredits}} Credits: {{newsletterBonus}} Bonus-Credits obendrauf.",
    sync: "Chats in deinen privaten Ordnern, auf jedem Gerät, auf dem du angemeldet bist.",
    control:
      "Alle deine Daten als JSON exportieren oder das Konto in den Einstellungen löschen. Die Löschung entfernt deine personenbezogenen Daten.",
    plans:
      "Abos ab {{subPrice}} im Monat, wenn die Gratis-Credits nicht reichen.",
  },
  stricter: {
    title: "Noch mehr Privatsphäre nötig?",
    intro: "Wähl das Setup, das zu deinem Risiko passt.",
    selfHost:
      "{{appName}} selbst hosten: dein Server, deine Logs, deine Regeln",
    local: "Ein unzensiertes Modell lokal ausführen, oder online ganz ohne GPU",
    venice: "Venice AI Alternativen im Datenschutz-Vergleich",
  },
  faq: {
    startGuest: {
      q: "Wie starte ich auf {{appName}} einen Chat ohne Konto?",
      a: "Öffne einen neuen Inkognito-Chat, wähle ein Modell und sende eine Nachricht. Bei einem unzensierten Modell bestätigst du auf Nachfrage, dass du mindestens 18 bist. Der Inkognito-Verlauf bleibt in deinem Browser.",
    },
    title: "FAQ",
    exists: {
      q: "Gibt es einen KI-Chat ohne Anmeldung?",
      a: "Ja. Auf {{appName}} öffnest du einen Chat und tippst los, ohne Konto und ohne E-Mail. Gäste erhalten {{guestCredits}} Gratis-Credits im Monat für alle {{modelCount}} Chat-Modelle.",
    },
    anonymous: {
      q: "Ist ein KI-Chat ohne Konto wirklich anonym?",
      a: "Anonym uns gegenüber in dem Sinn, dass wir nie fragen, wer du bist, und der Inkognito-Verlauf in deinem Browser bleibt. Nicht unsichtbar: Der KI-Anbieter sieht jeden Prompt, um ihn zu beantworten, und unser Server sieht deine Verbindung wie jede Website.",
    },
    free: {
      q: "Ist das kostenlos?",
      a: "{{guestCredits}} Credits im Monat sind ohne Konto gratis, bis zu {{freeCredits}} mit einem bestätigten kostenlosen Konto. Wie weit sie reichen, hängt vom Modell ab: Das günstigste, {{cheapestModel}}, kostet {{cheapestPrice}} pro Nachricht.",
    },
    uncensored: {
      q: "Kann ich unzensierte KI ohne Anmeldung nutzen?",
      a: "Ja. Alle {{uncensored}} unzensierten Modelle funktionieren ohne Konto, nach einmaliger 18+-Bestätigung.",
    },
    saved: {
      q: "Werden meine Chats gespeichert?",
      a: "Inkognito-Chats werden nur in deinem Browser gespeichert, du findest sie also auf demselben Gerät wieder. Browserdaten löschen, und sie sind weg. Mit Konto kannst du Chats zusätzlich in private Ordner legen, die sich über alle Geräte synchronisieren.",
    },
    runOut: {
      q: "Was passiert, wenn meine Gratis-Credits aufgebraucht sind?",
      a: "Warte auf das Kontingent des nächsten Monats, oder leg ein kostenloses Konto an und bestätige deine E-Mail für bis zu {{freeCredits}} Credits im Monat. Was du in diesem Monat als Gast schon verbraucht hast, wird darauf angerechnet.",
    },
    chatLink: "Unzensierte KI-Modelle im Browser, mit Preis pro Nachricht",
    abliteratedLink: "Abliterierte Modelle online: direkt im Browser testen",
    apiLink: "Unzensierte KI-API: OpenAI- und Anthropic-kompatibel",
    imageLink: "Unzensierter KI-Bildgenerator: Live-Modelle und Preise",
    faqLink: "Unzensierte KI: Fragen und klare Antworten",
    chatgptLink: "Eine ChatGPT-Alternative mit unzensierten Modellen",
  },
  cta: {
    title: "Kein Formular. Einfach fragen.",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat, jedes Modell, standardmäßig inkognito.",
    start: "Inkognito-Chat starten",
    models: "Alle Modelle vergleichen",
  },
};
