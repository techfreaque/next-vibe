import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Désabonner une personne de la newsletter",
  description:
    "Saisissez une adresse e-mail pour retrouver l’abonnement. Le désabonnement n’envoie aucune notification.",
  failed: "Impossible de résilier cet abonnement.",
  missing:
    "Aucun abonnement ne correspond à cette adresse. Vérifiez la saisie et réessayez.",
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
    match: "Abonnement trouvé",
    name: "Nom",
    removing: "Désabonnement en cours…",
    check: "Rechercher l’abonnement",
    checking: "Vérification de l’abonnement…",
    confirm: "Désabonner",
    cancel: "Annuler",
    eligible: "Vérifiez l’adresse avant de la désabonner.",
    alreadyRemoved: "Cette adresse est déjà désabonnée",
    confirmAddress: "Désabonner {{email}} sans lui envoyer de notification ?",
    verifyAgain: "Vérifiez de nouveau cette adresse avant de la désabonner.",
  },
};
