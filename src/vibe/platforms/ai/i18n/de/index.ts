import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  executeTool: {
    post: {
      title: "Tool ausführen",
      titleShort: "Tool ausführen",
      dynamicTitle: "Execute: {{toolName}}",
      description:
        "Führt jeden registrierten Endpunkt nach Name aus. Übergeben Sie den Toolnamen und seine Eingabeparameter. Die Zielroute erzwingt ihre eigene Authentifizierung.",
      container: {
        title: "Tool-Ausführung",
        description: "Routenname und Eingabeparameter",
      },
      fields: {
        toolName: {
          label: "Tool-Name",
          description:
            "Der registrierte Tool-Name oder Alias (z.B. 'vibe_agent_skills_GET'). Verwende tool-help zum Entdecken. Nie 'execute-tool' selbst: Nenne das Tool, zu dem der Input gehört.",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "Eingabe",
          description:
            "JSON-Objekt mit den Argumenten des genannten Tools. Rufe ein weiteres Tool separat auf. URL-Pfadparameter wie id werden aus diesem Objekt übernommen.",
        },
        instanceId: {
          label: "Instanz-ID",
          description:
            'Optionale Remote-Instanz-ID. Wenn gesetzt, wird ein asynchroner Task auf der Remote-Instanz erstellt. Ergebnis: {taskId, status:"pending"}.',
        },
        callbackMode: {
          label: "Callback-Modus",
          description:
            '"wait": sofort ausführen und das Ergebnis direkt zurückgeben (Standard). "detach": im Hintergrund starten und gleich {taskId} zurückgeben, das Ergebnis bei Bedarf später mit await-task holen. "wakeUp": im Hintergrund starten, das Ergebnis kommt von selbst in den Thread, sobald es fertig ist; await-task dann NICHT aufrufen. "endLoop": das Tool ausführen und damit deinen Zug beenden. Du siehst das Ergebnis nie und kannst danach nichts mehr schreiben, der Nutzer bekommt dazu also keine Antwort. Nur für einen letzten Aufruf nach deiner fertigen Antwort. Lass callbackMode weg, sobald der Nutzer etwas aus dem Ergebnis erwartet. "approve": vor dem Ausführen die Zustimmung des Nutzers einholen.',
        },
      },
      response: {
        result:
          "Das von der Zielroute zurückgegebene Ergebnis. Bei Fehler ist dieses Feld nicht vorhanden - die Antwort selbst enthält den Fehler.",
        resultLabel: "Ergebnis",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "toolName oder Eingabeparameter sind ungültig",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Authentifizierung erforderlich",
        },
        forbidden: {
          title: "Verboten",
          description: "Zugriff verweigert",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} steht in diesem Thread nicht zur Verfügung. Ruf die Tools aus deiner Tool-Liste direkt auf.",
        },
        toolPrivateChatOnly: {
          title:
            "Diesen Chat kann jeder lesen, deshalb läuft {{toolName}} hier nicht. Sag dem Nutzer in einem Satz, dass das nur in einem privaten Chat geht.",
        },
        toolNotInSkill: {
          title:
            "{{toolName}} gehört nicht zu den Tools des Skills {{skill}}, auch wenn es weiter oben in diesem Chat benutzt wurde. Dieser Skill kann nutzen: {{tools}}. Das kann nur der Nutzer ändern: einen anderen Skill wählen oder diesen bearbeiten, das Tool unter „Werkzeuge“ aktivieren und auf „Speichern & Verwenden“ tippen. Sag ihm das, statt Umwege zu probieren.",
        },
        toolNotInSlot: {
          title:
            "{{toolName}} ist in den Werkzeug-Einstellungen ausgeschaltet, die der Nutzer für den Skill {{skill}} gespeichert hat („Werkzeugregeln für diesen Slot überschreiben“). Dieser Chat kann nutzen: {{tools}}. Das kann nur der Nutzer ändern: den gespeicherten Skill bearbeiten, das Tool unter „Werkzeuge“ aktivieren und auf „Speichern & Verwenden“ tippen. Sag ihm das, statt Umwege zu probieren.",
        },
        inputFixedForRun: {
          title:
            "{{toolName}} ist in diesem Lauf auf feste Werte beschränkt. Rufe es erneut auf mit: {{values}}.",
        },
        toolNotInRun: {
          title:
            "{{toolName}} gehört nicht zu den Tools dieses Laufs. Dieser Lauf kann nutzen: {{tools}}.",
        },
        guardrailForbiddenTool: {
          title:
            'Durch Skill-Schutzregel blockiert (verbotenes Tool): "{{toolName}}" darf nicht aufgerufen werden. Grund: {{reason}}',
          defaultReason: "Dieses Tool ist im aktiven Skill verboten.",
        },
        guardrailRequiredOrder: {
          title:
            'Durch Skill-Schutzregel blockiert (erforderliche Reihenfolge): "{{toolName}}" darf erst nach erfolgreichem "{{requiredTool}}" in diesem Zug laufen. Grund: {{reason}}',
          defaultReason:
            'Rufe zuerst "{{requiredTool}}" in diesem Zug auf, bevor du dieses Tool nutzt.',
        },
        guardrailForbiddenArgPattern: {
          title:
            'Durch Skill-Schutzregel blockiert (verbotenes Argumentmuster): "{{toolName}}" traf das verbotene Muster "{{pattern}}" im Feld "{{field}}". Grund: {{reason}}',
          defaultReason:
            "Die Tool-Argumente verstossen gegen eine Musterregel des aktiven Skills.",
        },
        guardrailVerbatimFragment: {
          title:
            'Durch Skill-Schutzregel blockiert (Woertlichkeitspruefung): "{{toolName}}" muss den geschuetzten Text "{{label}}" unveraendert enthalten. Grund: {{reason}}',
          defaultReason:
            "Geschuetzte Textabschnitte muessen woertlich und ohne Umformulierung erscheinen.",
        },
        pickedMediaModel: {
          title:
            "{{picked}} hat der Nutzer dafür selbst ausgewählt, und nur er kann das Modell wechseln. Es ist nichts gelaufen und nichts berechnet worden. Hier kann niemand einem Wechsel zustimmen. Hör also auf und nimm kein anderes Modell: Sag in deiner Antwort, was {{picked}} nicht kann und dass {{requested}} es für etwa {{credits}} Credits könnte, wenn der Nutzer es auswählt.",
        },
        emptyInput: {
          title:
            '{{error}} Dein Aufruf hatte kein input. Die Argumente für {{toolName}} gehören in input: {"toolName": "{{toolName}}", "input": { ... }}.',
        },
        onConnectedInstance: {
          title:
            '{{error}} Deine verbundene Instanz {{instanceId}} hat dieses Werkzeug. Ruf es dort auf: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}.',
        },
        notFound: {
          title: "Tool nicht gefunden",
          description: "Kein registriertes Tool mit diesem Namen gefunden",
          detail:
            'Tool "{{toolName}}" nicht gefunden. Nicht erneut versuchen — verfügbare Tools mit tool-help prüfen.',
        },
        remoteFailed: {
          title: "Remote-Tool fehlgeschlagen: {{message}}",
          description:
            "Die Remote-Instanz hat den Aufruf abgelehnt oder er ist fehlgeschlagen",
          detail: 'Remote-Tool "{{toolName}}" fehlgeschlagen: {{message}}',
        },
        resultChannelLost: {
          detail:
            'Kein lokaler Server unter {{hubUrl}}, der das Ergebnis von "{{toolName}}" von {{instanceId}} empfangen kann ({{detail}}). Starte ihn zuerst (`vibe dev`, für Hermes `vibe --hermes dev`) und versuche es erneut.',
        },
        peerOffline: {
          detail:
            'Instanz "{{instanceId}}" ist offline und hat keine offene Verbindung zu diesem Server, darum wurde "{{toolName}}" nicht gesendet. Starte die Instanz oder verbinde sie neu und versuch es dann noch einmal.',
        },
        peerLost: {
          detail:
            'Instanz "{{instanceId}}" ging offline, bevor "{{toolName}}" ein Ergebnis geliefert hat. Dieses Ergebnis kommt nicht mehr an. Starte die Instanz oder verbinde sie neu und versuch es dann noch einmal.',
        },
        remoteDeadline: {
          detail:
            'Instanz "{{instanceId}}" hat für "{{toolName}}" bis zur Frist kein Ergebnis geschickt. Der Aufruf wurde beendet. Versuch es noch einmal oder prüf die Instanz.',
        },
        instanceNotConnected: {
          detail:
            'Keine verbundene Instanz "{{instanceId}}". Lass instanceId weg, damit "{{toolName}}" hier läuft, oder nimm eine Instanz-ID aus deinen Verbindungen.',
        },
        remoteToolNotFound: {
          detail:
            'Tool "{{toolName}}" ist auf Instanz "{{instanceId}}" nicht verfügbar. Prüfe die verfügbaren Tools dort mit tool-help (instanceId: "{{instanceId}}").',
        },
        server: {
          title: "Ausführungsfehler",
          description: "Die Zielroute hat einen Serverfehler gemeldet",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Netzwerkfehler bei der Ausführung",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
          detail: "Unbekannter Fehler bei der Ausführung: {{error}}",
        },
      },
      success: {
        title: "Tool ausgeführt",
        description: "Das Tool wurde erfolgreich ausgeführt",
      },
      widget: {
        enterToolName: "Tool-Namen eingeben, um das Formular zu laden.",
        resolving: "Endpunkt wird aufgelöst…",
        unknownTool: "Unbekanntes Tool: {{toolName}}",
      },
      actions: {
        confirm: "Bestätigen",
        cancel: "Abbrechen",
      },
    },
  },
  dismissTask: {
    post: {
      title: "Aufgabe verwerfen",
      titleShort: "Verwerfen",
      description:
        "Bricht einen ausstehenden wakeUp-Ruf ab. Das Tool läuft im Hintergrund weiter, der Thread wird sofort entsperrt. Das Ergebnis wird beim Abschluss verworfen.",
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "callId ist erforderlich",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Authentifizierung erforderlich",
        },
        forbidden: {
          title: "Verboten",
          description: "Zugriff verweigert",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Kein ausstehender Aufruf für diese callId gefunden",
        },
        server: {
          title: "Serverfehler",
          description: "Ausstehender Aufruf konnte nicht verworfen werden",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Netzwerkfehler beim Verwerfen der Aufgabe",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
      },
      success: {
        title: "Aufgabe verworfen",
        description: "Thread entsperrt. Tool läuft im Hintergrund weiter.",
      },
    },
  },
  cancelTool: {
    post: {
      title: "Tool-Aufruf abbrechen",
      titleShort: "Tool abbrechen",
      description:
        "Bricht einen laufenden Tool-Aufruf per callId sofort ab. Der Aufruf stoppt und liefert einen Fehler als Ergebnis; der Zug und parallele Tool-Aufrufe laufen weiter.",
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "callId ist erforderlich",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Authentifizierung erforderlich",
        },
        forbidden: { title: "Verboten", description: "Zugriff verweigert" },
        notFound: {
          title: "Nicht gefunden",
          description: "Kein laufender Aufruf für diese callId",
        },
        server: {
          title: "Serverfehler",
          description: "Tool-Aufruf konnte nicht abgebrochen werden",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Netzwerkfehler beim Abbrechen",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
      },
      success: {
        title: "Tool-Aufruf abgebrochen",
        description: "Der laufende Tool-Aufruf wurde unterbrochen.",
      },
    },
  },
  detachCall: {
    post: {
      title: "Tool-Aufruf abkoppeln",
      titleShort: "Aufruf abkoppeln",
      description:
        "Stuft einen laufenden Tool-Aufruf per callId auf abgekoppelt hoch: er läuft im Hintergrund weiter, sein Ergebnis wird verworfen, der Zug wird sofort entsperrt. Nutze resume-when-done, wenn du das Ergebnis brauchst.",
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "callId ist erforderlich",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Authentifizierung erforderlich",
        },
        notOwner: {
          title:
            "Dieser Aufruf gehört einem anderen Nutzer. Du kannst nur deine eigenen Aufrufe abkoppeln.",
        },
        forbidden: { title: "Verboten", description: "Zugriff verweigert" },
        notFound: {
          title: "Nicht gefunden",
          description: "Kein laufender Aufruf für diese callId",
        },
        server: {
          title: "Serverfehler",
          description: "Tool-Aufruf konnte nicht abgekoppelt werden",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Netzwerkfehler beim Abkoppeln",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
      },
      success: {
        title: "Tool-Aufruf abgekoppelt",
        description:
          "Der Aufruf läuft im Hintergrund weiter; sein Ergebnis wird verworfen.",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "Tool-Aufruf in den Hintergrund",
      titleShort: "Tool in Hintergrund",
      description:
        "Lässt einen laufenden Tool-Aufruf per callId im Hintergrund weiterlaufen. Der Zug endet, der Thread erwacht mit dem Ergebnis, sobald die Arbeit fertig ist.",
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "callId ist erforderlich",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Authentifizierung erforderlich",
        },
        forbidden: { title: "Verboten", description: "Zugriff verweigert" },
        notFound: {
          title: "Nicht gefunden",
          description: "Kein laufender Aufruf für diese callId",
        },
        server: {
          title: "Serverfehler",
          description:
            "Tool-Aufruf konnte nicht in den Hintergrund verschoben werden",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Netzwerkfehler beim Verschieben",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
      },
      success: {
        title: "Tool-Aufruf im Hintergrund",
        description: "Der Tool-Aufruf läuft im Hintergrund weiter.",
      },
    },
  },
  tools: {
    get: {
      title: "Tool-Hilfe - Verfügbare Tools entdecken",
      description:
        "Durchsuchen und entdecken Sie alle verfügbaren KI-Tools. Verwenden Sie query für die Suche, category für die Filterung.",
      category: "KI-Tools",
      tags: {
        tools: "tools",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "Tool nicht gefunden: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} Ruf {{toolName}} in dieser Antwort nicht noch einmal auf. Sag dem Nutzer, dass dafür mehr Credits nötig sind, und beende die Antwort ohne das Tool.",
      paymentRefusedSkip:
        "Nicht ausgeführt: {{toolName}} wurde in dieser Antwort schon wegen fehlender Credits abgelehnt. Sag dem Nutzer, dass dafür mehr Credits nötig sind, und beende die Antwort ohne das Tool.",
      parameterValidationFailed:
        "Parametervalidierung fehlgeschlagen: {{errors}}",
      executionFailed: "Tool-Ausführung fehlgeschlagen",
    },
  },
  factory: {
    errors: {
      executionFailed: "Tool-Ausführung fehlgeschlagen",
    },
    descriptions: {
      noParametersRequired:
        "Keine erforderlichen Parameter für diesen Endpunkt",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nBeispiel: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "Endpunkt für ",
      hiddenPlaceholder: "[verborgen]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed: "Tool-Registry-Initialisierung fehlgeschlagen",
    },
  },
};
