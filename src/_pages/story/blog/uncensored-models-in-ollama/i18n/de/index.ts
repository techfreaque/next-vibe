import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Unzensierte Ollama-Modelle: das richtige Tag | {{appName}}",
    description:
      "Ein unzensiertes Ollama-Modell, das in Ihren Speicher passt: Tag-Größen vor dem Download lesen, Kontext setzen, mit dokumentierten Befehlen testen.",
    category: "Lokal-Guide",
    imageAlt: "Ein unzensiertes Modell-Tag in Ollama nach Größe auswählen",
    keywords:
      "bestes unzensiertes Ollama Modell, unzensiertes Modell Ollama, Ollama abliteriertes Modell, Ollama Tag Größe, dolphin-mistral Ollama, ollama run hf.co GGUF, Ollama Kontextlänge, ollama ps GPU, Ollama Modelfile Systemprompt, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Lokal-Guide",
    readTime: "9 Min. Lesezeit",
    title: "Unzensierte Modelle in Ollama. Das Tag, das Ihr Rechner stemmt.",
    subtitle:
      "Das eine beste unzensierte Ollama-Modell gibt es nicht. Es gibt das beste, das in Ihren Speicher passt, eine nachvollziehbare Herkunft hat und Ihre Aufgabe erledigt. So finden Sie es und bringen es zum Laufen.",
  },
  intro: {
    lead: '"Bestes unzensiertes Ollama-Modell" ist die falsche erste Frage. Die richtige lautet: Was passt in meinen VRAM, wer hat es gebaut und wie alt ist es? Mit diesen drei Antworten schrumpft die Liste schnell.',
    p2: "Dieser Guide nimmt ein echtes, kleines Modell aus der offiziellen Ollama-Bibliothek als durchgehendes Beispiel, zeigt, wie Sie seine Tag-Liste vor jedem Download lesen, und richtet es mit Befehlen aus der Ollama-Doku ein. Modellantworten zitieren wir hier nicht. Den Test machen Sie selbst.",
  },
  criteria: {
    title: "Fünf Prüfungen vor dem Download",
    intro:
      "Jeder Kandidat muss durch alle fünf. Wer an der ersten scheitert, kommt gar nicht erst zu den anderen.",
    fit: "Es passt. Die Tag-Größe muss in den GPU-Speicher (oder den gemeinsamen Speicher eines Mac) passen, mit Reserve für den Kontext. Passt es nicht, legt Ollama einen Teil des Modells in den Arbeitsspeicher, und das ist langsamer.",
    publisher:
      "Die Herkunft ist klar. Die Seite nennt Herausgeber und Basismodell und verlinkt die Originalgewichte. Ein anonymer Upload ohne Basismodell ist ein Ratespiel, keine Wahl.",
    fresh:
      "Es ist aktuell. Ollama zeigt, wann ein Modell zuletzt aktualisiert wurde. Ein Build von 2023 steckt auf einem Basismodell von 2023, egal was im Namen steht.",
    method:
      "Sie wissen, wie es entstanden ist. Mit neuen Daten nachtrainiert (wie die Dolphin-Reihe) oder abliteriert (Verweigerungen aus einem bestehenden Modell herausgeschnitten)? Beides verhält sich unterschiedlich.",
    task: "Es kann, was Sie brauchen. Nur Text oder auch Bilder, wie viel Kontext, Tool-Aufrufe ja oder nein. Die Bibliotheksseite nennt Eingaben und Kontextfenster für jedes Tag.",
  },
  where: {
    title: "Wo unzensierte Modelle in Ollama liegen",
    intro: "An drei Stellen, mit sehr unterschiedlicher Kontrolle.",
    libraryTitle: "1. Die offizielle Bibliothek",
    library:
      "Modelle ohne Benutzernamen im Namen, etwa dolphin-mistral oder llama2-uncensored. Bei unserer Prüfung waren die unzensierten Einträge dort zuletzt vor einem bis drei Jahren aktualisiert. dolphin-mistral zum Beispiel basiert laut eigener Seite auf Mistral 0.2 vom März 2024. Stabil und gut dokumentiert, aber alt.",
    communityTitle: "2. Community-Namensräume",
    community:
      'Modelle unter einem Benutzernamen, etwa huihui_ai/Qwen3.8-abliterated. Eine Suche nach "abliterated" auf ollama.com listet viele davon. huihui_ai/Qwen3.8-abliterated etwa wurde drei Monate vor unserer Prüfung aktualisiert. Neuere Basismodelle, aber niemand bei Ollama prüft die Angaben. Hier gelten die fünf Prüfungen besonders streng.',
    hfTitle: "3. Jede GGUF-Datei auf Hugging Face",
    hf: "Ollama startet GGUF-Dateien direkt von Hugging Face. Die Hugging-Face-Doku nennt dieses Format, mit der Quantisierung als Tag:",
    hfNote:
      "Ohne Quantisierung wählt Hugging Face Q4_K_M, wenn das Repo sie enthält. Wie Sie die Quantisierung selbst wählen, steht in unserem GGUF-Guide, unten verlinkt.",
  },
  tags: {
    title: "Erst die Tag-Liste lesen, dann laden",
    intro:
      "Durchgehendes Beispiel: dolphin-mistral, Version 2.8, ein 7B-Modell aus der offiziellen Bibliothek. Größen und Digests laut Tag-Seite am {{checked}}. Kontextfenster für jedes Tag: 32K.",
    colTag: "Tag",
    colSize: "Downloadgröße",
    colDigest: "Digest",
    colNote: "Bedeutung",
    notes: {
      latest: "Das bekommen Sie ohne Tag",
      smaller: "Kleiner, schwächere Qualität",
      balanced: "Gängiger Mittelweg",
      larger: "Größer, näher an voller Qualität",
      full: "Unquantisiert, 16 Bit",
    },
    latest:
      "Achten Sie auf die Digests. latest hat denselben Digest wie q4_0, nicht wie q4_K_M. Wer nur den Modellnamen tippt, bekommt q4_0. Für eine bestimmte Quantisierung schreiben Sie das volle Tag.",
    rule: "Faustregel aus der Tabelle: Die Downloadgröße ist die Untergrenze für den Speicherbedarf. Auf einer GPU mit 8 GB lässt das 4,4 GB große q4_K_M Platz für Kontext. Das 7,7 GB große q8_0 lässt kaum etwas übrig.",
    callout:
      "Dasselbe Modell in sieben Größen. Kleinere Quantisierungen sparen Speicher und kosten Qualität. Größere brauchen mehr Speicher und laufen langsamer. Nehmen Sie das größte Tag, das mit Reserve noch passt.",
  },
  setup: {
    title: "Einrichtung: vier Schritte, dokumentierte Befehle",
    intro:
      "Alle Befehle unten stammen aus dem Ollama-README, der CLI-Referenz und dem FAQ.",
    install: {
      title: "Ollama installieren",
      body: "Ein Skript unter macOS und Linux, eine PowerShell-Zeile unter Windows. Installer zum Durchklicken gibt es auf ollama.com.",
    },
    pull: {
      title: "Das genaue Tag laden",
      body: "Laden Sie das Tag aus der Tabelle und lassen Sie sich anzeigen, was installiert ist.",
    },
    run: {
      title: "Starten",
      body: "Das öffnet einen interaktiven Chat im Terminal. Frage eintippen, Antwort lesen.",
    },
    check: {
      title: "Prüfen, wo es läuft",
      body: "In einem zweiten Terminal zeigt ollama ps, wie viel vom Modell auf der GPU liegt.",
    },
    codeInstallUnix: "macOS und Linux",
    codeInstallWindows: "Windows (PowerShell)",
    codePull: "Laden und auflisten",
    codeRun: "Chat starten",
    codePs: "Während es läuft",
    psNote:
      "Die Spalte PROCESSOR zeigt 100% GPU, wenn das ganze Modell auf die Grafikkarte passt, 100% CPU, wenn es im Arbeitsspeicher läuft, und eine Aufteilung wie 48%/52% CPU/GPU, wenn es nicht passt. Eine Aufteilung heißt: kleineres Tag oder kürzerer Kontext.",
  },
  example: {
    title: "Praxisbeispiel: Ihr eigener Recherche-Assistent",
    intro:
      "Ein Modelfile verpackt ein Modell mit Ihren Einstellungen: feste Kontextgröße und ein Systemprompt. Dieses hier macht aus dem Tag oben einen sachlichen Recherche-Assistenten.",
    codeModelfile: "Als Modelfile speichern",
    codeCreate: "Bauen und starten",
    input:
      'Beispiel-Eingabe für den Prompt: "Stelle die stärksten Argumente beider Seiten zur Prohibition in den USA dar, ohne eine Seite abzuschwächen." Eine Geschichtsfrage, bei der manche Assistenten ausweichen. Vergleichen Sie die Antwort selbst mit einem Mainstream-Modell.',
    why: "Warum der Systemprompt zählt: Die Modelfile-Doku beschreibt SYSTEM als die Systemnachricht, die im Template des Modells gesetzt wird. Es ist Ihre Anweisung, die mit jedem Chat mitgeht. An den Gewichten ändert sie nichts.",
    codeContext: "Standardkontext für den ganzen Server anheben",
    codeSession: "Oder nur für den aktuellen Chat",
    contextNote:
      "Laut Ollama-FAQ liegt der Standardkontext bei 4096 Tokens. Mehr Kontext kostet mehr Speicher, prüfen Sie danach also erneut mit ollama ps.",
    codeShow: "Sehen, was ein Modell mitbringt",
    codeCleanup: "Stoppen und entfernen, wenn Sie fertig sind",
  },
  limits: {
    title: "Grenzen, offen gesagt",
    intro: "Was dieser Weg nicht löst.",
    label:
      '"Uncensored" im Namen ist eine Angabe des Herausgebers. Ollama testet das nicht. Wir für diesen Guide auch nicht: Hier stehen keine Verweigerungsraten und keine Antworten.',
    small:
      "Auf eine einzelne Consumer-GPU passt meist ein Modell mit 7B bis 30B Parametern in 4 Bit. Diese Modelle sind kleiner als die gehosteten Spitzenmodelle, und das merkt man bei schweren Aufgaben.",
    old: "Die unzensierten Modelle der offiziellen Bibliothek sind alt. Neuere Builds liegen in Community-Namensräumen, die niemand kuratiert.",
    quant:
      "Jede Quantisierung unter 16 Bit tauscht Qualität gegen Größe. Die Tabelle zeigt die Größenseite. Die Qualitätsseite hängt von Modell und Aufgabe ab.",
    us: "{{appName}} bindet Ihr lokales Ollama nicht an. Wenn Sie dieselbe Art Modelle ohne eigene Hardware wollen, nutzen Sie die gehosteten bei uns.",
  },
  next: {
    title: "Wie es weitergeht",
    intro: "Jeder Link beantwortet eine andere Frage.",
    gguf: "GGUF-Quantisierung wählen und die Model Card vor einem großen Download prüfen",
    heretic: "GLM 4.7 Flash Heretic: welcher Checkpoint online und lokal läuft",
    methods:
      "Abliteriert, nachtrainiert oder eigenes Weltbild: wie sich unzensierte Modelle unterscheiden",
    noGpu: "Keine GPU? Unzensierte Modelle direkt im Browser-Tab",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Welches ist das beste unzensierte Modell für Ollama?",
      a: "Das neueste Modell, das mit Reserve in Ihren Speicher passt, Basismodell und Herausgeber nennt und mit einer Methode gebaut ist, die Sie verstehen. Filtern Sie zuerst über die Tag-Größen auf ollama.com nach Speicher. Eine Rangliste veröffentlichen wir nicht, weil wir die Modelle nicht gebenchmarkt haben.",
    },
    vram: {
      q: "Wie viel VRAM braucht ein unzensiertes Ollama-Modell?",
      a: "Mindestens die Downloadgröße des Tags plus Platz für den Kontext. dolphin-mistral in q4_K_M ist ein 4,4-GB-Download, auf einer 8-GB-Karte sollte also Platz sein. Prüfen Sie mit ollama ps: Dort sollte 100% GPU stehen.",
    },
    latest: {
      q: "Welche Quantisierung bekomme ich mit dem Tag latest?",
      a: "Die, auf die der Herausgeber es gesetzt hat. Vergleichen Sie die Digests auf der Tag-Seite. Bei dolphin-mistral hat latest denselben Digest wie q4_0. Für eine bestimmte Quantisierung schreiben Sie das volle Tag.",
    },
    hf: {
      q: "Kann ich ein abliteriertes GGUF von Hugging Face in Ollama starten?",
      a: "Ja, mit ollama run hf.co/{username}/{repository}:{quantization}, wie Hugging Face es dokumentiert. Ihre Ollama-Version muss die Architektur des Modells aber unterstützen.",
    },
    context: {
      q: "Wie gebe ich einem Ollama-Modell mehr Kontext?",
      a: "OLLAMA_CONTEXT_LENGTH vor ollama serve setzen, im Chat /set parameter num_ctx nutzen oder PARAMETER num_ctx ins Modelfile schreiben. Jede Stufe nach oben kostet Speicher.",
    },
    online: {
      q: "Geht es auch ganz ohne Installation?",
      a: "Ja. {{appName}} betreibt abliterierte und unzensierte Modelle gehostet im Browser, nach einer einmaligen Bestätigung ab 18. Ihre Prompts gehen dann an einen Server, statt auf Ihrem Rechner zu bleiben.",
    },
  },
  sources: {
    title: "Quellen",
    intro:
      "Nur Primärquellen. Jeder Link wurde am {{checked}} geöffnet und geprüft.",
    readme: "Ollama-README: Installationsbefehle für macOS, Linux und Windows",
    cli: "Ollama-CLI-Referenz: pull, run, ls, ps, stop, rm, create",
    faq: "Ollama-FAQ: Standardkontext, OLLAMA_CONTEXT_LENGTH, ollama ps",
    modelfile: "Ollama-Modelfile-Referenz: FROM, PARAMETER num_ctx, SYSTEM",
    importDoc: "Ollama-Doku: GGUF- und Safetensors-Modelle importieren",
    hfOllama: "Hugging-Face-Doku: GGUF-Dateien vom Hub mit Ollama starten",
    library:
      "ollama.com: Bibliotheksseite und Versionshinweise zu dolphin-mistral",
    tags: "ollama.com: Tags, Größen und Digests von dolphin-mistral",
    search: 'ollama.com: Suchergebnisse für "abliterated"',
  },
  cta: {
    title: "Gerade keine GPU frei?",
    subtitle:
      "Abliterierte und unzensierte Modelle laufen auf {{appName}} im Browser. Modell mitten im Chat wechseln, nichts herunterladen.",
    start: "Unzensierte Modelle ansehen",
    models: "Alle Modelle vergleichen",
  },
};
