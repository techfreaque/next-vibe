import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Corriger",
  reverseOnly: "Annuler seulement",
  hintTitle: "Montant ou compte erroné ?",
  hint: "Corrigez l'écriture : l'ancienne est annulée et la bonne enregistrée en une seule étape.",
  corrected: "Corrigée",
  corrects: "Remplace",
  correctedBy: "Remplacée par",
  previousAmount: "Avant {{amount}}",
  errors: {
    notFound: "Cette écriture est introuvable.",
    alreadyCorrected:
      "Cette écriture a déjà été corrigée par {{number}}. Corrigez plutôt celle-ci.",
    ownedElsewhere:
      "Cette écriture vient d'ailleurs, par exemple d'une facture, de la banque ou d'un emprunt. Modifiez-la là-bas.",
  },
};
