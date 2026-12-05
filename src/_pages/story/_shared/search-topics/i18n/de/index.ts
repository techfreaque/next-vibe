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
      title: "Unzensiert chatten ohne Konto",
      description:
        "Teste unzensierte KI ohne E-Mail oder Karte. Erfahre, wie das Gastguthaben funktioniert, wo der Verlauf bleibt und wann du ein Konto brauchst.",
      heading: "Was passiert, wenn mein Gastguthaben aufgebraucht ist?",
      answer:
        "Dein Gastguthaben füllt sich jeden Monat neu auf. Du kannst darauf warten oder ein kostenloses Konto anlegen und bekommst zusätzliche Credits. Der Inkognito-Verlauf bleibt in diesem Browser.",
      link: "Ohne Anmeldung chatten",
    },
    api: {
      title: "Unzensierte LLM-API für die SDKs von OpenAI und Anthropic",
      description:
        "Rufe unzensierte Modelle über die SDKs von OpenAI und Anthropic auf. Mit Modell-IDs, Tokenpreisen, Beispielaufruf und dem Weg zum API-Schlüssel.",
      heading: "Wie sende ich die erste API-Anfrage?",
      answer:
        "Ein Kauf schaltet den API-Zugang frei. Erstelle dann einen Schlüssel, trage die unten genannte Adresse in dein SDK ein und verwende eine ID aus der Tabelle. Für unzensierte Modelle bestätigst du einmalig, dass du mindestens 18 bist.",
      link: "Unzensierte Modelle per API aufrufen",
    },
    platforms: {
      title: "Unzensierte KI im Vergleich: Chat, API und Preise",
      description:
        "Vergleiche unzensierte KI-Plattformen für Gastchat, Rollenspiel und API. Prüfe, wo du ein Konto brauchst, was es kostet und wer deine Daten speichert.",
      heading: "Welche Plattform passt zu meinem Vorhaben?",
      answer:
        "Zum Ausprobieren im Browser eignen sich Anbieter mit Gastzugang. Wenn du eine App entwickelst, prüfe Modell-IDs, Abrechnung und API-Zugang. Für den lokalen Betrieb brauchst du herunterladbare Modellgewichte.",
      link: "Unzensierte KI-Plattformen vergleichen",
    },
    gpt5: {
      title: "OpenAI GPT-5: Modellinfos und Nachfolger",
      description:
        "Die technischen Daten des ursprünglichen GPT-5 und sein Nachfolger bei {{appName}}: Kontext, Eingaben und Preise im direkten Vergleich.",
      heading: "Kann ich das ursprüngliche GPT-5 noch auswählen?",
      answer:
        "Nein. GPT-5 ist bei {{appName}} ausgemustert: Chats und API-Aufrufe mit GPT-5 laufen über den oben genannten Nachfolger. Die Originaldaten bleiben hier zum Nachschlagen. Unzensierte Modelle findest du in der Modellauswahl.",
      link: "GPT-5 und seinen Nachfolger ansehen",
    },
    lustify: {
      title: "Lustify v8: Unzensierte Bilder und Preis pro Bild",
      description:
        "Erzeuge mit Lustify v8 unzensierte Bilder aus Text. Sieh, was ein Bild kostet, welche Eingaben gehen und wie du im Browser ein Porträt erstellst.",
      heading: "Welche Eingabe braucht Lustify v8?",
      answer:
        "Beschreibe Motiv, Licht und Bildausschnitt in einem Textprompt. Lustify v8 erzeugt pro Anfrage ein Bild. Wenn du ein vorhandenes Foto bearbeiten willst, wähle ein Bildbearbeitungsmodell.",
      link: "Lustify v8 und den Bildpreis ansehen",
    },
    venice: {
      title: "Venice Uncensored 1.2: Chat, API-ID und Preis",
      description:
        "Teste Venice Uncensored 1.2 im Chat. Hier stehen der aktuelle Preis, das Kontextfenster, die API-ID und die Unterschiede zur separaten Rollenspielversion.",
      heading: "Welche Venice-Version passt zu mir?",
      answer:
        "Venice Uncensored 1.2 eignet sich für normale Gespräche und Entwürfe. Für längere Dialoge in einer festen Rolle greifst du zur separaten Role-Play-Version. Die passende API-ID steht in den Modelldaten.",
      link: "Modelldaten zu Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 oder V4 Pro? Preis und Kontext im Vergleich",
      description:
        "Vergleiche DeepSeek R1 und V4 Pro bei Preis, Kontext und Schlussfolgern. Sieh, was R1 bei {{appName}} ersetzt und wo es unzensiertes DeepSeek gibt.",
      heading: "Kann ich DeepSeek R1 noch nutzen?",
      answer:
        "R1 ist bei {{appName}} ausgemustert: Chats und API-Aufrufe mit R1 laufen jetzt über DeepSeek V4.1 Flash. Für lange Denkaufgaben nimmst du V4 Pro mit 1 Mio. Tokens Kontext statt 164.000 bei R1. Unzensierte Antworten liefert DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek R1 mit V4 Pro vergleichen",
    },
  },
};
