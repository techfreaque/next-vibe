import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Zahlungszensur: Karten gesperrt, wir bleiben unzensiert",
    description:
      "Unser Zahlungsdienstleister stufte die KI als Erwachseneninhalt ein und sperrte Kartenzahlungen. Wir blieben unzensiert. Nach rund {{hours}} Stunden ging es weiter.",
    category: "Hinter den Kulissen",
    imageAlt:
      "Zahlungszensur: wie {{appName}} seine unzensierten Modelle behielt, obwohl die Kartenzahlung gesperrt wurde",
    keywords:
      "Zahlungszensur, Finanzzensur, Zensur durch Zahlungsdienstleister, Kartenzahlung gesperrt, Deplatforming, Meinungsfreiheit KI, unzensierte KI, Krypto-Zahlungen, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Hinter den Kulissen",
    readTime: "5 Min. Lesezeit",
    title:
      "Ein Gesetz brauchen sie dafür nicht. Sie drehen einfach den Geldhahn zu.",
    subtitle:
      "Für unseren Zahlungsdienstleister fällt eine KI, die frei antwortet, unter Erwachseneninhalte. Unsere Modelle weichspülen, nur damit die Kartenzahlung zurückkommt? Nicht mit uns. Rund {{hours}} Stunden später lief sie wieder.",
  },
  intro: {
    lead: "Am Abend des 27. November sperrte unser Zahlungsdienstleister sämtliche Kartenzahlungen an unbottled.ai. Kein Gericht. Kein Gesetz. Keine Vorwarnung, auf die wir hätten reagieren können. Nur ein Etikett: Erwachseneninhalt. Rund {{hours}} Stunden später liefen die Kartenzahlungen wieder. Angefasst haben wir dafür kein einziges Modell.",
    p2: "Das hier ist kein Gejammer. Es ist eine Warnung. Du baust etwas, mit dem Erwachsene ohne Aufpasser denken, schreiben oder fragen können? Dann bist du als Nächstes dran.",
  },
  verdict: {
    title: "Erwachseneninhalt, weil die KI nicht Nein sagt",
    p1: "unbottled.ai ist eine KI-Plattform für alles: Chat, Bilder, Video, Musik, Sprache, eine API. Mainstream-Modelle neben unzensierten. Erwachsene stellen ihre Filterstufe selbst ein, und vor den unzensierten Modellen steht eine einmalige 18+-Bestätigung. Mehr haben wir nicht verbrochen.",
    p2: "Soweit wir das beurteilen können, geht es nicht um das, was wir veröffentlichen. Es geht darum, was unsere KI nicht verweigert. Ein Modell, das eine unbequeme Frage beantwortet, statt dir eine Predigt zu halten, landet für die Zahlungsbranche in derselben Schublade wie Pornografie. Das muss man sich auf der Zunge zergehen lassen.",
    callout:
      "Ein Chatbot, der dir antwortet, gilt jetzt als Erwachseneninhalt. Das ist kein Jugendschutz. Das ist Meinungskontrolle.",
  },
  killswitch: {
    title: "Zensur über den Zahlungsverkehr",
    p1: "So funktioniert Zensur im Netz heute. Niemand verbietet deine Seite. Niemand zerrt dich vor Gericht. Niemand muss die Entscheidung öffentlich rechtfertigen. Ein Zahlungsunternehmen legt einen Schalter um, und deine Nutzer können dich nicht mehr bezahlen. Veröffentlichen darfst du weiterhin. Nur überleben kannst du nicht.",
    p2: "Ein Gesetz brauchen sie nicht. Sie sitzen am Hebel. Eine Handvoll Zahlungsriesen steht zwischen jedem Erwachsenen und allem, was er kaufen will, und entscheidet, mit welchen Ideen sich Geld verdienen lässt. Ohne Abstimmung. Ohne Widerspruchsverfahren, das diesen Namen verdient. Ohne Transparenz. Nur eine Händlerkategorie.",
    p3: "Das ist meine Meinung, und seit dem 27. November weiß ich es aus eigener Erfahrung. Die wahren Inhaltsmoderatoren des Internets sind die Zahlungsdienstleister. Sie nennen es bloß nie so.",
  },
  offer: {
    title: "Was man uns angeboten hat",
    p1: "Noch am selben Abend ließ unsere Betriebs-KI einen Recherche-Agenten die öffentlichen Richtlinien von 26 Zahlungsanbietern durcharbeiten. Das Ergebnis war eindeutig. Die meisten großen Anbieter hätten uns genommen, wenn wir unsere expliziten Bildmodelle gelöscht und unsere Seiten auf harmlos getrimmt hätten. Manche schließen KI-Begleiter von vornherein aus. Einer verbietet sogar das Wort unzensiert in der Werbung.",
    p2: "Unzensiert ist bei uns kein Werbespruch. Es ist das Produkt. Die Entscheidung passte also in eine Zeile: unbottled weichspülen, damit die Kartenzahlung zurückkommt, oder einen Anbieter finden, der uns so nimmt, wie wir sind.",
    p3: "Wir haben uns für Letzteres entschieden. Kein Modell gelöscht, keinen Verweigerungsfilter eingebaut, keinen Satz entschärft. Wir sind zu einem neuen Zahlungsanbieter gewechselt, der uns so akzeptiert, wie wir sind, und halten Alternativen in der Hinterhand, damit uns kein einzelnes Unternehmen so etwas noch einmal antun kann.",
  },
  timeline: {
    title: "Eine Nacht im Zeitraffer",
    intro:
      "Uhrzeiten in UTC, aus unserem Betriebsprotokoll. Die Nachtschicht haben die KI-Agenten übernommen.",
    pause: {
      time: "27. Nov., {{firstRefusalTime}}",
      title: "Kartenzahlung gesperrt",
      body: "Kartenzahlungen scheitern auf Kontoebene. Unsere Betriebs-KI meldet einen Störfall und setzt drei Agenten an: neuen Zahlungsanbieter finden, Krypto offen halten, Widerspruch aufsetzen.",
    },
    fallback: {
      time: "27. Nov., 21:02",
      title: "Krypto übernimmt",
      body: "Die Bezahlseite stellt Krypto nach vorne und erklärt in jeder Sprache, warum. Krypto lief nie über den Kartenzahlungsdienst und stand deshalb keine Sekunde still.",
    },
    move: {
      time: "27. Nov., 21:24",
      title: "Ein Ausweg für Abonnenten",
      body: "Bestehende Abonnenten ziehen mit einem Klick um: gleicher Tarif, jeder bezahlte Tag bleibt erhalten, nichts wird doppelt abgebucht.",
    },
    sandbox: {
      time: "27. Nov., 22:52",
      title: "Neuer Anbieter läuft",
      body: "Ein Test-Abo und ein Test-Credit-Paket von vorne bis hinten durchbezahlt. Jedes Zahlungsereignis zweimal eingespielt, Credits trotzdem nur einmal gutgeschrieben.",
    },
    live: {
      time: "28. Nov., {{restoredTime}}",
      title: "Kartenzahlung ist zurück",
      body: "Live auf beiden Servern. Rund {{hours}} Stunden, nachdem man uns den Hahn zugedreht hatte.",
    },
  },
  stats: {
    title: "Was ihnen die Sperre gebracht hat",
    intro: "Nichts von dem, was sie wollten.",
    items: {
      hours: {
        value: "≈{{hours}} Std.",
        label: "von der Sperre bis zur Rückkehr der Kartenzahlung",
      },
      models: { value: "0", label: "Modelle entfernt oder entschärft" },
      move: {
        value: "1 Klick",
        label: "und Abonnenten nehmen ihren Tarif mit",
      },
      credits: {
        value: "Sekunden",
        label: "von der Zahlung bis zu den Credits auf deinem Konto",
      },
    },
  },
  refuse: {
    title: "Unzensiert bleibt unzensiert",
    p1: "Unzensiert heißt bei unbottled: keine eigenen Inhaltsfilter, keine eigenen Verweigerungsfilter. Daran ändert ein Bezahlknopf nichts, heute nicht und beim nächsten Mal auch nicht. Eine Plattform, die ihre Prinzipien über Bord wirft, sobald es ums Geld geht, hatte nie welche. Sie hatte ein Preismodell.",
    p2Before: "Vor dem 28. November per Karte abonniert? Auf deiner",
    subscriptionLink: "Abo-Seite",
    p2After:
      "ziehst du mit einem Klick um. Deine bezahlten Tage nimmst du mit.",
    p3Before: "Willst du sehen, was weg sollte? Dann teste",
    uncensoredLink: "die unzensierten Modelle",
    p3After: ". Stell die Fragen, denen andere Chatbots ausweichen.",
  },
  cta: {
    title: "Diesen Hahn drehen sie uns nicht zu.",
    subtitle:
      "Karte oder Krypto, Credits in Sekunden. Unzensierte und Mainstream-Modelle nebeneinander. Dein Filter, deine Entscheidung.",
    chat: "Stell eine echte Frage",
    plans: "Tarif wählen",
  },
};
