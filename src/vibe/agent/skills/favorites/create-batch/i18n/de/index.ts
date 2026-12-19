import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoriten",
  },
  post: {
    title: "Favoriten hinzufügen",
    titleShort: "Hinzufügen",
    description: "Mehrere Favoriten mit einer Anfrage hinzufügen",
    favorites: {
      label: "Favoriten",
      description:
        "Ein Eintrag pro Favorit: Skill- oder Skill__Varianten-ID plus optionale Modellwahl",
    },
    errors: {
      validation: {
        title: "Ungültige Anfrage",
        description: "Prüfe die Favoriten und versuche es erneut",
      },
      network: {
        title: "Verbindungsfehler",
        description:
          "Deine Favoriten wurden nicht hinzugefügt. Versuche es erneut",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um Favoriten hinzuzufügen",
      },
      forbidden: {
        title: "Keine Berechtigung",
        description: "Diese Favoriten kannst du nicht hinzufügen",
      },
      notFound: {
        title: "Skill nicht gefunden",
        description: "Einer dieser Skills existiert nicht mehr",
      },
      server: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Deine Favoriten wurden nicht hinzugefügt. Versuche es erneut",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Etwas Unerwartetes ist passiert. Versuche es erneut",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Deine Änderungen sind noch nicht gespeichert",
      },
      conflict: {
        title: "Bereits vorhanden",
        description:
          "Diese Favoriten haben sich geändert. Lade neu und versuche es erneut",
      },
    },
    widget: {
      submit: "Favoriten hinzufügen",
      summary: "{{created}} hinzugefügt, {{failed}} nicht hinzugefügt",
      created: "Hinzugefügt",
      failed: "Nicht hinzugefügt",
    },
    success: {
      title: "Favoriten hinzugefügt",
      description: "Deine Favoriten stehen in der Auswahl bereit",
    },
  },
};
