import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Passende Ratgeber und Vergleiche",
  topics: {
    home: {
      title: "Unzensierter KI-Chat mit freier Modellwahl | {{appName}}",
      description:
        "Starte einen unzensierten KI-Chat direkt im Browser mit Gratis-Guthaben. Wähle dein Modell selbst. Der Inkognito-Verlauf bleibt auf diesem Gerät.",
      heading: "Wie starte ich einen unzensierten Chat?",
      answer:
        "Öffne einen Inkognito-Chat und wähle ein unzensiertes Modell aus. Bestätige einmalig, dass du mindestens 18 bist. Dein kostenloses Gastguthaben kannst du sofort nutzen.",
      link: "Zum unzensierten KI-Chat",
    },
    guest: {
      title: "Unzensierter KI-Chat ohne Konto: Gratis-Credits",
      description:
        "Starte sofort im Browser mit unzensierten KI-Modellen, ganz ohne E-Mail oder Karte. Mit monatlichem Gastguthaben und lokalem Inkognito-Verlauf im Browser.",
      heading: "Was passiert, wenn mein Gastguthaben aufgebraucht ist?",
      answer:
        "Dein Gastguthaben füllt sich jeden Monat neu auf. Du kannst darauf warten oder ein kostenloses Konto anlegen und bekommst zusätzliche Credits. Der Inkognito-Verlauf bleibt in diesem Browser.",
      link: "Ohne Anmeldung chatten",
    },
    api: {
      title: "Unzensierte LLM-API (2026): OpenAI & Anthropic SDK",
      description:
        "Abliterierte LLMs, UncensoredLM und Medien per OpenAI- oder Anthropic-SDK aufrufen. Live-Modell-IDs, Credit-Preise und Codebeispiele. Jeder Kauf schaltet frei.",
      heading: "Wie sende ich die erste API-Anfrage?",
      answer:
        "Ein Kauf schaltet den API-Zugang frei. Erstelle dann einen Schlüssel, trage die unten genannte Adresse in dein SDK ein und verwende eine ID aus der Tabelle. Für unzensierte Modelle bestätigst du einmalig, dass du mindestens 18 bist.",
      link: "Unzensierte Modelle per API aufrufen",
    },
    platforms: {
      title: "Unzensierte KI-Plattformen 2026: Preise & API",
      description:
        "14 unzensierte KI-Plattformen im direkten Vergleich: Venice, NanoGPT, OpenRouter, Janitor AI, lokale Tools und {{appName}}. Echte Preise, Filter und API.",
      heading: "Welche Plattform passt zu meinem Vorhaben?",
      answer:
        "Zum schnellen Testen im Browser wählst du einen Anbieter mit kostenlosem Gastguthaben. Für eigene Apps zählen Modell-IDs, Abrechnung und API-Unterstützung. Wer komplett lokal bleiben will, lädt offene Gewichte in Ollama oder LM Studio.",
      link: "Unzensierte KI-Plattformen vergleichen",
    },
    gpt5: {
      title: "{{lab}} {{model}}: Technische Daten und aktueller Nachfolger",
      description:
        "Du suchst {{model}}? Hier findest du die ursprünglichen Daten und siehst, wie {{successor}} alte Anfragen auf {{appName}} übernimmt. Prüf vor dem Test, welches Modell gerade aktiv ist.",
      heading: "Was passiert, wenn du heute GPT-5 auswählst?",
      answer:
        "Alte GPT-5-Anfragen laufen auf {{appName}} über den hier genannten Nachfolger. Damit gelten dessen Preis, Kontextfenster und Tool-Funktionen. Öffne ihn, um das Modell zu sehen, das du heute nutzt. Die Daten unten zeigen das ursprüngliche GPT-5 nur zum Vergleich.",
      link: "GPT-5 und seinen Nachfolger ansehen",
    },
    lustify: {
      title: "Lustify v8 online: Unzensierte Bilder aus Text",
      description:
        "Teste Lustify v8 direkt im Browser, ohne Installation. Hier siehst du den Preis pro Bild und wie du Prompts für das unzensierte Bildmodell schreibst.",
      heading: "So formulierst du einen Prompt für Lustify v8",
      answer:
        "Beschreibe Motiv, Pose, Bildausschnitt, Licht und Stil. Erzeuge ein Bild und ändere danach immer nur ein Detail. So siehst du, worauf das Modell reagiert. Ein vorhandenes Foto bearbeitest du besser mit einem Bildbearbeitungsmodell.",
      link: "Lustify v8 und den Bildpreis ansehen",
    },
    venice: {
      title: "Venice Uncensored 1.2 online: Chat, Preis und API-ID",
      description:
        "Teste Venice Uncensored 1.2 im Chat. Preis, Kontextfenster und exakte API-ID auf einen Blick, dazu der Vergleich mit der eigenen Rollenspiel-Version.",
      heading: "Wie teste ich Venice Uncensored 1.2?",
      answer:
        "Starte auf dieser Modellseite einen Chat für Texte oder allgemeine Fragen. Für längere Rollenspiele mit einer Figur nimm die eigene Rollenspiel-Version. Für Aufrufe aus deinem Code kopierst du die genaue API-ID aus den technischen Daten.",
      link: "Modelldaten zu Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 und V4 Pro: Daten, Nachfolger und Preise",
      description:
        "DeepSeek R1 im Vergleich mit V4 Pro: welches Modell alte R1-Anfragen übernimmt und was sich mit V4 Pro bei langen Eingaben ändert.",
      heading: "DeepSeek R1 heute: Welches Modell passt?",
      answer:
        "Wenn du ein R1-Ergebnis reproduzieren willst, nutze das Originalmodell mit denselben Einstellungen, wo es noch verfügbar ist. R1-Anfragen laufen auf {{appName}} inzwischen über V4.1 Flash. Bei langen Eingaben vergleich die Kontextfenster und zieh V4 Pro in Betracht. Für einen unzensierten Chat wähle V4.1 Flash Uncensored.",
      link: "DeepSeek R1 mit V4 Pro vergleichen",
    },
    wan30: {
      title: "Ist Wan 3.0 unzensiert? Grenzen und Preis pro Clip",
      description:
        "Wan 3.0 von Alibaba macht aus Text oder einem Bild ein Video mit Ton, bis zu 30 Sekunden. Welche Filter bei {{appName}} greifen und was ein Clip kostet.",
      heading: "Ist Wan 3.0 unzensiert?",
      answer:
        "Bei {{appName}} nicht. Wan 3.0 läuft in der Stufe Offen: Wir legen keinen eigenen Filter drauf, der Hoster moderiert aber weiter, und abgelehnte Aufträge kosten nichts. Für unzensierte Videos wechselst du bei {{appName}} zu Seedance 2.5 Uncensored oder Seedance 2.5 Flash Uncensored, für Bilder zu Lustify v8 oder Chroma.",
      link: "Wan 3.0: Filter und Preis pro Clip",
    },
    seedance25: {
      title: "Seedance 2.5 Flash unzensiert? Filter und Grenzen im Test",
      description:
        "Seedance 2.5 Flash erstellt Videos mit Ton bis 30 Sekunden. Vergleiche die Stufe Offen mit Seedance 2.5 Uncensored und Flash Uncensored bei {{appName}}.",
      heading: "Ist Seedance 2.5 Flash unzensiert?",
      answer:
        "Das normale Seedance 2.5 Flash läuft in der Stufe Offen: Die Moderation des Anbieters greift weiter, abgelehnte Aufträge kosten nichts. Für unzensierte Videos wählst du bei {{appName}} nach einmaliger 18+-Bestätigung Seedance 2.5 Uncensored oder Seedance 2.5 Flash Uncensored.",
      link: "Seedance 2.5 Flash: Filter und Preis",
    },
    seedream45: {
      title: "Seedream 4.5: NSFW-Grenzen, Bildpreis, Bearbeitung",
      description:
        "Seedream 4.5 von ByteDance erzeugt und bearbeitet Bilder aus Text und Referenzfotos. Sieh dir die NSFW-Grenzen, den Bildpreis und unzensierte Optionen an.",
      heading: "Kann Seedream 4.5 NSFW-Bilder erzeugen?",
      answer:
        "Nicht verlässlich. Seedream 4.5 steht in unserer Stufe Offen: leichte Filter, und ByteDance wie auch der Hoster behalten ihre eigenen Inhaltsregeln, explizite Prompts können also schon dort abgelehnt werden. Wir legen keinen Filter obendrauf. Für explizite Bilder wechselst du zu Lustify v8 oder Chroma in der Stufe Unzensiert. Seedream 5.5 ist die neuere Version dieses Modells.",
      link: "Seedream 4.5: NSFW-Grenzen und Preis",
    },
    liberty: {
      title: "FreedomGPT Liberty online nutzen, ganz ohne App",
      description:
        "Chatte mit FreedomGPT Liberty im Browser, ohne FreedomGPT-App und ohne Konto. Vergleiche es im selben Chat mit anderen unzensierten Modellen, samt Preis.",
      heading: "Ist das die FreedomGPT-App?",
      answer:
        "Nein. {{appName}} betreibt Liberty, das Hausmodell von FreedomGPT, über die API von FreedomGPT. Du chattest also im Browser, ohne FreedomGPT-App und ohne FreedomGPT-Konto. Auf welchem Modell Liberty aufbaut, verrät FreedomGPT nicht. Es steht in unserer Stufe Unzensiert: Einmal bestätigen, dass du mindestens 18 bist, dann prüfst du seine Antworten im selben Thread gegen andere unzensierte Modelle.",
      link: "FreedomGPT Liberty im Browser",
    },
    arya: {
      title: "Gab AI Arya: Online-Chat, API-ID und Preis",
      description:
        "Chatte mit Gab AI Arya im Browser oder rufe es per API als gab-ai-arya auf. Prüfe seine Antworten im selben Thread gegen UncensoredLM und Mainstream-Modelle.",
      heading: "Kann ich Arya per API nutzen?",
      answer:
        "Ja. Gabs eigene API setzt ein aktives Plus-Abo voraus. Bei {{appName}} öffnet jeder Kauf die OpenAI-kompatible API, und Arya antwortet dort unter der Modell-ID gab-ai-arya, bereitgestellt über Gabs eigene API. Im Browser bestätigst du einmal, dass du mindestens 18 bist, und fragst Arya im selben Chat neben anderen Modellen.",
      link: "Gab AI Arya: Chat und API",
    },
    fable52: {
      title: "Claude Fable 5.2: Daten, Preis und API-ID",
      description:
        "Claude Fable 5.2 ist Anthropics Spitzenmodell fürs Schlussfolgern mit 1M Tokens Kontext. Preis pro Nachricht, Eingaben und API-ID, dann direkt online chatten.",
      heading: "Was ist Claude Fable 5.2?",
      answer:
        "Anthropics Spitzenmodell fürs Schlussfolgern, gebaut für tiefe Synthese und Planung über viele Schritte. Bei {{appName}} ersetzt es Fable 5.1: Chats und API-Aufrufe, die Fable 5.1 oder Fable 5 nennen, laufen auf 5.2. Es liest Text und Bilder, ruft Tools auf und hält 1M Tokens Kontext. Die API-ID lautet claude-fable-5.2. Anthropics Filter bleiben aktiv; für Antworten ohne sie wählst du ein unzensiertes Modell.",
      link: "Claude Fable 5.2: Daten und Preis",
    },
    deepseekR1: {
      title: "DeepSeek R1: Daten, Nachfolger und Online-Chat",
      description:
        "DeepSeek R1 ist das offene Reasoning-Modell vom Januar 2025. Daten, welches Modell R1-Anfragen bei {{appName}} heute beantwortet und wann V4 Pro passt.",
      heading: "Was ist DeepSeek R1, und was hat es abgelöst?",
      answer:
        "DeepSeeks offenes Reasoning-Modell vom Januar 2025: 671B Parameter, 164K Tokens Kontext, nur Text. Bei {{appName}} ist es ein Altmodell: Chats und API-Aufrufe, die R1 nennen, laufen auf DeepSeek V4.1 Flash, der günstigen Wahl für den Alltag. Für langes Schlussfolgern nimmst du DeepSeek V4 Pro mit 1M Tokens Kontext. Für Antworten ohne Verweigerung wählst du DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek R1: Daten und Nachfolger",
    },
    deepseekV4Pro: {
      title: "DeepSeek V4 online: V4 Pro im Chat, Preis und API-ID",
      description:
        "Teste das Pro-Modell der DeepSeek-V4-Familie. Prüfe Kontextfenster, Preis und API-ID und sieh, wann sich DeepSeek Flash für einen unzensierten Chat eignet.",
      heading: "Welches DeepSeek-V4-Modell passt?",
      answer:
        "Nutze V4 Pro für lange Texte, große Codebasen oder Aufgaben mit Tool-Aufrufen. Starte zum Testen einen Chat mit diesem Modell und gib ihm eine konkrete Aufgabe. Für unzensierte Antworten wechsle zu DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek V4 Pro: 1M Kontext und API",
    },
    deepseekFlashUncensored: {
      title: "DeepSeek V4.1 Flash Uncensored: abliteriert, online",
      description:
        "Chatte online mit DeepSeek V4.1 Flash Uncensored: abliteriertes DeepSeek mit 1M Kontext, Bildeingabe und der API-ID venice-deepseek-v4.1-flash-uncensored.",
      heading: "Was ist DeepSeek V4.1 Flash Uncensored?",
      answer:
        "Die abliterierte Fassung von DeepSeek V4.1 Flash von Venice.ai: das Mainstream-Modell, leicht verändert, damit es nicht mehr ausweicht. Training und Weltbild bleiben gleich, DeepSeeks Sichtweise prägt politische Antworten weiterhin. Es liest Bilder, ruft Tools auf und hält 1M Tokens Kontext. API-ID: venice-deepseek-v4.1-flash-uncensored. Du bestätigst einmal, dass du mindestens 18 bist. Günstiger unzensiert geht es mit GLM 5.3 Flash Uncensored.",
      link: "DeepSeek V4.1 Flash Uncensored im Browser",
    },
    glmFlashUncensored: {
      title: "GLM 5.3 Flash Uncensored: abliteriertes GLM, Chat und API",
      description:
        "GLM 5.3 Flash Uncensored ist Z.AIs GLM ohne Verweigerungen: 320B-MoE, 1M Kontext, liest Bilder, ruft Tools auf. Online chatten oder per API nutzen.",
      heading: "Was ist GLM 5.3 Flash Uncensored?",
      answer:
        "Z.AIs GLM 5.3 Flash, abliteriert: Die Verweigerungen sind entfernt, Training und Weltbild bleiben, auch bei Politik. Ein Mixture-of-Experts mit 320B Parametern, der Bilder liest, Tools aufruft und 1M Tokens Kontext hält, bereitgestellt über Venice.ai, NanoGPT und weitere Hoster. API-ID: glm-5.3-flash-uncensored. Du bestätigst einmal, dass du mindestens 18 bist. Für das härteste Schlussfolgern steigst du auf GLM 5.3 Uncensored um.",
      link: "GLM 5.3 Flash Uncensored: Chat und API",
    },
  },
};
