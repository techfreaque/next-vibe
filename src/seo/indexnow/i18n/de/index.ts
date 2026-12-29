import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "IndexNow-Übermittlung",
    titleShort: "IndexNow",
    description:
      "Meldet Bing, Yandex, Seznam, Naver und Yep jede neue oder geänderte Sitemap-URL. Nur in Produktion, bereits gemeldete URLs werden übersprungen.",
    tag: "SEO",
    fields: {
      force: {
        label: "Alles neu melden",
        description:
          "Jede Sitemap-URL erneut senden, nicht nur neue oder geänderte.",
      },
      dryRun: {
        label: "Probelauf",
        description: "Offene URLs zählen, ohne sie zu senden.",
      },
    },
    response: {
      status: "Status",
      host: "Host",
      totalUrls: "Sitemap-URLs",
      pendingUrls: "Offene URLs",
      submittedUrls: "Gemeldete URLs",
      requests: "Gesendete Anfragen",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich als Admin an, um URLs zu übermitteln.",
      },
      forbidden: {
        title: "Nur für Admins",
        description: "Nur Admins können URLs an IndexNow senden.",
      },
      server: {
        title: "Übermittlung fehlgeschlagen",
        description:
          "IndexNow hat abgelehnt oder die Sitemap ließ sich nicht erstellen. Server-Log prüfen.",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Beim Übermitteln der URLs ist etwas schiefgelaufen.",
      },
      validation: {
        title: "Ungültige Eingabe",
        description: "Prüfe die Optionen.",
      },
      keyUnreachable: {
        title: "Schlüsseldatei nicht erreichbar",
        description:
          "Die IndexNow-Schlüsseldatei im Website-Root lieferte nicht 200 mit dem Schlüssel. Nichts gesendet. Server-Log prüfen.",
      },
      network: {
        title: "IndexNow nicht erreichbar",
        description:
          "Die IndexNow-API hat nicht geantwortet. Der nächste Lauf sendet die offenen URLs erneut.",
      },
    },
    success: { title: "Fertig", description: "IndexNow-Lauf abgeschlossen." },
  },
  widget: {
    intro:
      "Prüfe, welche Seiten der Sitemap noch an IndexNow gesendet werden müssen.",
    url: "Seiten-URL",
    urlHelp:
      "Lass das Feld frei, um die ganze Sitemap zu prüfen. Du kannst auch eine vollständige URL oder einen Pfad wie /en-GLOBAL/story eingeben.",
    checkUrl: "Diese Seite prüfen",
    checkSitemap: "Ausstehende URLs prüfen",
    working: "Sitemap wird geprüft…",
    submissionOptions: "Versandoptionen",
    clearUrl: "Leere das URL-Feld, um Änderungen an der Sitemap zu senden.",
    submitHelp: "Nur die Live-Website kann Suchmaschinen benachrichtigen.",
    submit: "Neue und geänderte URLs senden",
    cancel: "Abbrechen",
    indexingNote:
      "IndexNow zeigt, welche URLs gesendet wurden. Ob eine Seite in den Index kommt, entscheidet die jeweilige Suchmaschine.",
    checkedUrl: "Geprüfte Seite",
    inSitemap: "In der Sitemap und noch nicht gesendet",
    alreadySent: "Diese Version wurde an IndexNow gesendet",
    outsideSitemap: "Diese Seite steht nicht in der Sitemap",
  },
  enums: {
    status: {
      submitted: "Gemeldet",
      unchanged: "Nichts Neues",
      dryRun: "Sitemap geprüft",
      notProduction: "Übersprungen (keine Produktion)",
    },
  },
  task: {
    description:
      "Alle 15 Minuten: meldet neue oder geänderte Sitemap-URLs per IndexNow (Bing, Yandex und Partner).",
  },
};
