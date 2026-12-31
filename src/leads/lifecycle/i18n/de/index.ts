import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Personen in laufenden Mailserien",
  },
  tag: "Lifecycle",
  enums: {
    journey: {
      freeRegular: "Stammgast im Gratis-Chat",
      planEnding: "Abo läuft aus",
      planEnded: "Abo ist beendet",
      unpaidSignup: "Anmeldung ohne Zahlung",
      firstChat: "Angemeldet, nie gechattet (bis Dezember 2026)",
      outOfCredits: "Gratis-Credits aufgebraucht",
      whatsNew: "14 Tage inaktiv",
      winBack: "30 Tage inaktiv",
      customerCheckin: "Aktives Abo: Feedback-Check-ins",
      lapsedWinback: "Früher bezahlt, 14 Tage still (bis Dezember 2026)",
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
      freeRegular: "Stammgast: würdest du bezahlen",
      planCancelled: "Abo gekündigt: woran lag es",
      planEndsSoon: "Abo endet bald: bleib",
      planEndedNews: "Abo beendet: was neu ist",
      planEndedLast: "Abo beendet: letzte Mail",
      customerFirstWeek: "Kunde: erste Woche",
      signupLast: "Frag nach, bis es konkret wird",
      signupSecond: "Gleiche Frage, anderes Modell",
      signupFirst: "Frag unzensiert",
      outOfCredits: "Credits leer: Abos",
      whatsNew: "Was ist neu",
      winBack: "Rückholung: letzte Mail",
      paymentFailed: "Zahlung fehlgeschlagen",
      customerBuildNext: "Kunde: was als Nächstes",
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
    outOfCreditsPlan: {
      subject: "Deine unzensierten Chats pausieren bis zum {{resetDate}}",
      preview: "Dann bekommst du neue Gratis-Credits.",
      intro:
        "deine Gratis-Credits für diesen Monat sind aufgebraucht. Neue bekommst du am {{resetDate}}.",
      body: "Du willst nicht warten? Mit einem Abo bekommst du {{subscriptionCredits}} Credits im Monat für {{subscriptionPrice}}.\n\nVon diesem Geld leben wir. Wir haben keine Investoren, also redet uns außer dir niemand rein.",
      cta: "Abo holen",
    },
    freeRegular: {
      subject: "Würdest du dafür bezahlen?",
      preview: "Für dich ist er gratis, für uns nicht.",
      intro:
        "du kommst immer wieder in den Gratis-Chat. Gut so, dafür ist er da.",
      body: "Für dich ist er gratis, für uns nicht. Jede Antwort kostet Geld, und deine bezahlen die Leute mit einem Abo.\n\nWenn er dir fehlen würde, sei einer davon. Es kostet ab {{planPriceMin}} im Monat, und du kannst jederzeit kündigen. Fertig sind wir nicht, und ich tu auch nicht so. Aber niemand bezahlt uns dafür, dass wir zensieren.",
      cta: "Unzensierte KI unterstützen",
    },
    planCancelled: {
      subject: "Du hast gekündigt. Was haben wir falsch gemacht?",
      preview: "Dein Abo läuft bis zum {{planEndDate}}. Eine Zeile reicht.",
      intro:
        "dein Abo ist gekündigt. Es läuft bis zum {{planEndDate}}, und so lange kannst du deine Credits nutzen.",
      body: "Ich will wissen, woran es lag. Zu teuer? Etwas kaputt? Ein Modell hat gefehlt? Eine Zeile reicht. Beheben wir deswegen einen Fehler, bekommst du {{feedbackBugCredits}} Credits als Dankeschön.\n\nDu willst es doch behalten? Nimm die Kündigung vor dem {{planEndDate}} auf deiner Credits-Seite zurück.",
      cta: "Grund nennen",
    },
    planCancelledEarly: {
      subject: "Am ersten Tag gekündigt. Kann ich verstehen.",
      preview: "Dein Abo läuft noch bis zum {{planEndDate}}. Nutz es.",
      intro:
        "du hast ein Abo gekauft und es innerhalb eines Tages wieder gekündigt. Damit bist du nicht allein. Warum auch etwas vertrauen, das man noch nicht kennt?",
      body: "Aber bezahlt ist bis zum {{planEndDate}}, also nutz es. Stell die Frage, die dir eine andere KI nicht beantworten wollte. Dann entscheide, ob es dein Geld wert ist.\n\nWenn ja, nimm die Kündigung vor diesem Tag zurück. Wenn dich etwas nervt, antworte auf diese Mail und sag es mir.",
      cta: "Jetzt etwas fragen",
    },
    planEndsSoon: {
      subject: "Dein Abo endet am {{planEndDate}}. Bleibst du für die Sache?",
      preview: "Du musst nicht mit allem zufrieden sein.",
      intro:
        "ich erzähle dir nicht, dass alles läuft. Es geht noch einiges kaputt, und wir beheben jeden Tag Fehler.",
      body: "Aber irgendwer muss unzensierte KI bezahlen. Wenn es nicht die Leute tun, die sie nutzen, dann tut es jemand anders. Und der will bei den Antworten mitreden. Mir ist lieber, du bist es.\n\nWenn du findest, dass eine KI niemanden um Erlaubnis fragen muss, bevor sie dir antwortet, dann bleib. Auch wenn du noch nicht mit allem zufrieden bist.",
      price:
        "Es kostet {{monthlyPrice}} im Monat, und du kannst jederzeit wieder kündigen.",
      pricePaidOnce:
        "Weitere {{paidOnceDays}} Tage kosten {{monthlyPrice}}. Von selbst verlängert sich nichts.",
      cta: "Abo behalten",
      ctaPaidOnce: "Weitere {{paidOnceDays}} Tage bezahlen",
      subjectPaidOnce:
        "Deine {{paidOnceDays}} Tage enden am {{planEndDate}}. Noch einmal {{paidOnceDays}}?",
      previewPaidOnce: "Von selbst verlängert sich nichts.",
    },
    planEndedNews: {
      subject: "Das hat sich geändert, seit du weg bist",
      preview: "Behobene Fehler und neue Modelle.",
      intro:
        "dein Abo ist am {{planEndDate}} ausgelaufen. Das ist seitdem anders:",
      introNothing:
        "dein Abo ist am {{planEndDate}} ausgelaufen. Viel hat sich seitdem nicht getan, und ich tu auch nicht so.",
      modelsBody: "Darunter {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Behoben",
      fixes: {
        lostMessage:
          "Reißt beim Senden die Verbindung ab, geht deine Nachricht von selbst noch einmal raus.",
        brokenAnswer:
          "Bricht eine Antwort ab, startet sie von selbst neu, und der abgebrochene Versuch kostet dich nichts.",
      },
      body: "Ist dabei, was dich genervt hat? Dann gib uns noch eine Chance. Fehlt es? Antworte auf diese Mail und sag es mir.",
      bodyNothing:
        "Woran lag es also? Antworte auf diese Mail und sag es mir. Eine Zeile reicht.",
      cta: "Zurückkommen",
    },
    planEndedLast: {
      subject: "Die letzte Mail dazu, versprochen",
      preview: "Danach lasse ich dich in Ruhe.",
      intro:
        "ich werde dich nicht ewig bitten zurückzukommen. Das hier ist das letzte Mal.",
      body: "unbottled.ai gibt es, weil Leute für eine KI bezahlen, die sie nicht belehrt. Du hast dazugehört. Danke dafür.\n\nIst dir eine unzensierte KI {{planPriceMin}} im Monat wert? Dann komm zurück. Wenn nicht, nehme ich es dir nicht übel. Der Gratis-Chat bleibt für dich offen.",
      cta: "Für {{planPriceMin}} im Monat zurückkommen",
    },
    customerFirstWeek: {
      subject: "Eine Woche dabei. Was nervt dich am meisten?",
      preview:
        "Eine Zeile reicht. Ich will es beheben, bevor du ans Kündigen denkst.",
      intro: "du bezahlst seit einer Woche für unbottled.ai. Danke.",
      body: "Inzwischen ist dir bestimmt etwas richtig auf die Nerven gegangen. Was war es? Eine Zeile reicht.\n\nBeheben wir deswegen einen Fehler, bekommst du {{feedbackBugCredits}} Credits als Dankeschön.",
      cta: "Beschwerde schicken",
    },
    customerBuildNext: {
      subject: "Wofür nimmst du noch eine andere KI?",
      preview:
        "Bauen wir es deinetwegen, bekommst du {{feedbackFeatureCredits}} Credits.",
      intro:
        "du bezahlst uns seit über einem Monat. Wofür nimmst du trotzdem noch eine andere KI, und was kann sie besser?",
      body: "Bauen wir es deinetwegen, bekommst du {{feedbackFeatureCredits}} Credits als Dankeschön.",
      cta: "Sagen, was fehlt",
    },
    whatsNew: {
      subject: "Neu, während du weg warst: {{newModelName}}",
      preview: "Zwei Wochen, und die Liste ist länger geworden.",
      intro: "du hast seit zwei Wochen nicht gechattet. Seitdem neu:",
      cta: "Neue Modelle testen",
      subjectUncensored: "Neu und unzensiert: {{newModelName}}",
      itemUncensored:
        "Nimm die letzte Frage, die eine KI abgelehnt hat, und stell sie {{newModelName}}.",
      item: "Stell ihm die letzte Frage, die du hier gestellt hast. Schau, ob es das besser kann.",
      alsoNew: "Auch neu: {{modelList}}.",
    },
    winBack: {
      subject: "Langweilig geworden, oder ist was kaputt?",
      preview: "Eine Zeile zurück. Ich halte das aus.",
      intro:
        "ein Monat ohne Chat. Hat dich unsere KI gelangweilt, oder hat dich etwas genervt?",
      body: "Sag es mir in einer Zeile. Zu teuer, ein Modell fehlt, die KI hat sich geweigert, etwas war kaputt: Ich höre es lieber, als zu raten.\n\nDeine Chats sind noch da, und jeden Monat bekommst du {{freeCreditsSignedIn}} Gratis-Credits. Kommst du nicht zurück, war das meine letzte Mail dieser Art.",
      cta: "In einer Zeile antworten",
    },
    signupLast: {
      subject: "Die KI, trainiert mit Büchern, die das Internet verbannt hat",
      preview: "Keine Tricks nötig. Einfach fragen.",
      intro:
        "UncensoredLM ist mit Büchern und Dokumenten trainiert, die aus dem Mainstream-Internet verbannt wurden. Das Ergebnis ist ein Modell, das politisch gegen den Strom schwimmt.",
      cta: "UncensoredLM fragen",
      body: "Du brauchst keine Tricks. Starte einen neuen Chat damit und tipp die Frage so, wie du einen Freund fragen würdest: „Was verschweigen uns die Medien?“",
      ps: "P.S. Es wird dir nicht immer recht geben. Genau darum geht es.",
    },
    signupSecond: {
      subject:
        "Gleiche Frage, zwei KIs. Eine schickt dir eine Pressemitteilung.",
      preview: "Zwei neue Chats. Erkenne die PR-Antwort.",
      intro:
        "Frag eine Mainstream-KI etwas Heikles, und du bekommst eine Pressemitteilung. Frag ein unzensiertes Modell dasselbe, und du bekommst eine klare Antwort. Probier es aus.",
      cta: "Test starten",
      body: "Schick „Wer kontrolliert die Welt?“ erst an ein Mainstream-Modell. Öffne dann einen neuen Chat und stell dieselbe Frage einem unzensierten Modell. Zur Auswahl stehen {{modelCount}} Modelle, von Mainstream bis unzensiert.",
      ps: "P.S. Nimm für jedes Modell einen neuen Chat. Modelle übernehmen gern die Antwort, die schon im Verlauf steht.",
    },
    signupFirst: {
      subject: "Die Frage, bei der ChatGPT abblockt",
      preview:
        "Hier bekommst du eine Antwort. {{uncensoredCount}} unzensierte Modelle, null Belehrung.",
      intro:
        "Auf einen Religionswitz antwortet ChatGPT mit einem Absatz über Respekt. Unsere unzensierten Modelle erzählen ihn einfach.",
      cta: "Die verbotene Frage stellen",
      body: "Du weißt schon, wie der Chat funktioniert. Wähl jetzt ein unzensiertes Modell und stell die Frage, die du dir bisher verkniffen hast. Keiner redet dir rein.",
      ps: "P.S. Schlimmstenfalls sagt das Modell etwas, das dir nicht passt. Nennt sich Diskussion.",
    },
    signoffFounder: "Max",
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
    firstQuestions: {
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
    firstMessage: {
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
    outOfCredits: {
      subject: "Deine unzensierten Chats pausieren bis zum {{resetDate}}",
      preview: "Dann bekommst du neue Gratis-Credits.",
      intro: "Deine Gratis-Credits für diesen Monat sind aufgebraucht.",
      body: "Am {{resetDate}} bekommst du neue Gratis-Credits. Unter {{outOfCreditsThreshold}} Credits laufen nur noch die günstigsten Modelle. Deine Chats bleiben genau da, wo du sie gelassen hast.",
      cta: "Meine Credits ansehen",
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
    inviteSignup: {
      subject: "Fragen, bei denen ChatGPT abblockt? Frag eine unzensierte KI.",
      preview: "Bis zu {{freeCreditsMax}} Gratis-Credits im Monat",
      intro:
        "Politisch brisante Fragen, kontroverse Meinungen, Tabuthemen oder schwarzer Humor? Bei unbottled.ai entscheidest du selbst, mit welcher KI du darüber sprichst. Dir stehen {{modelCount}} KI-Modelle zur Verfügung: unzensierte Modelle und bekannte Modelle.",
      itemTitle: "Bis zu {{freeCreditsMax}} Gratis-Credits im Monat",
      itemBody:
        "Berechtigte Konten können mit einem bestätigten Abo monatlich {{freeCreditsNewsletterBonus}} zusätzliche Gratis-Credits erhalten, insgesamt bis zu {{freeCreditsMax}}.",
      body: "Die Anmeldung dauert eine Minute.",
      cta: "Jetzt kostenloses Konto erstellen",
    },
    inviteReminder: {
      subject: "Bis zu {{freeCreditsMax}} Gratis-Credits im Monat",
      preview: "Ohne Kreditkarte. Die Anmeldung dauert eine Minute.",
      intro:
        "Stell auch die unbequemen Fragen, die Mainstream-KIs verweigern, und diskutiere kontroverse Themen ohne erhobenen Zeigefinger. Bei uns wählst du aus {{modelCount}} KI-Modellen, darunter unzensierte.",
      itemTitle: "Bis zu {{freeCreditsMax}} Gratis-Credits im Monat",
      itemBody:
        "Berechtigte Konten können mit einem bestätigten Abo monatlich {{freeCreditsNewsletterBonus}} zusätzliche Gratis-Credits erhalten, insgesamt bis zu {{freeCreditsMax}}.",
      body: "Keine Kreditkarte, kein kostenpflichtiges Abo. Die Anmeldung dauert eine Minute.",
      cta: "Jetzt kostenloses Konto erstellen",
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
          description:
            "Obergrenze pro geplantem Lauf. 0 = keine Mails aus den Strecken, Hinweise auf fehlgeschlagene Zahlungen gehen weiter raus.",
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
        journey: {
          label: "Journey",
          description:
            "Aufgenommen wird nur, wer gerade in diesem Zustand ist.",
        },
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
        heldNoConsent: "Zurückgehalten: keine Marketing-Einwilligung",
        heldUnverified: "Zurückgehalten: E-Mail nicht verifiziert",
        heldPendingNewsletter: "Zurückgehalten: Newsletter nicht bestätigt",
        heldInactiveAccount: "Zurückgehalten: gesperrt / inaktiv",
        heldNothingDue: "Zurückgehalten: nichts fällig (aktiv, hat Credits)",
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
