import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Janitor AI vs SillyTavern: Einrichtung, Kosten, Datenschutz",
    description:
      "Janitor AI ist eine gehostete Charakter-Seite, SillyTavern eine Gratis-App für den eigenen Rechner plus Modell-API. Einrichtung, Kosten, Export im Vergleich.",
    category: "Vergleich",
    imageAlt:
      "Janitor AI vs SillyTavern: gehosteter Charakter-Chat gegen selbst betriebenes Frontend",
    keywords:
      "Janitor AI vs SillyTavern, SillyTavern vs Janitor AI, Janitor AI oder SillyTavern, Janitor AI Proxy, SillyTavern Kosten, Janitor+ Preis, Janitor AI Chats exportieren, SillyTavern einrichten, unzensiertes Rollenspiel, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Vergleich",
    readTime: "8 Min. Lesezeit",
    title: "Janitor AI vs. SillyTavern: mieten oder selbst bauen",
    subtitle:
      "Gehostete Charakter-Plattform gegen ein Frontend, das du selbst betreibst. Geprüft auf den eigenen Seiten beider Projekte am {{date}}.",
  },
  intro: {
    lead: "Bei Janitor AI und SillyTavern chattest du mit einem Charakter. Damit enden die Gemeinsamkeiten: Wer hostet, wer das Modell bezahlt, wo deine Chats liegen und was passiert, wenn du gehen willst.",
    p2: "Janitor AI ist eine Website samt App mit Millionen öffentlicher Bots und eigenen Modellen. SillyTavern ist freie Open-Source-Software (AGPL-3.0), die auf deinem Rechner läuft und mit jeder Modell-API spricht, die du anbindest. Dieser Leitfaden klärt eine Frage: Welches Werkzeug passt zu deiner Art von Rollenspiel? Jede Angabe stammt von den Seiten der Projekte selbst, gelesen am {{date}}.",
  },
  answer: {
    title: "Die Kurzfassung",
    a: "Janitor AI, wenn du heute noch im Browser loslegen willst. Kostenlose Konten chatten unbegrenzt auf Standardmodellen mit rund 9k Token Kontext. Janitor+ kostet im App Store {{monthly}} im Monat.",
    b: "SillyTavern, wenn du Kontrolle willst und deine Chats auf der eigenen Festplatte. Die Software ist gratis, das Modell zahlst du pro Token beim Anbieter oder betreiben es lokal auf eigener Hardware.",
    c: "Beide nehmen auch deinen eigenen API-Schlüssel. Janitor AI nennt das Proxy, SillyTavern API-Verbindung. Dieser Schlüssel entscheidet, welches Modell schreibt und was es schreiben darf.",
  },
  table: {
    title: "Direkt nebeneinander",
    intro:
      "Stand {{date}}, aus Hilfeseiten, Dokumentation und Store-Eintrag der Projekte.",
    colTopic: "Thema",
    colA: "Janitor AI",
    colB: "SillyTavern",
    rows: {
      what: {
        label: "Was es ist",
        a: "Gehostete Website und Handy-App mit öffentlicher Charakter-Bibliothek.",
        b: "Open-Source-Frontend (AGPL-3.0) zum Installieren und Selbstbetreiben. Aktuelle Version 1.19.1.",
      },
      setup: {
        label: "Einrichtung",
        a: "Konto anlegen, loschatten. Eigenes Modell: Zahnrad, API Settings, Modellname, Proxy-URL und Schlüssel eintragen.",
        b: "Node.js und Git installieren, den release-Branch klonen, Start.bat oder start.sh starten, dann eine Modell-API anbinden.",
      },
      models: {
        label: "Modelle",
        a: "Die Standardmodelle von Janitor, mit Janitor+ Swipes auf den besten Modellen, oder dein eigener Schlüssel per Proxy.",
        b: "Jede angebundene API: OpenAI, Claude, Google, Mistral, OpenRouter, DeepSeek und mehr, oder lokal KoboldCpp, llama.cpp und Ollama.",
      },
      price: {
        label: "Preis",
        a: "Gratis-Stufe. Janitor+ {{weekly}} pro Woche, {{monthly}} im Monat oder {{yearly}} im Jahr (App Store).",
        b: "Software gratis. Die Modell-API zahlst du pro Token, mit lokalem Modell nichts extra.",
      },
      adult: {
        label: "Inhalte für Erwachsene",
        a: "Bots mit sexuellen oder romantischen Themen müssen als Limitless markiert sein. Die App startet im Safe Mode, bis du NSFW über die Website freischaltest.",
        b: "Kein eigener Filter. Die Regeln setzt das Modell bzw. der Anbieter, den du anbindest.",
      },
      data: {
        label: "Wo die Chats liegen",
        a: "Auf den Servern von Janitor, verknüpft mit deinem Konto.",
        b: "Im Datenordner deiner eigenen Installation (standardmäßig data/default-user).",
      },
      export: {
        label: "Export",
        a: "Wir fanden keinen Hilfeartikel zum Export von Chats oder Charakteren. Wer das Konto löscht, verliert Charaktere, Personas und Beiträge endgültig.",
        b: "Chats lassen sich als .jsonl (wieder importierbar) oder .txt exportieren. Charaktere importierst du aus Dateien und exportierst sie aus der Charakterliste.",
      },
      phone: {
        label: "Handy",
        a: "Offizielle App für iOS und Android.",
        b: "Keine App. Du betreibst einen Server und öffnest ihn im mobilen Browser, den Fernzugriff richtest du selbst ein.",
      },
    },
  },
  cost: {
    title: "Was es wirklich kostet",
    intro:
      "Versteckte Gebühren gibt es auf keiner Seite. Der Unterschied liegt darin, wer dir die Rechnung schickt.",
    a: "Janitor AI: gratis, oder Janitor+ für {{monthly}} im Monat mit 5-fachem Kontext, schnelleren Antworten und monatlichen Swipes auf den besten Modellen. Mit eigenem Proxy zahlst du zusätzlich diesen Anbieter.",
    b: "SillyTavern: Die App kostet nichts. Jede Antwort kostet, was dein Anbieter für gesendete und empfangene Token berechnet. Der gesamte Verlauf im Kontext wird mit jeder Antwort erneut gesendet.",
    math: "Beispielrechnung, keine Messung: Eine Antwort, die {{contextTokens}} Token Verlauf sendet und {{replyTokens}} zurückbekommt, kostet zum Listenpreis von Venice für GLM 5.3 Flash Uncensored ({{inputPrice}} rein, {{outputPrice}} raus pro Million Token) etwa {{perReply}}. Das sind rund {{perThousand}} pro 1.000 Antworten. Mehr Kontext oder ein teureres Modell, höhere Rechnung.",
  },
  example: {
    title: "Beispiel: ein Charakter, zwei Wege",
    intro:
      "Angenommen, du willst ein langes Abenteuer mit einer wiederkehrenden Figur. Die Ausgangslage könntest du etwa so eintippen:",
    inputLabel: "Beispielhafte Nutzereingabe, keine Modellantwort",
    input:
      "Kapitänin Mara Vell, Schmugglerin mit Schulden bei der Hafengilde. Trockener Humor, bettelt nie. Szenario: Ich bin der neue Navigator und habe gerade gemerkt, dass die Fracht lebt.",
    aTitle: "Mit Janitor AI",
    aOne: "Charakter auf der Website anlegen und je nach Themen Limited oder Limitless wählen.",
    aTwo: "Auf dem Standardmodell chatten oder in den API Settings eigenes Modell, URL und Schlüssel hinterlegen.",
    aThree:
      "Charakter und Chat liegen in deinem Janitor-Konto. Plane den Ausstieg, bevor die Geschichte wächst: Ein Export ist nicht dokumentiert.",
    bTitle: "Mit SillyTavern",
    bOne: "Node.js und Git installieren, den release-Branch klonen, Server starten.",
    bTwo: "Unter API Connections einen Anbieter-Schlüssel oder ein lokales Backend eintragen.",
    bThree:
      "Charakter anlegen oder eine Kartendatei importieren, dann chatten.",
    bFour:
      "Den Datenordner sichern. Chats als .jsonl exportieren, wenn sie in eine andere Installation umziehen sollen.",
  },
  criteria: {
    title: "So entscheidest du",
    aTitle: "Janitor AI passt, wenn",
    aOne: "du in einer Minute loslegen willst, auch am Handy, ohne Installation.",
    aTwo: "du gern in einer großen öffentlichen Bibliothek fremder Charaktere stöberst.",
    aThree: "es dich nicht stört, dass deine Chats auf fremden Servern liegen.",
    bTitle: "SillyTavern passt, wenn",
    bOne: "du Chats und Charaktere als Dateien auf dem eigenen Rechner haben willst.",
    bTwo: "du jedes Modell frei wählen willst, lokal oder Cloud, samt Prompts und Presets.",
    bThree:
      "du einen kleinen Server selbst betreiben und aktuell halten kannst.",
  },
  limits: {
    title: "Was dieser Vergleich nicht leisten kann",
    intro:
      "Wir nennen nur, was die Projekte veröffentlichen. Manches veröffentlichen sie nicht.",
    one: "Die Datenschutzseite von Janitor AI ließ sich am Prüftag nicht abrufen. Wie lange Janitor Chats aufbewahrt, behaupten wir deshalb nicht.",
    two: "Die Proxy-Anleitung von Janitor AI zeigt OpenRouter als Beispiel. Andere OpenAI-kompatible Anbieter können funktionieren, aufgeführt sind sie dort nicht.",
    three:
      "Die Dokumentation von SillyTavern warnt selbst: Der Server ist nicht sicher genug für das offene Internet. Für den Fernzugriff bist du selbst verantwortlich.",
    four: "Wie gut geschrieben wird, entscheidet das Modell, nicht das Frontend. Keines der beiden Werkzeuge macht ein schwaches Modell besser.",
  },
  us: {
    title: "Wo {{appName}} hineinpasst",
    intro:
      "Eine dritte Option: gehostet wie Janitor AI, mitnehmbar wie SillyTavern. {{modelCount}} Modelle in einem Chat, {{uncensored}} davon unzensiert.",
    cards:
      "Karten rein und raus: Character Cards V1, V2 oder V3 als .json oder .png als eigenen Charakter importieren und jeden deiner Charaktere als V2-PNG und JSON für SillyTavern exportieren. Lorebooks werden nicht importiert.",
    models:
      "Modelle: dieselben unzensierten Modelle, die SillyTavern-Nutzer anbinden, ohne Schlüssel einzufügen. {{veniceModels}} unserer Modelle laufen über Venice, {{nanoGptModels}} über NanoGPT. Unzensierte Modelle brauchen eine einmalige 18+-Bestätigung.",
    privacy:
      "Datenschutz: Inkognito-Chats bleiben im lokalen Speicher deines Browsers, ganz ohne Konto.",
    api: "API: OpenAI-kompatible Endpunkte, SillyTavern kann unsere Modelle also als eigene Quelle nutzen. Jeder Kauf schaltet den API-Zugang frei.",
    weak: "Wo die anderen vorn liegen: Janitor AI hat eine weit größere öffentliche Charakter-Bibliothek. SillyTavern bietet Erweiterungen, Presets und rein lokale Modelle. Lorebooks importieren wir noch nicht.",
    skillsLink: "Charaktere und Skills ansehen",
    buildLink: "Eigenen Charakter bauen",
    modelLink: "GLM 5.3 Flash Uncensored: Preise und Routen",
    versusLink: "{{appName}} vs Janitor AI: der ganze Vergleich",
  },
  faq: {
    title: "Häufige Fragen",
    which: {
      q: "Ist Janitor AI oder SillyTavern besser fürs Rollenspiel?",
      a: "Die Antworten schreibt keins von beiden, sondern das Modell. Janitor AI ist besser, wenn du null Einrichtung und eine öffentliche Bot-Bibliothek willst. SillyTavern ist besser, wenn du Kontrolle, freie Modellwahl und Chats auf dem eigenen Rechner wollen.",
    },
    free: {
      q: "Ist SillyTavern kostenlos?",
      a: "Ja, die Software ist frei und Open Source unter AGPL-3.0. Das Modell ist es nicht, außer du betreibst es lokal auf eigener Hardware. Cloud-APIs rechnen pro Token ab.",
    },
    move: {
      q: "Kann ich meine Charaktere von Janitor AI zu SillyTavern mitnehmen?",
      a: "Janitor AI dokumentiert keinen Export von Charakteren oder Chats. Du kannst einen Charakter in SillyTavern nachbauen, indem du seine öffentliche Beschreibung in eine neue Karte kopierst. Karten, die schon als Datei vorliegen, importierst du direkt.",
    },
    private: {
      q: "Was ist privater?",
      a: "SillyTavern mit lokalem Modell: Nichts verlässt deinen Rechner. Mit Cloud-API sieht dieser Anbieter deine Prompts. Janitor AI speichert Chats auf seinen Servern unter deinem Konto.",
    },
    phone: {
      q: "Läuft SillyTavern auf dem Handy?",
      a: "Eine App gibt es nicht. Du betreibst SillyTavern auf einem Rechner oder Server und öffnest es im Handy-Browser, dafür muss der Fernzugriff sicher eingerichtet sein. Janitor AI hat offizielle Apps für iOS und Android.",
    },
  },
  sources: {
    title: "Quellen",
    intro: "Nur Primärquellen, jede gelesen am {{date}}.",
    items: {
      janitorPlus:
        "Janitor-AI-Hilfe: Leistungen von Janitor+ und der Gratis-Stufe.",
      janitorStore: "Eintrag im US App Store: Preise von Janitor+.",
      janitorProxy: "Janitor-AI-Hilfe: Schnellstart für Proxys.",
      janitorLimitless: "Janitor-AI-Hilfe: Limited vs Limitless.",
      janitorApp: "Janitor-AI-Hilfe: Moderation in der App.",
      janitorDelete: "Janitor-AI-Hilfe: Konto löschen.",
      stInstall: "SillyTavern-Doku: Installation unter Windows.",
      stApis: "SillyTavern-Doku: API-Verbindungen.",
      stChats: "SillyTavern-Doku: Chatdateien verwalten und exportieren.",
      stAdmin: "SillyTavern-Doku: Administration und Sicherheit.",
      stReleases: "SillyTavern-Releases: Version 1.19.1.",
      veniceModels:
        "Modell-API von Venice: Listenpreis von GLM 5.3 Flash Uncensored.",
    },
  },
  cta: {
    title: "Nichts installieren. Karten mitnehmen.",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat, ohne Konto und ohne API-Schlüssel.",
    start: "Rollenspiel starten",
    chat: "Inkognito-Chat öffnen",
  },
};
