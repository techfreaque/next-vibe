import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Devis",
  tags: { payment: "paiement", estimate: "devis" },
  post: {
    title: "Envoyer le devis ou noter l’envoi",
    titleShort: "Envoyer le devis",
    description:
      "Envoyez le devis au client par e-mail, ou notez que vous l'avez envoyé vous-même.",
    form: {
      title: "Envoyer le devis",
      description:
        "Envoyez le devis au client par e-mail, ou notez que vous l'avez envoyé vous-même.",
    },
    response: { success: "Succès", message: "Message de statut" },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres invalides",
      },
      server: {
        title: "Erreur serveur",
        description: "Erreur interne du serveur",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      forbidden: { title: "Accès interdit", description: "Accès refusé" },
      notFound: { title: "Introuvable", description: "Devis introuvable" },
      conflict: {
        title: "Conflit",
        description: "Action impossible avec le statut actuel",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Des modifications ne sont pas enregistrées",
      },
    },
    success: {
      title: "Devis envoyé",
      description: "Devis envoyé",
    },
  },
  estimateId: { label: "ID du devis", description: "Le devis concerné" },
  widget: {
    markOnly: "Marquer comme envoyé, sans e-mail",
    back: "Retour",
    submit: "Envoyer par e-mail",
    sent: "Devis envoyé",
    sendNote:
      "Le client reçoit un lien pour lire le devis et l'accepter ou le refuser en ligne. Ensuite, il ne peut plus être modifié.",
  },
  share: {
    emailFailed:
      "Le devis est marqué comme envoyé, mais l'e-mail n'est pas parti. Copiez le lien et envoyez-le vous-même.",
    emailTo: "Envoyer à",
    viewUrl: "Lien client",
    emailedTo: "Envoyé à",
    emailed:
      "Devis envoyé à {{email}} avec un lien pour l'accepter ou le refuser en ligne.",
    noEmail:
      "Aucun e-mail n'est parti. Copiez le lien si le client doit répondre en ligne.",
    copyLink: "Copier le lien client",
    linkCopied: "Lien copié",
  },
  email: {
    subject: "Devis {{number}} de {{company}}",
    text: "{{company}} vous a envoyé le devis {{number}}.\n\nConsultez-le et acceptez-le ou refusez-le en ligne :\n{{url}}",
  },
};
