import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Erlöskonten und Kostenstellen gibt es nur bei Belegen eines Unternehmens.",
    revenueAccount:
      "Wähle ein aktives, bebuchbares Erlöskonto dieses Unternehmens.",
    dimension:
      "Wähle eine aktive Kostenstelle oder ein aktives Projekt dieses Unternehmens.",
    product: "Wähle ein Produkt aus der Produktliste dieses Unternehmens.",
    noPrice: "Für „{{item}}“ fehlt noch der Preis. Trage ihn hier ein.",
    amount: "Prüfe Menge und Preis dieser Position.",
  },
};
