import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Compte",
  title: "Vérifier votre e-mail",
  titleShort: "Vérifier l'e-mail",
  description:
    "Confirmez votre adresse e-mail avec le lien que nous vous avons envoyé. Appelez sans jeton pour renvoyer le lien.",
  tag: "verification-email",
  token: {
    label: "Jeton de vérification",
    description:
      "Issu du lien de votre e-mail de vérification. Laissez vide pour renvoyer l'e-mail.",
    placeholder: "Jeton reçu par e-mail",
  },
  response: {
    verified: "Vérifié",
    message: "Statut",
    email: "E-mail",
    emailChanged: "E-mail modifié",
  },
  widget: {
    heroTitle: "Confirmez votre e-mail",
    heroDescription: "Un clic et votre adresse est vérifiée.",
    confirmButton: "Vérifier mon e-mail",
    confirming: "Vérification...",
    doneTitle: "E-mail vérifié",
    doneDescription: "Votre adresse est confirmée. Tout est prêt.",
    resend: "M'envoyer un nouveau lien",
    continue: "Continuer",
    changedTitle: "E-mail modifié",
    changedDescription:
      "Vous vous connectez désormais avec {{email}}. L'ancienne adresse n'est plus utilisée.",
  },
  accountChallenge: {
    settings: "Paramètres du compte",
    prompt:
      "Saisissez le code à six chiffres envoyé à {{email}}. Il est valable 30 minutes. Vous pouvez aussi ouvrir le lien du message, puis vous reconnecter.",
    mail: "Confirmez votre adresse e-mail avec le lien ci-dessous. Pour vous connecter, vous pouvez aussi saisir ce code dans les 30 minutes.",
    notice:
      "Confirmez votre adresse {{email}}. Vous pouvez continuer à utiliser votre compte en attendant.",
    undeliverable:
      "L’e-mail n’a pas pu être livré à {{email}}. Si votre session est ouverte, vérifiez l’adresse dans les paramètres. Sinon, contactez l’assistance.",
    invalid:
      "Ce code est incorrect ou a expiré. Consultez le dernier e-mail ou demandez un nouveau code.",
    paced:
      "Ta messagerie reçoit beaucoup de nos e-mails en ce moment. Réessaie dans une minute.",
    cooldown: "Patientez cinq minutes avant de demander un autre e-mail.",
    dismiss: "Masquer",
  },
  creditsPrompt: {
    titleCredits:
      "Confirmez votre e-mail et recevez jusqu’à {{count}} crédits gratuits par mois",
    descriptionCredits:
      "Ouvrez le lien reçu par e-mail. Rien reçu ? Demandez-en un nouveau.",
    title: "Confirmer mon adresse e-mail",
    description:
      "Ouvrez le lien reçu par e-mail, puis consultez vos crédits disponibles.",
    resend: "Renvoyer le lien",
    sending: "Envoi...",
    sent: "Lien envoyé à {{email}}. Pensez aussi à vérifier vos spams.",
  },
  email: {
    subject: "Confirmez votre adresse e-mail pour {{appName}}",
    title: "Confirmez votre e-mail",
    previewText:
      "Confirmez votre adresse e-mail pour terminer la création de votre compte.",
    greeting: "Bonjour {{name}},",
    body: "Après confirmation, vous pourrez utiliser jusqu’à {{credits}} crédits gratuits par mois. Aucune carte bancaire requise.",
    newsletter:
      "Ce lien confirme aussi votre inscription à la newsletter. Une fois connecté, vous pourrez vérifier si le bonus a été ajouté à votre compte.",
    button: "Confirmer mon adresse e-mail",
    reminder: {
      subject: "Votre adresse e-mail reste à confirmer",
      previewText: "Suivez le lien pour confirmer votre adresse.",
      body: "Vérifiez votre compte {{appName}} avec le lien ci-dessous, puis connectez-vous pour consulter vos crédits disponibles.",
    },
    expiry:
      "Ce lien est valable {{days}} jours. Si vous n'avez pas créé de compte, ignorez cet e-mail.",
    signoff: "L'équipe {{appName}}",
  },
  changedNotice: {
    subject: "L’adresse e-mail de votre compte {{appName}} a été modifiée",
    title: "Votre adresse e-mail a été modifiée",
    previewText: "Votre compte {{appName}} n’utilise plus cette adresse.",
    greeting: "Bonjour {{name}},",
    body: "Votre compte {{appName}} utilise désormais {{email}}. Vous ne pouvez plus vous connecter avec {{oldEmail}}, et les e-mails liés à votre compte arriveront à la nouvelle adresse.",
    notYouTitle: "Ce n’était pas vous ?",
    notYou:
      "Quelqu’un d’autre a peut-être accès à votre compte. Répondez à cet e-mail ou contactez notre support sans attendre : nous vérifierons ce changement et sécuriserons votre compte.",
    button: "Contacter le support",
    signoff: "L’équipe {{appName}}",
  },
  emailTemplates: {
    name: "Vérification de l'e-mail",
    description:
      "Envoyé après l'inscription et sur demande pour vérifier l'e-mail du compte",
    category: "Compte",
  },
  errors: {
    emailTaken:
      "Un autre compte utilise maintenant cette adresse. Votre e-mail n'a pas été modifié.",
    invalidToken:
      "Ce lien de vérification est invalide ou a expiré. Demandez-en un nouveau depuis les paramètres.",
    userNotFound: "Compte introuvable.",
    failed: "Impossible de vérifier l'e-mail.",
    needLogin: "Connectez-vous pour renvoyer l'e-mail de vérification.",
    validation: {
      title: "Erreur de validation",
      description: "Vérifiez votre saisie et réessayez",
    },
    unauthorized: {
      title: "Non autorisé",
      description: "Connectez-vous pour renvoyer l'e-mail de vérification",
    },
    server: {
      title: "Erreur serveur",
      description: "La vérification a échoué à cause d'une erreur serveur",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite",
    },
    network: {
      title: "Erreur réseau",
      description: "La connexion réseau a échoué",
    },
    forbidden: {
      title: "Accès interdit",
      description: "Vous n'avez pas l'autorisation de faire cela",
    },
    notFound: {
      title: "Introuvable",
      description: "Le compte est introuvable",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées",
    },
    conflict: {
      title: "Conflit",
      description: "Un conflit s'est produit",
    },
  },
  success: {
    title: "Terminé",
    description: "Vérification de l'e-mail mise à jour",
    verified: "Votre e-mail est vérifié.",
    alreadyVerified: "Votre e-mail est déjà vérifié.",
    emailChanged: "C'est fait. Votre e-mail est maintenant {{email}}.",
    sent: "E-mail de vérification envoyé. Consultez votre boîte de réception.",
  },
};
