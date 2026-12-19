import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Wartung",
    post: {
      title: "Idempotenz-Claims aufräumen",
      titleShort: "Claims aufräumen",
      description:
        "Idempotenz-Claims älter als 24 Stunden in kleinen Stapeln löschen",
      container: {
        title: "Ergebnis",
        description: "In diesem Lauf gelöschte abgelaufene Claims",
      },
      response: {
        deleted: "Gelöschte Claims",
        batches: "Stapel",
        retentionHours: "Aufbewahrung (Stunden)",
      },
      success: {
        title: "Claims aufgeräumt",
        description: "Abgelaufene Idempotenz-Claims wurden gelöscht",
      },
    },
    errors: {
      server: {
        title: "Aufräumen fehlgeschlagen",
        description:
          "Abgelaufene Idempotenz-Claims ließen sich nicht löschen. Der nächste Lauf versucht es erneut.",
      },
    },
    name: "Idempotenz-Claims aufräumen",
    description: "Stündliches Löschen abgelaufener Idempotenz-Claims",
  },
};
