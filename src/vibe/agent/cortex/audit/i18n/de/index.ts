import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Alle Dateien prüfen",
    titleShort: "Dateien prüfen",
    description:
      "Jede Datei eines Ordners oder des ganzen Cortex prüfen. Der Server übergibt den Text der Dateien in Paketen, speichert zu jeder ein Ergebnis und zählt mit. Sende deine Ergebnisse zurück, dann kommt das nächste Paket, bis nichts mehr offen ist.",
    tags: { cortex: "Cortex" },
    status: { loading: "Wird geprüft...", done: "Geprüft" },
    fields: {
      path: {
        label: "Ordner",
        description:
          "Ordner, der geprüft wird. / umfasst Erinnerungen, Dokumente, Skills, Favoriten und Aufgaben. Leer lassen, um die offene Prüfung fortzusetzen.",
      },
      findings: {
        label: "Ergebnisse",
        description:
          'Ein Eintrag je geprüfter Datei. status: "finding" mit dem, was dir aufgefallen ist, oder "clean", wenn es nichts zu melden gibt.',
      },
      findingsFrom: {
        label: "Ergebnisse ab Nummer",
        description: "Gespeicherte Ergebnisse ab dieser Stelle lesen.",
      },
      restart: {
        label: "Neu beginnen",
        description:
          "Frühere Ergebnisse verwerfen und alle Dateien neu prüfen.",
      },
    },
    state: {
      complete: "Alle {{total}} Dateien sind geprüft.",
      open: "{{done}} von {{total}} Dateien sind geprüft. Noch offen: {{open}}.",
    },
    view: {
      complete: "Alle {{total}} Dateien sind geprüft",
      open: "{{done}} von {{total}} Dateien sind geprüft",
      findings: "Funde",
      findingsOfStep: "In diesem Schritt gefunden",
      noFindings: "Nichts gefunden.",
      notChecked: "Nicht geprüft",
      more: "und {{count}} weitere",
    },
    rejected: {
      empty:
        'Ein Fund braucht einen Text. Gibt es nichts zu melden, sende status "clean".',
      partly: "Nur teilweise gelesen. Erst den Rest lesen.",
      changed: "Die Datei wurde nach dem Lesen geändert. Bitte neu lesen.",
      unread: "In diesem Chat noch nicht gelesen.",
      missing: "Diese Datei gibt es in dem Ordner nicht.",
      unreadable: "Die Datei ließ sich nicht lesen.",
    },
    next: {
      check:
        'Prüfe die Dateien unten und rufe dann {{call}} auf: ein Eintrag für jede Datei, status "finding" mit deinem Text oder status "clean", wenn es nichts zu melden gibt. Die Antwort bringt die nächsten Dateien. Eine Datei mit page.next geht beim nächsten Aufruf weiter; sende ihr Ergebnis, sobald du sie ganz hast.',
      owed: 'Den Text dieser Dateien hast du schon. Es fehlt nur noch: {{call}}, ein Eintrag für jede Datei, status "finding" mit deinem Text oder status "clean", wenn es nichts zu melden gibt. Liegt dir ein Text nicht mehr vor, lies ihn mit {{read}} noch einmal.',
      complete:
        "Alle Dateien sind geprüft. Antworte jetzt dem Nutzer: was du gefunden hast und was daraus folgt. Der Nutzer kann die Prüfung im Chat aufklappen und jeden Fund sehen.",
      unreadable:
        "Die noch offenen Dateien lassen sich nicht lesen. Nenne sie dem Nutzer und antworte mit dem, was du hast.",
    },
    response: {
      filesDone: { content: "Geprüft" },
      filesTotal: { content: "Dateien" },
      complete: { text: "Alles geprüft" },
      note: { content: "Stand" },
      next: { content: "Nächster Schritt" },
      content: { content: "Text" },
      file: { content: "Datei" },
      read: { text: "Gelesen" },
      reason: { content: "Grund" },
      finding: { content: "Ergebnis" },
    },
    errors: {
      onlyInChat: "Dateien lassen sich nur in einem Chat prüfen.",
      notCounted:
        "Dieser Ordner wird nicht gezählt. Möglich sind /, /memories, /documents, /skills, /favorites und /tasks.",
      validation: {
        title: "Ungültige Anfrage",
        description: "Ordner und Ergebnisse prüfen",
      },
      network: {
        title: "Keine Verbindung",
        description:
          "Die Ergebnisse wurden nicht gespeichert. Bitte die Verbindung prüfen.",
      },
      unauthorized: {
        title: "Bitte anmelden",
        description: "Melde dich an, um deine Dateien zu prüfen",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du kannst diese Dateien nicht prüfen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Diesen Ordner gibt es nicht",
      },
      server: {
        title: "Nicht gespeichert",
        description: "Der Server konnte die Ergebnisse nicht speichern",
      },
      unknown: {
        title: "Nicht gespeichert",
        description: "Etwas Unerwartetes ist passiert",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Erst die Änderungen speichern oder verwerfen",
      },
      conflict: {
        title: "Konflikt",
        description: "Bitte noch einmal versuchen",
      },
    },
    success: {
      title: "Gespeichert",
      description: "Die Ergebnisse bleiben bei diesem Chat",
    },
  },
};
