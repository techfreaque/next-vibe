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
      "Action requise : transférez votre forfait {{appName}} avant le {{deadline}}",
    subjectPastDue:
      "Action requise : votre renouvellement {{appName}} a échoué. Transférez votre forfait maintenant",
    subjectNoDate:
      "Action requise : transférez votre forfait {{appName}} pour le garder",
    previewText:
      "Paiements par carte arrêtés. Un clic transfère votre forfait {{planName}}. Vos crédits restent.",
    headline:
      "Paiements par carte arrêtés. Transférez votre forfait pour le garder.",
    greeting: "Bonjour {{privateName}},",
    intro:
      "Notre prestataire de paiement par carte n'encaisse plus pour nous, alors transférez votre forfait {{planName}} en un clic avant le {{deadline}}. Sinon, le forfait prend fin le {{deadline}} et vos crédits restent sur votre compte.",
    introPastDue:
      "Notre prestataire de paiement par carte n'encaisse plus pour nous, c'est pourquoi votre dernier renouvellement a échoué. Transférez votre forfait {{planName}} en un clic maintenant, sinon il prend fin et seuls vos crédits restent sur votre compte.",
    introNoDate:
      "Notre prestataire de paiement par carte n'encaisse plus pour nous, alors transférez votre forfait {{planName}} en un clic pour le garder. Sinon, il prend fin avec la période déjà payée et vos crédits restent sur votre compte.",
    carry:
      "Le transfert facture maintenant un mois complet, même si vous venez de payer. Vous ne perdez rien : ce mois s'ajoute à la fin du mois en cours, votre forfait est donc actif jusqu'au {{newEnd}}.",
    carryYear:
      "Le transfert facture maintenant une année complète, même si vous venez de payer. Vous ne perdez rien : cette année s'ajoute à la fin de l'année en cours, votre forfait est donc actif jusqu'au {{newEnd}}.",
    carryNoDate:
      "Le transfert facture maintenant un mois complet, même si vous venez de payer. Vous ne perdez rien : ce mois s'ajoute à la fin du mois en cours.",
    carryNoDateYear:
      "Le transfert facture maintenant une année complète, même si vous venez de payer. Vous ne perdez rien : cette année s'ajoute à la fin de l'année en cours.",
    carryPastDue:
      "Le transfert facture maintenant un mois, et votre forfait est actif un mois complet à partir de ce jour.",
    carryPastDueYear:
      "Le transfert facture maintenant une année, et votre forfait est actif une année complète à partir de ce jour.",
    cta: "Transférer mon forfait",
    methods: "Carte ou crypto : vous choisissez à l'étape suivante.",
    reassurance:
      "Même forfait, même prix. Les jours déjà payés sont conservés. Vous ne payez jamais deux fois, et chaque crédit de votre compte est en sécurité.",
    stance:
      "Une IA qui répond librement ne leur plaît pas. À nous, si. Et à vous aussi.",
    help: "Une question ? Répondez simplement à ce mail. Un humain lit chaque réponse.",
    signoff: "Merci d'être à nos côtés,\nL'équipe {{appName}}",
  },
};
