import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Envoyer les newsletters validées",
  description:
    "Envoie les newsletters que tu as validées, à un rythme régulier et en journée chez chaque lecteur. La tâche tourne chaque minute.",
  dryRun: "Afficher seulement le plan",
  dryRunHint: "Montre combien d’e-mails partent à quelle heure. N’envoie rien.",
  maxPerHour: "E-mails par heure au maximum",
  firstHour: "E-mails pendant la première heure",
  checkAfter: "Vérifier les retours et les plaintes après ce nombre d’e-mails",
  maxBouncePercent: "Arrêter au-delà de ce taux de retours (%)",
  maxComplaintPercent: "Arrêter au-delà de ce taux de plaintes (%)",
  sent: "Envoyés maintenant",
  waiting: "En attente",
  paused: "Arrêtées",
  plan: "Plan",
  hour: "Heure (UTC)",
  active: "Abonnement en cours",
  churned: "Ont eu un abonnement",
  never: "Jamais abonnés",
  total: "Total",
  done: "Terminé.",
  failed: "La newsletter n’a pas pu être envoyée. Réessaie.",
  pausedTitle: "Newsletter arrêtée",
  pausedMail:
    "« {{subject}} » s’est arrêtée après {{sent}} e-mails : {{bounced}} retours, {{complained}} plaintes. Le reste attend. Pour reprendre, relève la limite dans la tâche « newsletter-send ».",
};
