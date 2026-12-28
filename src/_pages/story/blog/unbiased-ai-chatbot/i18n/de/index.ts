import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Welcher KI-Chatbot ist am wenigsten voreingenommen?",
    description:
      "Kein KI-Chatbot urteilt bei jedem Thema neutral. So vergleichst du Antworten auf dieselbe Frage und erkennst einseitige Deutungen und fehlende Belege.",
    category: "Ratgeber",
    imageAlt: "Eine Waage wiegt die Antworten mehrerer KI-Chatbots",
    keywords:
      "KI ohne politische Voreingenommenheit, neutrale KI, unvoreingenommener KI Chatbot, politisch neutrale KI, ist ChatGPT voreingenommen, KI Chatbot politische Voreingenommenheit, konservativer KI Chatbot, KI mit Gegenpositionen, unzensierte politische KI, KI beide Seiten fragen, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Ratgeber",
    readTime: "7 Min. Lesezeit",
    title: "Einen neutralen KI-Chatbot gibt es nicht. Frag mehrere.",
    subtitle:
      "Warum jedes Modell eine Schlagseite hat, wie {{count}} Modelle dieselbe Frage unterschiedlich rahmen und eine Methode in vier Schritten, mit der du alle Seiten in einem Chat hörst.",
  },
  intro: {
    lead: "Kein Chatbot ist bei allen Themen gleichermaßen unvoreingenommen. Stell mehreren Modellen dieselbe Frage. Achte darauf, welche Belege sie nennen, was sie weglassen und ob sie gegensätzliche Standpunkte mit demselben Maß messen.",
    p2: "Die gibt es nicht. Was es gibt: Modelle mit unterschiedlichem Blickwinkel, nebeneinander. Auf {{appName}} stellst du dieselbe Frage einem Mainstream-Modell, einem abliterierten Modell und einem Modell mit politischen Gegenpositionen, in einem Chat, und urteilst selbst.",
  },
  neutral: {
    title: "Warum keine KI neutral ist",
    intro:
      "Voreingenommenheit ist kein Fehler, den jemand zu beheben vergessen hat. Sie entsteht auf drei Wegen.",
    data: "Trainingsdaten: Ein Modell lernt aus dem, was geschrieben, veröffentlicht und online gehalten wurde. Was ausgeschlossen oder entfernt wurde, prägt es genauso stark wie das, was drin ist.",
    tuning:
      "Menschliches Feedback: Nach dem Training bewerten Menschen die Antworten, und das Modell lernt, ihnen zu gefallen. Ihr Urteil darüber, was vernünftig klingt, wird zum Urteil des Modells.",
    rules:
      "Verweigerungsregeln: Jemand entscheidet, welche Fragen schädlich sind. Das ist eine Ermessensfrage, und sie trifft manche Themen härter als andere.",
    sourcesIntro: "Sogar die Labore und die Forschung sagen das:",
    sources: {
      openai:
        "OpenAI: politische Voreingenommenheit in LLMs definieren und messen",
      paper: "Forschungsarbeit: Politische Neutralität in KI ist unmöglich",
    },
    callout:
      "Die Lösung ist kein perfektes Modell. Sondern mehr als ein Modell, und du als Richter.",
  },
  frames: {
    title: "Vier Blickwinkel, eine Frage",
    intro:
      "Modelle neigen in verschiedene Richtungen. Achte darauf, welchen Blickwinkel du gerade liest.",
    mainstream:
      "Mainstream-Modelle: die Assistenten der großen Labore. Leistungsstark und vorsichtig, geprägt von den Sicherheitsregeln ihres Labors. Bei umstrittenen Themen relativieren sie oder lehnen ab.",
    abliterated:
      "Abliterierte Modelle: Mainstream- oder offene Modelle, leicht verändert, damit sie Fragen nicht mehr ausweichen. Sie beantworten alles, aber mit demselben Training und demselben Weltbild wie ihr Basismodell.",
    own: "{{ownModel}}: trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind. Das Ergebnis ist ein Modell mit politischen Gegenpositionen. Die andere Seite des Arguments, klar ausgesprochen.",
    gab: "{{gabModel}}: Laut Gab basiert es auf christlichen Werten und konservativen Prinzipien. Eine offen erklärte Ausrichtung, und damit mehr Transparenz als bei den meisten Modellen.",
    kindsLink: "Wie sich abliterierte und unzensierte Modelle unterscheiden",
  },
  lineup: {
    title: "{{count}} Modelle, {{count}} Blickwinkel",
    intro:
      "Eine Auswahl für umstrittene Fragen: Mainstream-Flaggschiffe, ein abliteriertes Flaggschiff, das Modell mit Gegenpositionen und eines mit offen erklärter Ausrichtung. Kontext und Preis live aus unserem Modellregister.",
    footnote:
      "Pro Nachricht meint einen Referenz-Austausch über die günstigste Route. Unzensierte Modelle fragen einmalig nach einer 18+-Bestätigung.",
  },
  table: {
    model: "Modell",
    context: "Kontext",
    price: "Pro Nachricht",
    chat: "Testen",
    chatLink: "{{model}} fragen",
  },
  method: {
    title: "Alle Seiten hören in vier Schritten",
    intro: "Ein Chat. Ein paar Wechsel. Dein eigenes Urteil.",
    ask: {
      title: "Stell deine echte Frage",
      body: "Keine entschärfte Version. Frag so, wie du einen Freund fragen würdest, der anderer Meinung ist.",
    },
    switch: {
      title: "Modell wechseln, Chat behalten",
      body: "Wähl ein anderes Modell aus der Auswahl und frag erneut. Der Chat behält seinen Verlauf, jedes Modell sieht also dieselbe Frage.",
    },
    steelman: {
      title: "Lass jedes Modell die Gegenseite vertreten",
      body: "Fordere das stärkste Argument gegen seine eigene Antwort. Ein Modell, das die Gegenseite nicht stark machen kann, zeigt dir seinen Blickwinkel.",
    },
    check: {
      title: "Prüf die Fakten selbst",
      body: "Wo die Modelle bei Fakten uneins sind, nicht bei Meinungen, schlag nach. {{ownModel}} trägt umstrittene Behauptungen so klar vor wie gesicherte.\u00A0Die anderen tun das auch, nur in ihre eigene Richtung.",
    },
  },
  skills: {
    title: "Skills, die jede Seite vertreten",
    intro:
      "Ein Skill setzt Persona und Modell mit einem Klick. Diese hier sind für umstrittenes Terrain gebaut.",
    historian: "Unparteiischer Historiker: Fakten statt Narrative",
    advocate: "Advocatus Diaboli: stellt jede Annahme infrage",
    debater: "Debattierer: vertritt kontroverse Themen von allen Seiten",
    chan: "4chan: Greentext und Sticheleien, die Stimme des alten Imageboards, unzensiert",
  },
  pairs: {
    title: "{{ownModel}} gegen den Mainstream",
    intro:
      "Direktvergleiche: Kontext, Preis und Filter des Modells mit Gegenpositionen gegen die großen Namen.",
    link: "{{a}} vs. {{b}}",
  },
  faq: {
    title: "FAQ",
    exists: {
      q: "Gibt es einen unvoreingenommenen KI-Chatbot?",
      a: "Nein. Jedes Modell ist geprägt von seinen Trainingsdaten, den Menschen, die seine Antworten bewertet haben, und seinen Verweigerungsregeln. Die praktische Antwort: mehrere Modelle mit unterschiedlichem Blickwinkel fragen und vergleichen. Auf {{appName}} braucht das einen Chat und ein paar Klicks.",
    },
    most: {
      q: "Welche KI ist am unvoreingenommensten?",
      a: "Diesen Titel verdient kein einzelnes Modell, und ein Chatbot, der ihn beansprucht, verkauft dir seinen eigenen Blickwinkel. Am wenigsten einseitig wird es mit mehreren Modellen auf dieselbe Frage: ein Mainstream-Modell, ein abliteriertes ohne Verweigerungen und {{ownModel}}. Auf {{appName}} stehen sie im selben Chat. Du vergleichst und urteilst selbst.",
    },
    chatgpt: {
      q: "Ist ChatGPT politisch voreingenommen?",
      a: "Jedes Modell neigt irgendwohin, und Mainstream-Assistenten relativieren oder lehnen bei umstrittenen Themen ab. OpenAI veröffentlicht eigene Auswertungen zur politischen Voreingenommenheit seiner Modelle. Stell dieselbe Frage einem Modell mit anderem Blickwinkel, und der Unterschied wird sichtbar.",
    },
    conservative: {
      q: "Gibt es einen konservativen oder rechten KI-Chatbot?",
      a: "{{gabModel}} basiert laut Gab auf christlichen Werten und konservativen Prinzipien. {{ownModel}} ist trainiert mit Büchern und Dokumenten, die im Mainstream-Internet verbannt sind. Das Ergebnis ist ein Modell mit politischen Gegenpositionen. Beide findest du in der Modellauswahl von {{appName}}.",
    },
    truth: {
      q: "Sagt {{ownModel}} die Wahrheit?",
      a: "Es sagt dir, was die Mainstream-Modelle nicht sagen. Neutral ist es auch nicht, und es trägt umstrittene Behauptungen so klar vor wie gesicherte. Nutz es als Gegenseite des Arguments und prüf die Fakten, auf die es ankommt.",
    },
    side: {
      q: "Ergreift {{appName}} politisch Partei?",
      a: "Nein. Wir betreiben Mainstream-, offene und unzensierte Modelle nebeneinander, und du wählst. Was Menschen lesen, entscheiden Menschen, kein Konzern.",
    },
    free: {
      q: "Kann ich Modelle kostenlos vergleichen?",
      a: "Ja. Du bekommst {{guestCredits}} Gratis-Credits im Monat ohne Konto und {{freeCredits}} mit kostenlosem Konto, {{maxCredits}} mit Newsletter. Ein Modellwechsel im Chat kostet nichts extra.",
    },
    refusalLink: "Der Verweigerungsindex: welche KI wirklich antwortet",
    jailbreakLink: "Warum ChatGPT-Jailbreaks ständig brechen",
    bestLink: "Das beste unzensierte LLM, nach Aufgabe gewählt",
  },
  cta: {
    title: "Hör die Seite, die dein Chatbot auslässt.",
    subtitle:
      "{{guestCredits}} Gratis-Credits im Monat, kein Konto nötig. Frag das Modell mit Gegenpositionen, dann wechsle und vergleiche.",
    start: "Das Modell mit Gegenpositionen fragen",
    models: "Alle Modelle vergleichen",
  },
};
