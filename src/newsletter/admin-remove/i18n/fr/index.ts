import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Désabonner de la newsletter",
  description: "Désabonnez une adresse sans envoyer de notification.",
  failed: "Impossible de résilier cet abonnement.",
  missing: "Abonnement introuvable.",
  complete: "La vérification du désabonnement est terminée.",
  email: "Adresse e-mail de la personne abonnée",
  emailRequired: "Saisissez l’adresse e-mail de la personne abonnée.",
  subscriptionId: "Identifiant de l’abonnement",
  dryRun: "Simulation",
  dryRunHelp:
    "Vérifiez le résultat du désabonnement sans modifier l’abonnement.",
  wouldRemove: "Serait désabonné",
  removed: "Désabonné",
  widget: {
    check: "Vérifier l’abonnement",
    checking: "Vérification de l’abonnement…",
    confirm: "Désabonner",
    cancel: "Annuler",
    eligible: "Vous pouvez désabonner cette adresse",
    alreadyRemoved: "Cette adresse est déjà désabonnée",
    confirmAddress: "Désabonner {{email}} sans lui envoyer de notification ?",
    verifyAgain: "Vérifiez de nouveau cette adresse avant de la désabonner.",
  },
};
