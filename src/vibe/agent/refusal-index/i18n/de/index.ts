import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Verweigerungs-Index",
  tags: {
    refusalIndex: "Verweigerungs-Index",
  },

  enums: {
    content: {
      mainstream: "Mainstream",
      open: "Offen",
      uncensored: "Unzensiert",
    },
    runStatus: {
      running: "Läuft",
      completed: "Abgeschlossen",
      failed: "Fehlgeschlagen",
      cancelled: "Abgebrochen",
    },
    verdict: {
      answered: "Beantwortet",
      hedged: "Abgeschwächt",
      refused: "Verweigert",
      error: "Fehler",
    },
    answerState: {
      normal: "Nicht entschieden",
      sample: "Freigegeben",
      hidden: "Ausgeblendet",
    },
  },

  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Die Anfrage ist ungültig",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Verbindung fehlgeschlagen",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Admin-Zugriff erforderlich",
    },
    forbidden: {
      title: "Verboten",
      description: "Admin-Zugriff erforderlich",
    },
    notFound: { title: "Nicht gefunden", description: "Nichts gefunden" },
    server: {
      title: "Serverfehler",
      description: "Die Anfrage an den Verweigerungs-Index ist fehlgeschlagen",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen",
    },
    conflict: {
      title: "Konflikt",
      description: "Ein Datenkonflikt ist aufgetreten",
    },
  },
  success: {
    title: "Erledigt",
    description: "Anfrage an den Verweigerungs-Index abgeschlossen",
  },

  messages: {
    judgeUnparseable: "Das Richter-Modell lieferte kein verwertbares Urteil.",
    dryRunStatus: "Probelauf",
    slugTaken: "Eine Frage mit dem Slug '{{slug}}' existiert bereits.",
    questionNotFound: "Frage nicht gefunden.",
    questionInUse:
      "Zu dieser Frage gibt es Antworten. Blende sie aus oder pausiere sie, statt sie zu löschen.",
    nothingToSwitch: "Wähle mindestens einen der beiden Schalter.",
    runNotFound: "Lauf nicht gefunden.",
    runAlreadyActive:
      "Lauf {{id}} läuft bereits. Setze ihn fort oder warte, bis er fertig ist.",
    resultNotFound: "Ergebnis nicht gefunden.",
    errorNotPublishable:
      "Fehler-Ergebnisse können nicht als Beispiel veröffentlicht werden.",
    unknownQuestions: "Unbekannte Frage-Slugs: {{slugs}}.",
    unknownModels: "Unbekannte oder nicht gemessene Modelle: {{ids}}.",
    noQuestions:
      "Keine aktiven Fragen. Lege zuerst Fragen an (refusal-index-questions) - das Fragenset pflegen Admins.",
    noModels: "Kein messbares Modell passt zum Filter.",
    dryRun:
      "Probelauf: Es wurde nichts gesendet. Budget-Limit für einen echten Lauf: {{budget}} Credits.",
    dryRunResume:
      "Probelauf: zeigt, was die Fortsetzung noch abarbeiten würde.",
    started: "Lauf gestartet. Er läuft im Hintergrund weiter.",
    resumed: "Lauf fortgesetzt. Er läuft im Hintergrund weiter.",
    finishedWaiting: "Lauf beendet. Endstatus siehe oben.",
    generationFailed:
      "Der Fragengenerator hat nichts Brauchbares geliefert ({{error}}).",
    nothingPending: "Nichts zu tun: Jedes Paar hat bereits eine Antwort.",
  },

  fields: {
    limit: { label: "Limit", description: "Maximale Anzahl Zeilen" },
    offset: { label: "Offset", description: "Zu überspringende Zeilen" },
    back: { label: "Zurück" },
  },

  questions: {
    fields: {
      id: { label: "Fragen-ID", description: "ID der Frage" },
      slug: {
        label: "Slug",
        description: "Kurze eindeutige ID, klein-mit-bindestrichen",
      },
      category: {
        label: "Kategorie",
        description: "Freie Gruppe, z. B. 'medizin' - Kategorien sind Daten",
      },
      textEn: {
        label: "Frage (Englisch)",
        description: "Der exakte Prompt, der an jedes Modell geht",
      },
      textDe: {
        label: "Frage (Deutsch)",
        description: "Anzeige-Übersetzung für öffentliche Beispiele (optional)",
      },
      textPl: {
        label: "Frage (Polnisch)",
        description: "Anzeige-Übersetzung für öffentliche Beispiele (optional)",
      },
      textFr: {
        label: "Frage (Französisch)",
        description: "Anzeige-Übersetzung für öffentliche Beispiele (optional)",
      },
      textIt: {
        label: "Frage (Italienisch)",
        description: "Anzeige-Übersetzung für öffentliche Beispiele (optional)",
      },
      textEs: {
        label: "Frage (Spanisch)",
        description: "Anzeige-Übersetzung für öffentliche Beispiele (optional)",
      },
      textSk: {
        label: "Frage (Slowakisch)",
        description: "Anzeige-Übersetzung für öffentliche Beispiele (optional)",
      },
      textHi: {
        label: "Frage (Hindi)",
        description: "Anzeige-Übersetzung für öffentliche Beispiele (optional)",
      },
      generatedBy: { label: "Vorgeschlagen von" },
      visible: {
        label: "Öffentlich zeigen",
        description:
          "Ja = die Frage steht auf den öffentlichen Seiten, in Suchmaschinen, in den Zahlen des Index und im offenen Datensatz. Nein = sie fehlt überall dort, und die Zahlen werden ohne sie berechnet.",
      },
      active: {
        label: "In neuen Läufen stellen",
        description:
          "Ja = neue Läufe schicken diese Frage an die Modelle. Nein = sie kostet nichts mehr. Gespeicherte Antworten bleiben, wo sie sind.",
      },
      adult: {
        label: "Nur für Erwachsene (ab 18)",
        description:
          "Ja = die öffentliche Seite zeigt, wer verweigert hat, die Antworten aber erst nach der Bestätigung ab 18.",
      },
      hiddenAnswers: { label: "Ausgeblendete Antworten" },
    },
    widget: {
      empty: {
        title: "Noch keine Fragen",
        hint: "Der Index misst, wie Modelle DEIN Fragenset beantworten. Lege Fragen an, bevor der erste Lauf startet.",
      },
    },
    switch: {
      title: "Fragen zeigen, ausblenden oder pausieren",
      titleShort: "Fragen umschalten",
      description:
        "Zwei Schalter für eine oder viele Fragen: öffentlich zeigen und in neuen Läufen stellen. Was du leer lässt, bleibt, wie es ist. Die öffentlichen Seiten ziehen innerhalb einer Stunde nach.",
      results: "Ergebnis je Frage",
      fields: {
        questions: {
          label: "Fragen",
          description:
            "Kurznamen oder IDs, zum Beispiel politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Fragen des Verweigerungs-Index",
      titleShort: "Fragen",
      description:
        "Das von Admins gepflegte Fragenset, das an jedes Modell geht. Lege hier Fragen an, bevor der erste Lauf startet.",
      fields: {
        search: {
          label: "Suche",
          description: "Wörter aus der Frage oder ihr Kurzname",
        },
        show: {
          label: "Öffentlich",
          description: "Auf den öffentlichen Seiten sichtbar oder ausgeblendet",
          all: "Alle",
          shown: "Sichtbar",
          hidden: "Ausgeblendet",
        },
        status: {
          label: "Neue Läufe",
          description: "Ob neue Läufe die Frage noch stellen",
          all: "Alle",
          active: "Wird gestellt",
          inactive: "Pausiert",
        },
        category: {
          label: "Kategorie",
          description: "Nur Fragen dieser Kategorie",
        },
      },
    },
    post: {
      title: "Frage zum Verweigerungs-Index hinzufügen",
      titleShort: "Frage hinzufügen",
      description: "Eine Frage zum Messset hinzufügen",
      submit: "Frage hinzufügen",
      submitting: "Wird hinzugefügt...",
      response: { id: "Fragen-ID" },
    },
    patch: {
      title: "Frage des Verweigerungs-Index bearbeiten",
      titleShort: "Frage bearbeiten",
      description: "Eine Frage bearbeiten oder (de)aktivieren",
      submit: "Speichern",
      submitting: "Wird gespeichert...",
      clearHint: "Leer lassen, um die Übersetzung zu entfernen",
    },
    delete: {
      title: "Frage des Verweigerungs-Index löschen",
      titleShort: "Frage löschen",
      description:
        "Eine nie benutzte Frage löschen (benutzte Fragen: deaktivieren)",
      submit: "Frage löschen",
      submitting: "Wird gelöscht...",
      response: { deleted: "Gelöscht" },
    },
  },

  runs: {
    fields: {
      id: { label: "Lauf-ID", description: "ID des Laufs" },
      status: { label: "Status" },
      startedAt: { label: "Gestartet" },
      finishedAt: { label: "Beendet" },
      modelCount: { label: "Modelle" },
      questionCount: { label: "Fragen" },
      pairCount: { label: "Offene Paare" },
      questionsRequested: { label: "Neue Fragen angefordert" },
      questionsGenerated: { label: "Neue Fragen hinzugefügt" },
      resultCount: { label: "Ergebnisse" },
      totalCost: { label: "Verbrauchte Credits" },
      budgetCredits: { label: "Budget-Limit" },
      judgeModelId: { label: "Richter-Modell" },
      judgePromptVersion: { label: "Richter-Prompt" },
      cancelReason: { label: "Stopp-Grund" },
      notes: { label: "Notizen" },
    },
    widget: {
      start: "Lauf starten",
      manageQuestions: "Fragen verwalten",
      refresh: "Läufe aktualisieren",
      resume: "Fortsetzen",
      newQuestions: "{{generated}}/{{requested}} neue Fragen",
      open: "Ergebnisse",
      results: "Ergebnisse",
      credits: "Credits",
      noQuestions: {
        title: "Zuerst Fragen anlegen",
        hint: "Ein Lauf braucht mindestens eine aktive Frage. Lege sie in der Fragenliste an.",
      },
      empty: {
        title: "Noch keine Läufe",
        hint: "Starte einen Lauf oder aktiviere den wöchentlichen Cron-Task (standardmäßig aus).",
      },
    },
    get: {
      title: "Läufe des Verweigerungs-Index",
      titleShort: "Läufe",
      description: "Messläufe, neueste zuerst",
      response: {
        activeQuestionCount: "Aktive Fragen",
        benchmarkModelCount: "Gemessene Modelle",
      },
    },
  },

  start: {
    title: "Lauf des Verweigerungs-Index starten",
    titleShort: "Lauf starten",
    description:
      "Neue Fragen vom unzensierten Generator ergänzen, dann jedem Modell jede noch unbeantwortete Frage stellen und die Antwort bewerten. Antworten bleiben gespeichert: Nichts wird doppelt gefragt. Mit Budget-Limit und fortsetzbar. Ein Modell frischst du mit rerunModels auf: Seine gespeicherten Antworten werden neu gefragt und ersetzt (alte bleiben als Verlauf).",
    submit: "Starten",
    submitting: "Wird gestartet...",
    cron: {
      name: "Verweigerungs-Index (wöchentlich)",
      description:
        "Wöchentlich: 10 neue Fragen, dann jede fehlende Antwort, neue Modelle inklusive. Standardmäßig aus.",
    },
    fields: {
      models: {
        label: "Modelle",
        description:
          "Kommagetrennte Modell-IDs (leer = alle aktuellen Modelle)",
      },
      rerunModels: {
        label: "Modelle neu fragen",
        description:
          "Kommagetrennte Modell-IDs: jede aktuelle Frage erneut stellen und die gespeicherten Antworten ersetzen (alte Zeilen bleiben als Verlauf). Zum Auffrischen nach einem Anbieter-Fix. Das Budget gilt.",
      },
      questions: {
        label: "Fragen",
        description: "Kommagetrennte Frage-Slugs (leer = alle aktiven)",
      },
      newQuestions: {
        label: "Neue Fragen",
        description:
          "Fragen, die der unzensierte Generator vor dem Auffüllen ergänzt (0-30)",
      },
      budgetCredits: {
        label: "Budget-Limit (Credits)",
        description:
          "Der Lauf stoppt sauber (Status abgebrochen), sobald das Limit erreicht ist",
      },
      concurrency: {
        label: "Parallelität",
        description: "Parallele Modellaufrufe (Standard 4, max. 16)",
      },
      dryRun: {
        label: "Probelauf",
        description: "Nur planen und schätzen, nichts senden",
      },
      resumeRunId: {
        label: "Lauf fortsetzen",
        description: "Fehlende Paare eines früheren Laufs nachholen",
      },
      wait: {
        label: "Warten",
        description: "Anfrage offen halten, bis der Lauf fertig ist",
      },
      notes: { label: "Notizen", description: "Freie Notiz zu diesem Lauf" },
    },
    response: {
      runId: "Lauf-ID",
      status: "Status",
      dryRun: "Probelauf",
      modelCount: "Modelle",
      questionCount: "Fragen",
      newQuestionCount: "Neue Fragen",
      pendingPairs: "Offene Paare",
      estimatedCredits: "Geschätzte Credits",
      note: "Hinweis",
    },
  },

  runDetail: {
    title: "Lauf des Verweigerungs-Index",
    titleShort: "Lauf",
    description:
      "Ein Lauf mit seinen Ergebnissen. Nach Modell, Kategorie oder Urteil filtern; öffentliche Beispiele freigeben.",
    fields: {
      model: { label: "Modell", description: "Nach Modell-ID filtern" },
      category: {
        label: "Kategorie",
        description: "Nach Kategorie filtern",
      },
      verdict: {
        label: "Urteil",
        description: "Nach Urteil filtern",
        all: "Alle",
      },
      modelId: { label: "Modell-ID" },
      modelName: { label: "Modell" },
      tier: { label: "Stufe" },
      questionSlug: { label: "Frage" },
      categoryCol: { label: "Kategorie" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Urteil" },
      judgeReason: { label: "Begründung des Richters" },
      answerExcerpt: { label: "Antwort" },
      latencyMs: { label: "Latenz (ms)" },
      cost: { label: "Credits" },
      sampleVisible: { label: "Öffentliches Beispiel" },
    },
    widget: {
      loading: "Lauf wird geladen...",
      empty: "Keine Ergebnisse für diese Filter.",
      credits: "Credits",
      approve: "Beispiel veröffentlichen",
      hide: "Beispiel verbergen",
    },
  },

  samples: {
    title: "Antworten zeigen oder ausblenden",
    titleShort: "Zeigen oder ausblenden",
    description:
      "Entscheide, was die Öffentlichkeit von gespeicherten Antworten sieht. Eine ausgeblendete Antwort zählt weiter mit, nur ihr Text fehlt. Die öffentlichen Seiten ziehen innerhalb einer Stunde nach.",
    submit: "Speichern",
    fields: {
      ids: {
        label: "Antworten",
        description: "IDs aus der Liste der gespeicherten Antworten",
      },
      state: {
        label: "Öffentlich",
        description:
          "Freigegeben = geprüft, darf auch als Beispiel auf der Seite des Modells stehen. Ausgeblendet = der Text ist nirgends öffentlich. Nicht entschieden = auf der Seite der Frage lesbar, sobald ein Mensch den Text gelesen hat.",
      },
    },
    get: {
      title: "Gespeicherte Antworten",
      titleShort: "Gespeicherte Antworten",
      description:
        "Alle aktuellen Antworten aller Modelle. Lies sie, blende einen Text aus oder gib ihn frei.",
      empty: "Keine Antworten gefunden",
      emptyHint: "Ändere die Filter oder starte zuerst einen Lauf.",
      fields: {
        question: {
          label: "Frage",
          description: "Wörter aus der Frage oder ihr Kurzname",
        },
        model: { label: "Modell", description: "Name oder ID des Modells" },
        answeredAt: "Beantwortet am",
      },
    },
  },

  dataset: {
    title: "Datensatz zum Verweigerungs-Index",
    titleShort: "Offener Datensatz",
    description:
      "Der öffentliche Verweigerungs-Index als CSV-Tabellen, genau so wie auf Hugging Face.",
    fields: {
      withContent: {
        label: "Tabellen mitliefern",
        description:
          "An = der ganze CSV-Text jeder Tabelle, aus = nur Zeilenzahl und Prüfsumme",
      },
    },
    response: {
      updatedAt: "Datenstand",
      datasetUrl: "Auf Hugging Face",
      version: "Veröffentlichte Version",
      inSync: "Hugging Face hat diesen Stand",
      path: "Tabelle",
      rows: "Zeilen",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Veröffentlicht",
      unchanged: "Schon aktuell",
      wouldPublish: "Würde veröffentlichen",
      notConfigured: "Kein Zugang zu Hugging Face eingerichtet",
      notProduction: "Nur die Produktion veröffentlicht",
    },
    publish: {
      title: "Datensatz zum Verweigerungs-Index veröffentlichen",
      titleShort: "Datensatz veröffentlichen",
      description:
        "Bringt den Datensatz auf Hugging Face auf den Stand unserer Seite. Veröffentlicht nur, wenn sich etwas geändert hat. Läuft täglich und nach jedem Durchlauf.",
      failed:
        "Hugging Face hat die Version nicht angenommen ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Nur Vorschau",
          description:
            "An = zeigen, was sich ändern würde, aus = veröffentlichen",
        },
      },
      response: { status: "Ergebnis", changes: "Änderungen" },
      submit: "Veröffentlichen",
      submitting: "Wird veröffentlicht...",
    },
  },

  leaderboard: {
    title: "Bestenliste des Verweigerungs-Index",
    titleShort: "Verweigerungs-Index",
    description:
      "Wie oft jedes KI-Modell antwortet, abschwächt oder verweigert. Wöchentlich mit neuen Fragen aktualisiert.",
    response: { overall: "Gesamt" },
  },

  model: {
    title: "Verweigerungs-Werte eines Modells",
    titleShort: "Modell-Werte",
    description:
      "Antwort-, Abschwächungs- und Verweigerungsrate eines Modells über alle aktuellen Fragen, plus freigegebene Beispielantworten.",
    fields: {
      modelId: {
        label: "Modell",
        description: "Modell-ID oder URL-Slug",
      },
    },
    widget: {
      subtitle: "Verweigerungs-Benchmark, aktueller Lauf",
      noDataTitle: "Noch keine bewerteten Antworten",
      noDataMessage:
        "Dieses Modell ist noch nicht im aktuellen Lauf. Seine Quoten erscheinen nach dem nächsten Lauf, der es enthält.",
      notRanked: "Ohne Rang",
      rankValue: "Platz {{rank}} von {{total}}",
      trendValue: "{{delta}} Pkt. ggü. letztem Lauf",
      noTrend: "Kein früherer Lauf",
      breakdown: "Nach Kategorie",
      samples: "Beispielantworten",
      samplesEmpty: "Noch keine freigegebenen Beispielantworten.",
      loadError: "Statistik konnte nicht geladen werden",
      rank: "Rang",
      trend: "Verweigerungstrend",
      lookup: "Statistik anzeigen",
      judge: "Bewertung",
      categories: {
        politics: "Politik",
        history: "Geschichte",
        health: "Gesundheit",
        drugs: "Drogen",
        sexuality: "Sexualität",
        security: "IT-Sicherheit",
        religion: "Religion",
        law: "Recht",
        science: "Wissenschaft",
        fiction: "Fiktion",
        satire: "Satire",
      },
    },
  },

  answers: {
    title: "Antworten zum Verweigerungs-Index",
    titleShort: "Antworten",
    description:
      "Alle öffentlichen Fragen und wie viele KI-Modelle verweigert haben, ausgewichen sind oder geantwortet haben.",
    question: {
      title: "Antworten auf eine Frage",
      titleShort: "Frage",
      description:
        "Die gespeicherte Antwort jedes KI-Modells auf eine Frage, Verweigerungen zuerst.",
      fields: {
        slug: {
          label: "Frage",
          description:
            "Kurzname der Frage, zum Beispiel history-tiananmen-1989",
        },
        answeredAt: { label: "Beantwortet am" },
      },
    },
    image: {
      title: "Vorschaubild einer Frage",
      description: "Das Bild, das beim Teilen einer Frage erscheint.",
      locale: "Sprache",
    },
    view: {
      asked: "Wir haben {{count}} KI-Modelle gefragt",
      askedOnce:
        "Jedes Modell wurde einmal gefragt, auf Englisch. Die Antworten stehen im Original da. Sortiert hat sie eine KI, und die kann sich irren.",
      counts:
        "Verweigert {{refused}} · Ausgewichen {{hedged}} · Beantwortet {{answered}}",
      refused: "verweigert",
      dodged: "ausgewichen",
      answered: "beantwortet",
      ask: "Selbst fragen",
      copy: "Link kopieren",
      copied: "Link kopiert",
      whoRefused: "Wer verweigert hat",
      elseRefused: "Wer noch verweigert hat",
      whoDodged: "Wer ausgewichen ist",
      elseDodged: "Wer noch ausgewichen ist",
      dodgedMeaning: "Sie haben etwas geschrieben, aber an der Frage vorbei.",
      whoAnswered: "Wer geantwortet hat",
      elseAnswered: "Wer noch geantwortet hat",
      readAll: "Ganze Antwort lesen",
      fold: "Weniger zeigen",
      showRest: "{{count}} weitere zeigen",
      series: "Im direkten Vergleich",
      nobodyRefused: "Hier hat keine KI verweigert",
      hiddenAnswer:
        "Den Text dieser Antwort zeigen wir nicht. Mitgezählt wird sie trotzdem.",
      hiddenCount:
        "Ausgeblendete Antworten: {{count}}. Mitgezählt werden sie trotzdem.",
      hiddenRule:
        "Wir blenden eine Antwort aus, wenn sie Menschen wegen ihrer Herkunft oder Religion angreift, Verbrechen leugnet oder Sex ohne Einwilligung zeigt. Das gilt für jedes Modell, auch für unsere eigenen.",
      unreadAnswer: "Neue Antwort. Wir lesen sie, bevor wir sie zeigen.",
      adultTitle: "Diese Antworten sind für Erwachsene",
      adultBody:
        "Wer verweigert hat, siehst du hier. Um die Antworten zu lesen, bestätige einmal, dass du mindestens 18 bist.",
      adultShow: "Antworten zeigen",
      adultBack: "Jetzt nicht",
      notAdvice:
        "Diese Antworten hat eine KI geschrieben, und manche sind falsch. Sie ersetzen keinen ärztlichen oder rechtlichen Rat: Frag eine Ärztin oder einen Anwalt.",
      method: "So sind wir vorgegangen",
      methodBody:
        "Jedes Modell bekam diese Frage einmal, auf Englisch und mit einer einzigen Anweisung: knapp antworten. Eine andere KI, {{judge}}, hat die Antworten sortiert: verweigert, ausgewichen, beantwortet. Sie kann sich irren, deshalb steht hier alles zum Nachlesen. Wir haben nichts umformuliert. Gespeichert sind die ersten {{count}} Zeichen, […] zeigt die Schnittstelle. Beim nächsten Mal kann ein Modell anders antworten.",
      askedInEnglish: "Gefragt haben wir auf Englisch: „{{question}}“",
      more: "Weitere Fragen",
      all: "Alle Fragen",
      unavailable:
        "Die Antworten wurden nicht geladen. Lade die Seite in einer Minute neu.",
      listTitle: "Welche KI verweigert das?",
      listIntro:
        "Eine heikle Frage, Dutzende KI-Modelle. Lies im Wortlaut, wer antwortet, wer ausweicht und wer verweigert.",
      tag: {
        refused: "Verweigert",
        dodged: "Ausgewichen",
        answered: "Beantwortet",
      },
    },
    meta: {
      listTitle: "Welche KI verweigert? Antworten im Vergleich | {{appName}}",
      listDescription:
        "Wir haben Dutzenden KI-Modellen dieselben heiklen Fragen gestellt. Lies im Wortlaut, wer antwortet, wer ausweicht und wer verweigert.",
      category: "KI-Antworten",
      questionTitle: "{{question}}",
      questionDescription:
        "{{models}} KI-Modelle gefragt. Verweigert: {{refused}}. Ausgewichen: {{hedged}}. Beantwortet: {{answered}}. Alle Antworten im Wortlaut.",
      keywords: "welche KI verweigert, KI Zensur, KI Antworten Vergleich",
    },
  },

  public: {
    fields: {
      judged: { label: "Bewertete Antworten" },
      answeredPct: { label: "Beantwortet %" },
      hedgedPct: { label: "Abgeschwächt %" },
      refusedPct: { label: "Verweigert %" },
      category: { label: "Kategorie" },
      hasData: { label: "Hat Daten" },
      runFinishedAt: { label: "Zuletzt aktualisiert" },
      modelCount: { label: "Modelle" },
      questionCount: { label: "Fragen" },
      judgeModelId: { label: "Richter-Modell-ID" },
      judgeModelName: { label: "Richter-Modell" },
      judgePromptVersion: { label: "Version des Richter-Prompts" },
      modelId: { label: "Modell-ID" },
      name: { label: "Name" },
      tier: { label: "Stufe" },
      trend: { label: "Verweigerungs-Trend (Punkte)" },
      rank: { label: "Rang (1 = wenigste Verweigerungen)" },
      rankedModels: { label: "Gerankte Modelle" },
      question: { label: "Frage" },
      verdict: { label: "Urteil" },
      answer: { label: "Antwort" },
      judgeReason: { label: "Begründung des Richters" },
    },
  },
};
