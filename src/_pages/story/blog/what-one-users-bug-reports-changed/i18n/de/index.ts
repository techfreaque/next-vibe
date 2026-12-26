import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Was die Bugmeldungen eines Nutzers bei uns verändert haben",
    description:
      "Ein Nutzer, über 50 Support-Tickets in zehn Tagen. Was wir behoben haben, wo wir mehrmals ranmussten, was noch offen ist und was dir eine gute Meldung bringt.",
    category: "Hinter den Kulissen",
    imageAlt: "Wie die Bugmeldungen eines Nutzers {{appName}} verändert haben",
    keywords:
      "Bugmeldungen, Nutzerfeedback, Fehler im KI-Chat, Support-Tickets, KI-Agent, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Hinter den Kulissen",
    readTime: "5 Min. Lesezeit",
    title: "Über 50 Tickets von einem einzigen Nutzer. Zum Glück.",
    subtitle:
      "Manches saß beim ersten Versuch. Bei einem Problem sind wir schon beim fünften. Einiges ist noch offen. So lief es.",
  },
  intro: {
    lead: "Ich betreibe unbottled.ai. Zwischen dem 17. und 26. Dezember hat ein einzelner Nutzer über 50 Support-Tickets aufgemacht: Bugs, Fragen, Ideen. Er heißt Travis G. Dale und hat uns erlaubt, seinen Namen zu nennen.",
    p2: "Mehr als 40 Änderungen am Code, die heute live sind, gehen auf diese Tickets zurück. Thea, unsere KI für den Betrieb, nahm die Meldungen an, Coding-Agenten suchten die Ursachen. Hier sind die Fälle, die sich zu erzählen lohnen. Auch die, bei denen wir danebenlagen.",
  },
  quote: {
    title: "Was er selbst dazu sagt",
    translation:
      "Auf Deutsch: „Ich nutze unbottled.ai regelmäßig, um Abläufe, Grenzfälle und das Verhalten von Tools über mehrere Schritte hinweg hart zu testen, wenn ich direkte, verlässliche Ergebnisse ohne unnötige Reibung brauche. [...] Mehrere reproduzierbare Bugs, die ich per Support-Ticket gemeldet habe, waren innerhalb weniger Tage behoben. Es tut gut, ein KI-Team zu sehen, das wirklich Fixes liefert und auf seine Power-User hört.“",
    disclosure:
      "Der Text stammt von Travis selbst, [...] steht für eine Kürzung. Geld oder Credits gab es für das Zitat nicht. Für seine Bugmeldungen hat er Credits bekommen. Wie das funktioniert, steht weiter unten.",
  },
  queue: {
    title: "Die Nachricht, auf die nie eine Antwort kam",
    p1: "Er schickte eine Nachricht ab, während die KI noch schrieb. Die App stellte sie in die Warteschlange, holte sie wieder heraus und ließ sie fallen. Im Chat stand weiter, dass gearbeitet wird. Dabei lief gar nichts.",
    p2: "Das hatten wir uns selbst eingebrockt. Seit dem 14. Dezember verhindert eine Prüfung, dass eine Nachricht doppelt gespeichert wird. Sie hielt wartende Nachrichten für Duplikate, und die Antwort fiel aus.",
    p3: "Es traf auch andere. Vorher blieben pro Tag 4 bis 13 Nachrichten ohne Antwort, danach 23 bis 53. Die Meldung kam am Morgen des 19. Dezember. Rund 70 Minuten später war der Fix live.",
    p4: "Damit war die Warteschlange noch nicht erledigt. Am 20. Dezember kam der nächste Fix: Wer zwischendurch das Modell wechselte, bekam die Antwort trotzdem noch vom alten. Am 25. Dezember folgten Nachrichten, die ausgegraut hängen blieben. Das hatte ein anderer Nutzer gemeldet.",
  },
  selection: {
    title: "Der Chat, der dein Modell vergaß",
    p1: "Du wählst für einen neuen Chat ein Modell, gehst zurück in einen älteren, und der ist plötzlich mit umgestellt. Deine nächste Nachricht dort lief auf dem falschen Modell, zu dessen Preis.",
    p2: "Unser erster Fix vom 19. Dezember merkte sich die Auswahl, solange der Tab offen war. Danach riet er anhand der letzten Antwort. Einen Tag später flog das wieder raus, und wir haben es richtig gebaut: Die Auswahl wird jetzt im Chat selbst gespeichert.",
  },
  rules: {
    title: "Feste Regeln: bisher fünf Anläufe",
    intro:
      "Eine feste Regel sagst du einmal, und sie soll den ganzen Chat über gelten. Zum Beispiel, wie der Chat heißen soll. An keiner anderen Stelle mussten wir so oft nachbessern.",
    titles: {
      date: "18. Dez.",
      title: "Dein Titel bleibt",
      body: "Die App forderte das Modell auf, den Chat umzubenennen, sobald sich das Thema verschob. Titel, die du selbst wolltest, wurden überschrieben. Jetzt lässt sie die Finger davon.",
    },
    wording: {
      date: "21. Dez.",
      title: "Namensregeln zählen",
      body: "Eine Regel wie „Benenne den Chat bei jedem Release um“ ging trotzdem verloren. Seitdem sagen wir dem Modell ausdrücklich, dass so eine Regel gilt.",
    },
    pinned: {
      date: "22. Dez.",
      title: "Angepinnte Regeln stehen vorn",
      body: "Angepinnte Regeln stehen jetzt zusätzlich am Anfang jeder Anfrage an das Modell. So fallen sie nicht mehr heraus, wenn ein langer Chat gekürzt wird.",
    },
    summary: {
      date: "23. Dez.",
      title: "Die Zusammenfassung behält deine Regeln",
      body: "Lange Chats werden zusammengefasst, damit sie ins Modell passen. Deine Regeln müssen dabei jetzt mit. Den Anstoß gab ein anderer Nutzer.",
    },
    pin: {
      date: "26. Dez.",
      title: "Der abgefallene Pin",
      body: "Schrieb die KI eine angepinnte Datei neu, war der Pin weg und die Regel wurde nicht mehr mitgeschickt. Jetzt bleibt er dran.",
    },
    callout:
      "Gelöst? Das behaupte ich nicht. Wir können dafür sorgen, dass deine Regel beim Modell ankommt. Dass es sich daran hält, können wir nicht garantieren. Das Ticket bleibt offen.",
  },
  runaway: {
    title: "Wenn ein Modell mitten in der Antwort zerfällt",
    p1: "Am 23. Dezember meldete Travis eine Antwort, die sich in lose, verwandte Wörter aufgelöst hatte. Kein einziger Satz mehr. Wir bauten eine Prüfung ein, die solche Antworten abschnitt und den brauchbaren Teil davor behielt.",
    p2: "Am nächsten Morgen wiederholte ein Modell rund 12.000 Mal ein einziges Zeichen. Die neue Prüfung achtete nur auf Wörter und hätte das übersehen. Also kam eine zweite dazu.",
    p3: "Am 26. Dezember haben wir beide wieder ausgebaut. Keine Prüfung erkennt zuverlässig, ob eine Antwort kaputt ist oder nur ungewöhnlich, und Abschneiden heilt nichts. Jetzt arbeiten wir an den Ursachen. Alle Gründe, warum ein Modell so entgleist, kennen wir noch nicht.",
  },
  small: {
    title: "Auch Kleinkram zählt",
    intro:
      "Nichts davon hat jemanden von der Arbeit abgehalten. Genervt hat es trotzdem.",
    balance:
      "Auf dem Handy ragte ein langer Credit-Stand aus seiner Karte heraus.",
    toolCard:
      "Auf schmalen Bildschirmen lagen die Statusanzeigen eines Tools über dem Text.",
    picker:
      "Die Tool-Liste sprang bei jedem Ein- und Ausschalten zurück an den Anfang.",
    code: "Manche Codeblöcke hatten Farben und Zeilennummern, andere nicht.",
  },
  open: {
    title: "Was noch offen ist",
    intro:
      "Stand 26. Dezember. Wäre diese Liste leer, würde ich sie selbst nicht glauben.",
    overloaded:
      "Manchmal meldet der Chat bei einer kurzen Anfrage, das Modell sei überlastet. Am 21. Dezember brach ein Anbieter Anfragen immer wieder nach etwa einer Minute ab, egal wie kurz sie waren. Läuft das Modell noch bei einem zweiten Anbieter, geht die Antwort jetzt dort weiter. Wenn nicht, kann der Fehler weiter auftauchen.",
    repeats:
      "Manche Antworten kommen doppelt. Nachstellen konnten wir das bisher nicht.",
    continue:
      "Fällt ein Anbieter mitten in der Arbeit aus, macht „Weiter“ nicht immer sauber weiter. Ein Teil davon ist behoben, ein Teil nicht.",
  },
  report: {
    title: "Was uns bei einer Meldung hilft",
    intro:
      "Unseren Code musst du nicht kennen. Mit vier Angaben finden wir die Ursache schneller:",
    steps: "Was du direkt davor gemacht hast.",
    expected: "Was du erwartet hast und was stattdessen kam.",
    setup: "Welchen Skill und welches Modell du benutzt hast.",
    time: "Die ungefähre Uhrzeit, damit wir den Fehler in unseren Logs finden.",
    privacy:
      "Wir lesen für die Fehlersuche nicht in deinen Chats. Kommt es auf den Chat selbst an, häng ihn ans Ticket. Das entscheidest du.",
  },
  rewards: {
    title: "Was eine Meldung bringt",
    intro:
      "Haben wir deine Meldung bestätigt und der Fix ist live, landen Credits auf deinem Konto. Wie viele, hängt davon ab, wie schwer der Fehler wiegt:",
    critical: "Credits für einen kritischen Bug",
    bug: "Credits für einen Bug",
    feature: "Credits für eine Idee, die wir umsetzen",
    small: "Credits für eine kleine Korrektur",
    p1: "Pro Ticket gibt es eine Belohnung. Mach also für jeden Bug ein eigenes auf.",
  },
  cta: {
    title: "Etwas kaputt? Sag Bescheid.",
    subtitle:
      "Jede Meldung wird gelesen, und du hörst von uns, sobald der Fix live ist.",
    report: "Bug melden",
    chat: "Chat öffnen",
  },
};
