import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figures: {
    title: "Données des contrats",
    monthlyOutgoingCosts: "Coûts fournisseurs mensuels",
    description:
      "Engagements mensuels envers les fournisseurs dans la devise du contrat. Les contrats actifs et les brouillons sont séparés. Les contrats terminés sont exclus.",
    active: "Contrats actifs",
    draft: "Brouillons de contrats",
    activeMissing: "Contrats actifs sans montant",
    draftMissing: "Brouillons sans montant",
    range: "Période",
  },
};
