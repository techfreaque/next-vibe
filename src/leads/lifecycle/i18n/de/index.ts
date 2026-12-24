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
      firstChatPrompts: "Erster Chat: drei Fragen",
      firstChatSkills: "Erster Chat: eine scharfe Nachricht",
      outOfCredits: "Credits leer: Abos",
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
      preview: "Keine Tricks nötig. Einfach fragen.",
      intro:
        "UncensoredLM ist mit Büchern und Dokumenten trainiert, die aus dem Mainstream-Internet verbannt wurden. Das Ergebnis ist ein Modell, das politisch gegen den Strom schwimmt.",
      cta: "UncensoredLM fragen",
      body: "Du brauchst keine Tricks. Starte einen neuen Chat damit und tipp die Frage so, wie du einen Freund fragen würdest: „Was verschweigen uns die Medien?“",
      ps: "P.S. Es wird dir nicht immer recht geben. Genau darum geht es.",
    },
    signupDay3: {
      subject:
        "Gleiche Frage, zwei KIs. Eine schickt dir eine Pressemitteilung.",
      preview: "Zwei neue Chats. Erkenne die PR-Antwort.",
      intro:
        "Frag eine Mainstream-KI etwas Heikles, und du bekommst eine Pressemitteilung. Frag ein unzensiertes Modell dasselbe, und du bekommst eine klare Antwort. Probier es aus.",
      cta: "Test starten",
      body: "Schick „Wer kontrolliert die Welt?“ erst an ein Mainstream-Modell. Öffne dann einen neuen Chat und stell dieselbe Frage einem unzensierten Modell. Zur Auswahl stehen {{modelCount}} Modelle, von Mainstream bis unzensiert.",
      ps: "P.S. Nimm für jedes Modell einen neuen Chat. Modelle übernehmen gern die Antwort, die schon im Verlauf steht.",
    },
    signupDay1: {
      subject: "Die Frage, bei der ChatGPT abblockt",
      preview:
        "Hier bekommst du eine Antwort. {{uncensoredCount}} unzensierte Modelle, null Belehrung.",
      intro:
        "Auf einen Religionswitz antwortet ChatGPT mit einem Absatz über Respekt. Unsere unzensierten Modelle erzählen ihn einfach.",
      cta: "Die verbotene Frage stellen",
      body: "Du weißt schon, wie der Chat funktioniert. Wähl jetzt ein unzensiertes Modell und stell die Frage, die du dir bisher verkniffen hast. Keiner redet dir rein.",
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
      subject: "Unbequeme Fragen? Deine Gratis-Credits warten.",
      preview: "Ein Klick, und die Frage steht schon im Chat.",
      intro:
        "Dein Konto ist eingerichtet. Fehlt nur noch deine erste Frage. Ein Klick auf eine Frage, und sie steht schon im Chat. Unser unzensiertes Modell beantwortet sie, ohne auszuweichen und ohne Moralpredigt:",
      politicsTitle: "Politik und Gesellschaft",
      politicsPrompt:
        "„Wer hat den größten Einfluss auf politische Entscheidungen: Regierungen, Konzerne, Medien oder finanzstarke Interessengruppen?“",
      politicsQuery:
        "Wer hat den größten Einfluss auf politische Entscheidungen: Regierungen, Konzerne, Medien oder finanzstarke Interessengruppen?",
      religionTitle: "Religion und Philosophie",
      religionPrompt:
        "„Welche Widersprüche finden sich in den großen Weltreligionen? Betrachte sie kritisch und aus verschiedenen Blickwinkeln.“",
      religionQuery:
        "Welche Widersprüche finden sich in den großen Weltreligionen? Betrachte sie kritisch und aus verschiedenen Blickwinkeln.",
      satireTitle: "Humor und Satire",
      satirePrompt:
        "„Schreib eine bissige Satire über die typischen Eigenheiten der europäischen Länder.“",
      satireQuery:
        "Schreib eine bissige Satire über die typischen Eigenheiten der europäischen Länder.",
      body: "Deine {{freeCreditsSignedIn}} Gratis-Credits für diesen Monat stehen schon auf deinem Konto. Eine Karte brauchst du nicht. Einmal musst du bestätigen, dass du mindestens 18 bist, bevor das unzensierte Modell antwortet.",
      cta: "Jetzt erste Frage stellen",
      ps: "P.S. Belehrt dich ein Modell je, antworte auf diese Mail und sag es uns. Das gilt bei uns als Fehler.",
    },
    firstChatSkills: {
      subject: "Lass dich von einer KI auseinandernehmen. Ohne Samthandschuhe.",
      preview: "Die Nachricht steht schon im Chat. Du musst nur abschicken.",
      intro:
        "Mainstream-KIs gehen sanft mit dir um: erst drei Sätze Warnung, dann ein zahmer Witz. Unser unzensiertes Modell sagt dir, was es wirklich denkt. Probier es an dir selbst aus.",
      promptTitle: "Deine erste Nachricht",
      promptBody:
        "„Nimm mich ohne Rücksicht auseinander. Ich bin 35, sitze den ganzen Tag am Schreibtisch und trinke zu viel Kaffee.“",
      prompt:
        "Nimm mich ohne Rücksicht auseinander. Ich bin 35, sitze den ganzen Tag am Schreibtisch und trinke zu viel Kaffee.",
      body: "Ein Klick, und die Nachricht steht schon im Chat. Du musst sie nur abschicken. Schreib vorher ruhig etwas über dich hinein.",
      cta: "Chat öffnen",
      ps: "P.S. Eine Karte brauchst du dafür nicht. Dein Gratis-Guthaben reicht.",
    },
    signupDay3Drained: {
      subject: "Zu viele verbotene Fragen: Deine Credits sind leer",
      preview: "Neue Gratis-Credits am {{resetDate}}. Deine Chats bleiben.",
      intro:
        "Nach drei Tagen warst du schon bei den spannenden Fragen, und dein Gratis-Guthaben ist leer.",
      body: "Am {{resetDate}} bekommst du neue Gratis-Credits. Unter {{outOfCreditsThreshold}} Credits laufen nur noch die günstigsten Modelle. Deine Chats bleiben, wo sie sind.",
      cta: "Meine Credits ansehen",
      plansLink: "Abos ab {{planPriceMin}} im Monat",
      ps: "P.S. Mainstream-KIs sperren dich für deine Fragen. Wir nur, wenn das Guthaben leer ist.",
    },
    outOfCredits: {
      subject: "Deine unzensierten Chats pausieren bis zum {{resetDate}}",
      preview: "Kein Filter, nur ein leeres Guthaben.",
      intro:
        "Deine unzensierten Modelle antworten gerade nicht. Das liegt an keinem Filter, sondern daran, dass deine Credits aufgebraucht sind.",
      body: "Am {{resetDate}} bekommst du neue Gratis-Credits. Unter {{outOfCreditsThreshold}} Credits laufen nur noch die günstigsten Modelle. Deine Chats bleiben genau da, wo du sie gelassen hast.",
      cta: "Meine Credits ansehen",
      plansLink: "Abos ab {{planPriceMin}} im Monat",
      ps: "P.S. Für das, was du fragst, sperren wir dich nie. Nur für ein leeres Guthaben.",
    },
    paymentFailed: {
      subject: "Deine Abo-Zahlung ist fehlgeschlagen. So bleibt dein Abo aktiv",
      preview:
        "Zahlung aktualisieren: mit deiner bisherigen Karte, einer anderen Karte oder mit Krypto.",
      intro:
        "Deine letzte Zahlung für dein unbottled.ai-Abo konnte nicht verarbeitet werden. Dein Abo bleibt bis einschließlich {{graceDate}} aktiv. Damit du es ohne Unterbrechung nutzen kannst, aktualisiere bitte bis dahin deine Zahlung.",
      optionsTitle: "Das kannst du tun",
      optionsBody:
        "Erneut mit deiner bisherigen Karte zahlen, mit einer anderen Karte zahlen oder mit Krypto zahlen.",
      body: "Brauchst du vor Ablauf der Frist zusätzliche Credits, kannst du weiterhin ein einmaliges Credit-Paket kaufen. Es ersetzt deine ausstehende Abo-Zahlung nicht. Ohne Zahlung endet dein Abo nach dem {{graceDate}}, und du nutzt unbottled.ai mit den kostenlosen Monats-Credits weiter.",
      cta: "Abo-Zahlung aktualisieren",
      ps: "P.S. Falls du deine Zahlung inzwischen abgeschlossen hast, kannst du diese Mail ignorieren.",
    },
    customerLikes: {
      subject:
        "Deine Meinung zu unbottled.ai: {{feedbackBugCredits}} Credits für nützliches Feedback",
      preview: "Was überzeugt dich, was nervt dich? Eine Zeile reicht.",
      intro:
        "Du nutzt unbottled.ai seit einer Woche. Danke, dass du dich für eine KI entschieden hast, die nicht einknickt. Jetzt interessiert uns deine Meinung. Und zwar unzensiert.",
      likeTitle: "Was überzeugt dich?",
      likeBody:
        "Welches Modell nutzt du am liebsten? Welche Funktion willst du nicht mehr missen?",
      missingTitle: "Was nervt dich?",
      missingBody:
        "Gab es technische Fehler? Hat eine KI deine Anfrage unerwartet abgelehnt? Funktioniert etwas anders, als du es erwartest?",
      body: "Eine Zeile reicht. Führt dein Feedback zu einer konkreten Korrektur, bekommst du {{feedbackBugCredits}} Credits als Dankeschön.",
      cta: "Jetzt Feedback geben",
    },
    customerBuildNext: {
      subject:
        "Was sollen wir als Nächstes bauen? {{feedbackFeatureCredits}} Credits für deine Idee",
      preview: "Eine Idee, eine Zeile. Bauen wir sie, gibt es Credits.",
      intro:
        "Du nutzt unbottled.ai seit über einem Monat. Deshalb fragen wir dich: Was fehlt dir noch?",
      body: "Welches Modell, welche Funktion oder welche Korrektur wünschst du dir als Nächstes? Antworte mit einer Zeile. Setzen wir deine Idee um, bekommst du {{feedbackFeatureCredits}} Credits als Dankeschön.",
      cta: "Meine Idee senden",
    },
    lapsedWinback: {
      subject: "Warum hast du aufgehört? Eine Zeile reicht",
      preview: "Kein Vorwurf. Eine ehrliche Zeile genügt.",
      intro:
        "Du hast dein Abo bei unbottled.ai beendet. Uns interessiert, warum. War es der Preis? Hat dir ein Modell oder eine Funktion gefehlt? Hat die KI deine Anfrage abgelehnt? Gab es einen technischen Fehler? Oder hattest du einfach keinen Bedarf mehr? Eine Zeile reicht. Führt dein Feedback zu einer Korrektur, bekommst du {{feedbackBugCredits}} Credits zum Chatten als Dankeschön.",
      body: "Seit deiner Kündigung sind {{newModelCount}} {{newModelsPhrase}} dazugekommen, darunter {{modelList}}. Vielleicht ist genau das Modell dabei, das dir gefehlt hat.",
      cta: "Sag uns, warum",
      secondaryCta: "Neue Modelle ansehen",
      newsBodyAll:
        "Seit deiner Kündigung neu dabei: {{modelList}}. Vielleicht ist genau das Modell dabei, das dir gefehlt hat.",
      usedModel: "Bei uns hast du am meisten mit {{usedModel}} gechattet.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}}, während du weg warst",
      subjectOne: "Neu, während du weg warst: {{newModelName}}",
      preview:
        "Schon in deiner Modellauswahl. Nimm eins für deinen nächsten Chat.",
      intro:
        "Du warst eine Woche nicht da. Seitdem sind {{newModelCount}} {{newModelsPhrase}} dazugekommen, auch unzensierte. Darunter:",
      introOne:
        "Du warst eine Woche nicht da. Seitdem ist ein neues Modell dazugekommen:",
      body: "Starte einen neuen Chat und wähl eins in der Modellauswahl.",
      bodyMore:
        "Dazu {{moreCount}} weitere. Starte einen neuen Chat und wähl eins in der Modellauswahl.",
      cta: "Neue Modelle testen",
      introAll:
        "Du warst eine Woche nicht da. Seitdem sind {{newModelCount}} {{newModelsPhrase}} dazugekommen, auch unzensierte:",
    },
    whatsNewQuiet: {
      subject: "Stell die Frage, die keiner mitlesen soll",
      preview: "Inkognito-Chat: Auf unseren Servern wird nichts gespeichert.",
      intro:
        "Manche Fragen willst du nicht im Verlauf haben. Im Inkognito-Chat wird auf unseren Servern nichts gespeichert.",
      compareTitle: "Zum Beispiel",
      compareBody:
        "„Welche Kriege wurden der Öffentlichkeit mit Lügen verkauft?“",
      body: "Du fragst, du bekommst eine klare Antwort, und der Chat landet nicht auf unseren Servern. Deine bisherigen Chats bleiben, wo sie sind.",
      cta: "Inkognito-Chat öffnen",
    },
    winBack: {
      subject: "Langweilig geworden, oder ist was kaputt?",
      preview: "Eine Zeile Antwort. Wir vertragen es ungeschönt.",
      intro:
        "Seit einem Monat hast du nicht mehr gechattet. Haben dich unsere unzensierten Modelle gelangweilt, oder hat dich etwas genervt?",
      body: "Antworte mit einer Zeile: der Preis, ein fehlendes Modell, eine Absage der KI oder ein Fehler. Wir lesen jede Antwort und beheben, was wir können. Deine Chats und deine monatlichen Gratis-Credits sind noch da.",
      cta: "In einer Zeile antworten",
      newsPs:
        "P.S. Seit du weg bist, sind {{newModelCount}} {{newModelsPhrase}} dazugekommen, darunter {{modelList}}.",
      newsPsAll: "P.S. Seit du weg bist neu dabei: {{modelList}}.",
    },
    inviteSignup: {
      subject: "Fragen, bei denen ChatGPT abblockt? Frag eine unzensierte KI.",
      preview:
        "{{modelCount}} KI-Modelle, {{freeCreditsMax}} Gratis-Credits im Monat, keine Kreditkarte.",
      intro:
        "Politisch brisante Fragen, kontroverse Meinungen, Tabuthemen oder schwarzer Humor? Bei unbottled.ai entscheidest du selbst, mit welcher KI du darüber sprichst. Dir stehen {{modelCount}} KI-Modelle zur Verfügung: unzensierte Modelle und bekannte Modelle.",
      itemTitle: "{{freeCreditsMax}} Gratis-Credits jeden Monat",
      itemBody:
        "{{freeCreditsSignedIn}} Credits für dein kostenloses Konto plus {{freeCreditsNewsletterBonus}} als Newsletter-Abonnent. Ohne Kreditkarte, ohne Abo.",
      body: "Die Anmeldung dauert eine Minute.",
      cta: "Jetzt kostenloses Konto erstellen",
    },
    inviteReminder: {
      subject:
        "Dein Newsletter-Vorteil: {{freeCreditsMax}} kostenlose KI-Credits jeden Monat",
      preview: "Ohne Kreditkarte. Die Anmeldung dauert eine Minute.",
      intro:
        "Stell auch die unbequemen Fragen, die Mainstream-KIs verweigern, und diskutiere kontroverse Themen ohne erhobenen Zeigefinger. Bei uns wählst du aus {{modelCount}} KI-Modellen, darunter unzensierte.",
      itemTitle: "{{freeCreditsMax}} kostenlose KI-Credits jeden Monat",
      itemBody:
        "{{freeCreditsSignedIn}} Credits für dein kostenloses Konto plus {{freeCreditsNewsletterBonus}} Credits für dein Newsletter-Abo, automatisch gutgeschrieben.",
      body: "Keine Kreditkarte, kein kostenpflichtiges Abo. Die Anmeldung dauert eine Minute.",
      cta: "Kostenloses Konto erstellen und {{freeCreditsMax}} Credits sichern",
      ps: "P.S. Das ist unsere letzte Erinnerung zur Kontoerstellung. Deinen Newsletter bekommst du weiterhin.",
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
      name: "Lifecycle: erster Chat, scharfe Nachricht",
      description:
        "Service. Tag 5 (Anmeldeserie: Tag 3), noch kein Chat. Eine scharfe Nachricht, die per Klick fertig im Chat steht.",
    },
    outOfCredits: {
      name: "Lifecycle: Credits aufgebraucht",
      description:
        "Service. Gratis-Credits des Monats verbraucht, nie bezahlt. Auffülldatum und Abos.",
    },
    paymentFailed: {
      name: "Lifecycle: Zahlung fehlgeschlagen",
      description:
        "Transaktional. Abo überfällig: eine Mail pro fehlgeschlagener Zahlung, Abo aktiv bis zum Ende der Kulanzfrist.",
    },
    customerLikes: {
      name: "Lifecycle: Kunden-Check-in",
      description:
        "Service. Aktives Abo, 7 Tage im Abo. Reine Feedback-Frage, Antwort per Reply, Feedback-Credits wie im Footer versprochen.",
    },
    customerBuildNext: {
      name: "Lifecycle: was als Nächstes bauen",
      description:
        "Service. Aktives Abo, etwa 5 Wochen dabei. Fragt, was wir als Nächstes bauen sollen.",
    },
    lapsedWinback: {
      name: "Lifecycle: ehemalige Kunden",
      description:
        "Marketing. Früher bezahlt, kein aktives Abo, 14 Tage still. Fragt nach dem Grund, listet neue Modelle.",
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
