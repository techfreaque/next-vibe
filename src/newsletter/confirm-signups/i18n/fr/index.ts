import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Confirmer la newsletter de l’inscription",
  description:
    "Confirme la newsletter des personnes qui l’ont cochée à l’inscription et ont confirmé leur adresse, sans jamais cliquer dans l’e-mail. N’envoie rien.",
  failed:
    "L’exécution s’est arrêtée sur une erreur. Relancez-la : ce qui est fait reste fait.",
  otherRun: "Une autre exécution est en cours. Attendez qu’elle se termine.",
  complete: "Terminé.",
  dryRun: "Aperçu seulement",
  dryRunHelp: "Compte les personnes sans rien changer.",
  undoRun: "Annuler une exécution",
  undoRunHelp:
    "Collez le nom d’une exécution pour remettre ses personnes à l’état non confirmé.",
  limit: "Au maximum",
  limitHelp: "Nombre de personnes confirmées par cette exécution.",
  run: "Exécution",
  found: "Personnes trouvées",
  changed: "Personnes modifiées",
  heldWave: "Exclus : inscriptions automatisées",
  heldBanned: "Exclus : comptes bannis",
  heldSuppressed: "Exclus : désinscrits, plaintes ou blocages",
  heldUndeliverable: "Exclus : adresse injoignable",
  heldOtherAddress: "Exclus : autre adresse que celle du compte",
};
