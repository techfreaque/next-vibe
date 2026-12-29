import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Über eine fremde Aussage entscheiden",
    titleShort: "Fremde Aussage",
    description:
      "Übernimm in deine Notizen, was eine Mail, eine Seite oder eine Antwort gesagt hat, oder entferne es.",
    tags: { cortex: "Cortex" },
    status: { loading: "Wird gespeichert...", done: "Gespeichert" },
    fields: {
      id: { label: "Zeile" },
      choice: { label: "Was tun" },
    },
    choices: { fact: "Stimmt", deleted: "Entfernen", open: "Rückgängig" },
    buttons: {
      keep: "Stimmt noch",
      outdated: "Stimmt nicht mehr, entfernen",
      adopt: "In meine Notizen übernehmen",
      discard: "Verwerfen",
    },
    response: { state: { content: "Entscheidung" } },
    states: { fact: "Steht in deinen Notizen", deleted: "Entfernt" },
    gone: "Diese Zeile gibt es nicht mehr.",
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      forbidden: {
        title: "Verboten",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      server: {
        title: "Serverfehler",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
      conflict: {
        title: "Konflikt",
        description: "Deine Wahl ließ sich nicht speichern.",
      },
    },
    success: {
      title: "Gespeichert",
      description:
        "Übernimm in deine Notizen, was eine Mail, eine Seite oder eine Antwort gesagt hat, oder entferne es.",
    },
  },
};
