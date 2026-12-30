import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Freigegebene Rundbriefe verschicken",
  description:
    "Verschickt die Rundbriefe, die du freigegeben hast: gleichmäßig verteilt und tagsüber in der Zeitzone der Leser. Die Aufgabe läuft jede Minute.",
  dryRun: "Nur den Plan zeigen",
  dryRunHint:
    "Zeigt, wie viele E-Mails in welcher Stunde rausgehen. Verschickt nichts.",
  maxPerHour: "Höchstens so viele E-Mails pro Stunde",
  firstHour: "E-Mails in der ersten Stunde",
  checkAfter: "Rückläufer und Beschwerden ab so vielen E-Mails prüfen",
  maxBouncePercent: "Anhalten, wenn mehr zurückkommen als (%)",
  maxComplaintPercent: "Anhalten, wenn sich mehr beschweren als (%)",
  sent: "Jetzt verschickt",
  waiting: "Warten noch",
  paused: "Angehalten",
  plan: "Plan",
  hour: "Stunde (UTC)",
  active: "Mit laufendem Abo",
  churned: "Hatten ein Abo",
  never: "Hatten nie ein Abo",
  total: "Gesamt",
  done: "Erledigt.",
  failed: "Der Rundbrief konnte nicht verschickt werden. Versuch es erneut.",
  pausedTitle: "Rundbrief angehalten",
  pausedMail:
    "„{{subject}}“ wurde nach {{sent}} E-Mails angehalten: {{bounced}} kamen zurück, {{complained}} Leser haben sich beschwert. Der Rest wartet. Zum Fortsetzen erhöhe die Grenze in der Aufgabe „newsletter-send“.",
};
