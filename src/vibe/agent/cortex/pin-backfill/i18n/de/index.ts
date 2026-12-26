import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Wartung" },
  post: {
    title: "Gespeicherte Regeldateien anheften",
    titleShort: "Regeldateien anheften",
    description:
      "Heftet Regeldateien an, die vor der automatischen Anheftung im Cortex gespeichert wurden, damit ihre Regeln in jedem Gespräch gelten. Dateien, die jemand gelöst oder archiviert hat, bleiben unverändert. Ein Probelauf zählt nur.",
    container: {
      title: "Regeldateien",
      description: "Nicht angeheftete Regeldateien zählen oder anheften",
    },
    fields: {
      dryRun: { label: "Probelauf", description: "Nur zählen, nichts ändern" },
      userId: {
        label: "Konto-ID",
        description: "Nur dieses Konto bearbeiten. Leer: alle Konten",
      },
    },
    response: {
      files: "Dateien ohne Anheftung",
      users: "Konten",
      filesOverLimit: "Dateien über dem Prompt-Limit",
      filesPinned: "Angeheftete Dateien",
    },
    success: { title: "Fertig", description: "Regeldateien geprüft" },
  },
  errors: {
    server: {
      title: "Anheften fehlgeschlagen",
      description: "Die Regeldateien konnten nicht angeheftet werden",
    },
  },
};
