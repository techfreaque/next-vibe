import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Dateiänderung vorab ansehen",
    titleShort: "Vorschau",
    description:
      "Zeigt, was eine Bearbeitung, ein neuer Text, ein Löschen oder ein Verschieben an einer Cortex-Datei ändern würde. Ändert nichts.",
    tags: { cortex: "Cortex" },
    status: { loading: "Vorschau wird geladen...", done: "Vorschau fertig" },
    fields: {
      change: { label: "Änderung" },
      path: {
        label: "Pfad",
        description:
          "Zum Prüfen kannst du einen Cortex-Pfad, einen Cortex-Link oder die Medienadresse einer gespeicherten Kopie eingeben.",
      },
      to: { label: "Neuer Pfad" },
      find: { label: "Zu ersetzender Text" },
      replace: { label: "Neuer Text" },
      replaceAll: { label: "Alle Stellen ändern" },
      content: { label: "Neuer Dateitext" },
      recursive: { label: "Ordnerinhalt einschließen" },
      instanceId: { label: "Instanz" },
      threadId: { label: "Chat" },
    },
    response: {
      eligibility: { content: "Löschbarkeit" },
      path: { content: "Pfad" },
      files: { content: "Dateien" },
      fileCount: { content: "Anzahl Dateien" },
      isNew: { content: "Neue Datei" },
      diff: { content: "Änderungen" },
      instance: { content: "Instanz" },
      problem: { content: "Warum sich nichts ändern würde" },
    },
    modes: {
      edit: "Bearbeiten",
      write: "Schreiben",
      delete: "Löschen",
      move: "Verschieben",
    },
    submit: "Vorschau anzeigen",
    widget: {
      onInstance: "Auf {{instance}}",
      newFile: "Neue Datei",
      unchanged: "Der Text bleibt, wie er ist.",
      deleteCount: "Dateien, die gelöscht werden: {{count}}",
      moveCount: "Dateien, die verschoben werden: {{count}}",
      showAll: "Alle anzeigen ({{count}})",
      showLess: "Weniger anzeigen",
      more: "{{count}} weitere sind hier nicht aufgeführt.",
      adjust: "Anpassen",
      hide: "Felder ausblenden",
      failed:
        "Die Vorschau ließ sich nicht laden. Die Felder darunter zeigen, was angefragt wurde.",
    },
    eligibility: {
      eligible: "Kann in den Papierkorb verschoben werden.",
      confirmationRequired: "Zum Löschen musst du zustimmen.",
      confirmationUnavailable:
        "Zum Löschen ist deine Zustimmung nötig. Dieser Aufruf kann sie nicht einholen.",
      blocked: "Der Schutz blockiert das Löschen für diesen Aufruf.",
      needsProposal: "Der Assistent muss diese Löschung zuerst vorschlagen.",
    },
    protection: {
      confirm: "Für {{path}} brauchen Assistenten deine Zustimmung.",
      block: "Assistenten dürfen {{path}} nicht löschen.",
    },
    problems: {
      invalidPath:
        "Gib einen gültigen Cortex-Pfad oder einen Verweis auf eine gespeicherte Kopie ein.",
      root: "Dieser Hauptordner bleibt bestehen. Du kannst einzelne Einträge darin löschen.",
      readOnly: "Dieser Bereich ist schreibgeschützt.",
      alreadyDeleted:
        "Dieser Eintrag liegt bereits im Papierkorb oder wurde endgültig gelöscht.",
      ambiguousMedia:
        "Mehrere Cortex-Dateien verweisen auf dieses Medium. Gib den genauen Cortex-Pfad der gewünschten Kopie ein.",
      mount:
        "Prüfe den Eintrag an seinem Speicherort. Diese Vorschau gilt für Cortex-Dokumente und Erinnerungen.",
      unreachable:
        "Die Datei liegt auf {{instance}}, und diese Instanz hat den Inhalt nicht geliefert. Die Änderung ist hier nicht zu sehen. Mit deiner Freigabe wird sie dort trotzdem gemacht.",
      missing: "Diese Datei gibt es nicht. Eine Freigabe ändert nichts.",
      noMatch:
        "Der zu ersetzende Text steht nicht in der Datei. Eine Freigabe ändert nichts.",
      notUnique:
        "Der zu ersetzende Text steht mehrmals in der Datei. Eine Freigabe ändert nichts.",
      needsRecursive:
        "Das ist ein Ordner, und sein Inhalt ist nicht mit angegeben. Eine Freigabe löscht nichts.",
      targetTaken:
        "Am neuen Ort liegt schon etwas. Eine Freigabe verschiebt nichts.",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      forbidden: {
        title: "Verboten",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      server: {
        title: "Serverfehler",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Die Vorschau ließ sich nicht laden.",
      },
      conflict: {
        title: "Konflikt",
        description: "Die Vorschau ließ sich nicht laden.",
      },
    },
    success: {
      title: "Vorschau fertig",
      description: "Es wurde nichts geändert",
    },
  },
};
