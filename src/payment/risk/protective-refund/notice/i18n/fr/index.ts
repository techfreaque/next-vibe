import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Problème d’envoi",
    since: "Ouverture du dossier",
    title: "Avis de remboursement en échec",
    description:
      "Clients remboursés pour les protéger de la fraude et toujours sans nouvelles de nous : e-mail revenu, envoi interrompu ou jamais parti.",
    empty: "Tous les clients remboursés ont été prévenus.",
  },
  settle: {
    title: "Régler un avis de remboursement",
    description:
      "Enregistrez un e-mail envoyé à la main ou renvoyez l'avis standard. Un avis déjà parti n'est jamais envoyé deux fois.",
    caseId: "Dossier de remboursement",
    action: "Que faire",
    actionHelp:
      "Pour enregistrer, il faut l'ID de l'e-mail envoyé. Le renvoi utilise le texte standard dans la langue du client.",
    messageId: "ID du message",
    messageIdHelp:
      "Il figure dans la réponse de l'outil d'e-mail. Le message doit avoir été envoyé à ce client et ne pas être revenu.",
    submit: "Valider",
    done: "L'avis est réglé.",
    queued:
      "La limite du fournisseur d'e-mail est atteinte. L'avis partira au prochain passage, d'ici 30 minutes.",
  },
  problem: {
    bounced: "E-mail revenu",
    abandoned: "Envoi interrompu",
    notSent: "Jamais envoyé",
    unfinished: "Remboursement inachevé",
  },
  action: {
    record: "Enregistrer un e-mail envoyé à la main",
    resend: "Renvoyer l'avis standard",
  },
  errors: {
    forbidden: "Accès administrateur requis.",
    missing: "Aucun problème d'avis en cours pour ce dossier.",
    noMail: "Aucun e-mail distribué à ce client avec cet ID.",
    conflict: "Cet avis a été envoyé ou réglé entre-temps.",
    alreadySent:
      "Cet e-mail figure déjà comme envoyé. Enregistrez-le avec son ID.",
    ownText:
      "Le texte standard ne convient pas : nous n'avons pas remboursé nous-mêmes tous les paiements de ce dossier. Écrivez au client, puis enregistrez cet e-mail.",
    unconfirmed:
      "Le serveur de messagerie n'a pas confirmé l'envoi. Consultez le journal d'erreurs avant de réessayer.",
    failed: "L'avis de remboursement n'a pas pu être traité.",
  },
};
