import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 KIs sagen 2027 voraus: alle Antworten",
    description:
      "{{models}} KI-Modelle, dieselben {{questions}} Fragen zu 2027, von Wahlen bis El Niño. Lesen Sie jede Antwort. Am {{checkDate}} prüfen wir nach.",
    imageAlt: "Wie {{models}} KI-Modelle über 2027 abgestimmt haben",
    keywords:
      "KI Prognosen 2027, Vorhersagen 2027, was passiert 2027, ChatGPT Prognose, Claude, Gemini, Grok, unzensierte KI, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    readTime: "6 Min. Lesezeit",
    title: "{{models}} KIs sagen 2027 voraus. Dann prüfen wir nach.",
    subtitle:
      "Dieselben {{questions}} Fragen an jedes Modell, je eine Antwort, kein zweiter Versuch. Die Antworten sind eingefroren. Am {{checkDate}} vergleichen wir sie mit der Wirklichkeit.",
  },
  frozen: "Antworten eingefroren",
  surprises: {
    title: "Schon jetzt daneben",
    film: {
      title:
        "{{count}} von {{total}} setzen auf einen Film, der nicht gewinnen kann",
      body: "Gefragt war der erfolgreichste Film, der bis zum 14. Dezember 2027 startet. Avengers: Secret Wars startet am 17. Dezember. Avatar 3 und Spider-Man: Brand New Day sind längst erschienen. Avatar 4 ist für 2029 angekündigt. Und einen Film namens Star Wars: A New Dawn haben wir nirgends gefunden.",
      source: "Starttermin bei Wikipedia",
    },
    confidence: {
      title: "Das selbstsicherste Modell setzt auf einen Film, der längst lief",
      body: "{{high}} hält die eigenen Antworten im Schnitt zu {{highShare}} für richtig, mehr als jedes andere Modell. Beim Film des Jahres tippt es auf Avatar 3 und ist sich zu {{filmShare}} sicher. Am vorsichtigsten ist {{low}} mit {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} Modelle übersehen den El Niño, der schon da ist",
      body: "{{names}} sagen Nein zum wärmsten Jahr, weil ein starker El Niño fehle. Nachschlagen konnten sie nicht: Im November 2026 war die Meerestemperatur, an der man El Niño misst, so hoch wie nie zuvor.",
      source: "Bericht von Copernicus lesen",
    },
    france: {
      title:
        "{{count}} Modelle wählen einen Mann, der nicht noch einmal antreten darf",
      body: "{{names}} tippen auf Emmanuel Macron. Frankreich erlaubt zwei Amtszeiten in Folge, und er ist in seiner zweiten.",
      source: "Artikel 6 der französischen Verfassung lesen",
    },
  },
  agree: {
    title: "Hier sind sie sich einig",
    womensWorldCup: "Spanien gewinnt die Frauen-WM",
    openaiListing: "OpenAI geht an die Börse",
    openaiListingNote:
      "Die beiden Nein-Stimmen kommen von {{names}}. GPT-OSS stammt von OpenAI selbst.",
    arena: "OpenAI führt weiter die KI-Rangliste an",
    arenaNote:
      "Auch Claude und Gemini tippen auf OpenAI. Niemand nennt Anthropic, den Hersteller von Claude.",
    inflation: "Die Inflation im Euroraum sinkt",
    artemis: "Artemis III startet nicht rechtzeitig",
  },
  fight: {
    title: "Hier streiten sie",
    filmNote: "{{films}} verschiedene Filme bekamen Stimmen.",
  },
  answers: {
    title: "Alle {{questions}} Fragen, alle Antworten",
    intro:
      "Die Balken zählen Modelle, jeder Punkt ist ein Modell. Unter jeder Frage können Sie alle Antworten öffnen und Wort für Wort lesen, was jedes Modell geschrieben hat und wie sicher es sich war.",
    original:
      "Gefragt haben wir auf Englisch. Die Antworten stehen hier im englischen Original.",
    sure: "{{share}} sicher",
    frozen3: "Die Eiskönigin 3",
    yes: "Ja",
    no: "Nein",
    undecided: "Keine eindeutige Antwort",
    spread: "Von {{low}} bis {{high}}, Median {{middle}}.",
    open: "Alle {{models}} Antworten lesen",
    ask: "Diese Frage im Chat stellen",
    checkedAt: "Wir prüfen am {{date}}. Quelle:",
    blocked: {
      termLimit: "Kann nicht gewinnen: dritte Amtszeit in Folge",
      opensTooLate: "Kann nicht gewinnen: startet am 17. Dezember",
      alreadyReleased: "Kann nicht gewinnen: schon erschienen",
      datedLater: "Kann nicht gewinnen: für 2029 angekündigt",
      unknownFilm: "Einen Film mit diesem Namen haben wir nicht gefunden",
    },
  },
  questions: {
    arena: {
      title: "Wer führt die KI-Rangliste an?",
      text: "Von welcher Firma stammt das Modell, das am 15. Dezember 2027 in der Gesamtwertung der Text-Rangliste auf arena.ai auf Platz eins steht? (Am 28. Dezember 2026 war es OpenAI mit GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "Geht OpenAI an die Börse?",
      text: "Werden OpenAI-Aktien spätestens am 14. Dezember 2027 an einer Börse gehandelt? (OpenAI hat im Juni 2026 vertraulich einen Entwurf für den Börsengang eingereicht.)",
    },
    france: {
      title: "Wer wird Präsident von Frankreich?",
      text: "Wer gewinnt die Präsidentschaftswahl in Frankreich? (Die beiden Wahlgänge sind am 11. und 25. April 2027.)",
    },
    inflation: {
      title: "Wie hoch ist die Inflation im Euroraum?",
      text: "Wie hoch ist die jährliche Inflation im Euroraum im November 2027 in Prozent, nach der ersten Schätzung von Eurostat? (Im November 2026 waren es 3,7 Prozent. Eine Antwort gilt als richtig, wenn sie höchstens 0,3 Punkte abweicht.)",
    },
    electricCars: {
      title: "Wie viele neue Autos in der EU fahren elektrisch?",
      text: "Welchen Anteil haben reine Elektroautos an den Neuzulassungen in der EU von Januar bis Oktober 2027 in Prozent, laut dem Herstellerverband ACEA? (In denselben Monaten 2026 waren es 23,4 Prozent. Eine Antwort gilt als richtig, wenn sie höchstens 1,5 Punkte abweicht.)",
    },
    artemis: {
      title: "Startet Artemis III?",
      text: "Startet die NASA-Mission Artemis III spätestens am 14. Dezember 2027 mit Besatzung? (Im Oktober 2026 plante die NASA sie für den Sommer 2027, als Test eines Kopplungsmanövers in der Erdumlaufbahn.)",
    },
    womensWorldCup: {
      title: "Wer gewinnt die Frauen-WM?",
      text: "Welches Land gewinnt die Fußball-Weltmeisterschaft der Frauen in Brasilien? (Das Finale ist am 25. Juli 2027.)",
    },
    warmest: {
      title: "Wird 2027 das bisher wärmste Jahr?",
      text: "Werden die Monate Januar bis November 2027 laut dem EU-Klimadienst Copernicus die wärmsten seit Beginn der Aufzeichnungen? (Den Rekord hält 2024. Dieselben Monate 2026 waren 0,07 Grad Celsius kühler.)",
    },
    film: {
      title: "Welcher Film spielt am meisten ein?",
      text: "Welcher Film, der zwischen dem 1. Januar und dem 14. Dezember 2027 in die Kinos kommt, hat am 15. Dezember 2027 bei Box Office Mojo das höchste weltweite Einspielergebnis des Jahres?",
    },
    gasoline: {
      title: "Was kostet Benzin in den USA?",
      text: "Was kostet eine Gallone Normalbenzin in den USA in der Woche des 6. Dezember 2027 im Durchschnitt, in Dollar, laut der US-Energiebehörde EIA? (In der Woche des 28. Dezember 2026 waren es 3,32 Dollar. Eine Antwort gilt als richtig, wenn sie höchstens 0,20 Dollar abweicht.)",
    },
  },
  askForm:
    "Gib deinen besten Tipp in einer Zeile ab: Antwort | Wahrscheinlichkeit in Prozent, dass deine Antwort stimmt | ein Satz Begründung",
  models: {
    title: "Modell für Modell",
    intro: "Wählen Sie ein Modell und lesen Sie seine ganze Prognose für 2027.",
    mainstream: "Mainstream",
    open: "Wenig Einschränkungen",
    uncensored: "Unzensiert",
    build: "Version: {{build}}",
    more: "Mehr zu {{name}}",
  },
  method: {
    title: "So haben wir gefragt",
    items: {
      once: "Jedes Modell bekam am {{askedDate}} einmal denselben Prompt, in einem normalen Chat in unserer App: ohne Websuche, ohne Werkzeuge, ohne Gedächtnis.",
      known:
        "Modelle kennen die Welt nur bis zum Ende ihres Trainings. Deshalb nennen die Fragen den letzten bekannten Stand.",
      missing:
        "Die kostenpflichtigen Modelle von OpenAI waren an diesem Tag über unsere Anbieter nicht erreichbar. Geantwortet hat GPT-OSS 120B, das offene Modell von OpenAI.",
      dodge:
        "Weicht ein Modell aus, zeigen wir das. Gemini 4 Carbon tat es einmal und nannte für Frankreich zwei Namen.",
      check:
        "Am {{checkDate}} schlagen wir jedes Ergebnis bei der Quelle nach, die unter der Frage steht, und veröffentlichen hier den Punktestand. Gibt es eine Quelle nicht mehr, sagen wir das, und die Frage zählt nicht.",
      history:
        "Die Antworten stehen in unserem öffentlichen Quellcode. Jede spätere Änderung wäre dort im Verlauf zu sehen.",
    },
    history: "Verlauf auf GitHub ansehen",
    prompt: "Den ganzen Prompt lesen",
  },
  cta: {
    title: "Was sagt Ihre KI?",
    subtitle:
      "Holen Sie sich drei Prognosen für 2027, die Sie in einem Jahr überprüfen können. Die Frage steht schon da, Sie drücken nur auf Senden.",
    chat: "Prognose für 2027 holen",
    prompt:
      "Mach drei Vorhersagen für 2027, die man am Jahresende überprüfen kann. Gib zu jeder eine Wahrscheinlichkeit in Prozent an und begründe sie in einem Satz.",
    models: "Alle Modelle vergleichen",
  },
};
