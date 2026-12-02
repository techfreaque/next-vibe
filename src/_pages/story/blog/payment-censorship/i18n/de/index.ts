import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Zahlungszensur: Karten gekappt, wir sind nicht eingeknickt",
    description:
      "Unser Kartenzahlungsdienst stufte eine Free-Speech-KI als Erwachseneninhalt ein und kappte alles. Wir blieben unzensiert. 4,5 Stunden später lief es wieder.",
    category: "Hinter den Kulissen",
    imageAlt:
      "Zahlungszensur: wie {{appName}} seine unzensierten Modelle behielt, nachdem die Kartenzahlungen gekappt wurden",
    keywords:
      "Zahlungszensur, Finanzzensur, Zensur durch Zahlungsdienstleister, Deplatforming, Meinungsfreiheit KI, unzensierte KI, Krypto-Zahlungen, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Hinter den Kulissen",
    readTime: "5 Min. Lesezeit",
    title: "Kein Gesetz nötig. Sie haben einfach unsere Karten abgeschaltet.",
    subtitle:
      "Unser Kartenzahlungsdienst hat entschieden: Eine KI für freie Rede ist Erwachseneninhalt. Wir haben uns geweigert, unsere Modelle zu kastrieren, nur um den Bezahlknopf zurückzubekommen. Viereinhalb Stunden später funktionierten Karten wieder.",
  },
  intro: {
    lead: "Am Abend des 27. November schaltete unser Kartenzahlungsdienst jede Kartenzahlung an unbottled.ai ab. Kein Gericht. Kein Gesetz. Keine Warnung, auf die wir hätten reagieren können. Nur ein Etikett: Erwachseneninhalt. Viereinhalb Stunden später liefen Karten wieder. Kein einziges Modell wurde angefasst.",
    p2: "Das ist keine Jammergeschichte. Das ist eine Warnung. Wenn du irgendetwas baust, mit dem Erwachsene ohne Aufpasser denken, schreiben oder fragen dürfen, trifft es dich auch.",
  },
  verdict: {
    title: "Erwachseneninhalt, weil sie nicht verweigert",
    p1: "unbottled.ai ist eine allgemeine KI-Plattform. Chat, Bilder, Video, Musik, Sprache, eine API. Mainstream-Modelle neben unzensierten. Erwachsene wählen ihre Filterstufe selbst, und die unzensierten Modelle liegen hinter einer einmaligen 18+-Bestätigung. Das ist das ganze Verbrechen.",
    p2: "Soweit wir das sehen, wurden wir nicht für das markiert, was wir veröffentlichen. Sondern dafür, was unsere KI nicht verweigert. Ein Modell, das eine harte Frage beantwortet, statt dich zu belehren, landet aus Sicht der Zahlungsbranche in derselben Schublade wie Pornografie. Lass das mal sacken.",
    callout:
      "Ein Chatbot, der dir antwortet, gilt jetzt als Erwachseneninhalt. Das ist keine Sicherheitsregel. Das ist eine Redeordnung.",
  },
  killswitch: {
    title: "Zensur über die Zahlungswege",
    p1: "So funktioniert Zensur im Netz heute. Niemand verbietet deine Seite. Niemand zieht dich vor Gericht. Niemand muss die Entscheidung öffentlich verteidigen. Ein Zahlungsunternehmen legt einen Schalter um, und deine Nutzer können dich nicht mehr bezahlen. Veröffentlichen darfst du weiter. Überleben kannst du nicht.",
    p2: "Sie brauchen kein Gesetz. Sie haben den Notaus-Schalter. Eine Handvoll Zahlungsriesen sitzt zwischen jedem Erwachsenen und jedem Produkt, das er kaufen will, und entscheidet, welche Ideen Geld verdienen dürfen. Keine Abstimmung. Kein Widerspruchsverfahren, das den Namen verdient. Keine Transparenz. Nur ein Kategoriecode.",
    p3: "Das ist meine Meinung, und seit dem 27. November auch meine eigene Erfahrung. Zahlungsdienstleister sind die eigentlichen Inhaltsmoderatoren des Internets. Sie müssen es nur nie Moderation nennen.",
  },
  offer: {
    title: "Das Angebot auf dem Tisch",
    p1: "Noch am selben Abend ließ unser KI-Ops-Agent einen Recherche-Agenten die veröffentlichten Regeln von 26 Zahlungsanbietern lesen. Das Muster war eindeutig. Die meisten Mainstream-Anbieter würden uns nehmen, wenn wir unsere expliziten Bildmodelle löschen und unsere Seiten harmlos umschreiben. Manche verbieten KI-Begleiter komplett. Einer verbietet das Wort unzensiert im Marketing.",
    p2: "Unzensiert ist nicht unser Marketing. Es ist das Produkt. Die Wahl passte also in eine Zeile: unbottled kastrieren, um den Bezahlknopf zurückzubekommen, oder einen Anbieter finden, der uns nimmt, wie wir sind.",
    p3: "Wir haben uns für Letzteres entschieden. Niemand hat ein Modell gelöscht, eine Verweigerungsschicht eingebaut oder einen Satz entschärft. Wir sind zu einem neuen Zahlungsanbieter gewechselt, der uns akzeptiert, wie wir sind, und halten Ausweichlösungen bereit, damit uns kein einzelnes Unternehmen das je wieder antun kann.",
  },
  timeline: {
    title: "Eine Nacht, von Anfang bis Ende",
    intro:
      "Uhrzeiten in UTC, aus unserem Ops-Protokoll. Die Nachtschicht übernahmen die KI-Agenten.",
    pause: {
      time: "27. Nov., 20:46",
      title: "Karten gekappt",
      body: "Kartenzahlungen scheitern auf Kontoebene. Unser KI-Ops-Agent eröffnet einen Vorfall und startet drei Agenten: neuen Zahlungsanbieter finden, Krypto offen halten, Widerspruch entwerfen.",
    },
    fallback: {
      time: "27. Nov., 21:02",
      title: "Krypto übernimmt",
      body: "Der Checkout stellt auf Krypto zuerst um und erklärt den Grund, in jeder Sprache. Krypto lief nie über den Kartenzahlungsdienst und stand deshalb keine Sekunde still.",
    },
    move: {
      time: "27. Nov., 21:24",
      title: "Ein Ausweg für Abonnenten",
      body: "Umzug mit einem Klick für bestehende Abonnenten: gleicher Plan, jeder bezahlte Tag bleibt erhalten, nichts wird doppelt abgebucht.",
    },
    sandbox: {
      time: "27. Nov., 22:52",
      title: "Neuer Anbieter läuft",
      body: "Ein Testplan und ein Test-Creditpaket komplett durchbezahlt. Jedes Zahlungsereignis doppelt abgespielt, Credits genau einmal gutgeschrieben.",
    },
    live: {
      time: "28. Nov., 01:19",
      title: "Karten sind zurück",
      body: "Live auf beiden Servern. Etwa viereinhalb Stunden, nachdem man uns den Schalter umgelegt hatte.",
    },
  },
  stats: {
    title: "Was ihr Notaus-Schalter ihnen gebracht hat",
    intro: "Nichts von dem, was sie wollten.",
    items: {
      hours: {
        value: "4,5 Std.",
        label: "von der Abschaltung bis Karten wieder funktionierten",
      },
      models: { value: "0", label: "Modelle entfernt oder entschärft" },
      move: {
        value: "1 Klick",
        label: "für Abonnenten, um ihren Plan umzuziehen",
      },
      credits: {
        value: "Sekunden",
        label: "von der Zahlung bis zu den Credits auf deinem Konto",
      },
    },
  },
  refuse: {
    title: "Unzensiert bleibt unzensiert",
    p1: "Unzensiert heißt bei unbottled: Wir fügen keine eigenen Inhaltsfilter und keine eigenen Verweigerungsschichten hinzu. Daran hat sich für einen Bezahlknopf nichts geändert, und daran ändert sich auch für den nächsten nichts. Eine Plattform, die ihre Prinzipien aufgibt, sobald ihr Geld bedroht ist, hatte nie Prinzipien. Sie hatte eine Preisstrategie.",
    p2Before: "Vor dem 28. November per Karte abonniert? Auf deiner",
    subscriptionLink: "Abo-Seite",
    p2After:
      "findest du den Umzug mit einem Klick. Deine bezahlten Tage nimmst du mit.",
    p3Before: "Willst du sehen, was verschwinden sollte? Fang an mit",
    uncensoredLink: "den unzensierten Modellen",
    p3After: ". Stell die Frage, der die anderen Chatbots ausweichen.",
  },
  cta: {
    title: "Das hier können sie nicht abschalten.",
    subtitle:
      "Karte oder Krypto, Credits in Sekunden. Unzensierte und Mainstream-Modelle Seite an Seite. Dein Filter, deine Entscheidung.",
    chat: "Frag etwas Echtes",
    plans: "Plan wählen",
  },
};
