import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Gerade ist der Andrang zu groß",
    today: "Heute ist der Andrang zu groß",
    share: "Dein Gratis-Anteil für heute ist verbraucht",
    shareSmall: "Dein Gratis-Anteil für heute reicht nicht mehr",
    running: "Deine letzte Nachricht wird noch beantwortet",
    open: "Der kostenlose Chat ist wieder offen",
    openShare: "Du hast einen neuen Gratis-Anteil",
  },
  reason: {
    now: "Gerade nutzen uns mehr Menschen kostenlos, als wir bedienen können.",
    day: "Heute sind mehr Menschen da, als wir kostenlos bedienen können.",
    sameForAll: "Das gilt für alle.",
    sameForReturning: "So geht es allen, die schon hier waren.",
    sameForOthers: "Es liegt nicht an dir: Andere warten auch.",
    modelsChat: "Der kostenlose Chat mit größeren Modellen pausiert für alle.",
    modelsAny: "Die kostenlose Nutzung größerer Modelle pausiert für alle.",
    shareWhy:
      "Kostenlos gibt es jeden Tag einen Anteil, damit es für viele reicht.",
    deviceWhy:
      "Beim kostenlosen Chat gibt es pro Gerät und Netzwerk einen Anteil für jeden Tag.",
    runningWhy:
      "Die Antwort nutzt gerade deine restlichen Gratis-Credits. Sobald sie fertig ist, kannst du diese Nachricht senden.",
    wasPaused: "Wegen zu großen Andrangs war er pausiert.",
  },
  credits: {
    none: "Unabhängig davon hast du diesen Monat keine Gratis-Credits mehr.",
    renewed: "Zur selben Zeit werden deine Gratis-Credits erneuert.",
    keep: "Deine {{balance}} Gratis-Credits behältst du für die nächsten Tage.",
    keepUnknown:
      "Deine restlichen Gratis-Credits behältst du für die nächsten Tage.",
  },
  when: {
    again: "Weiter geht es {{when}}.",
    latest: "Weiter geht es spätestens {{when}}.",
    soon: "in weniger als einer Minute",
    todayAt: "heute um {{time}} Uhr",
    tomorrowAt: "morgen um {{time}} Uhr",
    dateAt: "am {{date}} um {{time}} Uhr",
  },
  action: {
    sendNow: "Nachricht senden",
    autoSend: "Nachricht dann senden",
    keepOpen: "Lass diese Seite offen",
    sending: "Deine Nachricht wird gesendet.",
    skip: "Nicht warten: {{plan}}, {{price}}/Monat",
    signUp: "Gratis registrieren",
    account: "{{credits}} Credits/Monat, der Chat bleibt",
    tryModel: "Weiter mit {{model}}",
    notify: "Per E-Mail Bescheid geben",
    booked: "Erledigt. Wir schreiben dir {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Andrang: Chat pausiert",
};
