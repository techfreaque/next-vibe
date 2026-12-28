import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Erlöskonten und Kostenstellen gibt es nur bei Belegen eines Unternehmens.",
    revenueAccount:
      "Wählen Sie ein aktives, bebuchbares Erlöskonto dieses Unternehmens.",
    dimension:
      "Wählen Sie eine aktive Kostenstelle oder ein aktives Projekt dieses Unternehmens.",
    product: "Wählen Sie ein Produkt aus der Produktliste dieses Unternehmens.",
    noPrice:
      "Für „{{item}}“ ist noch kein Preis hinterlegt. Tragen Sie einen ein.",
    amount: "Prüfen Sie Menge und Preis dieser Position.",
  },
};
