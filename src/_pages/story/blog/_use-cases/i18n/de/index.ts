import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Zurück zum Blog",
    category: "Praxisanleitung",
    readTime: "3 Min. Lesezeit",
    modelsTitle: "Diese Modelle kannst du ausprobieren ({{count}})",
    price: {
      chat: "Richtwert pro Nachricht mit Antwort: {{price}}",
      image: "Pro Bild: {{price}}",
      video: "Richtwert pro Clip: {{price}}",
    },
    step: {
      prepare: "Vorbereiten",
      prompt: "Prompt ausprobieren",
      check: "Ergebnis prüfen",
    },
    action: {
      chat: "Mit {{model}} chatten",
      image: "Bild mit {{model}} erzeugen",
      video: "Video mit {{model}} erzeugen",
    },
    draftPrompt: "Prompt mit {{model}} entwerfen",
    bestLink: "best uncensored llm",
    tryTitle: "Probier es selbst aus",
    browseModels: "Modelle ansehen",
  },
  posts: {
    coding: {
      title: "Unzensierte Modelle für Claude Code im Praxistest",
      description:
        "Wähle für Claude Code ein unzensiertes Modell mit Tool-Aufrufen. Probier es an einer CSV-Funktion aus und prüf die Änderungen mit einem Regressionstest.",
      lead: "Claude Code kann unzensierte Modelle über eine Anthropic-kompatible Schnittstelle nutzen. Ein Modell wie {{model}} unterstützt die Tool-Aufrufe, über die der Agent Dateien liest, Code bearbeitet und Tests startet. Gib ihm zuerst eine kleine Aufgabe mit einem Ergebnis, das du selbst prüfen kannst.",
      workflowTitle: "Ein erster Test mit einem CSV-Export",
      prepare:
        "Erstelle nach einem Kauf einen API-Schlüssel in den Einstellungen. Setze ANTHROPIC_BASE_URL auf die Anthropic-Basis-URL ohne /v1, ANTHROPIC_AUTH_TOKEN auf deinen Schlüssel und ANTHROPIC_MODEL auf {{modelId}}. Nimm ein kleines Repository ohne offene Änderungen. Im verlinkten Einrichtungsartikel findest du weitere Modellparameter für Claude Code.",
      prompt:
        "Lies src/export.ts. Dort entstehen CSV-Zeilen durch Aneinanderhängen von Strings. Schreib zuerst einen Regressionstest mit drei Zeilen: einfacher Text, ein Feld mit Komma und ein Feld mit Anführungszeichen. Führe ihn aus. Bündle dann die Formatierung in toCsvRow(fields). Setz Felder mit Kommas, Anführungszeichen oder Zeilenumbrüchen in Anführungszeichen und verdopple innere Anführungszeichen. Lass die Exporte unverändert. Starte die Tests erneut und zeig mir beide Ergebnisse.",
      check:
        "Lies den Diff und starte die Tests selbst. Der Regressionstest soll mit dem alten Code fehlschlagen und nach der Änderung durchlaufen. Prüfe, ob Änderungen außerhalb des CSV-Exports nötig waren. Bei Problemen mit Tool-Aufrufen findest du supports_tools für die Modell-ID in GET /v1/models.",
      question: "Welches unzensierte Modell eignet sich für Claude Code?",
      answer:
        "Tool-Aufrufe sind Pflicht. Das Kontextfenster muss auch den Code und die Anweisungen des Agenten fassen. Fang mit {{model}} an und gib einem zweiten Modell denselben Regressionstest, wenn du vergleichen willst. GET /v1/models liefert die IDs und den jeweiligen Wert für supports_tools.",
    },
    text: {
      title: "KI-Textgenerator ohne Zensur für Essays und Kommentare",
      description:
        "Schreib mit einer unzensierten KI einen Kommentar, einen Essay oder ein Positionspapier. Gib Thema und Belege vor und prüfe jede Behauptung vor der Veröffentlichung.",
      lead: "Ein unzensierter KI-Textgenerator entwirft Kommentare, Essays und Positionspapiere aus deinem Briefing und deinen Quellen. Öffne einen Chat mit {{model}}, formuliere deine These und gib die belegten Fakten dazu. Lass neue Behauptungen kennzeichnen, damit du sie vor der Veröffentlichung gezielt prüfen kannst.",
      workflowTitle: "Vom Briefing zum fertigen Entwurf",
      prepare:
        "Schreib auf, wen du erreichen willst, was du vertrittst, wie lang der Text sein soll und wie er klingen soll. Nenne zum Schluss, was die Leser tun sollen. Darunter kommen die geprüften Zahlen, Zitate und Quellen.",
      prompt:
        "Schreib für die Lokalzeitung einen Gastbeitrag mit 700 Wörtern. Vertrete die These, dass kostenloses Parken in der Innenstadt enden soll. Sprich Geschäftsleute an, die weniger Kundschaft befürchten. Schreib direkt, respektvoll und ohne Fachjargon. Nutze meine Notizen als Faktenbasis und markiere jede neue Behauptung mit [PRÜFEN]. Beginne mit dem stärksten Gegenargument, entkräfte es im zweiten Absatz und schließe mit einer konkreten Forderung an den Stadtrat.",
      check:
        "Suche nach [PRÜFEN]. Belege oder streiche jede markierte Behauptung. Gleiche die Zahlen mit deinen Quellen ab. Fordere dann eine gezielte Überarbeitung an, etwa ‚Kürze um 15 Prozent, behalte die These bei und mach den dritten Absatz präziser.‘",
      question:
        "Kann ein KI-Textgenerator ohne Zensur auch Sachtexte schreiben?",
      answer:
        "Ja. Mit denselben Chatmodellen kannst du Essays, Kommentare und Positionspapiere entwerfen. Gib die These vor, prüfe die Belege und überarbeite den Schluss, bis er deine Position klar vertritt.",
    },
    roleplay: {
      title: "Venice-Rollenspiel ohne Zensur mit glaubwürdigen Figuren",
      description:
        "Entwirf eine Figur und spiele die erste Szene mit {{model}}. Halte später Namen, Sprechweise und Handlung mit kurzen Notizen zusammen.",
      lead: "{{model}} ist auf Rollenspiele mit eigenen Figuren abgestimmt. Wähle es im Chat, gib der Figur ein kurzes Profil und wirf sie direkt in eine Szene. Halte die wichtigsten Fakten fest, damit Namen, Stimme und Handlung auch in längeren Dialogen zusammenpassen.",
      workflowTitle: "So bleibt die Figur sich treu",
      prepare:
        "Notiere Name, Alter, Rolle, Sprechweise, Ziel und eine Sache, die deine Figur nie tun würde. Dazu kommen Ort, Zeit und die anderen Personen in der Szene. Speichere das Profil, damit du es später wieder einfügen kannst.",
      prompt:
        "Du bist Mara Voss, 52, Hafenmeisterin einer nebligen Küstenstadt im Jahr 1890. Du sprichst in kurzen, trockenen Sätzen und lässt dir keine Angst anmerken. Du willst wissen, wer das Versorgungsschiff versenkt hat. Schreib nur, was Mara sagt und tut. Überlass mir meine Figur. Es ist Mitternacht im Hafenbüro, Regen prasselt gegen die Scheiben. Ich bin ein junger Versicherungsangestellter und komme mit einem durchnässten Kassenbuch herein. Fang an.",
      check:
        "Frag nach zehn Antworten außerhalb der Rolle: ‚Welche Namen, Orte und Fakten haben wir bisher festgelegt?‘ Vergleiche die Liste mit deinen Notizen. Korrigiere Abweichungen in einer kurzen Nachricht und füge das Profil bei Bedarf erneut ein.",
      question: "Wofür eignet sich das Venice-Modell für Rollenspiele?",
      answer:
        "Es ist darauf abgestimmt, in der Figur zu bleiben und die Szene weiterzuspielen. Das allgemeine Venice-Modell eignet sich für Fragen und Alltagsaufgaben. Wechsle im selben Chat zwischen beiden, um zu sehen, wie sie eine eingeführte Figur fortführen.",
    },
    image: {
      title: "Ist {{model}} unzensiert? Bildprompts im Test",
      description:
        "Bei {{model}} greift die Moderation des Anbieters. So testest du Licht, Perspektive und Farben in schnellen Entwürfen aus Textprompts.",
      lead: "{{model}} gehört im Katalog zur Kategorie Open. Der Anbieter moderiert die Eingaben und kann explizite Prompts ablehnen. Das Modell erzeugt aus Text schnell Bildentwürfe. Damit kannst du Licht, Ausschnitt und Farben testen, bevor du dich für ein Motiv entscheidest.",
      workflowTitle: "Ein Motiv, drei gezielte Änderungen",
      prepare:
        "Beschreib im Chat Motiv, Ort, Licht und Bildstil. Lass daraus einen kurzen Bildprompt machen. Öffne über die Modellkarte den Bildgenerator mit {{model}} als Vorauswahl.",
      prompt:
        "Küche eines Leuchtturmwärters im Morgengrauen. Auf dem gusseisernen Herd steht ein Kupferkessel. Dampf im orangefarbenen Streiflicht eines salzverkrusteten Fensters. 35-mm-Foto, geringe Schärfentiefe, gedämpftes Petrol und Bernstein. Keine Menschen, keine Schrift.",
      check:
        "Erzeuge das Bild noch einmal und ändere pro Durchlauf genau eine Sache: erst das Licht, dann die Brennweite, dann die Farben. Heb den Prompt der passenden Fassung auf, damit du denselben Bildaufbau später wieder abrufen kannst.",
      question: "Warum lehnt {{model}} manche Prompts ab?",
      answer:
        "Bei diesem Modell gelten die Regeln des Anbieters. Für Motive mit expliziten Themen findest du in den Modellkarten die Kategorie Unzensiert. Dafür bestätigst du einmal, dass du mindestens 18 bist.",
    },
    video: {
      title: "KI-Videos ohne Zensur mit {{model}}",
      description:
        "Erzeuge mit {{model}} einen kurzen Clip aus einem Textprompt. Plane Kamerafahrt und Dauer und prüfe, welche Details der Clip übernimmt.",
      lead: "{{model}} erzeugt kurze Videoclips aus Textprompts. Die unzensierte Variante lässt mehr Spielraum für düstere Themen und kann explizite Details weiterhin abschwächen. Beschreib eine Handlung, der die Kamera folgen kann, und prüfe nach dem Rendern, ob die Bewegung stimmt.",
      workflowTitle: "Von der Einstellung zum ersten Clip",
      prepare:
        "Leg Motiv, Handlung, Kamerabewegung und Licht fest. Öffne den Videogenerator über die Modellkarte von {{model}}. Wähle zuerst Dauer und Auflösung und füge dann den Prompt ein.",
      prompt:
        "Langsame Kamerafahrt auf eine Frau im regennassen Trenchcoat zu. Über ihr flackert ein Neonschild in einer schmalen Gasse. Sie klappt den Kragen hoch und schaut direkt ins Objektiv. Kaltes Blau und Magenta, Spiegelungen auf nassem Asphalt, Filmkorn.",
      check:
        "Schau den Clip in voller Größe an. Passiert die Handlung genau einmal? Bleiben Gesicht und Hände stabil? Stimmt die Kamerafahrt? Teile komplizierte Abläufe in zwei Einstellungen auf, wenn das Modell die Bewegung wiederholt oder auslässt.",
      question: "Was kann die unzensierte Videovariante noch abschwächen?",
      answer:
        "Auch bei dieser Variante kann der Anbieter explizite Details abschwächen. Vergleiche den fertigen Clip mit deinem Drehplan, vor allem wenn die Handlung von einem bestimmten Detail abhängt.",
    },
  },
};
