import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Chat kürzen",
  description:
    "Entscheide, was geschehen soll, bevor ältere Nachrichten zusammengefasst werden.",
  fields: {
    threadId: "Chat-ID",
    id: "Hinweis-ID",
    save: "Arbeitsstand vor dem Kürzen speichern",
    sent: "Auswahl gesendet",
  },
  notice: {
    title: "Dieser Chat wird gleich gekürzt",
    body: "Ältere Nachrichten werden zusammengefasst. Du kannst vorher den Arbeitsstand in Cortex speichern.",
    threshold: "Schwelle für das Kürzen: {{tokens}} Token",
    change: "Schwelle ändern",
    save: "Arbeitsstand zuerst speichern",
    shorten: "Jetzt kürzen",
    saveFailed:
      "Der Arbeitsstand konnte nicht in Cortex gespeichert werden. Der Chat ist weiterhin vollständig.",
    chooseFailed:
      "Deine Auswahl konnte nicht gesendet werden. Versuch es noch einmal.",
  },
  tags: {
    chat: "Chat",
  },
};
