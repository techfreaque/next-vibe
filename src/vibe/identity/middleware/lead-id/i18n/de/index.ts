import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Admin-Tools vorübergehend nicht verfügbar",
    description: "Laden Sie die Seite in einem Moment erneut.",
    reload: "Seite neu laden",
  },
  pageRetry: {
    title: "Die Seite braucht gerade länger",
    description: "Sie wird von selbst neu geladen. Sie müssen nichts tun.",
    reload: "Jetzt laden",
  },
  formNotSent: {
    title: "Ihr Formular wurde nicht gesendet",
    description:
      "Die Seite war noch nicht fertig geladen. Gehen Sie im Browser zurück, um Ihre Eingaben wiederzufinden, oder laden Sie die Seite neu und füllen Sie das Formular noch einmal aus.",
    reload: "Seite neu laden",
  },
};
