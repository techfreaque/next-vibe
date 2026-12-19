import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Lifecycle",
  enums: {
    journey: {
      unpaidSignup: "Anmeldung ohne Zahlung",
      firstChat: "Angemeldet, nie gechattet",
      outOfCredits: "Gratis-Credits aufgebraucht",
      whatsNew: "7 Tage inaktiv",
      winBack: "30 Tage inaktiv",
      customerCheckin: "Aktives Abo: Feedback-Check-ins",
      lapsedWinback: "Früher bezahlt, 14 Tage still",
      newsletterInvite: "Newsletter, kein Konto",
    },
    enrollmentStatus: {
      active: "Aktiv",
      completed: "Abgeschlossen",
      exited: "Beendet",
    },
    exitReason: {
      goalMet: "Ziel erreicht",
      unsubscribed: "Abgemeldet",
      suppressed: "Gesperrt",
      ineligible: "Nicht mehr berechtigt",
      sendFailed: "Versand fehlgeschlagen",
    },
    sendStatus: {
      pending: "Ausstehend",
      sent: "Gesendet",
    },
    template: {
      signupDay7: "Frag nach, bis es konkret wird",
      signupDay3: "Gleiche Frage, anderes Modell",
      signupDay1: "Frag unzensiert",
      firstChatPrompts: "Erster Chat: drei Prompts",
      firstChatSkills: "Erster Chat: Skill fängt an",
      outOfCredits: "Credits leer: Tarife",
      whatsNew: "Was ist neu",
      winBack: "Rückholung: letzte Mail",
      paymentFailed: "Zahlung fehlgeschlagen",
      customerLikes: "Kunde: was passt",
      customerBuildNext: "Kunde: was als Nächstes",
      lapsedWinback: "Ehemalig: warum aufgehört",
      inviteSignup: "Einladung: Konto erstellen",
      inviteReminder: "Einladung: Erinnerung",
    },
  },
  errors: {
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Administratorzugriff erforderlich",
    },
    forbidden: { title: "Verboten", description: "Keine Berechtigung" },
    server: {
      title: "Serverfehler",
      description: "Lifecycle-Vorgang fehlgeschlagen",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    validation: {
      title: "Ungültige Eingabe",
      description: "Werte prüfen und erneut versuchen",
    },
    notFound: { title: "Nicht gefunden", description: "Nicht gefunden" },
    conflict: { title: "Konflikt", description: "Konflikt" },
    network: { title: "Netzwerkfehler", description: "Netzwerkfehler" },
    unsavedChanges: {
      title: "Nicht gespeicherte Änderungen",
      description: "Nicht gespeicherte Änderungen",
    },
  },
  emails: {
    signupDay7: {
      subject: "Frag nach, bis es konkret wird",
      preview: "Die zweite Antwort ist oft die bessere.",
      intro:
        "Öffne einen deiner Chats und frag: „Was hast du weggelassen? Was würde deine Antwort ändern?“ Am besten mit einem unzensierten Modell.",
      cta: "Meine Chats öffnen",
    },
    signupDay3: {
      subject: "Gleiche Frage, anderes Modell",
      preview: "Zwei Modelle, eine Frage, ein Chat.",
      intro:
        "Frag ein unzensiertes Modell: „Was spricht am stärksten gegen meine Idee?“ Dann wechsle im selben Chat das Modell und stell dieselbe Frage. Was sieht das eine, was das andere übersieht?",
      cta: "Modelle vergleichen",
    },
    signupDay1: {
      subject: "Frag unzensiert",
      preview: "Heute ohne Schere im Kopf. Ein unzensiertes Modell antwortet.",
      intro:
        "Wähl im Chat ein unzensiertes Modell und stell die Frage, die du dir sonst verkneifst. Deine Gratis-Credits liegen schon auf deinem Konto.",
      cta: "Chat öffnen",
    },
    greeting: "Hallo,",
    greetingNamed: "Hallo {{name}},",
    signoff: "Dein unbottled.ai-Team",
    senderName: "unbottled.ai",
    unsubscribeText: "Abmelden:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount:
      "Du bekommst diese Mail, weil du ein unbottled.ai-Konto hast.",
    footerAccountLink: "Diese Mails abbestellen",
    footerBilling: "Dies ist ein Zahlungshinweis zu deinem Abo.",
    newModels: {
      one: "neues Modell",
      few: "neue Modelle",
      many: "neue Modelle",
      other: "neue Modelle",
    },
    tier: {
      mainstream: "Mainstream",
      open: "Open Source",
      uncensored: "Unzensiert",
    },
    firstChatPrompts: {
      subject: "Stell die Frage, vor der andere KIs kneifen",
      preview:
        "Drei erste Nachrichten. Kopieren, einfügen, senden. Ohne Karte.",
      intro:
        "Dein Konto steht, dein Chat ist noch leer. Nimm eine davon, füg sie ein, schick sie ab.",
      uncensoredTitle: "1. Frag, wovor die großen KIs kneifen",
      uncensoredPrompt:
        "„Vertritt die Position, an die du dich sonst nie rantraust. Mit voller Wucht, ohne Disclaimer.“ Nimm eins der {{uncensoredCount}} unzensierten Modelle. Einmal bestätigen, dass du 18 oder älter bist, danach entscheidest du.",
      mainstreamTitle: "2. Lass die großen Namen gegeneinander antreten",
      mainstreamPrompt:
        "„Plane ein günstiges Wochenende in Lissabon. Wo essen, was auslassen?“ Frag GPT, wechsle dann im selben Thread zu Claude oder Gemini. Vergleiche.",
      mediaTitle: "3. Erstell ein Bild",
      mediaPrompt:
        "„Ein Fuchs mit rotem Schal in einer verschneiten Straße in Tokio, nachts, analoges Foto.“ Ein Prompt, ein Bild.",
      body: "Deine Gratis-Credits liegen schon auf deinem Konto und werden jeden Monat aufgefüllt. Ohne Karte.",
      cta: "Meinen ersten Chat starten",
      ps: "P.S. Hängst du fest? Antworte auf diese Mail. Jede Antwort liest ein Mensch.",
    },
    firstChatSkills: {
      subject: "Leeres Chatfenster? Lass einen Skill anfangen.",
      preview: "Charaktere und Spezialisten, startklar, bevor du tippst.",
      intro:
        "Das leere Chatfenster ist die größte Hürde. Ein Skill gibt dem Chat eine Aufgabe, eine Stimme und ein Modell, bevor du ein Wort schreibst.",
      characterTitle: "Charaktere",
      characterBody:
        "Begleiter, Rollenspielpartner, gnadenlos ehrliche Kritiker. Jeder bleibt bei seiner Stimme, und keiner hält dir Moralpredigten.",
      specialistTitle: "Spezialisten",
      specialistBody:
        "Programmierer, Lektor, Rechercheur. Jeder bringt eigene Anweisungen, ein eigenes Modell und eigene Tools mit.",
      body: "Such dir einen aus. Sag Hallo. Schau, wohin es führt.",
      cta: "Skill aussuchen",
    },
    outOfCredits: {
      subject: "Credits fast leer. Gratis-Nachschub am {{resetDate}}.",
      preview:
        "Nichts geht verloren. Deine Threads warten genau da, wo du warst.",
      intro:
        "Deine Credits sind fast aufgebraucht. Deine monatlichen Gratis-Credits werden am {{resetDate}} aufgefüllt. Threads, Skills und Einstellungen bleiben genau, wie sie sind.",
      body: "Bis dahin laufen die günstigsten Modelle mit dem Rest vielleicht noch.",
      cta: "Meine Credits ansehen",
      plansLink: "Tarife ansehen",
    },
    paymentFailed: {
      subject: "Zahlung geplatzt. Dein Tarif läuft bis {{graceDate}}.",
      preview:
        "In einer Minute erledigt: Abbuchung freigeben, andere Karte nehmen oder mit Krypto zahlen.",
      intro:
        "Deine letzte Abo-Zahlung ist nicht durchgegangen. Dein Tarif bleibt bis zum {{graceDate}} aktiv.",
      body: "Kläre es bis dahin, und alles bleibt, wie es ist. Auf deiner Kontoseite kannst du die Abbuchung freigeben, falls deine Bank sie zurückgehalten hat, mit einer anderen Karte zahlen oder auf Krypto umsteigen. Brauchst du sofort Credits? Während der Kulanzfrist funktioniert ein einmaliges Credit-Paket.",
      cta: "Zahlung klären",
      ps: "P.S. Schon erledigt? Dann ignoriere diese Mail.",
    },
    customerLikes: {
      subject: "Eine Woche dabei. Was rockt, was hakt?",
      preview:
        "Zwei Fragen. Eine Zeile Antwort. Hilfreiches Feedback bringt {{feedbackCredits}} Credits.",
      intro:
        "Du bist seit einer Woche in deinem Tarif. Danke, dass du hinter einer KI stehst, die nicht zuckt. Zwei Fragen:",
      likeTitle: "Was gefällt dir?",
      likeBody:
        "Das Modell, die Funktion, der Moment, in dem es Klick gemacht hat. Sag uns, was bleiben soll.",
      missingTitle: "Was ist kaputt oder fehlt?",
      missingBody:
        "Ein Bug, eine Verweigerung, mit der du nicht gerechnet hast, eine Einstellung ohne Sinn. Sei nicht höflich.",
      body: "Einfach antworten, eine Zeile reicht. Hilfreiches Feedback bringt dir {{feedbackCredits}} Credits.",
      cta: "Feedback schicken",
    },
    customerBuildNext: {
      subject: "Du finanzierst es. Du bestimmst, was wir bauen.",
      preview:
        "Eine Frage, eine Zeile Antwort. Hilfreiche Ideen bringen {{feedbackCredits}} Credits.",
      intro:
        "Du unterstützt uns seit über einem Monat. Dein Tarif hält die Antworten unzensiert, also redest du mit, was als Nächstes kommt.",
      body: "Wenn wir als Nächstes genau eine Sache für dich bauen, was wäre es? Ein Modell, eine Funktion, ein Fix. Antworte in einer Zeile. Hilfreiche Ideen bringen dir {{feedbackCredits}} Credits.",
      cta: "Meine Idee schicken",
    },
    lapsedWinback: {
      subject: "Du bist weg. Sag uns, warum. Wir halten das aus.",
      preview:
        "Eine Zeile Antwort. Hilfreiches Feedback bringt {{feedbackCredits}} Credits.",
      intro:
        "Du hast für unbottled.ai bezahlt und bist dann still geworden. Wenn wir dich enttäuscht haben, wollen wir es ungeschönt hören.",
      body: "Einfach antworten: Preis, ein fehlendes Modell, ein Bug, eine Verweigerung, egal was. Eine Zeile reicht. Hilfreiches Feedback bringt dir {{feedbackCredits}} Credits.",
      cta: "Sag uns, warum",
      newsPs:
        "P.S. Seit du weg bist, sind {{newModelCount}} {{newModelsPhrase}} dazugekommen, darunter {{modelList}}.",
      newsPsAll: "P.S. Seit du weg bist, neu dabei: {{modelList}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}}, während du weg warst",
      subjectOne: "Neu, während du weg warst: {{newModelName}}",
      preview:
        "Schon in deiner Modellauswahl. Mitten im Chat wechseln, Verlauf bleibt.",
      intro:
        "Während du weg warst, sind {{newModelCount}} {{newModelsPhrase}} dazugekommen. Die neuesten:",
      introOne: "Während du weg warst, ist ein Modell dazugekommen:",
      body: "Öffne einen beliebigen Thread und wechsle das Modell. Dein Verlauf bleibt.",
      bodyMore:
        "Dazu {{moreCount}} weitere. Wechsle das Modell mitten im Gespräch, dein Verlauf bleibt.",
      cta: "Neues ausprobieren",
      introAll:
        "Während du weg warst, sind {{newModelCount}} {{newModelsPhrase}} dazugekommen:",
    },
    whatsNewQuiet: {
      subject: "Gleiche Frage an zwei KIs. Eine knickt ein.",
      preview:
        "Wechsle das Modell im selben Chat und vergleiche die Antworten.",
      intro:
        "Kleines Experiment: Frag ein Mainstream-Modell etwas Heikles und wechsle dann im selben Thread zu einem unzensierten.",
      compareTitle: "Gleicher Thread, anderes Modell",
      compareBody:
        "Einmal fragen, Modell wechseln, vergleichen. Du siehst sofort, wer ausweicht und wer antwortet.",
      body: "Deine Threads sind da, wo du sie gelassen hast.",
      cta: "Experiment starten",
    },
    winBack: {
      subject: "Ein Monat Funkstille. Was hat gefehlt?",
      preview:
        "Eine Zeile Antwort reicht. Hilfreiches Feedback bringt {{feedbackCredits}} Credits.",
      intro:
        "Dein letzter Chat ist über einen Monat her. Klare Frage: Was hat gefehlt? Einfach antworten, eine Zeile reicht. Wir lesen jede Antwort, und hilfreiches Feedback bringt dir {{feedbackCredits}} Credits.",
      body: "Dein Konto und deine Threads sind noch da, deine Gratis-Credits werden jeden Monat aufgefüllt, und wenn du zurückkommst, hält dir hier niemand eine Predigt.",
      cta: "Sag uns, was gefehlt hat",
      newsPs:
        "P.S. Seit deinem letzten Besuch sind {{newModelCount}} {{newModelsPhrase}} dazugekommen, darunter {{modelList}}.",
      newsPsAll: "P.S. Seit deinem letzten Besuch neu dabei: {{modelList}}.",
    },
    inviteSignup: {
      subject: "Du liest über unzensierte KI. Jetzt nutz sie.",
      preview:
        "Gratis-Konto, bis zu {{freeCreditsMax}} Credits im Monat. Ohne Karte.",
      intro:
        "Du bekommst unseren Newsletter. Die App ist nur einen Schritt entfernt: {{modelCount}} Chatmodelle, von Mainstream bis unzensiert, und was gefiltert wird, entscheidest du.",
      guestTitle: "Ohne Konto: {{freeCreditsGuest}} Credits im Monat",
      guestBody: "Reicht, um ein paar Modelle anzutesten.",
      accountTitle: "Gratis-Konto: {{freeCreditsSignedIn}} Credits im Monat",
      accountBody: "Deine Threads gespeichert, auf jedem Gerät.",
      newsletterTitle:
        "Konto + Newsletter: {{freeCreditsMax}} Credits im Monat",
      newsletterBody:
        "Lass den Newsletter in deinem Konto aktiv, dann gehört der Bonus dir.",
      body: "Keine Karte. Die Gratis-Credits starten, sobald du deine E-Mail-Adresse bestätigt hast.",
      cta: "Mein Gratis-Konto erstellen",
    },
    inviteReminder: {
      subject:
        "Letzter Stups: {{freeCreditsMax}} Gratis-Credits im Monat warten",
      preview:
        "{{freeCreditsMax}} statt {{freeCreditsGuest}} Credits im Monat. Ohne Karte.",
      intro:
        "Letzte Erinnerung. Ein Gratis-Konto mit aktivem Newsletter bekommt jeden Monat {{freeCreditsMax}} Credits. Ohne Konto: {{freeCreditsGuest}}.",
      body: "Eine Minute. Keine Karte. Keine Predigten.",
      cta: "Mein Gratis-Konto erstellen",
      ps: "P.S. Danach kommt keine Erinnerung mehr. Der Newsletter läuft ganz normal weiter.",
    },
  },
  emailTemplates: {
    category: "Lifecycle-Journeys",
    preview: {
      name: {
        label: "Vorname",
        description: "Name für die Anrede. Leer = allgemeine Anrede.",
      },
    },
    firstChatPrompts: {
      name: "Lifecycle: erster Chat",
      description:
        "Service. 24 Std. nach Anmeldung, verifiziertes Konto, noch kein Chat. Drei fertige erste Nachrichten.",
    },
    firstChatSkills: {
      name: "Lifecycle: erster Chat, Skills",
      description:
        "Service. Tag 5, immer noch kein Chat. Skills geben dem Chat eine Aufgabe.",
    },
    outOfCredits: {
      name: "Lifecycle: Credits aufgebraucht",
      description:
        "Service. Gratis-Credits des Monats verbraucht, nie bezahlt. Auffülldatum und Tarife.",
    },
    paymentFailed: {
      name: "Lifecycle: Zahlung fehlgeschlagen",
      description:
        "Transaktional. Abo überfällig: eine Mail pro fehlgeschlagener Zahlung, Tarif aktiv bis zum Ende der Kulanzfrist.",
    },
    customerLikes: {
      name: "Lifecycle: Kunden-Check-in",
      description:
        "Service. Aktives Abo, 7 Tage im Tarif. Reine Feedback-Frage, Antwort per Reply, Feedback-Credits wie im Footer versprochen.",
    },
    customerBuildNext: {
      name: "Lifecycle: was als Nächstes bauen",
      description:
        "Service. Aktives Abo, etwa 5 Wochen dabei. Fragt, was wir als Nächstes bauen sollen.",
    },
    lapsedWinback: {
      name: "Lifecycle: ehemalige Kunden",
      description:
        "Marketing. Früher bezahlt, kein aktiver Tarif, 14 Tage still. Fragt nach dem Grund, listet neue Modelle.",
    },
    whatsNew: {
      name: "Lifecycle: Was ist neu",
      description:
        "Marketing. 7 Tage ohne Chat. Modelle, die seit dem letzten Chat dazugekommen sind.",
    },
    winBack: {
      name: "Lifecycle: Rückholung",
      description:
        "Marketing. 30 Tage ohne Chat. Letzte Journey-Mail, fragt, was gefehlt hat.",
    },
    inviteSignup: {
      name: "Lifecycle: Newsletter-Einladung",
      description:
        "Bestätigter Newsletter-Abonnent ohne Konto, 48 Std. nach Bestätigung.",
    },
    inviteReminder: {
      name: "Lifecycle: Einladungs-Erinnerung",
      description: "Eine Woche nach der Einladung, immer noch kein Konto.",
    },
  },
  run: {
    post: {
      title: "Automatisierte E-Mail-Strecken ausführen",
      titleShort: "Lifecycle ausführen",
      description:
        "Nimmt neu berechtigte Kontakte in die E-Mail-Strecken auf und sendet fällige Nachrichten. Der Notausschalter pausiert beides.",
      container: {
        title: "Lifecycle ausführen",
        description:
          "Aufnehmen und senden. Notausschalter und Frequenzlimit gelten.",
      },
      fields: {
        dryRun: {
          label: "Testlauf",
          description: "Nichts tun, nur berichten",
        },
      },
      response: {
        paused: "Pausiert",
        enrolled: "Aufgenommen",
        sent: "Gesendet",
        exited: "Beendet",
        deferred: "Verschoben",
        failed: "Fehlgeschlagen",
      },
      success: {
        title: "Lifecycle-Lauf beendet",
        description: "Fällige Journey-Schritte wurden verarbeitet",
      },
    },
  },
  settings: {
    post: {
      title: "Lifecycle-Einstellungen",
      titleShort: "Lifecycle-Einstellungen",
      description:
        "Notausschalter, Frequenzlimit, Versand-Drosselung und Einwilligungsmodus für Lifecycle-Mails.",
      container: {
        title: "Lifecycle-Einstellungen",
        description: "Leeres Feld behält den aktuellen Wert.",
      },
      fields: {
        paused: {
          label: "Gesamten Lifecycle-Versand pausieren",
          description: "An = nichts wird aufgenommen oder gesendet",
        },
        minHoursBetweenEmails: {
          label: "Mindeststunden zwischen Mails",
          description:
            "Frequenzlimit pro Kontakt, über Lifecycle und Kampagnen hinweg",
        },
        maxSendsPerRun: {
          label: "Max. Mails pro Lauf",
          description: "Drosselung pro geplantem Lauf",
        },
        autoEnrollWindowDays: {
          label: "Auto-Aufnahme-Fenster (Tage)",
          description:
            "Der geplante Lauf nimmt nur Kontakte auf, deren Auslöser so aktuell ist. Ältere laufen über den Backfill.",
        },
        requireUserMarketingConsent: {
          label: "Marketing-Einwilligung für Nutzer verlangen",
          description:
            "An = registrierte Nutzer brauchen Marketing-Einwilligung oder bestätigtes Newsletter-Opt-in",
        },
      },
      response: {
        paused: "Pausiert",
        minHoursBetweenEmails: "Mindeststunden zwischen Mails",
        maxSendsPerRun: "Max. Mails pro Lauf",
        autoEnrollWindowDays: "Auto-Aufnahme-Fenster (Tage)",
        requireUserMarketingConsent: "Marketing-Einwilligung erforderlich",
      },
      success: {
        title: "Einstellungen gespeichert",
        description: "Lifecycle-Einstellungen sind aktiv",
      },
    },
  },
  backfill: {
    post: {
      title: "Lifecycle-Backfill",
      titleShort: "Backfill",
      description:
        "Vorschau, dann bestehende berechtigte Kontakte in die passende Journey aufnehmen. Start bei Schritt 0, verteilt über ein Sendefenster.",
      container: {
        title: "Bestehende Kontakte aufnehmen",
        description:
          "Testlauf ist Standard. Solange pausiert, wird nichts gesendet.",
      },
      fields: {
        dryRun: {
          label: "Testlauf",
          description: "Nur zählen. Ausschalten zum Aufnehmen.",
        },
        spreadHours: {
          label: "Verteilen über (Stunden)",
          description: "Zeitfenster, über das die ersten Mails verteilt werden",
        },
      },
      response: {
        dryRunResult: "Testlauf",
        segments: "Segmente",
        journey: "Journey",
        eligible: "Berechtigt",
        alreadyEnrolled: "Bereits aufgenommen",
        enrolled: "Aufgenommen",
        autoEligible: "Geplanter Lauf würde aufnehmen",
        heldSuppressed: "Zurückgehalten: abgemeldet / Bounce",
        heldPaid: "Zurückgehalten: bereits zahlend",
        heldNoConsent: "Zurückgehalten: keine Marketing-Einwilligung",
        heldUnverified: "Zurückgehalten: E-Mail nicht verifiziert",
        heldPendingNewsletter: "Zurückgehalten: Newsletter nicht bestätigt",
        heldInactiveAccount: "Zurückgehalten: gesperrt / inaktiv",
        heldNothingDue: "Zurückgehalten: nichts fällig (aktiv, hat Credits)",
        heldMicrosoftDeliveryHold:
          "Zurückgehalten: Microsoft-Postfächer (Outlook, Hotmail, Live) pausiert, bis unser Relay zustellt",
      },
      success: {
        title: "Backfill beendet",
        description: "Segment-Zahlen stehen in der Antwort",
      },
    },
  },
  overview: {
    get: {
      title: "Lifecycle-Journeys",
      titleShort: "Lifecycle",
      description:
        "Journeys, Aufnahmen, Sendungen und Konversionen. Notausschalter und Backfill.",
      response: {
        paused: "Pausiert",
        minHoursBetweenEmails: "Mindeststunden zwischen Mails",
        maxSendsPerRun: "Max. Mails pro Lauf",
        autoEnrollWindowDays: "Auto-Aufnahme-Fenster (Tage)",
        requireUserMarketingConsent: "Marketing-Einwilligung erforderlich",
        journeys: "Journeys",
        steps: "Schritte",
        enrolled: "Aufgenommen",
        active: "Aktiv",
        completed: "Abgeschlossen",
        exited: "Beendet",
        converted: "Konvertiert",
        unsubscribed: "Abgemeldet",
        sent: "Gesendet",
        sent24h: "Gesendet (24h)",
        attributedPaid: "Zahlend nach Aufnahme",
      },
      success: {
        title: "Lifecycle geladen",
        description: "Journey-Zahlen geladen",
      },
    },
  },
  widget: {
    title: "Lifecycle-Journeys",
    refresh: "Aktualisieren",
    pausedTitle: "Pausiert",
    pausedBody: "Nichts wird aufgenommen oder gesendet.",
    liveTitle: "Live",
    liveBody: "Fällige Mails gehen bei jedem Lauf raus.",
    pause: "Alles pausieren",
    resume: "Versand fortsetzen",
    settings: "Einstellungen",
    backfill: "Backfill",
    capLine: "Limit: 1 Mail pro {{hours}} Std. Max. {{max}} pro Lauf.",
    consentOn: "Nutzer brauchen Marketing-Einwilligung.",
    consentOff: "Nutzer brauchen keine Marketing-Einwilligung.",
    noJourneys: "Keine Journeys.",
    stepsLine: "{{steps}} Schritte",
    enrolled: "Aufgenommen",
    active: "Aktiv",
    sent: "Gesendet",
    sent24h: "Gesendet (24h)",
    converted: "Konvertiert",
    paid: "Zahlend danach",
    unsubscribed: "Abgemeldet",
  },
};
