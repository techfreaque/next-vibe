import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Verwaltung vorübergehend nicht verfügbar",
    description: "Lade die Seite in einem Moment erneut.",
    reload: "Seite neu laden",
  },
  pageRetry: {
    title: "Die Seite braucht gerade länger",
    description:
      "Die Seite lädt von selbst neu. Du kannst auch jetzt neu laden.",
    reload: "Jetzt laden",
  },
  formNotSent: {
    title: "Deine Eingaben wurden nicht gesendet",
    description:
      "Die Seite war noch nicht fertig geladen. Geh im Browser zurück, um deine Eingaben wiederzufinden. Du kannst die Seite auch neu laden und das Formular noch einmal ausfüllen.",
    reload: "Seite neu laden",
  },
};
