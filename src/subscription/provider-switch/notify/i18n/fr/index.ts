import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Paiements",
  tag: "Avis de transfert de forfait",

  post: {
    title: "Avis de transfert de forfait",
    titleShort: "Avis de transfert",
    description:
      "Mail unique à chaque abonné payant par carte : transférer le forfait vers le nouveau prestataire de paiement. Le test liste les destinataires et génère un aperçu. Un envoi réel écrit une seule fois à chaque utilisateur et reste bloqué tant que le nouveau prestataire n'est pas actif.",
    container: {
      title: "Avis de transfert de forfait",
      description:
        "Abonnés par carte (actifs, en essai, en retard de paiement, se terminant en fin de période) pas encore contactés",
    },
    fields: {
      dryRun: {
        label: "Test",
        description:
          "Liste les destinataires et génère un aperçu. N'envoie rien.",
      },
      reminder: {
        label: "Rappel de renouvellement",
        description:
          "Relance dans les 72 heures avant le renouvellement ou pendant le délai de paiement.",
      },
      batchSize: {
        label: "Taille du lot",
        description:
          "Nombre maximal de mails pour cet envoi (aussi limité par le quota horaire)",
      },
      hourlyCap: {
        label: "Limite horaire",
        description:
          "Nombre maximal de mails de la plateforme par heure, tous mails confondus (limite de la boîte : 500)",
      },
      previewLocale: {
        label: "Langue de l'aperçu",
        description: "Générer le mail dans cette langue",
      },
      testRecipient: {
        label: "Destinataire de test",
        description:
          "Envoie le vrai mail à cette seule adresse. Sans vérifier que le prestataire est actif, personne n'est marqué comme prévenu.",
      },
    },
    response: {
      providerLive: "Nouveau prestataire actif",
      targetProvider: "Nouveau prestataire",
      totalRecipients: "Abonnés par carte",
      alreadyNotified: "Déjà contactés",
      pending: "Restant à contacter",
      planNotSupported:
        "Offre non proposée par le nouveau prestataire (ignorée)",
      hourlyBudget: "Quota horaire restant",
      sent: "Envoyés",
      failed: "Échecs",
      byLocale: "Par langue",
      locale: "Langue",
      count: "Nombre",
      recipients: "Destinataires de cet envoi",
      userId: "Utilisateur",
      email: "E-mail",
      status: "Statut",
      deadline: "Date limite",
      testSentTo: "Test envoyé à",
      previewSubject: "Objet de l'aperçu",
      previewHtml: "HTML de l'aperçu",
    },
    widget: {
      dryRunBadge: "Test",
      liveBadge: "Envoi réel",
      notLive:
        "Le nouveau prestataire n'est pas encore actif. Un envoi réel est refusé.",
      run: "Lancer",
      noRecipients: "Plus personne à contacter.",
    },
    errors: {
      reminderDisabled:
        "Activez SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED après avoir vérifié le mail de test.",
      notLive: {
        title: "Nouveau prestataire inactif",
        description:
          "Définissez SUBSCRIPTION_SWITCH_PROVIDER et SUBSCRIPTION_SWITCH_ENABLED=true et vérifiez que le prestataire accepte les paiements avant l'envoi.",
      },
      validation: {
        title: "Requête invalide",
        description: "Vérifiez les champs et réessayez.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Réservé aux admins.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Réservé aux admins.",
      },
      server: {
        title: "Échec de l'envoi",
        description: "L'envoi des avis a échoué. Consultez les logs.",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un problème inattendu est survenu.",
      },
    },
    success: {
      title: "Envoi terminé",
      description: "Les chiffres sont ci-dessous.",
    },
  },

  emailTemplate: {
    name: "Avis de transfert de forfait",
    description:
      "Mail unique demandant aux abonnés par carte de transférer leur forfait vers le nouveau prestataire de paiement",
    category: "Abonnements",
    preview: {
      privateName: {
        label: "Nom",
        description: "Prénom de l'abonné",
      },
      planName: {
        label: "Forfait",
        description: "Nom du forfait",
      },
      deadline: {
        label: "Date limite",
        description: "Dernier jour de la période payée",
      },
    },
  },

  email: {
    subject:
      "Important pour votre forfait {{planName}} : changer de prestataire de paiement",
    subjectPastDue:
      "Important pour votre forfait {{planName}} : renouvellement échoué, changez de prestataire de paiement",
    subjectNoDate:
      "Important pour votre forfait {{planName}} : changer de prestataire de paiement",
    previewText:
      "Votre forfait {{planName}} continue si vous changez de prestataire de paiement. Vos crédits restent sur votre compte.",
    previewTextPastDue:
      "Réglez avec le nouveau prestataire et votre forfait {{planName}} reprend aussitôt.",
    headline: "Changez de prestataire de paiement et gardez votre forfait",
    greeting: "Bonjour {{privateName}},",
    intro:
      "Notre prestataire de paiement par carte ne traite plus les paiements pour {{appName}}. Pour garder votre forfait {{planName}}, passez au nouveau prestataire avant le {{deadline}}. Jusque-là, la période déjà payée continue normalement. Sans changement, le forfait prend fin le {{deadline}}. Vos crédits restent sur votre compte.",
    introPastDue:
      "Notre prestataire de paiement par carte ne traite plus les paiements pour {{appName}}, c'est pourquoi votre dernier renouvellement a échoué. Changez de prestataire maintenant pour garder votre forfait {{planName}}. Sinon, il prend fin.",
    introNoDate:
      "Notre prestataire de paiement par carte ne traite plus les paiements pour {{appName}}. Passez au nouveau prestataire pour garder votre forfait {{planName}}. Sans changement, il prend fin avec la période payée. Vos crédits restent sur votre compte.",
    carry:
      "Le changement ajoute un mois de forfait supplémentaire pour {{amount}}, débité quand vous confirmez le paiement. Il s'ajoute après la période déjà payée, votre forfait est donc actif jusqu'au {{newEnd}}. Vous ne payez jamais deux fois la même période.",
    carryYear:
      "Le changement ajoute une année de forfait supplémentaire pour {{amount}}, débitée quand vous confirmez le paiement. Elle s'ajoute après la période déjà payée, votre forfait est donc actif jusqu'au {{newEnd}}. Vous ne payez jamais deux fois la même période.",
    carryNoDate:
      "Le changement ajoute un mois de forfait supplémentaire pour {{amount}}, débité quand vous confirmez le paiement. Il s'ajoute après la période déjà payée. Vous ne payez jamais deux fois la même période.",
    carryNoDateYear:
      "Le changement ajoute une année de forfait supplémentaire pour {{amount}}, débitée quand vous confirmez le paiement. Elle s'ajoute après la période déjà payée. Vous ne payez jamais deux fois la même période.",
    carryPastDue:
      "Le changement débite {{amount}} pour un mois, et votre forfait court un mois complet à partir de ce jour.",
    carryPastDueYear:
      "Le changement débite {{amount}} pour une année, et votre forfait court une année complète à partir de ce jour.",
    cta: "Changer de prestataire et garder mon forfait",
    methods: "Vous pouvez choisir entre carte et crypto.",
    reassurance:
      "Même forfait, même prix. Les jours déjà payés sont repris en totalité. Vos crédits restent sur votre compte.",
    reassurancePastDue:
      "Même forfait, même prix. Les crédits du nouveau mois arrivent dès que le paiement est confirmé.",
    help: "Des questions ? Répondez simplement à cet e-mail. Notre équipe support vous aide personnellement.",
    signoff:
      "Nous nous excusons pour ce surcroît d'efforts et vous remercions de votre compréhension.\nL'équipe {{appName}}",
  },
};
