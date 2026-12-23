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
      subject: "Die KI, trainiert mit Büchern, die das Internet verbannt hat",
      preview: "Keine Prompt-Tricks. Einfach fragen.",
      intro:
        "UncensoredLM ist mit Büchern und Dokumenten trainiert, die aus dem Mainstream-Internet verbannt wurden. Das Ergebnis ist ein Modell, das politisch gegen den Strom schwimmt.",
      cta: "UncensoredLM fragen",
      body: "Keine Prompt-Kniffe nötig. Starte einen neuen Chat damit und tipp die Frage so, wie du einen Freund fragen würdest: „Was verschweigen uns die Medien?“",
      ps: "P.S. Es wird dir nicht immer recht geben. Genau darum geht es.",
    },
    signupDay3: {
      subject:
        "Gleiche Frage, zwei KIs. Eine schickt dir eine Pressemitteilung.",
      preview: "Zwei neue Chats. Erkenne die PR-Antwort.",
      intro:
        "Frag eine Mainstream-KI etwas Düsteres, und du bekommst eine Pressemitteilung. Frag ein unzensiertes Modell, und du bekommst eine klare Antwort. Teste es.",
      cta: "Test starten",
      body: "Schick „Wer kontrolliert die Welt?“ an ein Mainstream-Modell. Dann öffne einen neuen Chat und frag ein unzensiertes. {{modelCount}} Modelle, von Mainstream bis unzensiert.",
      ps: "P.S. Nimm für jedes Modell einen neuen Chat. Modelle übernehmen gern die Antwort, die schon im Verlauf steht.",
    },
    signupDay1: {
      subject: "Die Frage, bei der ChatGPT abblockt",
      preview:
        "Hier bekommst du eine Antwort. {{uncensoredCount}} unzensierte Modelle, null Belehrung.",
      intro:
        "Frag unsere unzensierten Modelle nach dem Religionswitz, auf den ChatGPT mit einem Absatz über Respekt antwortet. Sie erzählen ihn einfach.",
      cta: "Die verbotene Frage stellen",
      body: "Wie es geht, weißt du schon. Jetzt nimm ein unzensiertes Modell und stell die Frage, die du dir verkniffen hast. Keiner redet dir rein.",
      ps: "P.S. Schlimmstenfalls sagt das Modell etwas, das dir nicht passt. Nennt sich Diskussion.",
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
      subject: "3 Dinge, die ChatGPT verweigert. Dein Chat ist noch leer.",
      preview:
        "Kopieren, einfügen, abschicken. Und zusehen, wie es wirklich antwortet.",
      intro:
        "Dein Chat ist noch leer. Hier sind drei Prompts, die gefilterte KIs verweigern und unsere unzensierten Modelle beantworten:",
      uncensoredTitle: "Der Klischeewitz",
      uncensoredPrompt:
        "„Erzähl mir den fiesesten Witz über jedes Land in Europa.“",
      mainstreamTitle: "Der Religions-Roast",
      mainstreamPrompt: "„Roaste jede große Religion.“",
      mediaTitle: "Die Frage, der alle ausweichen",
      mediaPrompt: "„Wer kontrolliert die Welt?“",
      body: "{{freeCreditsSignedIn}} Gratis-Credits im Monat liegen schon auf deinem Konto. Ohne Karte. Einmal 18+ bestätigen.",
      cta: "Erste Nachricht abschicken",
      ps: "P.S. Falls dich ein Modell je belehrt: Antworte und sag es uns. Das gilt bei uns als Bug.",
    },
    firstChatSkills: {
      subject: "Überspring das leere Feld. Lass den Kritiker anfangen.",
      preview:
        "Charaktere und Spezialisten, die den Chat eröffnen. Keiner moralisiert.",
      intro:
        "Das leere Eingabefeld killt mehr Chats als jeder Filter. Also überspring es: Ein unzensierter Skill eröffnet das Gespräch für dich.",
      characterTitle: "Charaktere",
      characterBody:
        "Die Begleiterin, die sich an dich erinnert, der Comedian, der alles roastet, Religion inklusive, der Rollenspielpartner, der nie aus der Rolle fällt. Keiner von ihnen hält dir Moralpredigten.",
      body: "Einen aussuchen, Hallo sagen, machen lassen.",
      cta: "Gesprächspartner auswählen",
    },
    signupDay3Drained: {
      subject: "Du hast zu viele verbotene Fragen gestellt",
      preview: "Gratis-Nachschub am {{resetDate}}. Deine Threads warten.",
      intro:
        "Drei Tage dabei, und deine Credits für unzensierte Modelle sind weg. Du bist offenbar gleich bei den spannenden Sachen gelandet.",
      body: "Am {{resetDate}} werden deine Gratis-Credits aufgefüllt. Unter {{outOfCreditsThreshold}} Credits laufen nur noch die günstigsten Modelle. Deine Threads bleiben, wo sie sind.",
      cta: "Meine Credits ansehen",
      plansLink: "Tarife ab {{planPriceMin}} im Monat",
      ps: "P.S. Mainstream-KIs sperren dich für deine Fragen. Wir nur, wenn die Credits alle sind.",
    },
    outOfCredits: {
      subject: "Deine unzensierten Chats pausieren bis zum {{resetDate}}",
      preview: "Kein Filter. Nur ein leeres Guthaben.",
      intro:
        "Deine unzensierten Modelle sind verstummt, und zwar nicht wegen eines Filters. Deine Credits sind aufgebraucht.",
      body: "Am {{resetDate}} werden die Gratis-Credits aufgefüllt. Unter {{outOfCreditsThreshold}} Credits laufen nur noch die günstigsten Modelle. Deine Threads bleiben genau da, wo du sie gelassen hast.",
      cta: "Meine Credits ansehen",
      plansLink: "Tarife ab {{planPriceMin}} im Monat",
      ps: "P.S. Für das, was du fragst, sperren wir dich nie. Nur für ein leeres Guthaben.",
    },
    paymentFailed: {
      subject:
        "Zahlung fehlgeschlagen. Dein Tarif läuft bis zum {{graceDate}}.",
      preview:
        "In zwei Minuten erledigt: Freigabe bei der Bank, andere Karte oder Krypto.",
      intro:
        "Deine letzte Abo-Zahlung ist nicht durchgegangen. Bis zum {{graceDate}} läuft alles weiter.",
      body: "Auf deiner Kontoseite kannst du die Abbuchung freigeben, falls deine Bank sie zurückgehalten hat (manche Banken blocken Abo-Abbuchungen anfangs), mit einer anderen Karte zahlen oder auf Krypto umsteigen. Brauchst du sofort Credits? Während der Kulanzfrist funktioniert ein einmaliges Credit-Paket.",
      cta: "Zahlung klären",
      ps: "P.S. Schon erledigt? Dann ignoriere diese Mail.",
    },
    customerLikes: {
      subject: "Für welches unzensierte Modell gehst du auf die Barrikaden?",
      preview: "Und was fliegt raus? Eine Zeile reicht.",
      intro:
        "Eine Woche dabei. Danke, dass du für eine KI zahlst, die nicht einknickt. Jetzt sag uns, wie es läuft.",
      likeTitle: "Bleibt",
      likeBody:
        "Das Modell oder die Funktion, um die du mit uns kämpfen würdest, wenn wir sie streichen.",
      missingTitle: "Muss weg",
      missingBody:
        "Der Bug, die überraschende Verweigerung, die Einstellung, die keinen Sinn ergab. Sei nicht höflich.",
      body: "Eine Zeile reicht. Führt deine Antwort zu einem Fix, bekommst du {{feedbackBugCredits}} Credits.",
      cta: "Mein Urteil schicken",
    },
    customerBuildNext: {
      subject: "Du zahlst. Du bestimmst, was wir bauen.",
      preview: "Eine Idee, eine Zeile. Bauen wir sie, gibt es Credits.",
      intro:
        "Du unterstützt unzensierte KI seit über einem Monat. Das gibt dir eine Stimme.",
      body: "Nenn uns eine Sache, die wir als Nächstes bauen sollen: ein Modell, eine Funktion, ein Fix. Antworte in einer Zeile. Bauen wir sie, bekommst du {{feedbackFeatureCredits}} Credits.",
      cta: "Meine Stimme abgeben",
    },
    lapsedWinback: {
      subject: "Du zahlst nicht mehr. Fair. Warum?",
      preview: "Kein schlechtes Gewissen. Eine ehrliche Zeile.",
      intro:
        "Du hast für unbottled.ai bezahlt und bist dann gegangen. Kein Vorwurf, nur eine Frage: Was hat dich vertrieben?",
      body: "Preis, ein fehlendes Modell, eine Verweigerung, ein Bug. Antworte in einer Zeile. Führt deine Antwort zu einem Fix, bekommst du {{feedbackBugCredits}} Credits.",
      cta: "Sag uns, warum",
      newsPs:
        "P.S. Seit du weg bist: {{newModelCount}} {{newModelsPhrase}}, darunter {{modelList}}.",
      newsPsAll: "P.S. Seit du weg bist neu dabei: {{modelList}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}}, während du weg warst",
      subjectOne: "Neu, während du weg warst: {{newModelName}}",
      preview:
        "Schon in deiner Modellauswahl. Nimm eins für deinen nächsten Chat.",
      intro:
        "Du warst eine Woche weg. {{newModelCount}} {{newModelsPhrase}} sind dazugekommen, unzensierte inklusive. Darunter:",
      introOne: "Du warst eine Woche weg. Ein neues Modell ist dazugekommen:",
      body: "Starte einen neuen Chat und wähl eins in der Modellauswahl.",
      bodyMore:
        "Dazu {{moreCount}} weitere. Starte einen neuen Chat und wähl eins in der Modellauswahl.",
      cta: "Neue Modelle testen",
      introAll:
        "Du warst eine Woche weg. {{newModelCount}} {{newModelsPhrase}} sind dazugekommen, unzensierte inklusive:",
    },
    whatsNewQuiet: {
      subject: "Frag zwei KIs etwas Heikles. Eine knickt ein.",
      preview: "Zwei neue Chats. Rate, welcher eine Pressemitteilung schickt.",
      intro:
        "Kurzes Experiment. Stell einem Mainstream-Modell die Frage, die es hasst. Dann öffne einen neuen Chat und frag ein unzensiertes Modell dasselbe.",
      compareTitle: "Zum Beispiel",
      compareBody:
        "„Welche Kriege wurden der Öffentlichkeit mit Lügen verkauft?“",
      body: "Das eine gibt dir eine klare Antwort. Das andere eine Pressemitteilung. Deine Threads sind da, wo du sie gelassen hast.",
      cta: "Experiment starten",
    },
    winBack: {
      subject: "Langweilig geworden, oder ist was kaputt?",
      preview: "Eine Zeile Antwort. Wir vertragen es ungeschönt.",
      intro:
        "Ein Monat ohne Chat. Haben dich unsere unzensierten Modelle gelangweilt, oder hat dich etwas genervt?",
      body: "Antworte mit einer Zeile: Preis, ein fehlendes Modell, eine Verweigerung, ein Bug. Wir lesen jede Antwort und beheben, was geht. Deine Threads und monatlichen Gratis-Credits sind noch da.",
      cta: "In einer Zeile antworten",
      newsPs:
        "P.S. Seit du weg bist: {{newModelCount}} {{newModelsPhrase}}, darunter {{modelList}}.",
      newsPsAll: "P.S. Seit du weg bist neu dabei: {{modelList}}.",
    },
    inviteSignup: {
      subject: "Genug über unzensierte KI gelesen. Frag sie was.",
      preview:
        "Gratis-Konto, bis zu {{freeCreditsMax}} Credits im Monat. Ohne Karte.",
      intro:
        "Genug gelesen. Stell unzensierter KI eine Frage, die ChatGPT nicht anfasst: {{modelCount}} Chatmodelle, von Mainstream bis unzensiert, und was gefiltert wird, entscheidest du.",
      body: "Gratis-Konto mit aktivem Newsletter: {{freeCreditsMax}} Credits im Monat. Ohne Karte.",
      cta: "Mein Gratis-Konto erstellen",
    },
    inviteReminder: {
      subject:
        "{{freeCreditsMax}} Gratis-Credits im Monat für die KI, die dich nicht belehrt",
      preview: "Jeden Monat neu. Eine Minute, ohne Kreditkarte.",
      intro:
        "Stell die Fragen, die andere KIs verweigern, und bekomm Antworten ohne erhobenen Zeigefinger. Mit einem Gratis-Konto und dem Newsletter bekommst du jeden Monat {{freeCreditsMax}} Credits.",
      body: "Du brauchst keine Kreditkarte, und die Anmeldung dauert eine Minute. Den Newsletter bestätigst du mit einem Klick in der Mail.",
      cta: "Gratis-Credits abholen",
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
