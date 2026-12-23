import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-maily o voľnej bezplatnej kapacite",
  action: "Poslať čakajúce e-maily",
  description:
    "Napíše prihláseným návštevníkom, ktorí chceli vedieť, kedy sa otvorí ďalšie hodinové okno bezplatných kreditov.",
  sent: "Odoslané e-maily",
  skipped: "Preskočené",
  mail: {
    subject: "Na {{appName}} môžeš znova chatovať zadarmo",
    preview: "Tvoje chaty na teba čakajú tam, kde si skončil.",
    greeting: "Ahoj {{name}},",
    body: "Bezplatné používanie {{appName}} je opäť dostupné. Svoj chat môžeš dokončiť tam, kde si skončil.",
    button: "Chatovať ďalej zadarmo",
    plan: "Chceš sám rozhodovať, kedy budeš chatovať, namiesto čakania na ďalšie bezplatné okno? S predplatným za {{planPrice}} mesačne dostaneš {{planCredits}} kreditov a chatuješ nezávisle od čakania pri bezplatnom používaní. Kredity sa stále míňajú, koľko, závisí od modelu.",
    planLink: "Pozrieť predplatné",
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
