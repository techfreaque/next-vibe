import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-maily o voľnej bezplatnej kapacite",
  action: "Poslať čakajúce e-maily",
  description:
    "Napíše prihláseným návštevníkom, ktorí chceli vedieť, kedy sa otvorí ďalšie hodinové okno bezplatných kreditov.",
  sent: "Odoslané e-maily",
  skipped: "Preskočené",
  mail: {
    subject: "Bezplatné kredity na {{appName}} sú späť",
    preview: "Práve sa otvorila ďalšia hodina bezplatnej kapacity.",
    greeting: "Ahoj {{name}},",
    body: "Na {{appName}} sa práve otvorila ďalšia hodina bezplatnej kapacity. Tvoje chaty na teba čakajú bez zmeny.",
    button: "Späť do chatu",
    plan: "Nebaví ťa čakať? S plánom neplatí žiadny bezplatný limit: {{planPrice}} mesačne za {{planCredits}} kreditov.",
    footer: "Tento e-mail ti príde len raz, na tvoju žiadosť z chatu.",
  },
  success: {
    title: "E-maily odoslané",
    description: "Všetky čakajúce upozornenia sú odoslané.",
  },
  errors: {
    failed: {
      title: "Odoslanie zlyhalo",
      description: "Príčinu nájdeš v logoch servera.",
    },
  },
};
