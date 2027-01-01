import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} lehnt unsere Anfragen ab: Guthaben leer",
      summary:
        "{{provider}} lehnt unsere Anfragen ab, weil unser Guthaben dort aufgebraucht ist. Diesen Kontostand können wir nicht selbst auslesen.",
    },
    outage: {
      subject: "{{model}} antwortet nicht über {{provider}}",
      summary:
        "{{count}} Anfragen sind in {{hours}} fehlgeschlagen, keine einzige kam durch. {{others}}",
    },
    near: {
      subject: "{{provider}}: {{percent}} des Tageslimits verbraucht",
      summary:
        "Heute sind {{spent}} von {{cap}} ausgegeben. Am Limit lehnt {{provider}} jede Anfrage bis Mitternacht UTC ab.",
    },
    cap: {
      subject: "{{provider}} hat das Tageslimit erreicht",
      summary:
        "{{provider}} lehnt unsere Anfragen bis Mitternacht UTC ab, weil das Tageslimit unseres Schlüssels erreicht ist. Heute ausgegeben: {{spent}}.",
    },
  },
  others: {
    some: "Andere Anbieter haben es auch: {{names}}.",
    none: "Kein anderer Anbieter hat es, also kann es niemand nutzen.",
  },
  cause: {
    empty:
      "{{provider}} meldet selbst, dass unser Guthaben für die Anfrage nicht reicht.",
    concurrency:
      "{{provider}} nimmt keine weiteren gleichzeitigen Anfragen an (429).",
    context: "Die Anfragen sind länger, als {{provider}} erlaubt (400).",
    worker: "{{provider}} hat keine freie Maschine dafür (546).",
    stream: "{{provider}} bricht seine Antworten ab.",
    http: "{{provider}} antwortet mit Fehler {{status}}.",
    cap: "Das Limit ist in unserem Konto bei {{provider}} eingestellt, nicht in unserer App.",
  },
  ifNothing: {
    empty: "Modelle, die nur {{provider}} hat, antworten weiter nicht.",
    some: "Jede Anfrage verliert zuerst Zeit bei {{provider}}.",
    none: "Wer {{model}} wählt, bekommt einen Fehler.",
    cap: "Modelle, die nur {{provider}} hat, fallen bis Mitternacht UTC aus.",
  },
  steps: {
    topUp: {
      title: "{{provider}} aufladen",
      effect: "Wenige Minuten nach der Zahlung antworten die Modelle wieder.",
    },
    errors: {
      title: "Die Fehlermeldungen lesen",
      effect: "Zeigt die Fehler dieses Modells. Ändert nichts.",
      link: "Fehler öffnen",
    },
    provider: {
      title: "Unser Konto bei {{provider}} prüfen",
      effect:
        "Nach einem Ausfall, einem Limit oder einem neuen Modellnamen suchen.",
      link: "{{provider}} öffnen",
    },
    off: {
      title: "Das Modell bei {{provider}} abschalten",
      effect: "Diesen Weg in der Modellliste ausschalten und veröffentlichen.",
      undo: "Den Weg wieder einschalten.",
    },
    raise: {
      title: "Das Tageslimit erhöhen oder entfernen",
      effect:
        "In unserem Konto bei {{provider}} einstellen. Die Modelle antworten sofort wieder.",
    },
  },
  figures: {
    failed: "Fehlgeschlagene Anfragen",
    spent: "Heute ausgegeben",
    cap: "Tageslimit",
    route: "Weg",
  },
  over: {
    empty:
      "{{provider}} hat seit {{hours}} keine Anfrage mehr wegen fehlenden Guthabens abgelehnt.",
    unused:
      "Seit {{hours}} ging keine Anfrage über {{provider}} an {{model}}. Ob es wieder antwortet, ist offen.",
    subject: "Gelöst: {{subject}}",
    outage: "{{model}} antwortet wieder über {{provider}}.",
    cap: "Seit Mitternacht UTC zählt das Limit wieder von null.",
  },
};
