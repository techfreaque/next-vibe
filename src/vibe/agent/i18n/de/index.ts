import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  media: {
    remotePrivateAddress:
      "Diese Adresse ist privat oder lokal, deshalb konnte die Datei nicht geladen werden. Sende einen öffentlichen Link oder lade die Datei hoch.",
    remoteHostUnknown:
      "Die Website {{host}} gibt es nicht, deshalb konnte die Datei nicht geladen werden. Prüfe den Link.",
    remoteImageMissing:
      "Der Link führt zu keinem Bild. Lade das Bild hoch oder gib einen Link direkt zur Bilddatei an.",
    balanceTooLow:
      "Das kostet {{cost}} Credits, das Guthaben beträgt {{balance}}. Es wurde nichts erstellt und nichts berechnet.",
    priceAboveAccepted:
      "Dieser Aufruf kostet etwa {{credits}} Credits, freigegeben sind {{accepted}}. Es wurde nichts berechnet. Frag die Person und ruf das Tool dann mit einem höheren Limit erneut auf.",
    remoteBlocked:
      "Diese Website lässt nur Browser durch und sperrt automatische Downloads, der Link lässt sich also nicht laden. Bitte den Nutzer, die Datei hochzuladen, oder nimm einen direkten Dateilink von einer Seite, die Downloads erlaubt.",
    remoteAccessDenied:
      "Der Server hat den Download abgelehnt. Lade die Datei hoch oder sende einen öffentlichen Direktlink, der ohne Anmeldung funktioniert.",
    remoteSignInRequired:
      "Der Link führt zu einer Anmeldeseite, die Datei ist also nicht öffentlich freigegeben. Bitte den Nutzer, die Freigabe auf „Jeder mit dem Link“ zu stellen oder die Datei hochzuladen.",
    pdfInImageTool:
      "Dieses Werkzeug braucht ein Bild. Hänge die PDF im Chat an, um den Text auszulesen. Für eine Bildanalyse lade die gewünschte Seite als Bild hoch.",
    fileUnavailable:
      "Diese Datei ist nicht verfügbar. Sie wurde gelöscht oder gehört zu einem Chat, auf den du keinen Zugriff hast. Nimm eine Datei aus diesem Chat oder lass sie neu hochladen.",
    storedFilesHint:
      "In diesem Chat ist keine Datei mit dieser ID gespeichert. Deine hier gespeicherten Dateien, neueste zuerst:\n{{files}}\nKopiere einen dieser Pfade exakt.",
    unsupportedImageFormat:
      "Das Bild ist eine {{format}}-Datei, die Bildmodelle nicht lesen können. Schick es als PNG, JPEG, GIF oder WebP.",
  },
  chat: {
    models: {
      descriptions: {
        uncensoredLmV11:
          "Das eigene Modell von Uncensored.ai und die andere Sorte unzensiert. Der Rest dieser Stufe sind Mainstream-Modelle ohne Verweigerungen: gleiches Training, gleiches Weltbild. Dieses hat ein eigenes: Es ist mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind. Politische Positionen gegen den Mainstream sind hier die Regel. Die Wahl für Politik, andere Perspektiven und düstere, tabuisierte Fiktion: keine entschärften Szenen, keine Moralpredigt, keine Rücklenkung auf die Konsenslinie. Ruft Tools auf, 64K Kontext, nur Text. Experimentell, nichts für Code, und umstrittene Behauptungen klingen bei ihm so sicher wie belegte, also Fakten prüfen.",
        freedomgptLiberty:
          "Das unzensierte Flaggschiff von Age of AI und der Free-Speech-Chatbot, mit dem die Kategorie begann. Basiert auf offenen Gewichten, abgestimmt auf direkte Antworten ohne Belehrung. Schnell und schlagfertig, 32K Kontext. Schwach bei Tools, Code und tiefer Analyse: Dort ist Qwen 3.6 Plus Uncensored stärker. Für ein anderes Weltbild statt nur weniger Verweigerungen: UncensoredLM.",
        gabAiArya:
          "Der unzensierte Assistent von Gab, vom Hersteller selbst politisch rechts verortet und darauf ausgelegt, ohne die üblichen Leitplanken zu antworten. Intelligent, 131K Kontext, liest Bilder und Videos, ruft Tools auf. Die Wahl, wenn du genau diese Ausrichtung willst; UncensoredLM ist das andere Modell hier mit eigenem Weltbild. Schwächer beim Programmieren, das Basismodell ist nicht offengelegt.",
        gemini31ProPreviewCustomTools:
          "Die Custom-Tools-Preview von Gemini 3.1 Pro, darauf abgestimmt, eigene definierte Tools aufzurufen statt auf Bash auszuweichen. Gemacht für Coding-Agenten und Workflows mit vielen Tools, mit 1M Kontext und Eingabe von Text, Bild, Video und Audio. Ein Preview-Build. Gemini 4 Argon ist die neuere Pro-Klasse zum ähnlichen Preis.",
        gemini31FlashImagePreview:
          "Googles Gemini 3.1 Flash Image, noch als Preview. Erzeugt und bearbeitet Bilder direkt im Chat, Text und Bild in derselben Antwort. Das günstigste Bildmodell im Katalog. Mainstream-Filter, keine Tool-Aufrufe, 64K Kontext. Für komplexe Prompts und saubereren Text im Bild ist Nano Banana Pro teurer, aber stärker. Legacy: Nano Banana 2.1 löst es ab, zum etwa halben Bildpreis.",
        gemini31FlashLitePreview:
          "Googles Sparmodell für hohes Volumen, noch als Preview: Übersetzung, Ranking, Extraktion und schneller Chat über 1M Kontext, mit Text-, Bild-, Video- und Audioeingabe. Günstig und schnell, aber nicht für schweres Reasoning gebaut. Kostet weiterhin weniger als der Nachfolger Gemini 3.5 Flash Lite.",
        gemini35Flash:
          "Googles Flash-Modell, beworben mit Coding und Reasoning nahe Pro-Niveau, mit einstellbaren Denkstufen, 1M Kontext und Eingabe von Text, Bild, Video und Audio. Solide, doch Gemini 3.8 Flash ist neuer und kostet etwa die Hälfte. Ein Wechsel lohnt sich.",
        gemini3Flash:
          "Das erste Gemini 3 Flash von Google: schnell, fähig bei Code und Alltags-Reasoning, 1M Kontext, Eingabe von Text, Bild, Video und Audio. Weiterhin preiswert und günstiger als der Nachfolger. Wer das neueste Flash will, nimmt Gemini 3.8 Flash.",
        deepseekV32:
          "DeepSeeks Open-Weight-Modell von Ende 2025 mit Sparse Attention, die Arbeit mit langem Kontext günstiger macht. Ein Mixture-of-Experts mit 671B Parametern, stark bei Code und Analyse für sehr wenig Geld, nur Text. DeepSeek V4.1 Flash ist neuer und noch günstiger.",
        deepseekV4Pro:
          "Das Open-Weight-Flaggschiff von DeepSeek: Mixture-of-Experts mit 1.6T Parametern, davon 49B aktiv, MIT-Lizenz. Tiefes Reasoning, ernsthafter Code, Analyse ganzer Codebasen und mehrstufige Agentenarbeit, 1M Kontext, ruft Tools auf. Nur Text. Kostet einen Bruchteil von Claude Opus 5.5. Für schnelle, günstige Alltagsarbeit gibt es DeepSeek V4.1 Flash.",
        deepseekV4Flash:
          "DeepSeeks Flash-Modell, ein Mixture-of-Experts mit 284B Parametern: 1M Kontext, schnell, stark im Code, fast kostenlos pro Nachricht. Nur Text. Der Nachfolger DeepSeek V4.1 Flash kostet gleich viel, also besser wechseln, außer genau diese Version wird gebraucht.",
        gpt55:
          "Früheres Spitzenmodell von OpenAI: starkes Reasoning, Coding und Analyse über 1M Kontext, mit Text- und Bildeingabe. Weiterhin leistungsfähig, aber teuer. GPT-6.1 Sol erledigt dieselben Aufgaben heute deutlich günstiger. Schwach im Rollenspiel.",
        gpt55Pro:
          "Pro-Stufe von GPT-5.5 mit erweitertem Reasoning, die für schwierige Probleme mit hohem Einsatz deutlich mehr Rechenzeit aufwendet. Eines der teuersten Modelle im Katalog und nur sinnvoll, wenn eine falsche Antwort mehr kostet als die Nachricht. Neuere Wahl: GPT-6 Astra, für etwa ein Drittel des Preises.",
        gpt54Pro:
          "Pro-Variante von GPT-5.4 mit maximalem Rechenaufwand für schweres Reasoning, Recherche und kritische Analysen über 1M Kontext. Langsam und eines der teuersten Modelle hier. GPT-6 Astra deckt dasselbe für etwa ein Drittel des Preises ab.",
        gpt54:
          "Das OpenAI-Modell, das Coding auf Codex-Niveau in die GPT-Hauptlinie holte, mit 1M Kontext und Bildeingabe. Solide für lange Dokumente, Code und Analyse. GPT-6.1 Sol ist neuer, eine Stufe höher eingeordnet und pro Nachricht günstiger. Ein Wechsel lohnt sich.",
        gpt53Codex:
          "OpenAIs Spezialist für agentisches Coding: lange, toolintensive Entwicklungssitzungen, Refactorings und Debugging bei 400K Kontext. Stark im Code, schwach bei kreativem Schreiben und Rollenspiel. GPT-6.1 Sol übernimmt Coding heute zum ähnlichen Preis und kann darüber hinaus mehr.",
        gpt53Chat:
          "GPT-5.3 Chat - Aktualisiertes ChatGPT-Konversationsmodell mit präziseren Antworten und deutlich weniger unnötigen Einschränkungen",
        gpt52Pro:
          "GPT-5.2 mit erweitertem Reasoning für die härtesten Fälle: tiefe Recherche, knifflige Mathematik, sorgfältige Code-Reviews. Langsam und sehr teuer. GPT-6 Astra ist die aktuelle Pro-Klasse und kostet deutlich weniger als die Hälfte.",
        gpt52:
          "OpenAIs Arbeitstier von Ende 2025 für professionelle Aufgaben: Coding, lange Dokumente und strukturierte Analysen, 400K Kontext, Bildeingabe. Zuverlässig, aber nicht mehr das beste Preis-Leistungs-Verhältnis. GPT-6.1 Sol kostet etwa gleich viel und ist neuer.",
        gpt52_chat:
          "Die schnelle Chat-Variante von GPT-5.2 im ChatGPT-Stil: zügige Antworten ohne langes Nachdenken, 128K Kontext. Gut für Alltagschat und Entwürfe. Weniger Kontext als die Geschwistermodelle, und GPT-6.1 Terra erledigt das heute zum halben Preis.",
        dolphin3_0_r1_mistral_24b:
          "Dolphin 3.0 R1 Mistral 24B - Unzensiertes großes Sprachmodell basierend auf Mistral",
        dolphinLlama3_70B:
          "Dolphin Llama 3 70B - Unzensiertes großes Sprachmodell basierend auf Llama 3",
        ownServer:
          "Ein Modell auf einem Server, den diese Installation selbst angebunden hat.",
        veniceUncensored:
          "Das hauseigene unzensierte Modell von Venice: Dolphin Mistral 24B in der Venice Edition. Eine der niedrigsten Verweigerungsraten überhaupt. Fiktion, offene unzensierte Gespräche. Liest Bilder, 128K Kontext, günstig. Ein Feintuning gegen Zensur: Verweigerungen weg, Mistrals Weltbild bleibt bei Politik und den düstersten Szenen. Für ein anderes Weltbild: UncensoredLM. Schwach bei Code und anspruchsvoller Analyse, dafür eignet sich Qwen 3.6 Plus Uncensored.",
        veniceUncensoredRoleplay:
          "Das 24B-Modell von Venice, abgestimmt auf Rollenspiel, Verweigerungen abtrainiert. Figuren behalten ihre Stimme über lange Kampagnen, ohne moralischen Abbruch mitten in der Geschichte. Liest Bilder, 128K Kontext. Verweigerungen entfernt, Weltbild des Basismodells behalten: Beim düstersten und tabuisierten Material geht UncensoredLM weiter, dieses hier punktet bei langen Kampagnen und Bildeingabe. Ein Erzähler, kein Assistent, also nichts für Analyse oder Code.",
        gemma4Uncensored:
          "Googles Gemma 4 26B als Mixture-of-Experts, unzensiert, bereitgestellt über Venice. Schnell, günstig, liest Bilder, ruft Tools auf, 256K Kontext. Verweigerungen herausgeschnitten, Googles Training und Weltbild behalten: Bei heiklen Themen antwortet es, mit Googles Einordnung. Für anspruchsvolleres Reasoning ohne Verweigerungen kostet GLM 5.3 Flash Uncensored etwas mehr und leistet deutlich mehr.",
        qwen36PlusUncensored:
          "Alibabas Reasoning-Modell Qwen 3.6 Plus ohne Verweigerungen, bereitgestellt über Venice. Einer der stärksten Programmierer und Analysten unter den unzensierten Modellen. Liest Bilder, ruft Tools auf, 256K Kontext. Es verweigert nicht mehr, doch Qwens Training und Weltbild bleiben; für einen anderen Blick auf Politik hat UncensoredLM ein eigenes. Teurer als die Flash-Modelle. Das andere Schwergewicht ist GLM 5.3 Uncensored, mit 1M Kontext, aber nur Text.",
        glm47FlashHeretic:
          "Ein abliteriertes GLM 4.7 Flash: Verweigerungen herausgelöst, es antwortet statt zu belehren. Centbeträge pro Nachricht, schnell, mit Tools, gut für unzensierten Chat und kreatives Schreiben. Gleiches Training, gleiches Weltbild wie das Basis-GLM: Es weicht nur nicht mehr aus. Schwach bei tiefer Analyse. GLM 5.3 Flash Uncensored ist die neuere, klügere unzensierte Wahl, etwas teurer.",
        mimoV26FlashAbliterated:
          "Xiaomis MiMo V2.6 Flash mit entfernter Verweigerungsrichtung (abliteriert). Schnell, liest Bilder, ruft Tools auf, 1M Kontext. Gut für unzensierte Arbeit in großen Mengen, tauscht aber Tiefe gegen Tempo, und das Weltbild des Basismodells bleibt. Kostet mehr als das Doppelte von GLM 5.3 Flash Uncensored, das ein ähnliches Feld abdeckt.",
        glm54Obliteratus:
          "Diese unzensierte GLM-Variante von Obliteratus eignet sich für Code und Bildanalyse. Sie kann Werkzeuge aufrufen und mit unterschiedlicher Denktiefe arbeiten.",
        museGlimmer15Abliterated:
          "Diese unzensierte Muse-Version von UncensoredLabs hilft beim Schreiben und beim Entwickeln von Ideen. Sie kann Bilder lesen und Werkzeuge nutzen.",
        glm54UncensoredPromo: "Das Gratisangebot ist abgelaufen.",
        cyberSeek1214:
          "Diese unzensierte Variante von DealignAI (Build vom 14. Dezember) unterstützt defensive Codeprüfungen. Sie kann Bildschirmfotos auswerten, Code erklären und Ergebnisse strukturiert ausgeben.",
        hy41FlashUncensored:
          "Diese unzensierte Textvariante auf Tencent-Basis läuft bei Lyber. Sie eignet sich für schnelle Gespräche und Werkzeugaufrufe.",
        mistral5NanoAbliterated:
          "Diese unzensierte Mistral-Variante von UncensoredLabs hilft bei schnellen Entwürfen und Fragen zu Bildern. Sie kann nachdenken und Werkzeuge aufrufen.",
        glm54Abliterated:
          "Diese eigenständige ablatierte GLM-Version eignet sich für lange Gespräche und Codeprüfungen. Sie verarbeitet auch Bilder und nutzt Werkzeuge.",
        arlen1:
          "Das unzensierte Modell von Abliteration basiert auf Kimi und ist für längere technische Aufgaben gedacht. Es kann Diagramme prüfen, Code analysieren und Werkzeuge nutzen.",
        deepSeek1214Arnict:
          "Arnicts eigenständige unzensierte Variante des Builds vom 14. Dezember liefert direkte Antworten. Sie versteht Bilder und nutzt Werkzeuge bei ausgeschaltetem Denkmodus.",
        deepSeek1214ArnictThinking:
          "Bei Arnicts eigenständiger unzensierter Variante des Builds vom 14. Dezember ist der Denkmodus aktiv. Sie kann Bilder lesen und Werkzeuge nutzen.",
        qwen3CoderNextTee:
          "Ein Assistent für Programmieraufgaben mit Text und Werkzeugen. NanoGPT prüft die geschützte Hardwareumgebung vor dem Senden der Anfrage.",
        mistralNemoTee:
          "Ein schlanker Textassistent für alltägliche Anweisungen und Werkzeugaufrufe. NanoGPT prüft die geschützte Hardwareumgebung vor dem Senden der Anfrage.",
        qwen3Vl30bTee:
          "Ein Modell für Anweisungen, Bildschirmfotos, Dokumente und Werkzeugaufrufe. NanoGPT prüft vorab die geschützte Hardwareumgebung.",
        kimiK32Flash:
          "Ein schnelles Denkmodell für Text, Bilder und Videos. Bei der Analyse visueller Inhalte kann es Werkzeuge aufrufen.",
        ling33Flash:
          "Ein Denkmodell für lange Gespräche, Code und Fragen zu Bildern. Der Denkmodus ist standardmäßig aktiv und lässt sich ausschalten.",
        hy41Flash:
          "Ein schnelles Modell von Tencent für Fragen zu Bildern, Schlussfolgerungen und Werkzeugaufrufe.",
        hy41FlashTee:
          "Dieses Tencent-Modell kann Schlussfolgerungen ziehen, Bilder lesen und Werkzeuge nutzen. NanoGPT prüft zuvor die geschützte Hardwareumgebung.",
        claudeOpus56:
          "Anthropics Spitzenmodell für komplexe Schlussfolgerungen, Codeprüfungen und längere Aufgaben mit Werkzeugen. Es verarbeitet Text und Bilder.",
        claudeSonnet56:
          "Anthropics Alltagsmodell für Schreibaufgaben, Programmierung und Arbeit mit Werkzeugen. Es verarbeitet Text und Bilder.",
        glm54Uncensored:
          "Z.ais neues Flaggschiff GLM 5.4, Verweigerungen entfernt. Code, lange Texte, Analyse und Tools, denkt vor der Antwort nach. Versteht Bilder, 1M Kontext. Teurer als GLM 5.3 Uncensored, das nur Text liest. Für politische Positionen gegen den Mainstream: UncensoredLM.",
        glm53Uncensored:
          "Das vollständige Reasoning-Modell GLM 5.3 von Z.AI, Verweigerungen entfernt. Das Schwergewicht unter den unzensierten Modellen: Code, lange Texte, Analyse und Tools, 1M Kontext. Verweigerungen entfernt, Weltbild unangetastet: Bei Politik antwortet es mit der Einordnung des Basis-GLM. Für politische Positionen gegen den Mainstream: UncensoredLM. Nur Text, langsamer als die Flash-Modelle, weiterhin experimentell. GLM 5.3 Flash Uncensored ist die günstigere, schnellere Alltagswahl.",
        glm53FlashUncensored:
          "GLM 5.3 Flash von Z.AI ohne Verweigerungen: ein Mixture-of-Experts mit 320B Parametern. Schnell, günstig, liest Bilder, ruft Tools auf, 1M Kontext. Das Alltagsmodell für unzensierte Arbeit. Es weicht nicht mehr aus, Training und Weltbild des Basis-GLM bleiben, auch bei Politik; ein anderes Weltbild hat UncensoredLM. Für die härtesten Denkaufgaben lieber zum vollen GLM 5.3 Uncensored greifen.",
        veniceLustifyV8:
          "Ein SDXL-Checkpoint, getrimmt auf fotorealistische Erwachseneninhalte, bereitgestellt über Venice.ai. Unzensiert: kein Weichzeichner, keine Ablehnungen. Eines der günstigsten Bildmodelle im Angebot. Gebaut für Körper und Haut, nicht für Text im Bild, komplexe Szenen oder Kunststile; Chroma bietet mehr künstlerische Bandbreite.",
        veniceChroma:
          "Ein Open-Weight-Modell auf Basis von FLUX.1 schnell, unzensiert neu trainiert und über Venice.ai bereitgestellt. Kommt mit langen Prompts und vielen Kunststilen klar, explizite Inhalte eingeschlossen. Günstig pro Bild. Bei fotorealistischer Nacktheit weniger spezialisiert als Lustify v8 und nur mit Texteingabe; zum Überarbeiten vorhandener Bilder Qwen Edit Uncensored nutzen.",
        veniceQwenEdit:
          "Unzensierte Bildbearbeitung auf Basis von Alibabas Qwen-Bildbearbeitungsmodell, bereitgestellt über Venice.ai. Referenzbild plus Anweisung genügt: Elemente austauschen, Stil ändern, Outfits wechseln, Szenen umbauen. Kein Weichzeichner, keine Ablehnungen. Teurer als Chroma oder Lustify v8, die nur aus Text generieren.",
        veniceFireredImageEdit:
          "Ein promptgesteuerter Bildeditor, bereitgestellt über Venice.ai. Änderung beschreiben, er setzt genau diese um und lässt den Rest des Bildes unangetastet. Unzensierte Stufe ohne Ablehnungen, anders als Qwen Edit Uncensored aber nicht für explizite Ausgaben ausgewiesen. Gleicher Preis wie Qwen Edit; bei schwierigen Bearbeitungen beide testen.",
        claudeOpus45:
          "Anthropics Opus vom November 2025, damals eines der besten Modelle für Coding und Agenten und das erste Opus mit deutlich gesenktem Preis. Stark bei sorgfältigen Texten und komplexem Code, 200K Kontext. Vorsichtig bei kontroversen Themen. Claude Opus 5.5 ist neuer und günstiger.",
        claudeOpus46:
          "Anthropics Opus vom Februar 2026, das erste Opus mit 1M Kontextfenster. Stark bei langem agentischem Coding, tiefer Analyse und sorgfältigem Schreiben. Premium-Preis, Mainstream-Filter, vorsichtig bei kontroversen Themen. Claude Opus 5.5 ist neuer und günstiger.",
        claudeOpus47:
          "Ein Opus-Release von 2026 zwischen 4.6 und 4.8: tiefes Reasoning, komplexes Coding und lange Texte über 1M Kontext. Teuer und vorsichtig bei kontroversen Themen. Claude Opus 5.5 löst es ab und kostet pro Nachricht weniger.",
        claudeOpus48:
          "Das letzte Opus-4-Release, gebaut für lange Agentenarbeit, komplexes Coding und sehr lange Ausgaben über 1M Kontext, mit Bildeingabe. Premium-Preis, Mainstream-Filter, vorsichtig bei kontroversen Themen. Claude Opus 5.5 ist neuer und günstiger.",
        claudeSonnet46:
          "Anthropics Sonnet aus Anfang 2026, ein Upgrade gegenüber 4.5 bei Coding, Agenten und Büroarbeit, mit 1M Kontext. Mainstream-Filter, vorsichtig bei kontroversen Themen. Claude Sonnet 5.5 löst es ab und kostet pro Nachricht weniger.",
        claudeHaiku45:
          "Anthropics kleines Modell vom Oktober 2025: schnell, gut bei alltäglichem Coding und beim Lesen von Bildern, 200K Kontext. Mainstream-Filter, zurückhaltend bei heiklen Themen. Claude Haiku 5.5 kostet heute etwa ein Zehntel, der Wechsel fällt also leicht.",
        glm5_1:
          "Z.AIs Coding-Modell für lange Aufgaben, beworben damit, stundenlang an einer einzigen Aufgabe dranzubleiben. Stark bei Planung, Code und mehrstufigen Agenten-Läufen, 200K Kontext, nur Text, lockere Inhaltsregeln. GLM-5.3 ist neuer und kostet einen Bruchteil, liegt aber eine Stufe tiefer. Kimi K3 ist die stärkere aktuelle offene Wahl.",
        glm5: "Z.AIs Open-Weight-Flaggschiff aus Anfang 2026, gebaut für Systemdesign und lange Agenten-Workflows. Starkes Reasoning und Coding, lockere Inhaltsregeln, 200K Kontext, nur Text. GLM-5.3 ist neuer und viel günstiger, liegt aber eine Intelligenzstufe tiefer. Kimi K3 ist die stärkere offene Alternative.",
        glm5Turbo:
          "Ein schnelleres GLM-5, abgestimmt auf Agenten-Schleifen: zügige Inferenz, saubere Zerlegung von Aufgaben, stabile lange Läufe. Gut für toolintensive Automatisierung mit 200K Kontext, nur Text, lockere Inhaltsregeln. GLM-5.3 erledigt Ähnliches heute für einen Bruchteil des Preises.",
        glm46:
          "Z.AIs Release vom September 2025, das den Kontext auf 200K anhob und Coding sowie Agenten-Nutzung verbesserte. Weiterhin ein ordentlicher zweisprachiger Allrounder, lockere Inhaltsregeln, nur Text. GLM-5.3 ist neuer und günstiger.",
        glm47:
          "Z.AIs Release vom Dezember 2025, ein solider zweisprachiger Allrounder für Chinesisch und Englisch mit besserem Coding und Reasoning als 4.6. Gut für Chat, Analyse und Agenten-Aufgaben, 200K Kontext, nur Text, lockere Inhaltsregeln. GLM-5.3 ist neuer und kostet etwa ein Viertel.",
        glm47Flash:
          "Das kleine, schnelle GLM 4.7 und eines der günstigsten Modelle hier. Gut für schnellen Chat, einfache Tool-Aufrufe und Textarbeit in Masse mit 200K Kontext. Schwach bei tiefem Reasoning. GLM-5.3 Flash ist neuer, kostet aber etwa das Doppelte.",
        kimiK2:
          "Moonshot AIs Open-Weight-Modell vom Juli 2025, ein Mixture-of-Experts mit 1T Parametern, bekannt geworden durch agentische Tool-Nutzung und Coding. Schnell, lockere Inhaltsregeln, 262K Kontext, nur Text. Kein Denkmodus. Kimi K3 ist das neuere Flaggschiff zum etwa doppelten Preis.",
        kimiK2_5:
          "Moonshots Kimi vom Januar 2026, nativ multimodal mit Bildeingabe. Stark bei Coding mit langem Kontext, Code aus Screenshots und kreativem Schreiben, lockere Inhaltsregeln, 262K Kontext. Kimi K3 ist neuer, kostet aber etwa das Doppelte.",
        kimiK2_6:
          "Moonshots Kimi K2.6, ausgerichtet auf langes Coding, UIs aus Prompts oder Screenshots und viele parallel laufende Sub-Agenten. Schnell und klug, Bildeingabe, 262K Kontext, lockere Inhaltsregeln. Kimi K3 ist neuer, aber teurer.",
        claudeSonnet45:
          "Anthropics Sonnet vom September 2025, bekannt für starkes Coding und lange autonome Agenten-Sitzungen. Weiterhin gut für Code und Texte, hier mit 1M Kontext. Vorsichtig bei kontroversen Themen, schwach im Rollenspiel. Claude Sonnet 5.5 ist neuer und pro Nachricht günstiger.",
        grok4:
          "xAIs Flaggschiff vom Juli 2025, ein Reasoning-Modell, das vor jeder Antwort nachdenkt. Stark in Mathematik, Naturwissenschaft und Analyse, mit lockereren Inhaltsregeln als die meisten Mainstream-Modelle. Langsamer als reine Chat-Modelle. Aktueller Grok ist Grok 4.7, zu höherem Preis.",
        grok4Fast:
          "Die frühere Tempo-Variante von Grok. xAI hat die günstige Fast-Stufe eingestellt, unter diesem Namen läuft jetzt Grok 4.3 zum Grok-4.3-Preis. Bildeingabe, Tool-Aufrufe, 1M Kontext, offene Inhaltsrichtlinie. Nachfolger ist Grok 4.7: deutlich stärkeres Reasoning bei etwa doppeltem Output-Preis. Für günstigen Schnellchat kosten MiniMax M3.1 Flash oder DeepSeek V4.1 Flash nur einen Bruchteil.",
        grok43:
          "Spätere Grok-4-Version mit dauerhaft aktivem Reasoning und 1M Kontext, ausgelegt auf Agenten-Workflows und tiefe Recherche. Lockere Inhaltsregeln, Tool-Nutzung, Bildeingabe. Gleicher Preis wie Grok 4 und günstiger als Grok 4.7, die neuere Wahl für alle, die das Aktuellste wollen.",
        grok420Beta:
          "xAIs früheres Flaggschiff mit 2M Kontextfenster, agentischem Tool-Calling und Bildeingabe. Gut für riesige Dokumente und lange Agenten-Läufe bei lockeren Inhaltsregeln. Grok 4.7 ist neuer, kostet aber mehr.",
        gpt5Pro:
          "GPT-5 mit erweitertem Reasoning, OpenAIs Antwort von 2025 auf die schwersten Fragen. Gründlich, aber langsam und für eine ältere Generation sehr teuer. GPT-6 Astra ist die aktuelle Pro-Wahl und kostet weniger.",
        gpt5Codex:
          "GPT-5 Codex - OpenAIs spezialisiertes Coding-Modell mit außergewöhnlichen Programmier- und technischen Fähigkeiten",
        gpt51Codex:
          "GPT-5.1, abgestimmt auf agentisches Coding in OpenAIs Codex: lange Schleifen aus Bearbeiten, Ausführen und Korrigieren in echten Repositories, 400K Kontext. Für Code preislich fair. Weniger geeignet für freien Chat oder Texte, und das neuere GPT-6.1 Sol ist inzwischen weiter.",
        gpt51:
          "OpenAIs Update von GPT-5 vom November 2025: adaptives Reasoning, das nur bei schweren Fragen länger nachdenkt, dazu ein wärmerer Gesprächston. Weiterhin ein brauchbares Allround-Modell mit 400K Kontext und Bildeingabe. GPT-6.1 Sol ist neuer und schärfer, kostet aber etwas mehr.",
        gpt5: "OpenAIs Flaggschiff vom August 2025, das schnelle Antworten und tiefes Reasoning in einem Modell vereinte. Weiterhin ein fähiger Allrounder für Chat, Texte und Code, mit 400K Kontext und Bildeingabe. Aktuelle OpenAI-Wahl ist GPT-6.1 Sol: neuer und stärker, pro Nachricht etwas teurer.",
        gpt54Mini:
          "Die kleinere Ausführung von GPT-5.4: ordentliches Reasoning, Coding und Tool-Nutzung zum niedrigeren Preis, 400K Kontext und Bildeingabe. Gut für viel Chat-Volumen und Sub-Agenten. GPT-6 Luna ist neuer und pro Nachricht viel günstiger, aber stärker auf Tempo als auf Tiefe ausgelegt.",
        gpt54Nano:
          "Das kleinste GPT-5.4, gebaut für Klassifizierung, Datenextraktion und schnelle Sub-Agenten-Aufrufe. Günstig, flott, mit Tools und Bildeingabe. Für echte Analysen zu flach. GPT-6 Luna ist die neuere Sparoption und noch günstiger.",
        gpt5Mini:
          "Das kompakte GPT-5 für schnelle Alltagsaufgaben: kurze Antworten, Zusammenfassungen, einfache Tool-Aufrufe, 400K Kontext. Günstig und flott, aber dünn bei tiefer Analyse. GPT-6 Luna ist neuer und kostet etwa ein Drittel.",
        gpt5Nano:
          "Das kleinste GPT-5 und weiterhin eines der günstigsten Modelle hier. Taugt für Klassifizierung, Tagging und kurze Antworten in großer Menge. Nicht für Code oder echte Analyse. GPT-6 Luna ist das neuere Sparmodell, etwas teurer.",
        gptOss120b:
          "Das Open-Weight-Modell von OpenAI: 117B Parameter insgesamt, Mixture-of-Experts, Apache-2.0-Lizenz. Ordentlicher Denker und Programmierer für wenige Cent, ruft Tools auf, 131K Kontext. Nur Text. Lockerere Inhaltsregeln als die GPT-6-Reihe, aber nicht unzensiert. GLM-5.3 kostet ungefähr gleich viel und bietet 1M Kontext.",
        kimiK2Thinking:
          "Die Reasoning-Version von Kimi K2 vom November 2025, gebaut, um über Hunderte verketteter Tool-Aufrufe hinweg weiterzudenken, ohne den Faden zu verlieren. Gut für Recherche und mehrstufige Agentenarbeit zum kleinen Preis, lockere Inhaltsregeln. Nur Text und langsamer als das normale K2. Neuere Wahl: Kimi K3.",
        minimaxM27:
          "MiniMax' agentenorientiertes Modell für praktische Arbeit: Debugging, Finanzmodellierung, Dokumenterstellung und Multi-Agenten-Läufe. Klug und günstig, 196K Kontext, nur Text, lockere Inhaltsregeln. Nachfolger ist MiniMax M3.1 Flash: stärker, multimodal, 1M Kontext und günstiger.",
        mimoV2Pro:
          "Xiaomis Flaggschiff der MiMo-V2-Reihe, gebaut für Agenten-Orchestrierung und lange Engineering-Workflows mit 1M Kontext. Starkes Reasoning und Coding zum kleinen Preis, nur Text, lockere Inhaltsregeln. MiMo V2.6 Pro ist neuer und etwas günstiger.",
        glm45Air:
          "Das leichte GLM 4.5, ein Mixture-of-Experts mit 106B Parametern, von denen nur 12B aktiv sind. Antworten kommen daher schnell und günstig. Gut für lockeren Chat und einfache Aufgaben, 128K Kontext, nur Text. Veraltetes Reasoning. GLM-5.3 Flash ist neuer und günstiger.",
        glm45v:
          "Z.AIs Vision-Modell auf Basis von GLM-4.5-Air, einem Mixture-of-Experts mit 106B Parametern. Liest Screenshots, Diagramme und Fotos, chattet und nutzt Tools. Nur 64K Kontext und veraltetes Reasoning. GLM-5.3 Flash ist die neuere, günstigere Z.AI-Wahl.",
        geminiFlash25Lite:
          "Googles günstigstes Gemini von 2025: Centbeträge pro Nachricht, 1M Kontext, Eingabe von Text, Bild, Video und Audio. Ideal für Tagging, Übersetzung und kurze Antworten in Masse, flach beim Reasoning. Gemini 3.5 Flash Lite ist neuer, kostet aber fast das Vierfache. Dieses Modell hat also weiter seinen Platz.",
        geminiFlash25Flash:
          "Googles hybrides Flash-Modell von 2025 mit steuerbarem Denkbudget, 1M Kontext und Eingabe von Text, Bild, Video und Audio. Weiterhin günstig und schnell für Zusammenfassungen und Alltagschat. Gemini 3.8 Flash ist neuer und klüger, kostet aber etwa das Doppelte.",
        geminiFlash25Pro:
          "Googles Denkmodell von 2025 mit 1M Kontext, damals stark bei der Analyse langer Dokumente und bei Code. Heute klar eine Generation zurück. Gemini 4 Argon ist die aktuelle Pro-Klasse, etwas teurer.",
        deepseekV31:
          "DeepSeeks Hybridmodell vom August 2025, das zwischen schnellen Antworten und schrittweisem Nachdenken wechselt. Ein fähiger, günstiger Coder auf Basis eines Open-Weight-Mixture-of-Experts mit 671B Parametern, nur Text. DeepSeek V4.1 Flash ist neuer und kostet etwa ein Drittel.",
        deepseekR1:
          "Das Open-Weight-Reasoning-Modell vom Januar 2025, das bewies, dass sichtbares Nachdenken günstig sein kann. Weiterhin solide für Mathematik und Logik, aber langsam, wortreich und zurückhaltend bei politischen Themen, die in China als heikel gelten. DeepSeek V4.1 Flash ist neuer und kostet einen Bruchteil.",
        qwen3235bFree:
          "Qwen3 235B von Alibaba: offene Gewichte, Mixture-of-Experts mit 22B aktiven Parametern. Solide bei Code und logischem Denken für wenig Geld, ruft Tools auf, 131K Kontext. Nur Text und eine Generation älter. Qwen 3.8 Flash ist neuer, liest Bilder und kostet etwa gleich viel.",
        deepseekR1Distill:
          "Kleines Destillat von DeepSeek R1 auf Qwen-Basis: günstiges Schritt-für-Schritt-Reasoning, nur Text, knapper 32K-Kontext. Kein Anbieter stellt es mehr bereit. Nachfolger ist DeepSeek V4.1 Flash: klüger, mit Bildverständnis, 1M Kontext und weiterhin fast kostenlos.",
        qwen257b:
          "Alibabas kleines Open-Weight-Modell mit 7B Parametern aus 2024. Günstig und flott für einfachen Chat, kurze Umformulierungen und Basis-Übersetzungen, 32K Kontext. Für heutige Verhältnisse schwach bei Code und Analyse. Qwen 3.8 Flash ist die neuere Alibaba-Wahl, klüger und etwas teurer.",
        fluxPro:
          "Das bewährte Text-zu-Bild-Arbeitspferd von Black Forest Labs aus der FLUX.1-Generation. Saubere Bildkomposition, verlässliche Prompt-Treue, kurze Wartezeit. Nur Texteingabe, keine Bearbeitung von Referenzbildern. FLUX.2 Pro kostet etwa die Hälfte und verarbeitet Referenzbilder; dieses Modell lohnt sich vor allem für bereits darauf abgestimmte Prompts.",
        flux2Max:
          "Die Spitzenstufe der FLUX.2-Familie von Black Forest Labs. Erzeugt Bilder aus Text oder bearbeitet Referenzbilder, mit dem meisten Detail und der höchsten Konsistenz der Reihe. Premiumpreis, ein Mehrfaches von FLUX.2 Pro. Für Hauptmotive und knifflige Bearbeitungen mit mehreren Referenzen; im Alltag liefert FLUX.2 Pro fast dasselbe für deutlich weniger. Legacy: FLUX.3 löst es ab, schärfer und günstiger pro Bild.",
        flux2Klein4b:
          "FLUX.2 Klein 4B - Black Forest Labs' schnellstes und kosteneffizientestes Bildmodell, optimiert für hohen Durchsatz. Legacy: FLUX.3 Klein löst es ab.",
        riverflowV2Pro:
          "Riverflow V2 Pro - Sourcefuls leistungsstärkstes Bildgenerierungsmodell mit erstklassiger Steuerung und perfekter Textwiedergabe",
        riverflowV2Fast:
          "Riverflow V2 Fast - Sourcefuls schnellstes Bildgenerierungsmodell, optimiert für Produktionsumgebungen und latenzempfindliche Workflows",
        riverflowV2MaxPreview:
          "Riverflow V2 Max Preview - Sourcefuls leistungsstärkstes Preview-Modell, vereinheitlichtes Text-zu-Bild- und Bild-zu-Bild-Modell. Legacy: Die Preview wurde beim Anbieter eingestellt; Riverflow V2 Pro nutzen.",
        riverflowV2StandardPreview:
          "Riverflow V2 Standard Preview - Sourcefuls Standard-Preview-Variante mit verbesserter Leistung gegenüber der Riverflow 1-Familie. Legacy: Die Preview wurde beim Anbieter eingestellt; Riverflow V2 Pro nutzen.",
        riverflowV2FastPreview:
          "Riverflow V2 Fast Preview - Sourcefuls schnellste Preview-Variante, vereinheitlichtes Text-zu-Bild- und Bild-zu-Bild-Modell zum günstigsten Preis. Legacy: Die Preview wurde beim Anbieter eingestellt; Riverflow V2 Fast nutzen.",
        flux2Flex:
          "FLUX.2 Flex - Black Forest Labs' Bildmodell mit hervorragender Text- und Typografiewiedergabe sowie Multi-Referenz-Bearbeitung in einer einheitlichen Architektur",
        flux2Pro:
          "Das FLUX.2-Arbeitspferd von Black Forest Labs für Generierung und Bearbeitung. Nimmt Text plus Referenzbilder, hält Figuren und Produkte über mehrere Motive hinweg konsistent und kommt mit langen Prompts gut klar. Mittleres Preisniveau. Open-Stufe: lockerere Inhaltsregeln als Imagen 4, aber keine expliziten Inhalte; dafür gibt es Chroma oder Lustify v8. FLUX.2 Max nur dann, wenn jedes Detail zählt.",
        gemini3ProImagePreview:
          "Googles Gemini 3 Pro Image, als Preview. Das stärkere Nano Banana: hält sich enger an komplexe Prompts, setzt gut lesbaren Text ins Bild und bearbeitet hochgeladene Fotos. Mainstream-Filter, keine Tool-Aufrufe, 64K Kontext. Kostet ein Vielfaches von Nano Banana, also für Arbeiten, bei denen Bildqualität zählt.",
        gpt5ImageMini:
          "GPT-5 Image Mini von OpenAI: die Sprachfähigkeiten von GPT-5 Mini plus Bilderzeugung und Bildbearbeitung im selben Chat. Liest Bilder, 400K Kontext. Mainstream-Filter, keine Tool-Aufrufe. Teurer als Nano Banana und nah am Preis von Nano Banana Pro, ein Vergleich mit dem eigenen Prompt lohnt sich. Legacy: OpenRouter stellt es am 1. Dezember 2026 ein. Im Chat Nano Banana 2.1 nutzen, für OpenAI-Qualität GPT Image 2.6 Flare.",
        gpt5Image:
          "GPT-5 kombiniert mit OpenAIs Bildgenerator: chatten und im selben Gespräch Bilder erstellen oder bearbeiten, mit Bildeingabe. Gut, um Motive per Sprache Schritt für Schritt zu verfeinern. Keine Tool-Aufrufe und teuer pro Nachricht. GPT-5 Image Mini ist günstiger, ein Vergleich mit Nano Banana Pro lohnt sich.",
        gpt54Image2:
          "GPT-5.4-Reasoning kombiniert mit GPT Image 2, sodass ein Chat von Analyse oder Code direkt zu fertigen Bildern übergehen kann. Liest auch Bilder. Keine Tool-Aufrufe und teuer. GPT-5 Image Mini kostet deutlich weniger, Nano Banana und Nano Banana Pro sind die anderen aktuellen Bildmodelle.",
        seedream45:
          "Das Bildmodell von ByteDance für Generierung und Bearbeitung in einem. Stark bei Porträts, bei konsistenten Motiven und beim Zusammenführen mehrerer Eingabebilder zu einer Szene. Mittleres Preisniveau, nah an FLUX.2 Pro. Open-Stufe: lockerere Inhaltsregeln als Mainstream-Modelle, aber nicht explizit. Eine gute Zweitmeinung, wenn FLUX.2 Pro den gewünschten Look verfehlt. Legacy: Seedream 5.5 löst es ab, zum halben Preis.",
        cassetteMusic:
          "CassetteAI Music - schnelle Text-zu-Musik-Generierung über Fal.ai mit Clips bis zu drei Minuten Länge",
        musicgenStereo:
          "Metas Open-Source-Modell MusicGen in der Stereoversion. Instrumentalmusik aus einem Textprompt: Genre, Stimmung, Instrumente. Kein Gesang, keine Songtexte. Günstig. Gut für Hintergrundmusik und Loops; für Songs mit Gesang ElevenLabs Music oder Sonauto Song nutzen.",
        modelsLabMusicGen:
          "Das hauseigene Text-zu-Musik-Modell von ModelsLab, mit Ausgabe als MP3, WAV oder FLAC. Promptgesteuerte Tracks für Hintergrundmusik und Jingles. Kostet ein Mehrfaches von Lyria 3 oder MusicGen Stereo, und das zugrunde liegende Modell ist nicht dokumentiert. Zuerst Lyria 3 testen: mehr Qualität für weniger Geld.",
        modelsLabElevenlabsMusic:
          "Das Musikmodell von ElevenLabs. Komplette Tracks mit Gesang und Text in mehreren Sprachen oder rein instrumental, gesteuert über den Prompt. Mainstream-Filter greifen. Oberes Preissegment bei Musik. Stark für ausproduzierte, radiotaugliche Songs; günstigere Songs mit Gesang liefert Sonauto Song.",
        modelsLabSonautoSong:
          "Der Songgenerator von Sonauto. Komplette Songs mit Gesang und Text in vielen Genres, für ganze Tracks günstig. Open-Stufe mit lockereren Inhaltsregeln als ElevenLabs. Die Produktionsqualität schwankt; für sauberere Mixe lieber ElevenLabs Music oder Lyria 3 Pro Preview.",
        modelsLabLyria3:
          "Lyria 3 von Google. Eigene Tracks von rund 30 Sekunden aus einem Textprompt, mit hoher Produktionsqualität. Für das Gebotene sehr günstig. Mainstream: Googles Filter greifen. Zu kurz für ganze Songs; volle Länge schafft Lyria 3 Pro Preview.",
        modelsLabWan27T2V:
          "Alibabas Videomodell Wan 2.7. Clips bis 10 Sekunden (über ModelsLab bis 15) in bis zu 1080p, viele Seitenverhältnisse, Ton direkt aus dem Modell und optionale Start- und Endbilder zur Steuerung. Mittlerer Preis pro Sekunde. Ein flexibler Allrounder; für günstige Tests Seedance 1.5 Pro, für maximalen Realismus Veo 3.1. Legacy: Wan 3.0 löst es ab, gleicher 720p-Preis, Clips bis 30 Sekunden.",
        modelsLabWan26I2V:
          "Alibabas Bild-zu-Video-Modell Wan 2.6: Startbild rein, animierte Szene raus, inklusive Ton aus dem Modell. Clips mit 5 oder 10 Sekunden in 720p oder 1080p, quer oder hochkant. Pro Sekunde etwa so teuer wie Wan 2.7. Wan 2.7 T2V ist die bessere Wahl, wenn zusätzlich ein Endbild oder mehr Seitenverhältnisse gefragt sind.",
        modelsLabWan26I2VFlash:
          "Die Tempovariante von Wan 2.6 Bild zu Video. Macht aus einem Standbild einen 5- oder 10-Sekunden-Clip in 720p oder 1080p, mit kürzerer Wartezeit. Pro Sekunde genauso teuer wie das normale Wan 2.6 I2V, also die Wahl, wenn es schnell gehen muss. Ton aus dem Modell ist für diese Variante nicht ausgewiesen, beim Standardmodell schon.",
        modelsLabOmnihuman15:
          "OmniHuman 1.5 von ByteDance erweckt eine Person aus einem einzigen Foto zum Leben, gesteuert von einer Audiospur: sprechende Köpfe, Gesang, Gestik. Ein Spezialist für Avatare und Vertonung, kein allgemeines Text-zu-Video-Modell. Pro Sekunde teurer als die meisten Videomodelle der Mittelklasse. Für Szenen ohne sprechende Person lieber Kling 3.0 oder Wan 2.7.",
        modelsLabSeedance15Pro:
          "Seedance 1.5 Pro von ByteDance, vertrieben über die BytePlus-Cloud. Text zu Video mit Ton aus dem Modell, 480p bis 1080p, quer oder hochkant. Pro Clip eines der günstigsten Videomodelle hier, und 480p kostet nur die Hälfte von 720p. Stark für Ideentests und Masse; Seedance 2.0 ist der nächste Schritt für Bildsteuerung, Konsistenz und 4K.",
        modelsLabVeo31:
          "Googles Flaggschiff unter den Videomodellen. Kinoreifer Realismus, Ton direkt aus dem Modell mit Dialogen und Geräuschen, Clips mit 4 bis 8 Sekunden bis 4K, Steuerung über Start- und Endbild. Das teuerste Videomodell im Katalog. Lohnt sich für finale Einstellungen; Entwürfe gehen mit Veo 3.1 Fast für einen Bruchteil des Preises.",
        modelsLabVeo31Fast:
          "Die schnelle, günstigere Stufe von Googles Veo 3.1. Gleiche Clips mit 4 bis 8 Sekunden, Ton aus dem Modell, bis 4K und Bildsteuerung, für etwa ein Drittel bis die Hälfte des Preises von Veo 3.1. Bei anspruchsvollen Einstellungen etwas weniger Detailtreue. Der beste Kompromiss für die meisten Veo-Projekte; Veo 3.1 Lite ist noch günstiger.",
        modelsLabKlingV25TurboI2V:
          "Kling 2.5 Turbo für Bild zu Video: macht aus einem Standbild einen kurzen Clip. Günstig pro Clip und schnell, mit Klings lebendiger Bewegung. Kein Ton aus dem Modell ausgewiesen. Kling 3.0 bringt Ton und Einstellungen bis 15 Sekunden, kostet aber mehr.",
        modelsLabKlingV25TurboT2V:
          "Kling 2.5 Turbo aus Text. Clips mit 5 oder 10 Sekunden in 16:9, 9:16 oder 1:1, pro Clip unter den günstigsten im Katalog. Für den Preis starke Bewegung, kein Ton aus dem Modell. Für Ton und Clips bis 15 Sekunden auf Kling 3.0 T2V umsteigen.",
        modelsLabKlingV21MasterT2V:
          "Kling 2.1 Master, die Premiumstufe von Klings 2.1-Generation. Clips mit 5 oder 10 Sekunden aus Text, mit hoher Bildqualität. Preislich nahe der Katalogspitze, etwa dreimal so teuer wie Kling 3.0 T2V, das neuer ist und Ton mitliefert. Lohnt sich vor allem für Prompts, die hier bereits gut funktionieren.",
        modelsLabKlingV21MasterI2V:
          "Kling 2.1 Master für Bild zu Video: macht aus einem Standbild einen 5- oder 10-Sekunden-Clip mit hoher Bildqualität. Preislich nahe der Katalogspitze, etwa dreimal so teuer wie das neuere Kling 3.0, das zusätzlich Ton liefert. Nur wählen, wenn genau dieser Look gebraucht wird; Kling V2.5 Turbo I2V ist die günstige Alternative.",
        modelsLabKling30T2V:
          "Kling 3.0 Pro von Kuaishou. Ton aus dem Modell, Clips mit 3 bis 15 Sekunden in 720p, Steuerung über Start- und Endbild, 16:9, 9:16 oder 1:1. Lebendige, überzeugende Bewegung zum mittleren Preis. Bei 720p ist Schluss; für 1080p und mehr Veo 3.1 Fast oder Hailuo 3. Mit Startbild ist Kling 3.0 Std günstiger.",
        modelsLabLtx2ProT2V:
          "LTX-2 Pro von Lightricks. Text zu Video in 2K oder 4K, mit Clips von etwa 6 bis 10 Sekunden. Für diese Auflösung ein mittlerer Preis und damit der günstige Weg zu 4K neben Veo 3.1. Kein Ton aus dem Modell ausgewiesen; für 4K mit Ton Veo 3.1 Fast nutzen.",
        modelsLabLtx23ProI2V:
          "LTX 2.3 Pro von Lightricks für Bild zu Video: animiert ein Standbild in 2K oder 4K, mit Clips von 6 bis 10 Sekunden. Neuer als LTX 2 Pro und etwas teurer. Die Wahl, wenn ein hochaufgelöstes Bild auch in Bewegung scharf bleiben soll. Kein Ton aus dem Modell ausgewiesen.",
        modelsLabHailuo23T2V:
          "Hailuo 2.3 von MiniMax aus Text oder einem Startbild, bekannt für lebendige, körperliche Bewegung wie Tanz und Action. Clips mit 6 oder 10 Sekunden in bis zu 1080p im Format 16:9. Kein Ton aus dem Modell. Mittleres Preisniveau. Hailuo 3 bringt Ton, 2K und Bildsteuerung für etwa den doppelten Preis.",
        modelsLabHailuo23I2V:
          "Hailuo 2.3 von MiniMax für Bild zu Video. Macht aus einem Standbild einen Clip mit 6 oder 10 Sekunden, mit ausdrucksstarker, körperlicher Bewegung. Kein Ton aus dem Modell. Hailuo 2.3 Fast I2V erledigt dasselbe für etwa die Hälfte, mit weniger Feinschliff.",
        modelsLabHailuo23FastI2V:
          "Die schnelle, günstige Stufe von Hailuo 2.3 Bild zu Video. Clips mit 6 oder 10 Sekunden aus einem Standbild, für etwa die Hälfte des normalen Hailuo 2.3 I2V. Gut für Entwürfe und Masse, dafür weniger Detail. Kein Ton aus dem Modell.",
        modelsLabSora2:
          "Sora 2 von OpenAI. Glaubwürdige Physik, synchroner Ton samt Dialog, Clips mit 4, 8 oder 12 Sekunden in 720p. Über diesen Weg nur im Format 16:9. Mittleres bis gehobenes Preisniveau. Sora 2 Pro liefert dieselben Längen mit feineren Details für etwa den dreifachen Preis.",
        modelsLabSora2Pro:
          "Die Premiumstufe von OpenAIs Sora 2. Synchroner Ton und höhere Detailtreue, Clips mit 4, 8 oder 12 Sekunden in 720p, über diesen Weg nur 16:9. Eines der teuersten Videomodelle hier. Lohnt sich für ausgefeilte finale Einstellungen; für Entwürfe reicht Sora 2 zu etwa einem Drittel des Preises.",
        modelsLabGen4Aleph:
          "Runways Aleph ist eher Videoeditor als Generator: Vorhandenes Material rein, und es fügt Objekte hinzu oder entfernt sie, ändert Stil, Licht oder Kamerawinkel. Viele Seitenverhältnisse, auch breite Kinoformate. Teurer als die meisten Generatoren. Für neue Clips aus einem Prompt Veo 3.1 Fast oder Kling 3.0 nutzen.",
        modelsLabLipsync2:
          "lipsync-2 von Sync passt die Mundbewegungen in einem vorhandenen Video an eine neue Tonspur an. Gemacht für Synchronisation, übersetzte Voiceovers und nachträgliche Dialogkorrekturen. Bearbeitet bestehendes Material, erfindet keine Szenen. Für eine sprechende Person aus einem einzelnen Foto Omnihuman 1.5 nutzen.",
        modelsLabGrokT2V:
          "Grok Imagine Video von xAI aus Text. Clips von 1 bis 15 Sekunden in 480p oder 720p, optional mit Startbild. Mittleres Preisniveau, schnell und locker. Open-Stufe, also lockerere Inhaltsregeln als Veo oder Sora, aber nicht explizit. Grok Imagine Video 1.5 kann zusätzlich 1080p. Legacy: Grok Imagine Video 1.5 Lite löst es ab, für weniger als den halben Preis.",
        modelsLabGrokI2V:
          "Grok Imagine von xAI für Bild zu Video. Macht aus einem Standbild einen HD-Clip mit bis zu 15 Sekunden. Etwas günstiger als Grok T2V. Gut für schnell animierte Standbilder; für höhere Auflösung auf Grok Imagine Video 1.5 wechseln. Legacy: Grok Imagine Video 1.5 Lite animiert Standbilder günstiger.",
        klingV30Std:
          "Die Standardstufe von Kling 3.0 von Kuaishou. Dieselben Clips mit 3 bis 15 Sekunden, Ton aus dem Modell und Bildsteuerung wie Kling 3.0 T2V, die Pro-Stufe, in 720p. Die günstigere Kling-3-Wahl, wenn ein Startbild mitkommt; für reine Text-Prompts ist Kling 3.0 T2V oft billiger.",
        klingVideoO1:
          "Klings vereintes multimodales Videomodell, gebaut, um Clips in einem Modell zu erzeugen und anhand von Referenzen zu bearbeiten. Ton aus dem Modell, 5 oder 10 Sekunden in 720p, Steuerung über Start- und Endbild. Mittleres Preisniveau. Die Wahl für Arbeit mit Referenzen; für reines Text zu Video ist Kling 3.0 T2V günstiger.",
        veo31Lite:
          "Die Sparstufe von Googles Veo 3.1. Ton aus dem Modell, Clips mit 4 bis 8 Sekunden in 720p oder 1080p, Steuerung über Start- und Endbild. Der günstigste Einstieg in Veo, allerdings ohne 4K. Gut für Social-Clips in großer Zahl; wenn Qualität zählt, auf Veo 3.1 Fast wechseln.",
        seedance2:
          "Seedance 2.0 von ByteDance. Ton aus dem Modell, Clips mit 4 bis 15 Sekunden von 480p bis 4K, Start- und Endbild sowie Referenzen für konsistente Figuren. Oberes Preissegment. Stark für Story-Einstellungen mit wiederkehrenden Figuren; Seedance 2.0 Fast ist für Entwürfe bis 720p günstiger.",
        seedance2Fast:
          "Die schnellere, günstigere Stufe von Seedance 2.0 von ByteDance. Ton aus dem Modell, Clips bis 15 Sekunden und Bildsteuerung, aber maximal 720p. Etwa 60 Prozent des Preises des vollen Modells. Gut für Entwürfe und Social-Clips; für 1080p oder 4K das volle Seedance 2.0 nehmen.",
        happyhorse11:
          "Die zweite Version von Alibabas Videomodell HappyHorse. Text zu Video, Bild zu Video und Referenzbilder, 3 bis 15 Sekunden in 720p oder 1080p. Über diesen Weg kein Ton aus dem Modell. Gleicher 720p-Preis wie HappyHorse 1.0 und günstiger in 1080p, laut Alibaba mit besserer Bewegung und Konsistenz, daher die erste Wahl der beiden. Mittleres Preisniveau.",
        happyhorse10:
          "Die erste Version von Alibabas Videomodell HappyHorse. Text zu Video, Bild zu Video und Referenzbilder, 3 bis 15 Sekunden in 720p oder 1080p. Über diesen Weg kein Ton aus dem Modell. Gleicher 720p-Preis wie HappyHorse 1.1, in 1080p aber teurer, die neuere Version ist also meist die bessere Wahl. Sinnvoll für Prompts, die auf 1.0 abgestimmt sind.",
        modelsLabGen4T2ITurbo:
          "Die schnellere, günstigere Variante von Runways Gen-4-Bildmodell. Text rein, Bild raus, für weniger als ein Drittel des Preises von Gen4 Image. Ideal für schnelle Entwürfe und zum Ausloten von Runways Kino-Look. Keine Bearbeitung von Referenzbildern; dafür FLUX.2 Pro oder Seedream 4.5 nehmen.",
        modelsLabGen4Image:
          "Runways Gen-4-Bildmodell, bekannt für einen filmischen Standbild-Look. Text rein, Bild raus. Eine der teureren Bildoptionen im Katalog; lohnt sich, wenn genau diese Runway-Ästhetik gefragt ist. Für günstige Iterationen zuerst Gen4 T2I Turbo, für Bearbeitungen auf Basis eines Referenzbilds FLUX.2 Pro.",
        modelsLabWan27T2I:
          "Das Bildmodell Wan 2.7 von Alibaba, aus derselben Familie wie die Wan-Videomodelle. Text rein, Bild raus, im unteren Mittelfeld beim Preis. Solide Allzweckwahl für Illustrationen und Szenen. Keine Referenzbilder als Eingabe; für Bearbeitungen Qwen Image 3 oder Seedream 4.5 nutzen.",
        modelsLabGrokT2I:
          "Der Bildgenerator Grok Imagine von xAI. Text rein, Bild raus, günstig im Betrieb. Open-Stufe, also lockerere Inhaltsregeln als Imagen 4, aber nicht explizit. Gut für schnelle, plakative Bilder; für Bearbeitungen mit Referenzbild und die neuere Generation kostet Grok Imagine Image 2.0 etwas mehr.",
        modelsLabZImageBase:
          "Die vollständige, nicht destillierte Basisversion von Z-Image, dem Open-Weight-Bildmodell aus Alibabas Tongyi-Labor. Eines der günstigsten Bildmodelle im Katalog. Mehr Vielfalt als Z Image Turbo, dafür langsamer pro Bild. Gut für günstige Mengen und Experimente; für ausgefeilte Endergebnisse lieber FLUX.2 Pro.",
        modelsLabZImageTurbo:
          "Die destillierte, auf Tempo getrimmte Version von Z-Image, dem Open-Weight-Modell aus Alibabas Tongyi-Labor. Bilder in wenigen Schritten, Preis am unteren Ende des Katalogs. Für den Preis gute fotorealistische Ergebnisse und lesbarer Text im Bild. Weniger Vielfalt als Z Image Base, bei schwierigen Prompts hinter FLUX.2 Pro.",
        modelsLabFluxPro11Ultra:
          "Der Hochauflösungsmodus von Flux Pro 1.1, ausgelegt auf Bilder mit rund 4 Megapixeln. Nur Texteingabe. Gehört zu den teureren Bildmodellen hier. Die Wahl für große, druckfertige Motive; für Bearbeitung oder Arbeit mit mehreren Referenzen ist FLUX.2 Pro günstiger und flexibler.",
        modelsLabImagen4Ultra:
          "Die Spitzenstufe von Googles Imagen 4. Die präziseste Prompt-Treue der Familie und saubere, lesbare Schrift im Bild. Mainstream: Googles Filter greifen vollständig. Etwa dreimal so teuer wie Imagen 4 Fast, also eher für finale Renderings. Weniger Einschränkungen bietet FLUX.2 Pro, explizite Inhalte Chroma.",
        modelsLabImagen4:
          "Googles Standardversion von Imagen 4. Fotorealistische Details, gute Typografie und verlässliche Prompt-Treue zum mittleren Preis. Mainstream: Googles Filter greifen, bei heiklen Prompts sind Ablehnungen wahrscheinlich. Imagen 4 Fast kostet für Entwürfe etwa die Hälfte, Imagen 4 Ultra übernimmt den Feinschliff.",
        modelsLabImagen4Fast:
          "Die Tempostufe von Googles Imagen 4. Das günstigste Imagen, schnelle Ergebnisse, gut für Entwürfe und große Serien. Etwas weniger Detail und Prompt-Präzision als Imagen 4 und Ultra. Mainstream-Filter greifen. Noch günstigere Mengen mit lockereren Inhaltsregeln liefert Z Image Turbo.",
        modelsLabQwenT2I:
          "Alibabas Qwen-Modell für Text zu Bild. Die Qwen-Bildreihe glänzt beim Setzen von Text im Bild, chinesische Schriftzeichen eingeschlossen, ideal für Poster, Schilder und Mockups. Preis am unteren Ende des Katalogs. Nur Texteingabe; zum Bearbeiten Qwen Image 3 wählen.",
        modelsLabRealtimeT2I:
          "Der Echtzeit-Endpunkt von ModelsLab, auf Tempo statt Feinschliff getrimmt. Schnelle Bilder in der niedrigsten Preisstufe des Katalogs. Für schnelles Ideensammeln, Thumbnails und Prompt-Tests, bevor Geld in FLUX.2 Pro oder Imagen 4 fließt. Nichts für finale Motive oder komplexe Szenen.",
        claudeSonnet5:
          "Anthropics erstes Sonnet 5: ausgewogen bei Coding, Agenten und Analyse über 1M Kontext, mit Bildeingabe. Mainstream-Filter, vorsichtig bei kontroversen Themen, schwach im Rollenspiel. Claude Sonnet 5.5 kostet gleich viel und ist neuer, es gibt also keinen Grund zu bleiben.",
        claudeOpus5:
          "Anthropics erstes Opus 5, ausgelegt auf die schwersten agentischen und analytischen Aufgaben, mit 1M Kontext und Bildeingabe. Premium-Preis, Mainstream-Filter, vorsichtig bei kontroversen Themen. Claude Opus 5.5 ist neuer und günstiger.",
        claudeOpus5Fast:
          "Claude Opus 5 Fast - Hochdurchsatz-Variante von Claude Opus 5 für latenzkritische Anwendungen. 1M-Token-Kontext.",
        claudeFable5:
          "Anthropics erstes Fable, ein Spitzenmodell für tiefe Synthese, kreative Tiefe und langfristige Planung, mit 1M Kontext und Bildeingabe. Eines der teuersten Modelle hier, mit Mainstream-Filtern. Claude Fable 5.2 ist neuer und günstiger. Für Code besser Claude Opus 5.5.",
        grok45:
          "xAIs Reasoning-Modell Grok 4.5: stark bei Analyse und Coding, liest Bilder, 500K Kontext, mit Groks lockerer Inhaltsrichtlinie. Grok 4.7 ist neuer und kostet gleich viel, also besser wechseln, außer genau diese Version wird gebraucht.",
        grok46:
          "Grok 4.6 schärfte Reasoning und Coding gegenüber 4.5, mit Bildeingabe, 500K Kontext und xAIs lockereren Inhaltsregeln. Weiterhin ein fähiges Modell der Open-Stufe. Grok 4.7 kostet gleich viel und löst es ab.",
        gpt56Luna:
          "Die schnelle, günstige Stufe der GPT-5.6-Reihe von OpenAI, für Alltagschat und kurze Aufgaben, mit 1M Kontext und Bildeingabe. Nicht für tiefe Analysen gebaut. GPT-6 Luna ist neuer und kostet etwa die Hälfte.",
        gpt56LunaPro:
          "Luna mit besserem Coding und genauerem Befolgen von Anweisungen, zum gleichen niedrigen Preis wie das normale Luna. Gut für günstige Code-Hilfe und strukturierte Aufgaben über 1M Kontext. GPT-6 Luna ist neuer und kostet etwa die Hälfte.",
        gpt56Terra:
          "Die Mittelklasse der GPT-5.6-Reihe von OpenAI: solides Coding, Analyse und Chat über 1M Kontext, mit Bildeingabe. Schwach im Rollenspiel. GPT-6.1 Terra ist neuer und kostet etwa die Hälfte.",
        gpt56TerraPro:
          "Terra mit tieferem Reasoning für analyselastige Arbeit, zum gleichen Preis wie das normale Terra, über 1M Kontext. Schwach im Rollenspiel. GPT-6.1 Terra ist neuer und kostet etwa die Hälfte. Für mehr Tiefe GPT-6.1 Sol.",
        gpt56Sol:
          "Die Spitzenstufe der GPT-5.6-Reihe von OpenAI: komplexes Reasoning, Coding, Schreiben und Analyse über 1M Kontext, mit Bildeingabe. Premium-Preis, Mainstream-Filter. GPT-6.1 Sol ist neuer und kostet etwa die Hälfte.",
        gpt56SolPro:
          "Sol mit zusätzlichem Reasoning-Aufwand für die schwersten Probleme, zum gleichen Preis wie das normale Sol, über 1M Kontext. Schwach im Rollenspiel, Mainstream-Filter. GPT-6.1 Sol ist neuer und kostet die Hälfte. Für maximale Tiefe GPT-6 Astra.",
        gemini36Flash:
          "Googles Gemini 3.6 Flash: schnell und gut im Coding, mit 1M Kontext und Eingabe von Text, Bild, Video und Audio. Für den Alltag weiterhin gut. Gemini 3.8 Flash ist das neuere Modell.",
        gemini35FlashLite:
          "Das leichteste Gemini von Google. Verarbeitet Text, Bilder, Video und Audio, ruft Tools auf, 1M Kontext. Gut für einfache Massenaufgaben wie Zusammenfassungen, Verschlagwortung und schnelle Antworten. Mainstream-Filter und kein Reasoning-Modell. Für ein Lite-Modell überraschend teuer: GPT-6 Luna und Claude Haiku 5.5 kosten weniger.",
        gemini37Flash:
          "Gemini 3.7 Flash brachte besseres Reasoning und mehr Analysestärke in die Flash-Reihe, mit 1M Kontext und Eingabe von Text, Bild, Video und Audio. Ein gutes Alltagsmodell. Inzwischen hat Gemini 3.8 Flash es abgelöst.",
        kimiK3:
          "Kimi K3 von Moonshot AI, ein Modell der Spitzenklasse. Stark bei Code, Analyse, kreativem Schreiben und langen Agentenläufen, liest Bilder und Videos, ruft Tools auf, 1M Kontext. Lockerere Inhaltsregeln als die US-Anbieter. Kimi K3.1 Pro ist die neuere, stärkere Version zum fast doppelten Preis.",
        glm52:
          "Z.AIs GLM-5.2: starkes Reasoning bei schneller Inferenz und 1M Kontext. Gut für Code und Analyse langer Eingaben, nur Text, lockere Inhaltsregeln. GLM-5.3 ist neuer und kostet etwa ein Drittel.",
        minimaxM3:
          "Das frühere Flaggschiff von MiniMax. Gut bei Code, Reasoning und Analyse, liest Bilder und Videos, ruft Tools auf, 1M Kontext, lockerere Inhaltsregeln als die Mainstream-Anbieter. Nachfolger ist MiniMax M3.1 Flash: spürbar stärker bei Agenten und Code, zum halben Preis oder weniger.",
        qwen37Flash:
          "Alibabas extrem günstiges Flash-Modell und eine der billigsten Optionen im Katalog: 1M Kontext, Eingabe von Text, Bild und Video, Tool-Aufrufe. Ideal für Massenaufgaben und schnellen Chat, flach bei schwerem Reasoning. Qwen 3.8 Flash ist neuer und klüger, kostet aber ein Mehrfaches.",
        qwen38Max:
          "Das stärkste Qwen von Alibaba. Reasoning, Code und Analyse auf Spitzenniveau, liest Bilder und Videos, ruft Tools auf, 1M Kontext. Lockerere Inhaltsregeln als die US-Anbieter. Für ein offenes Modell teuer: DeepSeek V4 Pro erreicht dieselbe Klasse für deutlich weniger als die Hälfte, sofern reine Texteingabe genügt.",
        mimoV25:
          "Xiaomis effizientes MiMo V2.5: flott und gut im Coding, mit 1M Kontext und Eingabe von Text, Bild, Video und Audio. Lockere Inhaltsregeln. MiMo V2.6 Flash ist neuer und kostet weniger als ein Drittel.",
        mimoV25Pro:
          "Xiaomis MiMo V2.5 Pro, ein Modell für tiefes Reasoning und Coding mit 1M Kontext zum kleinen Preis. Nur Text, lockere Inhaltsregeln. Weiterhin günstiger als der Nachfolger MiMo V2.6 Pro, die neuere Wahl.",
        metaMuseSpark12:
          "Meta Muse Spark 1.2, ein multimodales Reasoning-Modell, das Text, Bilder und Videos über 1M Kontext verarbeitet. Stark bei Analysen über Medien hinweg, lockere Inhaltsregeln. Nicht für Coding ausgelegt. Meta Muse Spark 1.3 kostet gleich viel und ist neuer.",
        mistralMedium35:
          "Mistral Medium 3.5 aus dem französischen Labor Mistral AI: Coding, Analyse und Bildeingabe mit 262K Kontext. Mainstream-Filter. Mistral Large 4 ist neuer und kostet weniger als die Hälfte.",
        claudeOpus55:
          "Das stärkste Claude von Anthropic für schwere Alltagsarbeit. Die Wahl für härtestes Programmieren, lange Agentenaufgaben und sorgfältige Analyse, dazu stark im Schreiben. Liest Bilder, ruft Tools auf, 1M Kontext. Premiumpreis und Mainstream-Filter: lehnt heikle Anfragen ab und taugt wenig fürs Rollenspiel. Claude Sonnet 5.5 erledigt die meiste Alltagsarbeit zum halben Preis.",
        claudeSonnet55:
          "Das Arbeitstier unter den Claude-Modellen. Starkes Programmieren, Agentenarbeit, Analyse und Schreiben zum halben Preis von Opus 5.5. Liest Bilder, ruft Tools auf, 1M Kontext. Mainstream-Filter, also nichts für Rollenspiel oder kontroverse Themen. Preisgleich mit GPT-6.1 Sol und Gemini 4 Argon, den naheliegenden Konkurrenten.",
        claudeHaiku55:
          "Das schnellste und günstigste Claude von Anthropic. Flotter Chat, leichtes Programmieren, Bildverständnis und Tools, 1M Kontext, Centbeträge pro Nachricht. Mainstream-Filter, schwach bei Rollenspiel und heiklen Themen. Gleicher Preis wie GPT-6 Luna. Braucht die Aufgabe echte Tiefe, lieber zu Claude Sonnet 5.5 wechseln.",
        claudeFable51:
          "Anthropics Fable 5.1, ein Spitzenmodell für tiefe Synthese, langfristige Planung und sorgfältiges Schreiben über 1M Kontext. Premium-Preis, Mainstream-Filter, vorsichtig bei kontroversen Themen und schwach im Rollenspiel. Claude Fable 5.2 löst es ab und kostet weniger. Für Code passt Claude Opus 5.5 besser.",
        claudeFable52:
          "Der Spitzen-Denker von Anthropic und das teuerste Claude. Gebaut für tiefe Synthese, Recherche und langfristige Planung, dazu stark im Schreiben. Liest Bilder, ruft Tools auf, 1M Kontext. Etwa doppelt so teuer wie Opus 5.5, mit Mainstream-Filtern. Für Code bietet Claude Opus 5.5 mehr fürs Geld.",
        gpt6Astra:
          "Das frühere Astra-Spitzenmodell verarbeitet Text und Bilder und nutzt Werkzeuge. Sein Nachfolger ist GPT-6.2 Astra.",
        gpt61Sol:
          "Die frühere Sol-Version verarbeitet Text und Bilder und nutzt Werkzeuge. Ihr Nachfolger ist GPT-6.2 Sol.",
        gpt61Terra:
          "Die ausgewogene Mittelklasse von OpenAI. Gutes Programmieren, Analyse und Alltagschat, liest Bilder, ruft Tools auf, 1M Kontext. Halber Preis von GPT-6.1 Sol. Mainstream-Filter, schwach im Rollenspiel. Wer mit lockereren Inhaltsregeln leben kann, bekommt mit DeepSeek V4 Pro eine höhere Klasse für weniger Geld.",
        gpt6Luna:
          "Das leichte GPT-6 von OpenAI. Schnelle Antworten für Centbeträge, liest Bilder, ruft Tools auf, 1M Kontext. Gut für kurze Fragen und einfache Aufgaben, nicht für tiefes Reasoning oder Rollenspiel. Gleicher Preis wie Claude Haiku 5.5. DeepSeek V4.1 Flash ist noch günstiger und bei Inhalten weniger streng.",
        gemini4Argon:
          "Das Gemini-Flaggschiff von Google. Nimmt Text, Bilder, Video und Audio auf und liefert Reasoning, Code und Analyse auf Spitzenniveau. Ruft Tools auf, 1M Kontext. Stark, wenn die Eingabe eine Aufnahme, ein Video oder ein Stapel Screenshots ist. Mainstream-Filter. Preisgleich mit Claude Sonnet 5.5 und GPT-6.1 Sol. Gemini 4 Carbon geht bei den härtesten Aufgaben tiefer, Gemini 4 Hydrogen ist schneller und ein Viertel günstiger.",
        gemini38Flash:
          "Das aktuelle Flash von Google. Schnell, gut bei Code und Analyse, verarbeitet Text, Bilder, Video und Audio, ruft Tools auf, 1M Kontext. Mainstream-Filter. Mittleres Preisniveau: deutlich unter der Hälfte von Gemini 4 Argon, aber weit über offenen Schnellmodellen wie Qwen 3.8 Flash. Gemini 4 Hydrogen ist deutlich klüger und schneller, kostet aber fast das Doppelte.",
        grok47:
          "Das neueste Grok von xAI. Scharfes Reasoning und starker Code, liest Bilder, ruft Tools auf, 500K Kontext, halb so viel wie bei den meisten Flaggschiffen hier. Offene Inhaltsrichtlinie: beantwortet mehr als die Mainstream-Anbieter, ist aber nicht vollständig unzensiert. Preislich auf dem Niveau von Qwen 3.8 Max. Eine günstige Fast-Stufe bietet xAI nicht mehr: Für schnellen, billigen Chat mit lockeren Inhaltsregeln MiniMax M3.1 Flash oder Meta Muse Ember testen.",
        kimiK31Pro:
          "Das stärkste Kimi von Moonshot AI. Reasoning, Code, kreatives Schreiben und lange Agentenläufe auf Spitzenniveau, liest Bilder und Videos, ruft Tools auf, 1M Kontext. Lockerere Inhaltsregeln als die US-Anbieter. Preisgleich mit Claude Sonnet 5.5. Kimi K3 kommt für gut die Hälfte des Preises nah heran.",
        gpt62Sol:
          "Sol verarbeitet Text und Bilder, schreibt Code und ruft Werkzeuge auf.",
        gpt63Astra:
          "OpenAIs Spitzenmodell für große Codeprojekte, technische Analysen und Aufgaben mit Screenshots oder Diagrammen.",
        qwen4DealignAI:
          "DealignAI hat die Ablehnungsmechanismen dieses Qwen4-Modells gezielt abgeschwächt. Es eignet sich für Chats, Texte und Code, kann Werkzeuge aufrufen und bei Bedarf gründlicher nachdenken.",
        qwen4Creekside:
          "Creekside betreibt eine eigene Heretic-Variante für lange Gespräche, Textentwürfe und Aufgaben mit Werkzeugaufrufen.",
        deepSeekV41FlashCoralBricks:
          "Die abliterierte DeepSeek-Flash-Variante von CoralBricks versteht Bilder, ruft mehrere Werkzeuge gleichzeitig auf und liefert strukturiertes JSON.",
        abliteratedLargeFlashV2:
          "Die unzensierte DeepSeek-Flash-Version von Abliteration AI verarbeitet Bilder und kann beim Programmieren und Analysieren Werkzeuge aufrufen.",
        ling32FlashUncensored:
          "Lybers abliteriertes Ling Flash versteht Bilder, ruft Werkzeuge auf und liefert strukturierte Ausgaben. Der Denkmodus lässt sich abschalten.",
        kimiK31ProUncensoredTee:
          "Kimi K3.1 Pro Uncensored TEE. Unzensiertes Reasoning-Modell, das Bilder analysiert und Tools aufruft. Bei NanoGPT läuft diese Variante in einer vertrauenswürdigen Ausführungsumgebung (TEE).",
        deepseekV41Flash1214UncensoredTee:
          "DeepSeek V4.1 Flash Uncensored TEE, Build vom 14. Dezember. Unzensiertes Reasoning-Modell, das Bilder analysiert und Tools aufruft. Bei NanoGPT läuft diese Variante in einer vertrauenswürdigen Ausführungsumgebung (TEE).",
        subqSavant15:
          "Reasoning-Modell mit großem Kontextfenster, das umfangreiche Dokumentbestände analysiert, Abhängigkeiten im Code verfolgt und Tools über mehrere Schritte hinweg aufruft.",
        synth26FlashR:
          "Lucidity-Modell für Rollenspiele und Geschichten, unzensiert. Es ruft Werkzeuge auf und bleibt auch in langen Chats bei der Sache.",
        qwen4Fp8Abliterated:
          "Alibabas kleines Qwen4, abliteriert: Es verweigert keine Antwort. Es liest Bilder, ruft Werkzeuge auf und behält auch sehr lange Chats im Blick. Gründliches Nachdenken lässt sich zuschalten.",
        qwen4UncensoredTee:
          "Phalas Qwen4-Variante läuft in einer überprüfbaren geschützten Umgebung. Sie analysiert Bilder und Videos und kann Werkzeuge aufrufen.",
        glm53FlashRoleplay:
          "RouterHub hat diese GLM-Flash-Variante auf Figurendialoge und Geschichten abgestimmt. Der Denkmodus ist immer aktiv. Werkzeugaufrufe sind möglich.",
        gemma4RouterHub:
          "RouterHubs Gemma verarbeitet Texte und eignet sich für kreatives Schreiben und Geschichten, die Platz zur Entfaltung brauchen.",
        qwen4Roleplay:
          "RouterHubs Qwen-Variante für längere Rollenspiele und lebendige Figurendialoge. Der Denkmodus ist optional, Werkzeugaufrufe sind möglich.",
        deepseekV41Flash1214:
          "DeepSeeks Version vom 14. Dezember verarbeitet Text und Bilder, nutzt Werkzeuge und zieht Schlüsse.",
        deepseekV41Flash1214Uncensored:
          "Die unzensierte DeepSeek-Version vom 14. Dezember für Geschichten, Analysen und Aufgaben mit Bildern.",
        inkling2MiniOrca:
          "Orcas unzensiertes Inkling 2 Mini wertet Bilder aus, ruft Werkzeuge auf und zieht schnell Schlüsse.",
        deepseek1214Obliteratus:
          "DeepSeek V4.1 Flash vom 14. Dezember, von Obliteratus unzensiert gemacht. Für IT-Sicherheit, Programmieren mit Werkzeugen und Bilder.",
        deepseekRsi:
          "Das hauseigene DeepSeek V4.1 Flash von OpenUncensored, weitertrainiert und unzensiert. Für Code, Geschichten, Analysen und Bilder.",
        kimiK31ProObliteratus:
          "Obliteratus’ unzensiertes Kimi K3.1 Pro hilft beim Programmieren mit Werkzeugen und zieht Schlüsse aus Texten und Bildern.",
        gemini4Helium:
          "Googles schnelles Gemini-4-Modell für Code, Analyse und Reasoning mit Text, Bildern, Video und Audio im 1M-Kontextfenster. Nutzt Googles übliche Inhaltsfilter.",
        mistral5Flash:
          "Mistrals schnelles multimodales Modell mit 1M-Kontextfenster, Bilderkennung, Reasoning und Tool-Aufrufen zu niedrigen Kosten.",
        mistral5Nano:
          "Mistrals kompaktes, besonders günstiges Modell mit 1M-Kontextfenster, Bildeingabe, Reasoning und Tool-Aufrufen für hohes Aufkommen.",
        museGlimmer15:
          "Metas multimodales Muse Glimmer 1.5 verarbeitet Text, Bilder und Video im 1M-Kontextfenster mit Reasoning und Tool-Aufrufen.",
        intellect4:
          "Prime Intellects offenes 284B-MoE-Modell für Reasoning, Programmierung und Langkontext-Analysen mit Tool-Aufrufen.",
        nexIc:
          "Nex AGIs multimodales Agenten-Modell für Programmierung, Analyse und Tool-Nutzung mit Text und Bildern.",
        hydra1Flash:
          "Perplexitys schnelles Modell mit 1M-Kontextfenster für Analyse, Reasoning und Tool-Aufrufe.",
        museGlimmer1530bUncensored:
          "Metas Muse Glimmer 1.5 30B ohne Verweigerungen durch orthogonale Abliteration. Schneller unzensierter Chat, kreatives Schreiben und Tool-Aufrufe.",
        inkling2SmallUncensored:
          "Inkling 2 Small von Thinking Machines Lab ohne Verweigerungen. Unzensiertes Coding, Analyse, Bilderkennung und Tool-Aufrufe.",
        inkling2MiniUncensored:
          "Das kompakte Inkling 2 Mini von Thinking Machines Lab ohne Verweigerungen. Schneller unzensierter Chat, Bilderkennung und Tool-Aufrufe.",
        nemochonkNano95bUncensored:
          "Mistrals NemoChonk Nano 95B ohne Verweigerungen durch orthogonale Abliteration. Schneller unzensierter Chat, Geschichten und Tool-Aufrufe.",
        hy4Uncensored:
          "Tencents Hy4 ohne Verweigerungen. Unzensiertes Reasoning im 1M-Kontext, Coding, Bilderkennung und Tool-Aufrufe.",
        museImage2:
          "Metas schnelles Bildgenerierungs- und Bearbeitungsmodell für verschiedene Seitenverhältnisse und Referenzbilder zu niedrigen Kosten.",
        apexFlash1Abliterated:
          "Apex Flash 1 ohne Verweigerungen. Liest Bilder, ruft Werkzeuge auf und denkt auf Wunsch vor der Antwort nach.",
        glm53Abliterated:
          "GLM 5.3 ohne Verweigerungen. Nur Text, denkt immer mit und ruft Werkzeuge für Programmierung und Analyse auf.",
        glm53UncensoredTee:
          "Phalas unzensiertes GLM 5.3 läuft in einer überprüfbaren geschützten Umgebung. Nur Text, denkt immer mit und ruft Werkzeuge auf.",
        qwen38_27bHeabsy:
          "Heabsys abliteriertes Qwen 3.8 27B für Textarbeit, mit Werkzeugaufrufen, JSON-Ausgabe und zuschaltbarem Denken.",
        qwen38_27bUncensoredTee:
          "Eine unzensierte Qwen-3.8-27B-Variante in einer überprüfbaren geschützten Umgebung. Liest Bilder, ruft Werkzeuge auf und kann mitdenken.",
        qwen4AbliteratedRouterHub:
          "RouterHubs abliteriertes Qwen4 für lange Texte, mit Werkzeugaufrufen und abschaltbarem Denken.",
        gemma4ChimeraXHeretic:
          "Eine Gemma-4-Variante für kreatives Schreiben, lebendige Dialoge und Rollenspiel. Liest Bilder und ruft Werkzeuge auf.",
        gemma4_31bGembrainHeretic:
          "Eine Community-Variante von Gemma 4 31B für Fiktion und Rollenspiel. Denkt mit, liest Bilder und ruft Werkzeuge auf.",
        gemma4_31bSdftHereticRp:
          "Eine Gemma-4-31B-Variante für Rollenspiel und Figurendialoge. Liest Bilder, denkt mit und ruft Werkzeuge auf.",
        gemma4UncensoredTee:
          "Unzensiertes Gemma 4 in einer überprüfbaren geschützten Umgebung. Nur Text, mit Werkzeugaufrufen für Code und schnelle Antworten.",
        abliteratedModel:
          "Das multimodale Modell von Abliteration AI ohne Verweigerungen. Liest Bilder und denkt mit, ruft aber keine Werkzeuge auf.",
        deepseekV4ProQwen35_9bHeretic:
          "Ein kleines Qwen3.5 9B, von DeepSeek V4 Pro in Mathe und Naturwissenschaften trainiert, ohne Verweigerungen. Antwortet direkt.",
        inkling2Small:
          "Das Modell von Thinking Machines Lab hat offene Gewichte. Es kann beim Programmieren Werkzeuge aufrufen und Aufgaben mit Bildern oder Text lösen.",
        qwenFlash:
          "Ein günstiges Qwen für lange Dokumente, kurze Antworten und Werkzeugaufrufe. Bei kniffligen Aufgaben lässt sich der Denkmodus zuschalten.",
        happywanPrime:
          "Der schnelle HappyWan-Modus erstellt aus einer Beschreibung oder einem Startbild einen Clip mit synchronem Ton.",
        flux31VideoFast:
          "Die schnellere und günstigere FLUX-3.1-Videovariante animiert Standbilder oder erzeugt Clips aus Text. Der Ton läuft synchron zum Bild.",
        gpt62Astra:
          "Astra nutzt Text, Bilder und Werkzeuge für anspruchsvolle Entwicklungs- und Analyseaufgaben.",
        superGemma426b:
          "Jiunsongs nachtrainiertes Gemma 4 verarbeitet Text mit einem Bild und kann Werkzeuge aufrufen.",
        deepseekV41FlashCsf:
          "jcartus abliterierte Variante von DeepSeek V4.1 Flash verarbeitet Text, löst Denkaufgaben und nutzt Werkzeuge.",
        maiImage27:
          "Microsofts Bildmodell erzeugt hier aus Text ein Bild in 1K-Auflösung.",
        maiImage27Flash:
          "Die schnellere Variante von MAI Image 2.7 erzeugt aus Text ein 1K-Bild.",
        qwen4Max:
          "Alibabas neues Flaggschiff und das erste Qwen 4. Reasoning, Code und Analyse auf Spitzenniveau, liest Bilder und Videos, ruft Tools auf, 1M Kontext. Lockerere Inhaltsregeln als die US-Anbieter. Denkt vor jeder Antwort nach, das kostet einen Moment. Ein Viertel günstiger als Qwen 3.8 Max, das es ablöst.",
        kimiK31ProUncensored:
          "Das stärkste Kimi von Moonshot AI, Verweigerungen entfernt (abliteriert). Die neue Spitze unter den unzensierten Modellen: Reasoning, Code, lange Texte und Tools, 1M Kontext. Verweigerungen entfernt, Weltbild unangetastet: Bei Politik antwortet es mit der Einordnung des Basis-Kimi. Für politische Positionen gegen den Mainstream: UncensoredLM. Nur Text. Premium-Preis, ein Mehrfaches von GLM 5.3 Uncensored, dem günstigeren Schwergewicht.",
        hy4: "Tencents Flaggschiff Hy4. Denkt standardmäßig mit, programmiert, liest Bilder, ruft Tools auf, 1M Kontext. Mainstream-Filter zu einem niedrigen Preis für seine Klasse. Ein junger Name, also mit eigenen Prompts testen. Hy4 Flash ist der günstige, schnelle Bruder.",
        hy4Flash:
          "Tencents kleines Hy4. Liest Text und Bilder, programmiert, ruft Tools auf, 1M Kontext. Eines der günstigsten Modelle im Katalog, gebaut für Massenarbeit. Tempo statt Tiefe: Die schweren Fälle übernimmt Hy4.",
        step5:
          "StepFuns Flaggschiff Step 5: ein Mixture-of-Experts-Modell mit 600B Parametern, 27B aktiv, gebaut für lange Agentenläufe. Denkt mit, programmiert, liest Bilder und Videos, ruft Tools auf, 1M Kontext. Mainstream-Filter. Ein junger Name, also mit eigenen Prompts testen.",
        hemmingway15:
          "Das Schreibmodell von Hemmingway AI, trainiert auf menschlichen Ton statt Chatbot-Sprache. E-Mails, Artikel, Dialoge und Fiktion. Denkt vor der Antwort nach und ruft Tools auf. Nur Text, 262K Kontext. Mainstream-Filter: Für Fiktion ohne Verweigerungen ein unzensiertes Modell wählen.",
        qwen3827bUncensored:
          "Qwen 3.8 27B mit wegtrainierten Verweigerungen. Mittelgroß und flott: Chat, kreatives Schreiben und Code, liest Bilder, ruft Tools auf, 1M Kontext. Verweigerungen entfernt, Weltbild unangetastet. Für politische Positionen gegen den Mainstream: UncensoredLM.",
        glm54:
          "GLM-5.4 von Z.AI, das erste Flaggschiff des Hauses, das sieht: liest Bilder und Videos neben Text. Gebaut für lange Coding- und Agentenläufe, denkt mit, ruft Tools auf, 1M Kontext. Lockerere Inhaltsregeln als die US-Anbieter. Etwa der dreifache Output-Preis von GLM-5.3: Für reine Textarbeit zum Kleinstpreis bleibt GLM-5.3 die bessere Wahl.",
        minimaxM4:
          "MiniMax' Flaggschiff M4 mit offenen Gewichten: ein Mixture-of-Experts-Modell mit 2,74T Parametern, 66B aktiv. Denkt vor jeder Antwort nach, packt schwierige Programmieraufgaben und lange Agentenläufe, liest Bilder und Videos, ruft Tools auf, 1M Kontext. Lockerere Inhaltsregeln als die US-Anbieter. Für schnellen, günstigen Chat kostet MiniMax M3.1 Flash ein Fünftel oder weniger.",
        amazonErgo1:
          "Amazons Ergo 1.0 mit offenen Gewichten: ein Mixture-of-Experts-Modell mit 1,1T Parametern, 55B aktiv, gebaut für Code und lange Agentenläufe. Denkt immer mit, ruft Tools auf, 1M Kontext. Nur Text. Mainstream-Filter. Ein junger Name, also mit eigenen Prompts testen.",
        qwen435b:
          "Alibabas kleines Qwen 4: 35B Parameter, 3B aktiv, gebaut wie Qwen 4 Max. Liest Text, Bilder und Videos, programmiert, ruft Tools auf, 1M Kontext. Eines der günstigsten Modelle im Katalog, mit lockereren Inhaltsregeln. Tempo statt Tiefe: Die schweren Fälle übernimmt Qwen 4 Max.",
        qwen435bUncensored:
          "Das kleine Qwen 4 ohne Verweigerungen (abliteriert): Alibabas 35B-Modell, leicht verändert, damit es nicht mehr ausweicht. Schnell und günstig für Chat, kreatives Schreiben und Code, ruft Tools auf. Nur Text, 262K Kontext. Verweigerungen entfernt, Weltbild unangetastet. Für politische Positionen gegen den Mainstream: UncensoredLM.",
        metaMuseEmber11:
          "Muse Ember 1.1 von Meta: das kleinste Muse-Modell, neu aufgelegt und günstiger. Gebaut für die Arbeit, die Agenten den ganzen Tag wiederholen: Tool-Aufrufe, Routing, Datenextraktion und schneller Chat. Verarbeitet Text und Bilder, denkt vor jeder Antwort nach, ruft Tools auf, 1M Kontext, lockerere Inhaltsregeln als die Mainstream-Anbieter. Kostet weniger als Muse Ember, das es ablöst. Flach bei schwierigem Code und tiefem Reasoning: Meta Muse Spark 1.3 geht tiefer.",
        amazonErgo1Uncensored:
          "Amazons Ergo 1.0 ohne Verweigerungen (abliteriert): Nur das Verweigerungsverhalten wurde herausgeschnitten, die Experten bleiben Amazons. Code, Analyse und lange Agenten-Läufe ohne Belehrungen. Denkt immer nach, ruft Tools auf, 1M Kontext. Nur Text. Verweigerungen entfernt, Weltbild unangetastet. Für politische Positionen gegen den Mainstream: UncensoredLM.",
        nanoBanana3:
          "Nano Banana 3 von Google, das neueste Nano Banana. Erzeugt Bilder aus Text oder bearbeitet ein Referenzbild, mit feineren Details und saubererer Schrift im Bild als 2.1. Kostet etwa das Anderthalbfache von Nano Banana 2.1, das für schnelle Bearbeitungen die günstigere Wahl bleibt. Mainstream: Googles Filter gelten.",
        happywan:
          "HappyWan von Alibaba, der Alleskönner-Nachfolger von Wan 3.0. Clips von 2 bis 45 Sekunden mit eigenem Ton, 480p bis 1080p, aus Text oder einem Startbild. Pro Sekunde günstiger als Wan 3.0. Lange Einstellungen zum kleinen Preis. Offene Stufe, nicht explizit.",
        flux31Video:
          "FLUX 3.1 Video von Black Forest Labs. Text oder ein Startbild rein, Clips von 5 bis 20 Sekunden mit Ton, von 720p bis 4K. Pro Sekunde günstiger als Flux 3 Video, das es ablöst. Offene Stufe, nicht explizit. Für lange Einstellungen zum kleinen Preis: HappyWan.",
        deepseekV41Flash:
          "Das schnelle Modell von DeepSeek, jetzt mit Bildverständnis. Ernsthaftes Programmieren und Analysieren für fast nichts: das günstigste Modell im Katalog. Ruft Tools auf, 1M Kontext, lockerere Inhaltsregeln. Kein tiefer Denker. Für harte Probleme DeepSeek V4 Pro, ohne Verweigerungen DeepSeek V4.1 Flash Uncensored.",
        qwen38Flash:
          "Das schnelle Qwen von Alibaba. Text, Bilder und Video rein, flotte Antworten raus, ordentlich beim Programmieren, ruft Tools auf, 1M Kontext. Budgetpreis, lockerere Inhaltsregeln. Ein Alltagsmodell, kein tiefer Denker. Die harten Probleme übernimmt Qwen 4 Max.",
        glm53:
          "Das Basismodell GLM-5.3 von Z.AI. Starkes Reasoning und Code für Centbeträge, ruft Tools auf, 1M Kontext. Nur Text, lockerere Inhaltsregeln. Eines der günstigsten klugen Modelle im Katalog. Gar keine Verweigerungen gewünscht? GLM 5.3 Uncensored ist die unzensierte Variante.",
        glm53Flash:
          "Das schnelle GLM von Z.AI. Liest Text, Bilder und Video, programmiert, ruft Tools auf, 1M Kontext. Gebaut für Massenarbeit zum Budgetpreis, mit lockereren Inhaltsregeln. Schwächer im Reasoning als GLM-5.3, das gleich viel kostet. Flash also dann, wenn Medien-Eingabe und Tempo zählen.",
        mimoV26Pro:
          "Das stärkste MiMo von Xiaomi. Reasoning, Code und Analyse auf Spitzenniveau, verarbeitet Text, Bilder, Video und Audio. Ruft Tools auf, 1M Kontext, lockerere Inhaltsregeln. Das günstigste Modell der höchsten Intelligenzstufe hier, ein Bruchteil von Gemini 4 Argon bei ähnlicher Eingabevielfalt. Ein jüngerer Name, also mit eigenen Prompts testen.",
        mimoV26Flash:
          "Das schnelle MiMo von Xiaomi. Verarbeitet Text, Bilder, Video und Audio, programmiert gut für seinen Preis, ruft Tools auf, 1M Kontext. Sehr günstig, lockerere Inhaltsregeln. Tauscht Tiefe gegen Tempo. MiMo V2.6 Pro ist die nächste Stufe, MiMo V2.6 Flash Abliterated verzichtet auf Verweigerungen.",
        metaMuseSpark13:
          "Das Muse-Modell der Mittelklasse von Meta. Reasoning und Analyse über Text, Bilder und Video hinweg, ruft Tools auf, 1M Kontext, lockerere Inhaltsregeln. Nicht aufs Programmieren ausgelegt. Zum gleichen Preis erreicht Kimi K3 eine höhere Klasse, das Meta-Flaggschiff ist Meta Muse Wonder.",
        metaMuseWonder:
          "Das Muse-Flaggschiff von Meta. Reasoning, Code, Analyse und kreative Arbeit auf Spitzenniveau, verarbeitet Text, Bilder, Video und Audio. Ruft Tools auf, 1M Kontext, lockerere Inhaltsregeln als die Mainstream-Anbieter. Premium, preislich wie Claude Opus 5.5. Kimi K3.1 Pro und Gemini 4 Argon spielen in derselben Klasse zum halben Preis.",
        mistralLarge4:
          "Das Flaggschiff von Mistral AI, aus europäischem Haus. Gut bei Code und Analyse, liest Bilder, ruft Tools auf, 1M Kontext, zu moderatem Preis. Mainstream-Filter. Nicht ganz Spitzenklasse: DeepSeek V4 Pro kostet etwas mehr und denkt tiefer.",
        gemini4Hydrogen:
          "Das schnelle Gemini 4 von Google. Gebaut für Agentenschleifen, Coding und zügige Analyse, in Benchmarks trotzdem Spitzenklasse und rund 2,5-mal so schnell wie Gemini 3.8 Flash. Verarbeitet Text, Bilder, Video und Audio, ruft Tools auf, 1M Kontext. Mainstream-Filter. Lange, tiefe Denkketten besser Gemini 4 Carbon oder Argon überlassen. Ein Viertel günstiger als Argon, knapp doppelt so teuer wie Gemini 3.8 Flash.",
        agyOrchestrator:
          "Antigravity-Modus zur Aufgabenkoordination mit Gemini 4 Carbon. Läuft über deine lokale Antigravity-CLI.",
        gemini4NeonNative:
          "Gemini 4 Neon läuft über deine lokale Antigravity-CLI. Das Modell liest und bearbeitet Dateien im Arbeitsverzeichnis des Chats. Das Kontextfenster fasst bis zu 512.000 Token.",
        gemini4Neon:
          "Googles Gemini 4 für anspruchsvolle Programmierung, Analysen und mehrstufige Aufgaben mit Tools. Verarbeitet Text, Bilder, Video und Audio in einem Kontextfenster von 1 Million Tokens. Nutzt Googles Standardfilter.",
        gemini4Carbon:
          "Googles stärkstes Gemini und derzeit eines der besten Modelle überhaupt. Gemacht für den härtesten Code, lange Agentenläufe und komplexes Reasoning, nimmt Text, Bilder, Video und Audio auf. Ruft Tools auf, 1M Kontext. Mainstream-Filter. Verbraucht pro Aufgabe mehr Tokens als Argon und kostet in der Praxis daher mehr. Der Einführungspreis entspricht bis 30. November Argon, Claude Sonnet 5.5 und GPT-6.1 Sol, danach verdoppelt er sich auf das Niveau von Claude Opus 5.5.",
        minimaxM31Flash:
          "Das schnelle Modell von MiniMax und ein großer Sprung gegenüber M3: deutlich stärker bei Agenten, Code und Security-Aufgaben. Liest Bilder und Videos, ruft Tools auf, 1M Kontext, lockerere Inhaltsregeln als die Mainstream-Anbieter. Denkt vor jeder Antwort nach und schreibt ausführlich, daher langsamer und wortreicher als andere Flash-Modelle. Kostet die Hälfte von M3 oder weniger und spielt in derselben Budgetklasse wie DeepSeek V4.1 Flash und Qwen 3.8 Flash.",
        metaMuseEmber:
          "Metas kleinstes Muse-Modell, gebaut für die Arbeit, die Agenten den ganzen Tag wiederholen: Tool-Aufrufe, Routing, Datenextraktion und schneller Chat. Verarbeitet Text, Bilder, Video und Audio, 1M Kontext, lockerere Inhaltsregeln als die Mainstream-Anbieter. Für seine Größe stark bei Tool-Nutzung und Computer-Aufgaben, flach bei schwierigem Code und tiefem Reasoning. Preisgleich mit GPT-6 Luna und Claude Haiku 5.5, bei Prompts über 200K Tokens dreimal so teuer.",
        veniceDeepseekV41FlashUncensored:
          "DeepSeek V4.1 Flash ohne Verweigerungen, bereitgestellt über Venice. Echtes Programmieren und Analysieren, dazu Fiktion und Rollenspiel, ganz ohne Belehrungen. Liest Bilder, ruft Tools auf, 1M Kontext, günstig. Gleiches Training, gleiches Weltbild: DeepSeeks Einordnung prägt weiter politische Antworten und kann die düstersten Szenen entschärfen. UncensoredLM bringt ein anderes Weltbild mit. Etwa viermal so teuer wie das normale DeepSeek V4.1 Flash. GLM 5.3 Flash Uncensored ist die günstigere unzensierte Alternative.",
        drummerArtemis31b:
          "Das Gemma-4-31B-Finetune von TheDrummer für Rollenspiel und Fiktion. Bleibt in der Rolle, schreibt Grimdark und explizite Szenen für Erwachsene ohne Verweigerung und hält die Sprache lebendig statt glattgebügelt. Liest Bilder, ruft Tools auf, 262K Kontext. Schwach bei Code und harter Analyse: ein Erzähler, kein Denker. Ein Community-Finetune auf einem einzigen NanoGPT-Host, fällt also gelegentlich kurz aus. Kostet rund ein Fünftel von Venice Role Play Uncensored. Braucht die Geschichte echte Logik, ist DeepSeek V4.1 Flash Uncensored die klügere Wahl.",
        hermes4405b:
          "Hermes 4 von Nous Research, gebaut auf Metas Llama 3.1 405B. Offene Gewichte mit leichtem Alignment: folgt deinem Systemprompt, bleibt in der Rolle und verweigert deutlich seltener als die großen Labore. Nicht abliteriert, einzelne Anfragen lehnt es also noch ab. Hybrides Reasoning denkt Schritt für Schritt, wenn die Aufgabe es verlangt. 131K Kontext, nur Text, keine Tool-Aufrufe auf dieser Route. Stark bei langer Fiktion, Rollenspiel und offenen Gesprächen; beim Programmieren hinter aktuellen Spitzenmodellen. Null Verweigerungen gibt es mit GLM 5.3 Uncensored oder DeepSeek V4.1 Flash Uncensored.",
        grokImagineImage2:
          "Die zweite Generation des Grok-Imagine-Bildmodells von xAI. Nimmt Text oder ein Referenzbild und beherrscht damit Bearbeitungen ebenso wie neue Bilder. Mittleres Preisniveau. Open-Stufe: lockerere Inhaltsregeln als Mainstream-Modelle, nicht explizit. Das Upgrade gegenüber Grok Imagine T2I, wenn Bearbeitung oder genauere Prompt-Treue gefragt ist.",
        recraftV41:
          "Recraft V4.1. Gebaut für Designarbeit: Logos, Poster, Verpackungen, Anzeigen und alles, worin Text steht. Saubere Typografie, starke Bildaufteilung, nimmt ein Referenzbild. Rendert in etwa 1K, Bildpreis im Mittelfeld. Mainstream: Filter greifen. Pro liefert druckfähiges 2K, Flash günstige Entwürfe.",
        recraftV41Pro:
          "Das Premium-Recraft V4.1. Dasselbe Designgespür und dieselbe scharfe Typografie, dazu etwa 2K und feineres Detail. Gemacht für Druck, Produktbilder und Markenassets, die ohne Nacharbeit rausgehen. Kostet etwa das Sechsfache von V4.1, also erst mit V4.1 oder Flash entwerfen. Mainstream: Filter greifen.",
        recraftV41Flash:
          "Die Tempostufe von Recraft. Rund 1,5 Sekunden pro Bild zu einem Fünftel des V4.1-Preises, nur Textprompts. Ideal für Moodboards, Vorschaubilder und das schnelle Durchspielen vieler Ideen. Weniger Detail als Recraft V4.1. Mainstream: Filter greifen.",
        qwenImage3:
          "Die schnelle Stufe von Alibabas Qwen Image 3. Erzeugt Bilder aus Text und bearbeitet Referenzbilder, zum niedrigen Preis. Gut für schnelle Bearbeitungen, textlastige Grafiken und Iterationen. Qwen Image 3 Pro bringt für etwas mehr Geld mehr Detail; für unzensierte Bearbeitungen gibt es Qwen Edit Uncensored.",
        qwenImage35:
          "Qwen Image 3.5 von Alibaba erstellt und bearbeitet Bilder mit einem einzigen Modell. Stark bei lesbarer Schrift in vielen Sprachen, bei Plakaten und gezielten Änderungen an Fotos.",
        qwenImage3Pro:
          "Die Qualitätsstufe von Alibabas Qwen Image 3. Text oder Referenzbild als Eingabe, mehr Detail und Feinschliff als das normale Qwen Image 3 bei moderatem Aufpreis. Stark bei Bearbeitungen und Text im Bild. Open-Stufe, also nicht explizit; dafür gibt es Qwen Edit Uncensored.",
        hailuo3:
          "Hailuo 3 von MiniMax. Ton aus dem Modell, Ausgabe in 2K, Clips bis 15 Sekunden, Steuerung über Start- und Endbild. Auf dem Papier ein klarer Sprung gegenüber Hailuo 2.3, zum etwa doppelten Preis. Oberes Preissegment; günstiger 1080p ohne Ton liefert Hailuo 2.3 T2V.",
        seedance25:
          "Seedance 2.5 von ByteDance. Das Hauptargument ist die Länge: Clips bis 30 Sekunden mit Ton aus dem Modell und Bildsteuerung, in 480p oder 720p. Pro Clip das teuerste Seedance. Die Wahl für lange, durchgehende Einstellungen; für schärfere kurze Clips schafft Seedance 2.0 bis 4K.",
        flux3Video:
          "Flux 3 Video - Black Forest Labs' Flaggschiff-Videogenerierungsmodell mit herausragender Qualität.",
        grokImagineVideo15:
          "Grok Imagine Video 1.5 von xAI. Clips bis 15 Sekunden in 480p, 720p oder 1080p, optional mit Startbild. Bei der Auflösung ein Schritt über Grok T2V, zum etwa doppelten Preis. Open-Stufe: lockerere Inhaltsregeln als Veo oder Sora, nicht explizit.",
        lyria3ProPreview:
          "Die Premiumstufe von Googles Lyria 3, noch im Preview-Status. Gebaut für Songs in voller Länge mit hoher Produktionsqualität. Mainstream: Googles Filter greifen. Etwa anderthalbmal so teuer wie Lyria 3. Preview heißt: Verhalten und Verfügbarkeit können sich noch ändern.",
        lyria3ClipPreview:
          "Lyria 3 Clip von Google für Kurzformate, im Preview-Status. Schnelle, günstige Musikclips für Intros, Jingles und Social-Posts. Mainstream-Filter greifen. Nur kurze Längen; für längere Tracks Lyria 3 oder Lyria 3 Pro Preview nutzen.",
        geminiNanoBanana21:
          "Nano Banana 2.1 von Google. Erzeugt und bearbeitet Bilder direkt im Chat, Text und Bild in derselben Antwort. Halber Bildpreis des ursprünglichen Nano Banana, den es ablöst. Stark bei präzisen Bearbeitungen und lesbarem Text im Bild. Mainstream-Filter, keine Tool-Aufrufe. Bei komplexen Szenen bleibt Nano Banana Pro vorn, zum etwa vierfachen Preis.",
        seedream55:
          "Seedream 5.5 von ByteDance. Erzeugt Bilder aus Text oder bearbeitet bis zu zehn Referenzbilder. Stark bei Porträts, konsistenten Figuren und Szenen aus mehreren Bildern. Kostet die Hälfte von Seedream 4.5, das es ablöst. Open-Stufe: lockerere Inhaltsregeln als Mainstream-Modelle, nicht explizit.",
        flux3Image:
          "FLUX.3 von Black Forest Labs. Schärfere Details, saubererer Text und genauere Prompt-Treue als FLUX.2, aus Text oder Referenzbildern. Günstiger als FLUX.2 Max, das es ablöst. Open-Stufe, nicht explizit. Für den Alltag bleibt FLUX.2 Pro günstiger; für Masse gibt es FLUX.3 Klein.",
        flux3Klein:
          "Das kleine, schnelle FLUX.3. Eines der günstigsten Bildmodelle im Katalog und nimmt trotzdem Referenzbilder für Bearbeitungen. Gebaut für Entwürfe, Vorschaubilder und Serienläufe. Weniger Detail als das volle FLUX.3. Open-Stufe, nicht explizit.",
        flux31Image:
          "FLUX.3.1 von Black Forest Labs. Erzeugt Bilder aus Text oder bearbeitet bis zu zehn Referenzbilder, mit schärferen Details und sauberer Schrift. Kostet etwa ein Drittel von FLUX.3, das es ablöst. Offene Stufe, nicht explizit. Für Entwürfe in Masse bleibt FLUX.3 Klein günstiger.",
        gptImage26Flare:
          "GPT Image 2.6 von OpenAI in der Tempo-Variante. Text oder Referenzbild rein, schnell saubere Ergebnisse, stark bei Text und Layouts. Kostet rund zwei Drittel von Sunburst. Mainstream: OpenAIs strenge Filter greifen. Für dichte Kompositionen und detailreiche Bearbeitungen ist Sunburst die Schwester.",
        gptImage26Sunburst:
          "GPT Image 2.6 von OpenAI, auf Detail getrimmt. Dichte Kompositionen, textlastige Plakate und Bearbeitungen, die Details über viele Runden halten. Mainstream: OpenAIs strenge Filter greifen. Flare ist schneller und günstiger, wenn feine Details weniger zählen.",
        geminiOmni12Flash:
          "Gemini Omni 1.2 Flash, das Videomodell von Google. Clips von 3 bis 15 Sekunden mit Ton aus dem Modell, von 360p bis 4K, mit Steuerung über Start- und Endbild. Bei gleicher Auflösung günstiger als Veo 3.1 Fast. Googles Filter greifen.",
        grokImagineVideo15Lite:
          "Die schnelle, günstige Fassung von Grok Imagine Video 1.5 von xAI. Clips von 1 bis 15 Sekunden in 480p, 720p oder 1080p, optional mit Startbild. In 720p kostet es weniger als die Hälfte des ursprünglichen Grok-Imagine-Videos, das es ablöst. Etwas Qualität gegen Tempo getauscht; das volle Grok Imagine Video 1.5 sieht besser aus. Open-Stufe, nicht explizit.",
        wan30:
          "Wan 3.0 von Alibaba. Clips von 2 bis 30 Sekunden mit Ton aus dem Modell, 480p bis 1080p, Steuerung über Start- und Endbild. Löst Wan 2.7 ab. Die 480p-Stufe kostet die Hälfte von 720p. Lange Einstellungen mit kleinem Budget. Open-Stufe, nicht explizit.",
        seedance2Mini:
          "Das Sparmodell von Seedance 2.0. Text oder Bild zu Video, 4 bis 15 Sekunden, Ton aus dem Modell, Start- und Endbild-Steuerung, in 480p oder 720p. Pro Sekunde günstiger als Seedance 2.0 Fast. Gut für Entwürfe und Social-Clips; bei Bedarf liefert Seedance 2.0 bis 4K. Open-Stufe, nicht explizit.",
        seedance26:
          "Seedance 2.6 von ByteDance erzeugt Clips von 4 bis 30 Sekunden mit Ton, aus Text oder aus erstem und letztem Bild. Die Auflösung reicht bis 4K, für Szenen, die fertig aussehen müssen.",
        seedance26Flash:
          "Die schnelle Version von Seedance 2.6: 4 bis 30 Sekunden mit Ton, aus Text oder aus erstem und letztem Bild, in 720p oder 1080p. Für Entwürfe und ganze Clip-Serien.",
        museVideo2:
          "Muse Video 2 von Meta macht aus einem Text einen 720p-Clip von 4 bis 30 Sekunden mit passendem Ton. Für Werbung, Storyboards und Social Media.",
        seedance25Flash:
          "Seedance 2.5 Flash von ByteDance, die schnelle Fassung von Seedance 2.5. Text oder Bild zu Video, 4 bis 30 Sekunden, Ton aus dem Modell, in 480p oder 720p. In beiden Auflösungen etwas günstiger als das volle Seedance 2.5. Lange Einstellungen zum kleineren Preis. Läuft anonymisiert über Venice.ai. Open-Stufe, nicht explizit.",
        seedance25Uncensored:
          "Seedance 2.5 von ByteDance ohne Zensur, bereitgestellt über AI/ML API. Video aus Text oder einem Startbild, 4 bis 30 Sekunden, 480p oder 720p, ohne Ton. Zeigt Nacktheit und sinnliche Szenen, die das normale Seedance 2.5 verweigert. Explizite Sexszenen fallen entschärft aus, und ByteDances eigene Ausgabeprüfung stoppt weiterhin manche Clips; ein gestoppter Clip kostet nichts. Unzensierte Stufe, nur ab 18.",
        seedance25FlashUncensored:
          "Seedance 2.5 Flash, die schnelle Fassung, ohne Zensur, bereitgestellt über AI/ML API. Text zu Video, 4 bis 30 Sekunden in 480p, ohne Ton. Dieselbe Nacktheit und dieselben sinnlichen Szenen wie Seedance 2.5 Uncensored, mit etwas schwächerer Bewegung und Anatomie, dafür rund ein Viertel günstiger. Explizite Sexszenen fallen entschärft aus. Unzensierte Stufe, nur ab 18.",
        wan30Uncensored:
          "Alibabas Wan 3.0, wie Venice.ai es betreibt, ohne Zensur. Video aus Text oder einem Startbild, 2 bis 30 Sekunden, 480p bis 1080p, mit Ton. Das Startbild bleibt das erste Bild, deine Figur sieht also in jedem Clip gleich aus, auch in expliziten Szenen. Unzensierte Stufe, nur ab 18.",
        wan22EnhancedUncensored:
          "Die offene Wan-2.2-Fassung von Venice.ai für Bild-zu-Video ohne Einschränkungen. Braucht ein Startbild, übernimmt es als erstes Bild und animiert es zu einem Clip von 5 oder 8 Sekunden in 480p oder 720p, ohne Ton. Explizite Szenen erlaubt. Pro Sekunde günstiger als Wan 3.0 Uncensored. Unzensierte Stufe, nur ab 18.",
        seedream55Uncensored:
          "Ab 18. Seedream 5.5 von ByteDance erzeugt aus Text oder einem Referenzbild ein Zwei-Megapixel-Bild mit sichtbarem KI-Wasserzeichen. Explizite Darstellungen für Erwachsene sind möglich, doch AI/ML API filtert Anfragen: Rund 9 % werden abgelehnt (~5 % wegen Nutzungsrichtlinien, ~4 % aus Urheberrechtsgründen, gemessen über 1.632 Anfragen). Abgelehnte Versuche kosten nichts. Open-Stufe, gefiltert durch AI/ML API.",
        hailuo3Max:
          "Hailuo 3 Max von MiniMax, eine auf Tempo nachtrainierte Fassung von Hailuo 3. Clips von 5 bis 15 Sekunden in 768p oder 480p mit Start- und Endbild-Steuerung, ohne Ton. Deutlich günstiger als Hailuo 3. Ideal für schnelle Iterationen; Hailuo 3 bringt 2K und Ton. Open-Stufe, nicht explizit.",
        runwayGen45:
          "Gen-4.5 von Runway. Kinoreife Bewegung und hohe Prompt-Treue, Text oder Startbild rein, Clips von 2 bis 10 Sekunden in 720p, ohne Ton. Sekundenpreis im oberen Mittelfeld. Stark für filmische Einstellungen; wer Ton im Clip braucht, nimmt Veo 3.1 Fast oder Wan 3.0. Open-Stufe, nicht explizit.",
      },
    },
  },
  speechToText: {
    models: {
      descriptions: {
        openaiWhisper:
          "Die Spracherkennung Whisper von OpenAI, trainiert auf 99 Sprachen. Transkribiert Interviews, Sprachnotizen und Meetings und kommt gut mit Akzenten und Hintergrundgeräuschen zurecht. Günstig pro Nutzung. Keine Sprecherkennzeichnung, und bei langen Pausen erfindet es mitunter Text. Als neuere OpenAI-Option bietet sich GPT-4o Mini Transcribe an.",
        deepgramNova3:
          "Deepgram-Transkription über Eden AI mit regionaler Spracherkennung für Portugiesisch.",
        deepgramNova2: "Deepgram Nova-2",
        whisperLargeV3:
          "Whisper Large V3 ist ein Spracherkennungsmodell von OpenAI mit offenen Gewichten. Es unterstützt 99 Sprachen.",
        voxtralSmall:
          "Voxtral Small von Mistral wandelt Sprachaufnahmen in Text um.",
        voxtralMini:
          "Voxtral Mini Transcribe - Mistral-Transkription mit Sprechertrennung und Segment-Zeitstempeln, bis zu 10 Minuten.",
        voxtralMini31:
          "Voxtral Mini 3.1 von Mistral wandelt Aufnahmen in Text um. Die erste Wahl für Sprache, die nicht Englisch ist.",
        qwen3Asr:
          "Qwen3 ASR transkribiert 30 Sprachen und 22 chinesische Dialekte.",
        parakeetV3:
          "Transkribiere 25 europäische Sprachen mit automatischer Spracherkennung und Zeichensetzung.",
        cohereTranscribe2Nano:
          "Coheres kompaktes Sprachmodell verschriftlicht Aufnahmen in 14 Sprachen.",
        cohereTranscribe2:
          "Coheres größeres Sprachmodell verschriftlicht Aufnahmen in 14 Sprachen.",
        geminiTranscribe1:
          "Google Gemini verschriftlicht Sprachaufnahmen in bis zu 93 Sprachen.",
        nemotron35Transcribe:
          "NVIDIA Nemotron transkribiert bis zu eine Stunde Audio in 40 Sprachen.",
        nemotronAsr:
          "Nemotron ASR - offene mehrsprachige Spracherkennung von NVIDIA, 40 Sprachvarianten, geringe Latenz.",
        gpt4oMiniTranscribe:
          "GPT-4o Mini Transcribe - Niedrigere Wortfehlerrate als Whisper, bessere Spracherkennung.",
      },
    },
  },
  textToSpeech: {
    models: {
      descriptions: {
        openaiAlloy:
          "Die Stimme Alloy von OpenAI. Ausgewogen und neutral, weder klar männlich noch weiblich, mit ruhigem Tempo. Passt zu Erzählungen, Erklärstücken und professionellen Inhalten, bei denen die Stimme nicht im Vordergrund stehen soll. Kostet einen Bruchteil der ElevenLabs-Stimmen. Weniger Wärme als Nova, weniger Gewicht als Onyx.",
        openaiNova:
          "Die Stimme Nova von OpenAI. Hell, warm und freundlich, mit weiblicher Klangfarbe. Passt zu Assistenten, Dialog-Apps und lockeren, positiven Texten. Sehr günstig. Weniger geeignet für ernste oder formelle Inhalte; dafür ist Onyx die bessere Wahl.",
        openaiOnyx:
          "Die Stimme Onyx von OpenAI. Tiefe, ruhige Männerstimme mit Autorität. Passt zu Dokumentationen, formellen Sprechertexten und Ansagen. Sehr günstig. Für lockere Unterhaltungen mitunter zu schwer; Nova ist die leichtere, freundlichere Wahl.",
        openaiEcho: "OpenAI Echo",
        openaiShimmer: "OpenAI Shimmer",
        openaiFable: "OpenAI Fable",
        elevenlabsRachel: "ElevenLabs Rachel",
        elevenlabsJosh: "ElevenLabs Josh",
        elevenlabsBella: "ElevenLabs Bella",
        elevenlabsAdam: "ElevenLabs Adam",
        elevenlabsRachelTurbo: "ElevenLabs Rachel Turbo",
        elevenlabsJoshTurbo: "ElevenLabs Josh Turbo",
        elevenlabsBellaTurbo: "ElevenLabs Bella Turbo",
        elevenlabsAdamTurbo: "ElevenLabs Adam Turbo",
        kokoroBella:
          "Kokoro Bella - Open-Weight-Modell, warme amerikanische Frauenstimme. Unzensiert.",
        qwen3Ryan:
          "Ryan liest mit dem offenen Qwen3-Sprachmodell in zehn Sprachen vor, darunter Deutsch.",
        orpheusTara:
          "Tara liest englische Texte mit ausdrucksvoller Betonung und stimmlichen Effekten.",
        kokoroSarah:
          "Kokoro Sarah - Open-Weight-Modell, klare amerikanische Frauenstimme. Unzensiert.",
        kokoroNicole:
          "Kokoro Nicole - Open-Weight-Modell, weiche, zurückhaltende Frauenstimme. Unzensiert.",
        kokoroAdam:
          "Kokoro Adam - Open-Weight-Modell, ruhige amerikanische Männerstimme. Unzensiert.",
        kokoroMichael:
          "Kokoro Michael - Open-Weight-Modell, selbstbewusste amerikanische Männerstimme. Unzensiert.",
        kokoroEmma:
          "Kokoro Emma - Open-Weight-Modell, britische Frauenstimme. Unzensiert.",
        kokoroGeorge:
          "Kokoro George - Open-Weight-Modell, britische Männerstimme. Unzensiert.",
        voxtralPaul:
          "Voxtral Mini liest englische Texte mit Pauls neutraler Stimme vor.",
        inworldAshley:
          "Inworld Ashley - Schnelle, günstige Frauenstimme mit lebendigem Vortrag.",
        pollyInes:
          "Natürliche Stimme für europäisches Portugiesisch von Amazon Polly.",
        pollyCamila:
          "Natürliche Stimme für brasilianisches Portugiesisch von Amazon Polly.",
        inworldMaite:
          "Brasilianische Stimme für Erzählungen und gesprochene Alltagstexte.",
        inworldCraig:
          "Inworld Craig - Schnelle, günstige britische Männerstimme.",
        xaiEve:
          "xAI Eve - Ausdrucksstarke Frauenstimme mit Emotionssteuerung im Text.",
        geminiZephyr:
          "Gemini Zephyr - Helle Frauenstimme, über 100 Sprachen, steuerbarer Vortrag.",
        geminiPuck:
          "Gemini Puck - Lebhafte Männerstimme, über 100 Sprachen, steuerbarer Vortrag.",
        elevenlabsV4Voice:
          "ElevenLabs-v4-Stimme. Studioqualität mit natürlichem Atmen und echter Emotion in über 70 Sprachen.",
        elevenlabsV4TurboVoice:
          "ElevenLabs-v4-Turbo-Stimme. Klingt so natürlich wie v4, antwortet schneller und kostet die Hälfte.",
        elevenlabsV3Voice:
          "ElevenLabs-v3-Stimme zum Vorlesen von Geschichten. Audio-Tags wie [whispers], [sighs] oder [laughs] steuern die Emotion, in über 70 Sprachen.",
        minimaxSpeechVoice:
          "Charakterstimme von MiniMax Speech 2.8 HD. Ausdrucksstarker Vortrag für Erzählungen, Hörbücher und Rollenspiele.",
        maiVoice:
          "Muttersprachliche Stimme von Microsoft MAI-Voice 2.1. Studioqualität, bleibt auch bei langen Texten gleichmäßig und liest ihre eigene Sprache.",
        geminiVoice:
          "Gemini-Stimme. Liest über 100 Sprachen und folgt Anweisungen zum Vortrag.",
        openaiMiniVoice:
          "Stimme von OpenAI GPT-4o mini TTS. Natürlicher Klang, mehrsprachig, günstig pro Zeichen.",
        kokoroVoice:
          "Kokoro-Stimme. Offenes 82M-Modell mit dem niedrigsten Preis pro Zeichen. Unzensiert.",
        xaiVoice:
          "xAI-Stimme. Ausdrucksstarke Sprache in über 20 Sprachen, Emotionen per Tag im Text steuerbar.",
        orpheusVoice:
          "Orpheus-Stimme. Offenes 3B-Modell mit natürlichem englischem Sprechtempo und Effekten wie Lachen und Seufzen.",
        qwen3Voice:
          "Qwen3-TTS-Stimme. Offenes Modell, liest zehn Sprachen, darunter Deutsch.",
        deepgramAuraVoice:
          "Deepgram-Aura-2-Stimme. Klar und schnell, gebaut für Antworten in Echtzeit. Liest in ihrer eigenen Sprache.",
        inworldMaxVoice:
          "Inworld-TTS-1.5-Max-Stimme. Das Spitzenmodell von Inworld: natürlich und ausdrucksstark, in der eigenen Sprache der Stimme.",
        voxtralVoice:
          "Mistral-Voxtral-Stimme mit fester Stimmung, die im Namen steht. Neutral für lange Texte, die anderen für Szenen und Dialoge.",
      },
    },
  },
};
