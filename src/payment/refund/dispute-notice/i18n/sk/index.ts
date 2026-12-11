import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Oznámenie o reklamovanej platbe",
    description:
      "Odošle sa raz, keď banka karty reklamuje alebo nahlási platbu a peniaze sa vrátia: kredity odstránené, plán ukončený",
    category: "Platby",
    preview: {
      privateName: {
        label: "Meno",
        description: "Krstné meno zákazníka",
      },
      planEnded: {
        label: "Plán ukončený",
        description: "Či e-mail uvádza, že plán sa skončil",
      },
    },
  },

  email: {
    subject: "Tvoja platba pre {{appName}} sa vrátila na kartu",
    previewText:
      "Banka tvojej karty reklamovala platbu. Peniaze sa vrátili a kredity z nej sme odstránili.",
    headline: "Tvoja platba sa vrátila na kartu",
    greeting: "Ahoj {{privateName}},",
    returned:
      "Banka tvojej karty reklamovala platbu pre {{appName}}, preto sa peniaze vrátili na tvoju kartu.",
    creditsRemoved: "Kredity z tejto platby sme z tvojho účtu odstránili.",
    planEnded: "Tvoj plán sa tým tiež skončil.",
    notYou: "Ak si túto platbu neurobil ty, nemusíš robiť nič ďalšie.",
    wasYou:
      "Ak si ju urobil ty, môžeš si kedykoľvek znova vybrať plán na tom istom účte.",
    cta: "Pozrieť plány",
    help: "Otázky? Stačí odpovedať na tento e-mail.",
    signoff: "Tím {{appName}}",
  },
};
