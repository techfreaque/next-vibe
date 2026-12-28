import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Un compte de produits ou un axe analytique exige une pièce rattachée à une société.",
    revenueAccount:
      "Choisissez un compte de produits actif et imputable de cette société.",
    dimension: "Choisissez un axe analytique actif de cette société.",
    product: "Choisissez un produit de la liste de cette société.",
    noPrice: "« {{item}} » n'a pas encore de prix. Saisissez-en un.",
    amount: "Vérifiez la quantité et le prix de cette ligne.",
  },
};
