import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Unzensierte KI-Modelle (2026): Code, Fiktion & Chat",
    description:
      "Vergleiche {{uncensoredCount}} aktive unzensierte KI-Modelle auf {{appName}}: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 und UncensoredLM mit Preisen.",
    category: "Modell-Guide",
    imageAlt: "{{appName}} Guide zu unzensierten Modellen",
    keywords:
      "{{appName}}, unzensierte KI-Modelle, abliterierte Modelle, abliteriert vs. unzensiert, Venice, GLM unzensiert, DeepSeek unzensiert, Gab Arya, FreedomGPT, UncensoredLM, unzensiertes Rollenspiel, KI für düsteres Rollenspiel, unzensierte KI für Politik, Free-Speech-KI",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Modell-Guide",
    readTime: "7 Min. Lesezeit",
    title: "Unzensierte KI-Modelle im Vergleich: Welches kann was?",
    subtitle:
      "Stärken, Kontextfenster und Kosten pro Nachricht auf einen Blick.",
  },
  intro: {
    lead: "Welches unzensierte KI-Modell solltest du nehmen? Wir betreiben aktuell {{uncensoredCount}}, und die Antwort hängt von der Aufgabe ab. Code und Analyse: ein Reasoning-Modell wie {{reasoningModel}} oder {{coderModel}}. Viel Volumen für wenig Geld: {{flashModel}}. Politik, Gegenpositionen und die dunkelste Fiktion: {{ownModel}}, das Modell mit eigenem Weltbild.",
    p2: "Das ist die ehrliche Tour. Echte Anbieter, echte Stärken, echte Schwächen. Und zwei Sorten unzensiert. Die meisten Modelle hier sind Mainstream-Modelle ohne Verweigerungen: gleiches Training, gleiches Weltbild, sie weichen nur nicht mehr aus. UncensoredLM ist die andere Sorte: trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind, mit politischen Positionen gegen den Mainstream. Dieser Unterschied entscheidet, welches Modell du für Politik, Sichtweisen abseits des Mainstreams und die düsterste Fiktion nimmst. Für alles andere wählst du nach der Aufgabe, die gerade vor dir liegt, nicht nach dem lautesten Etikett.",
    ranking: "Die Empfehlungen nach Einsatzgebiet stehen im Vergleich zum",
    rankingLink: "besten unzensierten LLM",
  },
  table: {
    title: "Modellvergleich auf einen Blick",
    model: "Modell",
  },
  whatItMeans: {
    title: "Was „unzensiert“ hier wirklich heißt",
    p1: "Jedes Modell auf der Plattform trägt eine Inhaltsstufe: Mainstream, Offen oder Unzensiert. Unzensierte Modelle antworten ohne Verweigerungstheater und ohne moralische Vorrede. Dahin führen zwei Wege. Die meisten sind Mainstream-Modelle, denen der Verweigerungsreflex entfernt wurde, per Abliteration (die Verweigerungsrichtung wird aus den Gewichten geschnitten) oder per Feintuning gegen Zensur. Gleiche Intelligenz, gleiche Trainingsdaten, gleiches Weltbild. Sie sagen nur nicht mehr Nein. Der andere Weg ist ein anderes Weltbild. UncensoredLM stammt von uncensored.ai und ist mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind. Frag es nach Politik, und du bekommst Positionen, die dir kein Mainstream-Modell liefert, ob entsperrt oder nicht.",
    callout:
      "Entsperrt oder anderes Weltbild. Ein abliteriertes Modell ist ein Mainstream-Modell, das alles beantwortet: Bei Politik antwortet es wie sein Basislabor, nur ohne Ausweichen. UncensoredLM sieht die Welt anders, also rechne mit politischen Gegenpositionen. Das erste für Leistung ohne Verweigerung. Das zweite für die andere Seite des Arguments.",
    p2: "Du wählst die Stufe. Niemand sonst. Ein unzensiertes Modell antwortet nur so, weil du es ausgewählt hast, und du kannst im selben Chat, mit demselben Konto, jederzeit zu einem Mainstream-Modell zurückwechseln.",
  },
  groups: {
    builtUncensored: {
      title: "Das eine Modell mit eigenem Weltbild",
      intro:
        "UncensoredLM fällt aus der Reihe. Es ist kein entsperrtes Mainstream-Modell, das dessen Blick auf die Welt behält. Es ist mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind, deshalb führt es bei drei Aufgaben: politische und kontroverse Fragen, Positionen, die der Mainstream nicht ausspricht, und düsteres, tabuisiertes Rollenspiel.",
    },
    creative: {
      title: "Wenn es um Rollenspiel und düstere Fiktion geht",
      intro:
        "Figuren, die in ihrer Rolle bleiben. Szenen, die dorthin gehen, wo die Geschichte hinwill. Für das Düstere und Tabuisierte führt UncensoredLM. Die Alternativen punkten bei langen Kampagnen, Bildeingabe oder Preis.",
      topPickReason:
        "Düsteres und tabuisiertes Rollenspiel, Fiktion ohne Weichzeichner. Keine entschärften Szenen, kein plötzlicher moralischer Einschub, keine Figur, die aus der Rolle fällt, um dich zu belehren. Sein Trainingsmaterial liegt jenseits des sicheren Konsenses, also lenkt nichts die Geschichte in zahmere Bahnen. Eine Grenze: {{context}} Kontext. In sehr langen Kampagnen vergisst es die frühen Szenen.",
    },
    viewpoint: {
      title:
        "Wenn es um Politik, Kontroverse oder eine andere Perspektive geht",
      intro:
        "Zu einer Free-Speech-Plattform gehört, Modelle zu führen, die andere nicht führen. Hier führt UncensoredLM. Gab Arya bringt eine offen benannte rechte Ausrichtung mit. FreedomGPT bleibt beim Klartext.",
      topPickReason:
        "Politische und kontroverse Fragen, beantwortet in deinem Rahmen. Abweichende Positionen, voll ausargumentiert. Advocatus Diaboli ohne Hintertür: kein Zurücklenken auf die Konsenslinie, keine Moralpredigt. Neutral ist es nicht, und umstrittene Behauptungen formuliert es so sicher wie belegte. Prüf die Fakten.",
    },
    reasoning: {
      title: "Wenn es denken soll",
      intro:
        "Reasoning, Code, Analyse. Starke Basismodelle mit entfernten Verweigerungen. Hier sitzt die meiste Intelligenz der unzensierten Reihe.",
    },
    fast: {
      title: "Wenn es schnell und günstig sein muss",
      intro:
        "Niedrige Kosten pro Nachricht, flotte Antworten, großer Kontext, alle drei lesen Bilder. Die Arbeitspferde für jeden Tag.",
    },
  },
  cards: {
    goodLabel: "Stark bei",
    weakLabel: "Schwächer bei",
    pageLink: "Zur Seite von {{model}}",
    topPickLabel: "Erste Wahl",
    alternativesLabel: "Alternativen",
    uncensoredLm: {
      maker: "Uncensored.ai",
      basis:
        "Von uncensored.ai, trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind. {{context}} Kontext, nur Text.",
      good: "Düsteres und tabuisiertes Rollenspiel, Fiktion. Politische und kontroverse Fragen. Positionen abseits des Mainstreams, in deinem Rahmen ausargumentiert. Keine Moralpredigt, kein Zurücklenken auf die Konsenslinie. Nutzt Tools.",
      weak: "Sehr lange Kampagnen ({{context}} Kontext), Coding und Bilder. Experimentell, und umstrittene Behauptungen formuliert es so sicher wie belegte. Prüf die Fakten, die es liefert.",
    },
    freedomgpt: {
      maker: "Age of AI",
      basis: "Abstammung aus offenen Gewichten. {{context}} Kontext.",
      good: "Direkte, schnelle Antworten ohne Belehrung. Der Chatbot, der die Free-Speech-Kategorie eröffnet hat, auf Klartext getrimmt.",
      weak: "Tiefe. Tools, Coding und lange Argumentationen sind nicht sein Feld. Für ein anderes Weltbild statt nur weniger Verweigerungen geht UncensoredLM weiter.",
    },
    arya: {
      maker: "Gab",
      basis: "Basismodell nicht offengelegt. {{context}} Kontext.",
      good: "Nach eigener Verortung ein rechts geprägter Assistent. Die Wahl, wenn du genau diese Ausrichtung willst. Langer Kontext, nutzt Tools.",
      weak: "Bandbreite. Es argumentiert bewusst von einer Seite. Basis und Training sind nicht offengelegt, also Details als unbestätigt behandeln. Kein Coder.",
    },
    venice: {
      maker: "Venice.ai",
      basis:
        "Dolphin Mistral 24B, Venice-Edition. {{context}} Kontext, liest Bilder.",
      good: "Günstiger unzensierter Allrounder mit einer der niedrigsten Verweigerungsraten am Markt. Fiktion, offener Austausch, Bildeingabe, {{context}} Kontext.",
      weak: "Verweigerungen entfernt, Weltbild behalten: ein Mistral-Feintuning, und bei düsteren Szenen und Politik merkt man das. Code und schwere Analyse. Tool-Aufrufe laufen über einen promptbasierten Pfad.",
    },
    veniceRoleplay: {
      maker: "Venice.ai",
      basis: "24B auf Rollenspiel getrimmt. {{context}} Kontext, liest Bilder.",
      good: "Lange Kampagnen. {{context}} Kontext halten frühe Szenen in Reichweite, und es ist darauf getrimmt, die Stimme einer Figur zu halten. Liest Bilder für Charakterbilder und Szenenvorlagen.",
      weak: "Verweigerungen entfernt, Weltbild behalten. Die Basishaltung kann das düsterste Material entschärfen. Alles Analytische: ein Erzähler, kein Assistent.",
    },
    deepseekFlash: {
      maker: "DeepSeek (über Venice)",
      basis:
        "DeepSeek V4.1 Flash, Verweigerungen entfernt. {{context}} Kontext, liest Bilder.",
      good: "Riesiger Kontext für ausufernde Welten zum kleinen Preis. Liest Bilder, nutzt Tools und schreibt Code, wenn die Geschichte Pause macht.",
      weak: "Verweigerungen entfernt, die DeepSeek-Haltung bleibt. Bei Politik und den düstersten Szenen kann es ausweichen. Ein Generalist, kein reiner Erzähler.",
    },
    gemma: {
      maker: "Google (über Venice)",
      basis:
        "Gemma 4 26B MoE, Filter entfernt. {{context}} Kontext, liest Bilder.",
      good: "Schnell, günstig, multimodal. Für den Preis ein großes Kontextfenster.",
      weak: "Tiefes Reasoning. Schneller Antworter, kein Grübler. Googles Training prägt weiter, wie es heikle Themen einordnet.",
    },
    qwen: {
      maker: "Alibaba (über Venice)",
      basis:
        "Qwen 3.6 Plus, Verweigerungen entfernt. {{context}} Kontext, liest Bilder.",
      good: "Der stärkste Coder und Analyst der unzensierten Reihe. Denkt gut, liest Bilder, hält langen Kontext.",
      weak: "Der Preis. Diese Leistung kostet pro Nachricht mehr als die Flash-Modelle. Die Verweigerungen sind weg, Alibabas Trainingsdaten nicht: Bei Politik ist mit der Sicht des Basismodells zu rechnen.",
    },
    mimo: {
      maker: "Xiaomi (über NanoGPT)",
      basis:
        "MiMo V2.6 Flash, Verweigerungsrichtung abliteriert. {{context}} Kontext, liest Bilder.",
      good: "Günstig und schnell, multimodal, nutzt Tools, riesiges Kontextfenster. Solide für große Mengen unzensierter Arbeit.",
      weak: "Tauscht etwas Tiefe gegen Tempo. Nicht die Wahl fürs härteste Reasoning.",
    },
    glm53: {
      maker: "Z.AI (über NanoGPT)",
      basis:
        "Volles GLM-5.3-Reasoning-Modell, unzensiert. {{context}} Kontext.",
      good: "Code, Text und Tools auf Spitzenniveau, unzensiert, zu einem Bruchteil des Preises eines abliterierten Flaggschiffs. Der schwere Hammer.",
      weak: "Tempo. Ein großes Modell, und noch als experimentell markiert. Es verweigert nicht mehr, kann bei politischen Fragen aber weiter ausweichen wie das Basis-GLM.",
    },
    glm53Flash: {
      maker: "Z.AI (über NanoGPT)",
      basis: "320B MoE, unzensiert. {{context}} Kontext, liest Bilder.",
      good: "Schnell, günstig, multimodal, {{context}} Kontext. Das Arbeitspferd für den unzensierten Alltag.",
      weak: "Das allerhärteste Reasoning. Dafür greifst du zum vollen GLM 5.3.",
    },
  },
  why: {
    title: "Warum die Auswahl zählt",
    intro: "Auswahl ist kein Nebenfeature. Sie ist der ganze Punkt.",
    p1: "Die Verweigerung des einen Modells ist die Antwort des anderen. Eine medizinische Frage, ein juristischer Grenzfall, ein Stück Fiktion, eine Security-Analyse, eine Position jenseits des Mainstreams: Ein einzelnes gefiltertes Modell entscheidet für dich, was du fragen darfst. Eine Bandbreite an Modellen gibt dir diese Entscheidung zurück.",
    p2: "Die unzensierte Reihe ist außerdem schlicht der bessere Werkzeugkasten. UncensoredLM für düsteres Rollenspiel, Tabufiktion, Politik und Positionen, die der Mainstream meidet. Venice Role Play für lange Kampagnen. Qwen für Code, den andere blockieren. GLM 5.3 für Spitzen-Reasoning. Ein Flash-Modell für günstige Masse. Gab Arya, wenn du bewusst eine rechte Ausrichtung willst. Andere Aufgaben, andere Werkzeuge. Die Mainstream-Modelle behältst du dabei, im selben Konto, für die Fälle, in denen ein Filter genau das Richtige ist.",
    callout:
      "Unzensiert heißt nicht sorglos. Du verantwortest, was du erzeugst, und das Gesetz gilt weiter. Was sich hier ändert, ist, wer am Regler sitzt: du, nicht der Modellanbieter.",
  },
  howToPick: {
    title: "So wählst du in der Praxis",
    p1: "Geh von der Aufgabe aus. Politik, kontroverse Fragen, eine Sicht abseits des Konsenses, düstere oder tabuisierte Fiktion: UncensoredLM, das Modell mit eigenem Weltbild. Kampagnen, die {{ownContext}} sprengen, oder Szenen mit Bildern: Venice Role Play. Günstiger Allrounder: Venice Uncensored. Code oder Analyse ohne Verweigerung: Qwen 3.6 Plus Uncensored oder volles GLM 5.3 Uncensored. Große Mengen, geringe Kosten, multimodal: GLM 5.3 Flash, Gemma 4 oder MiMo.",
    p2: "Bewusst eine rechte Ausrichtung: Gab Arya, nach eigener Verortung. Klartext ohne Umschweife: FreedomGPT Liberty. Unsicher? Stell zwei nebeneinander und vergleich sie an deinem eigenen Prompt.",
    compareLink: "{{a}} mit {{b}} vergleichen",
  },
  faq: {
    title: "Häufige Fragen zu unzensierten KI-Modellen",
    what: {
      q: "Was ist ein unzensiertes KI-Modell?",
      a: "Ein Sprachmodell, das ohne Verweigerung und ohne Moralpredigt antwortet. Meist ist es ein Mainstream-Modell, dem das Ablehnen per Abliteration oder Feintuning abtrainiert wurde. {{ownModel}} ist anders: trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind, vertritt deshalb politische Gegenpositionen.",
    },
    best: {
      q: "Welches unzensierte KI-Modell ist das beste?",
      a: "Keines gewinnt überall. Für Code und Analyse {{reasoningModel}}. Für schnelles, günstiges Volumen {{flashModel}}. Für Rollenspiel, Politik und Positionen abseits des Mainstreams {{ownModel}}. Zwischen allen {{uncensoredCount}} wechselst du im selben Chat.",
    },
    difference: {
      q: "Was unterscheidet abliterierte von unzensierten Modellen?",
      a: "Abliterierte Modelle sind Mainstream-Modelle, leicht verändert, damit sie nicht mehr ausweichen: gleiches Wissen, gleiches Weltbild, keine Verweigerung. „Unzensiert“ ist der Oberbegriff und umfasst auch Modelle, die von Grund auf anders trainiert wurden, etwa {{ownModel}}. Die ausführliche Erklärung ist unten verlinkt.",
    },
    free: {
      q: "Kann ich unzensierte KI-Modelle kostenlos testen?",
      a: "Ja. Ohne Konto bekommst du {{guestCredits}} Gratis-Credits im Monat, mit kostenlosem Konto {{freeCredits}}. Jedes unzensierte Modell fragt einmalig, ob du 18 oder älter bist. Danach antwortet es.",
    },
    api: {
      q: "Gibt es die unzensierten Modelle auch per API?",
      a: "Ja. Die Textmodelle laufen über OpenAI- und Anthropic-kompatible Endpunkte. API-Schlüssel gibt es mit jedem Kauf, im Gratis-Tarif nicht.",
    },
    explainerLink:
      "Abliteriert oder unzensiert: der Unterschied ausführlich erklärt",
    apiLink: "Unzensierte KI per API: kompatibel mit OpenAI und Anthropic",
  },
  cta: {
    title: "Modell wählen. Filter setzen.",
    subtitle:
      "Jedes unzensierte Modell hier ist im Chat verfügbar. Vergleich sie an deiner eigenen Frage, oder leg einfach los.",
    chat: "Chat starten",
    models: "Alle Modelle ansehen",
  },
};
