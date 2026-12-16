import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "GLM 5.3 Uncensored: Flash oder Vollversion? | {{appName}}",
    description:
      "GLM 5.3 Uncensored gegen GLM 5.3 Flash Uncensored: Tempo, Preis pro Nachricht, Kontext und Bildeingabe im Vergleich, mit geprüften Modell-IDs für Chat und API.",
    category: "Modell-Ratgeber",
    imageAlt:
      "GLM 5.3 Flash Uncensored und GLM 5.3 Uncensored im Vergleich: Tempo, Kosten, Kontext",
    keywords:
      "GLM 5.3 unzensiert, GLM 5.3 uncensored, GLM 5.3 Flash uncensored, GLM 5.3 abliteriert, glm-5.3-uncensored, glm-5.3-flash-uncensored, unzensiertes GLM, GLM 5.3 uncensored API, GLM 5.3 Modell-ID, Z.ai GLM 5.3, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Modell-Ratgeber",
    readTime: "7 Min. Lesezeit",
    title: "GLM 5.3 unzensiert: Flash oder das große Modell?",
    subtitle:
      "{{count}} unzensierte GLM-5.3-Builds. Einer schnell und günstig, einer das Schwergewicht. Nach Tempo, Preis und Kontext wählen, dann mit der richtigen ID aufrufen.",
  },
  intro: {
    lead: "GLM 5.3 ist das Reasoning-Modell von Z.ai, und seine unzensierten Builds beantworten, was das Originalmodell ablehnt. Es gibt zwei davon, und sie lösen unterschiedliche Probleme.",
    p2: "GLM 5.3 Flash Uncensored ist die Wahl für jeden Tag: {{flashPrice}} pro Referenznachricht, und es liest Bilder. GLM 5.3 Uncensored ist das volle Modell für {{fullPrice}}: nur Text, langsamer, stärker bei harter Arbeit. Hier findest du die Live-Zahlen, eine Entscheidungstabelle, ein durchgerechnetes Beispiel und die IDs, die bei Z.ai, Hugging Face und {{appName}} wirklich funktionieren.",
  },
  models: {
    title: "GLM-5.3-Modelle auf {{appName}}",
    intro:
      "Zuerst die unzensierten Builds, dann die Originalmodelle, aus denen sie stammen. Live aus unserem Katalog.",
    colModel: "Modell",
    colId: "Modell-ID",
    colParams: "Parameter",
    colContext: "Kontext",
    colTools: "Tool-Aufrufe",
    colPrice: "Pro Nachricht",
    colChat: "Testen",
    chatLink: "Mit {{model}} chatten",
    yes: "Ja",
    no: "Nein",
    unknown: "Nicht im Katalog",
    paramsValue: "{{count}} Mrd.",
    footnote:
      "Preis einer Referenznachricht, inklusive unserer {{markup}} % Aufschlag. Das Label unter dem Namen zeigt, wie ein Build unzensiert wurde. Parameter sind die gesamten Gewichte; Flash nutzt pro Token nur einen Bruchteil davon.",
  },
  decide: {
    title: "Welches: Tempo, Kosten, Kontext",
    intro:
      "Sechs Kriterien. Die meisten bleiben bei Flash und wechseln für die harten Aufgaben.",
    colCriterion: "Kriterium",
    speed: {
      label: "Tempo",
      flash:
        "Schneller. GLM-5.3-Flash von Z.ai hat 320 Mrd. Gewichte, aktiviert pro Token aber nur 18 Mrd.",
      full: "Langsamer. Z.ai veröffentlicht nicht, wie viele Parameter das volle Modell pro Token aktiviert.",
    },
    cost: {
      label: "Kosten",
      flash: "{{flashPrice}} pro Referenznachricht.",
      full: "{{fullPrice}} pro Referenznachricht.",
    },
    context: {
      label: "Kontext",
      flash:
        "{{flashContext}} Tokens. Z.ai nennt bis zu 128K Ausgabe für das Basismodell.",
      full: "{{fullContext}} Tokens. Z.ai nennt bis zu 128K Ausgabe für das Basismodell.",
    },
    images: {
      label: "Bilder",
      flash: "Liest Bilder.",
      full: "Nur Text.",
    },
    reasoning: {
      label: "Reasoning",
      flash:
        "Immer an. Z.ai bietet die Stufen low, high und max; abschalten lässt sich das Denken nicht.",
      full: "Immer an, gleiche Stufen. Rechne mit einer längeren Pause vor der Antwort.",
    },
    bestFor: {
      label: "Ideal für",
      flash:
        "Alltags-Chat, viele Anfragen, Screenshots, Tool-Schleifen, Entwürfe.",
      full: "Schwierigen Code, lange Analysen, lange Texte, bei denen Qualität vor Tempo geht.",
    },
    callout:
      "Eigene Latenzmessungen haben wir nicht veröffentlicht. Miss beide an deinem eigenen Prompt: gleiche Eingabe, beide IDs, dann Wartezeit und Ergebnis vergleichen.",
  },
  example: {
    title: "Durchgerechnet: je eine Aufgabe",
    intro:
      "Zwei Beispielaufgaben. Sie zeigen, welche Variante passt, nicht, was das Modell antworten wird.",
    flashTitle: "Screenshot plus Konfiguration: {{flashName}}",
    flashTask:
      "Beispieleingabe: ein Screenshot einer Fehlermeldung plus eine eingefügte docker-compose.yml, dazu die Frage „Welche Zeile verursacht diesen Fehler, und wie behebe ich ihn?“",
    flashWhy:
      "Die Aufgabe braucht Bildeingabe, und das volle Modell liest nur Text. Flash antwortet außerdem schneller und kostet {{flashPrice}} pro Referenznachricht.",
    fullTitle: "Drei lange Verträge: {{fullName}}",
    fullTask:
      "Beispieleingabe: drei eingefügte Lieferantenverträge, zusammen rund 150 Seiten, mit der Anweisung „Liste jede Klausel auf, in der sich diese Verträge widersprechen, mit Abschnittsnummern.“",
    fullWhy:
      "Reiner Text, lang und anspruchsvoll: ein Fall für das volle Modell. Es liest {{fullContext}} Tokens, doch einer langen, sorgfältigen Analyse vertraust du besser das größere Modell an.",
    chatLink: "Mit {{model}} chatten",
    apiTitle: "Beide per API aufrufen",
    apiIntro:
      "Derselbe Prompt an beide IDs, dann Antwort und Token-Verbrauch vergleichen. Dein erster Kauf schaltet API-Schlüssel frei, Pläne ab {{apiSubPrice}} im Monat.",
    apiPrompt:
      "Erkläre in fünf Stichpunkten, wie ein DNS-Resolver die IP-Adresse zu einer Domain findet, und nenne dann eine häufige Fehlkonfiguration.",
    docsLink: "API-Doku: Endpunkte, Schlüssel, Parameter",
  },
  identifiers: {
    title: "Geprüfte Kennungen",
    intro:
      "Drei Orte, drei Namensschemata. Jede ID unten ist gegen ihre Quelle geprüft.",
    colVariant: "Variante",
    colZai: "Z.ai-API (Original)",
    colHf: "Hugging Face (Originalgewichte)",
    colOurs: "{{appName}} (unzensiert)",
    flash: "GLM 5.3 Flash",
    full: "GLM 5.3",
    none: "Nicht verfügbar",
    base: "Die Z.ai-IDs und Hugging-Face-Repos sind die Originalmodelle, samt Ablehnungen. Die Flash-Seite von Z.ai listet zusätzlich glm-5.3-flashx und glm-5.3-flashx-legal; auch das sind Originalmodelle. Hugging Face führt die Flash-Gewichte unter MIT-Lizenz.",
    local:
      "Selbst betreiben: Auf Hugging Face gibt es abliterierte GGUF-Builds beider Modelle aus der Community, etwa von huihui-ai. Allein Flash braucht bei 4 Bit rund {{flashQ4}} GB für die Gewichte, weit mehr als ein Gaming-PC hat.",
    noGpuLink: "Unzensiertes LLM online nutzen, ohne GPU",
  },
  builds: {
    title: "Ein Name, verschiedene Builds",
    intro:
      "„GLM 5.3 Uncensored“ ist keine einzelne Datei. Jeder Anbieter stellt seinen eigenen Build bereit.",
    venice:
      "Venice beschreibt sein GLM 5.3 Flash Uncensored als abliterierte Variante von GLM-5.3 Flash, die Bilder und Text liest.",
    nano: "NanoGPT beschreibt sein Flash-Angebot als unzensierten Fine-Tune und nennt sein volles GLM 5.3 Uncensored experimentell, mit möglichem ungewöhnlichem Verhalten und schwankender Qualität.",
    ours: "{{appName}} kann eine Modell-ID über mehr als einen Anbieter ausliefern. Unser Katalog führt beide IDs als abliteriert.",
    callout:
      "Die maximale Antwortlänge hängt vom Anbieter ab, der eine Anfrage bedient. Das Kontextfenster bleibt bei {{fullContext}} Tokens.",
    explainerLink: "Abliterierte vs. unzensierte Modelle erklärt",
  },
  compare: {
    title: "Direkter Vergleich",
    intro: "Flash gegen das volle Modell und jedes gegen sein Original.",
    link: "{{a}} vs. {{b}}",
  },
  limits: {
    title: "Was unzensiertes GLM nicht löst",
    intro: "Ablehnungen weg. Alles andere wie vorher.",
    experimental:
      "Der volle Build ist experimentell. Rechne mit gelegentlich seltsamen Antworten und schick den Prompt neu, wenn eine danebenliegt.",
    thinking:
      "Denken lässt sich nicht abschalten. Auch kurze Fragen bekommen zuerst eine Reasoning-Pause.",
    worldview:
      "Das Weltbild bleibt. Abliteration entfernt Ablehnungen, nicht die Schlagseite der Trainingsdaten. Für einen anderen Blick: {{ownModel}} ist trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind, und vertritt deshalb politische Gegenpositionen.",
    facts:
      "Fakten können falsch sein. Ohne Ablehnungen weiß das Modell nicht mehr. Prüfe, was zählt.",
    callout:
      "Unzensierte Modelle werden nach einer einmaligen 18+-Bestätigung freigeschaltet. Was du mit den Antworten machst, entscheidest du.",
  },
  faq: {
    title: "FAQ",
    which: {
      q: "Welche unzensierte GLM-5.3-Variante soll ich nehmen?",
      a: "Starte mit {{flashName}}: schneller, günstiger, liest Bilder. Wechsle zu {{fullName}} für lange, anspruchsvolle Textarbeit wie Code-Reviews oder Vertragsanalysen.",
    },
    ids: {
      q: "Wie lauten die Modell-IDs für GLM 5.3 unzensiert?",
      a: "Auf {{appName}}: {{flashId}} und {{fullId}}, im Chat und per API. Die Z.ai-IDs glm-5.3-flash und glm-5.3 sind die Originalmodelle mit Ablehnungen.",
    },
    abliterated: {
      q: "Ist GLM 5.3 Uncensored abliteriert?",
      a: "Unser Katalog führt beide Builds als abliteriert. Die Anbieter beschreiben ihre Builds unterschiedlich: Venice nennt seinen Flash-Build abliteriert, NanoGPT sein Flash-Angebot einen Fine-Tune.",
    },
    local: {
      q: "Kann ich unzensiertes GLM 5.3 lokal betreiben?",
      a: "Auf Hugging Face gibt es abliterierte GGUF-Builds aus der Community, aber allein Flash braucht bei 4 Bit rund {{flashQ4}} GB Gewichte. Gehostete Builds ersparen dir die Hardware.",
    },
    api: {
      q: "Gibt es eine API für GLM 5.3 unzensiert?",
      a: "Ja. Beide IDs laufen auf {{appName}} an OpenAI- und Anthropic-kompatiblen Endpunkten. Dein erster Kauf schaltet API-Schlüssel frei, Pläne ab {{apiSubPrice}} im Monat.",
    },
    free: {
      q: "Kann ich es kostenlos testen?",
      a: "Ja. {{guestCredits}} Gratis-Credits im Monat ohne Konto, {{freeCredits}} mit kostenlosem Konto, {{maxCredits}} mit Newsletter.",
    },
    directoryLink: "Alle abliterierten Modelle mit Kontext und Preis",
    apiLink: "Unzensierte LLM-API: Modelle, Schlüssel, Code",
    deepseekLink: "DeepSeek unzensiert: die Builds im Vergleich",
  },
  sources: {
    title: "Quellen",
    intro:
      "Primärquellen, geprüft am {{checked}}. Preise und IDs auf {{appName}} stammen aus unserem Live-Katalog.",
    zaiFull: "Z.ai-Doku: GLM-5.3 (Kontext, Ausgabe, Reasoning)",
    zaiFlash: "Z.ai-Doku: GLM-5.3-Flash (Parameter, Eingaben, IDs)",
    hfFull: "Hugging Face: Gewichte zai-org/GLM-5.3",
    hfFlash: "Hugging Face: Gewichte und Lizenz zai-org/GLM-5.3-Flash",
    veniceFlash: "Venice.ai: Modellseite GLM 5.3 Flash Uncensored",
    nanoFull: "NanoGPT: Eintrag GLM 5.3 Uncensored",
    nanoFlash: "NanoGPT: Eintrag GLM 5.3 Flash Uncensored",
    hfSearch: "Hugging Face: abliterierte GLM-5.3-Builds der Community",
  },
  cta: {
    title: "GLM 5.3. Ohne Ablehnungen.",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat, ohne Konto. Starte mit {{flashName}}.",
    start: "Mit GLM 5.3 Flash Uncensored chatten",
    models: "Alle Modelle vergleichen",
  },
};
